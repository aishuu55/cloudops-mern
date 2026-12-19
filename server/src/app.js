import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import {User,Incident} from './models.js';
import {HttpError,validateCredentials,validateIncident,changes} from './domain.js';

const wrap=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
export function createApp({secret,origin='http://localhost:5173'}) {
  if (!secret || secret.length<32) throw new Error('JWT_SECRET must be at least 32 characters.');
  const app=express();
  app.use(helmet());
  app.use(cors({origin}));
  app.use(express.json({limit:'32kb'}));
  const issue=user=>({token:jwt.sign({sub:String(user._id)},secret,{expiresIn:'8h',algorithm:'HS256'}),user:{id:String(user._id),name:user.name,email:user.email}});
  const auth=wrap(async(req,res,next)=>{
    const token=req.get('authorization')?.match(/^Bearer (.+)$/)?.[1];
    try {const payload=jwt.verify(token,secret,{algorithms:['HS256']});if(!mongoose.isValidObjectId(payload.sub)) throw new Error();req.owner=payload.sub;}
    catch {throw new HttpError(401,'Please sign in again.');}
    next();
  });
  const findOwned=async(req)=>{
    if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400,'Invalid incident ID.');
    const incident=await Incident.findOne({_id:req.params.id,owner:req.owner});
    if (!incident) throw new HttpError(404,'Incident not found.');
    return incident;
  };
  app.get('/api/health',(req,res)=>{const ready=mongoose.connection.readyState===1;res.status(ready?200:503).json({status:ready?'ok':'database unavailable'});});
  app.post('/api/auth/register',wrap(async(req,res)=>{
    const {name,email,password}=validateCredentials(req.body,true);
    const user=await User.create({name,email,passwordHash:await bcrypt.hash(password,12)});
    res.status(201).json(issue(user));
  }));
  app.post('/api/auth/login',wrap(async(req,res)=>{
    const {email,password}=validateCredentials(req.body);
    const user=await User.findOne({email}).select('+passwordHash');
    if (!user || !(await bcrypt.compare(password,user.passwordHash))) throw new HttpError(401,'Incorrect email or password.');
    res.json(issue(user));
  }));
  app.get('/api/incidents',auth,wrap(async(req,res)=>{
    res.json(await Incident.find({owner:req.owner}).sort({createdAt:-1}).lean());
  }));
  app.post('/api/incidents',auth,wrap(async(req,res)=>{
    const data=validateIncident(req.body);
    const incident=await Incident.create({...data,owner:req.owner,history:[{message:'Incident created'}]});
    res.status(201).json(incident);
  }));
  app.get('/api/incidents/:id',auth,wrap(async(req,res)=>res.json(await findOwned(req))));
  app.put('/api/incidents/:id',auth,wrap(async(req,res)=>{
    const data=validateIncident(req.body);
    const incident=await findOwned(req);
    const fields=changes(incident,data);
    if(fields.length){
      const message=fields.includes('status') ? 'Status: '+incident.status+' → '+data.status+(fields.length>1?' · also updated '+fields.filter(f=>f!=='status').join(', '):'') : 'Updated '+fields.join(', ');
      incident.set(data);
      incident.history.push({message});
      await incident.save();
    }
    res.json(incident);
  }));
  app.delete('/api/incidents/:id',auth,wrap(async(req,res)=>{
    const incident=await findOwned(req);
    await incident.deleteOne();
    res.status(204).end();
  }));
  app.use((req,res)=>res.status(404).json({message:'Endpoint not found.'}));
  app.use((err,req,res,next)=>{
    if(res.headersSent) return next(err);
    if(err.code===11000) return res.status(409).json({message:'An account with that email already exists.'});
    if(err.name==='VersionError') return res.status(409).json({message:'This incident changed. Refresh and try again.'});
    if(err.name==='ValidationError') return res.status(400).json({message:'Invalid input.'});
    const status=err.status>=400&&err.status<500?err.status:500;
    if(status===500) console.error(err.name,err.message);
    res.status(status).json({message:status===500?'Something went wrong on the server.':err.message});
  });
  return app;
}
