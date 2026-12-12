import mongoose from "mongoose";
const schema = new mongoose.Schema({
  purpose:{type:String,enum:["verify","reset"],required:true},
  outcome:{type:String,enum:["completed","failed"],required:true},
  expiresAt:{type:Date,required:true},
},{timestamps:true});
schema.index({expiresAt:1},{expireAfterSeconds:0});
schema.index({createdAt:-1,_id:-1});
export const EmailEvent = mongoose.models.EmailEvent || mongoose.model("EmailEvent",schema);
