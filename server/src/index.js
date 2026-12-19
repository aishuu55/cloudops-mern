import 'dotenv/config';
import mongoose from 'mongoose';
import {createApp} from './app.js';
import {User} from './models.js';
try {
  const {MONGODB_URI,JWT_SECRET,PORT=5000,CLIENT_ORIGIN}=process.env;
  if(!MONGODB_URI) throw new Error('MONGODB_URI is missing. Copy server/.env.example to server/.env.');
  const app=createApp({secret:JWT_SECRET,origin:CLIENT_ORIGIN});
  await mongoose.connect(MONGODB_URI,{serverSelectionTimeoutMS:10000});
  await User.init();
  const server=app.listen(PORT,()=>console.log('CloudOps API listening on port '+PORT));
  for(const signal of ['SIGINT','SIGTERM']) process.once(signal,()=>server.close(async()=>{await mongoose.disconnect();process.exit(0);}));
} catch(error){console.error('Startup failed:',error.message);process.exit(1);}
