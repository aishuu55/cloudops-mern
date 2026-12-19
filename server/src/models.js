import mongoose from 'mongoose';
import {SEVERITIES,STATUSES} from './domain.js';
const {Schema,model}=mongoose;
const userSchema=new Schema({
  name:{type:String,required:true,trim:true,maxlength:60},
  email:{type:String,required:true,unique:true,lowercase:true,trim:true},
  passwordHash:{type:String,required:true,select:false}
},{timestamps:true});
const eventSchema=new Schema({message:{type:String,required:true},at:{type:Date,default:Date.now}},{_id:false});
const incidentSchema=new Schema({
  owner:{type:Schema.Types.ObjectId,ref:'User',required:true,index:true},
  title:{type:String,required:true,trim:true,maxlength:100},
  service:{type:String,required:true,trim:true,maxlength:60},
  description:{type:String,required:true,trim:true,maxlength:2000},
  severity:{type:String,enum:SEVERITIES,required:true},
  status:{type:String,enum:STATUSES,required:true},
  history:{type:[eventSchema],default:[]}
},{timestamps:true,optimisticConcurrency:true});
incidentSchema.index({owner:1,createdAt:-1});
export const User=model('User',userSchema);
export const Incident=model('Incident',incidentSchema);
