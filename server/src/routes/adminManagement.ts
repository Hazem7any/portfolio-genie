import { EmailEvent } from "../models/emailEvent.js";
import { PortfolioVersion } from "../models/portfolioVersion.js";
import { Router, type Request, type Response, type NextFunction } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { connectDB } from '../db.js';
import { User, Session } from '../models/auth.js';
import { Portfolio } from '../models/portfolio.js';
import { Audit, Control, Usage, getConfig, ensureControl } from '../services/platformPolicy.js';
const router=Router();
function wrap(fn:(req:Request,res:Response)=>Promise<void>){return(req:Request,res:Response,next:NextFunction)=>{fn(req,res).catch(next);};}
class AdminError extends Error{constructor(public status:number,message:string){super(message);}}
router.use((req,res,next)=>{const origin=req.get('origin');if(req.method!=='GET'&&origin&&(!process.env.APP_URL||origin!==new URL(process.env.APP_URL).origin)){res.status(403).json({error:'Invalid origin.'});return;}next();});
function page(req:Request){return Math.min(10000,Math.max(1,parseInt(String(req.query.page),10)||1));}
function search(req:Request){return typeof req.query.search==='string'?req.query.search.trim().slice(0,100).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'):'';}
async function mutate(res:Response,action:string,target:string,detail:string,fn:(s:mongoose.ClientSession)=>Promise<void>){await ensureControl();const db=await connectDB();try{await db.connection.transaction(async s=>{
 await Control.updateOne({_id:'platform'},{$inc:{serial:1}},{session:s});
 const actor=await User.findById(res.locals.userId).session(s);if(!actor||actor.role!=='admin'||actor.suspendedAt||!actor.emailVerifiedAt)throw new AdminError(403,'Administrator access required.');
 await fn(s);await Audit.create([{actorId:res.locals.userId,action,target,detail}],{session:s});
 });res.json({message:'Saved successfully.'});}catch(e){if(e instanceof AdminError){res.status(e.status).json({error:e.message});return;}throw e;}}
router.get('/accounts',wrap(async(req,res)=>{
 const p=page(req),q=search(req),filter:Record<string,any>={};if(q)filter.$or=[{name:{$regex:q,$options:'i'}},{email:{$regex:q,$options:'i'}}];if(req.query.role==='admin')filter.role='admin';if(req.query.role==='user')filter.role={$ne:'admin'};if(req.query.status==='verified')filter.emailVerifiedAt={$type:'date'};if(req.query.status==='unverified')filter.emailVerifiedAt=null;if(req.query.status==='suspended')filter.suspendedAt={$type:'date'};
 const [rows,total]=await Promise.all([User.find(filter).select('name email role emailVerifiedAt suspendedAt createdAt').sort({createdAt:-1,_id:-1}).skip((p-1)*20).limit(20).lean(),User.countDocuments(filter)]);
 res.json({rows:rows.map((u:any)=>({id:String(u._id),name:u.name,email:u.email,role:u.role==='admin'?'admin':'user',verified:!!u.emailVerifiedAt,suspended:!!u.suspendedAt,createdAt:u.createdAt})),total,pages:Math.max(1,Math.ceil(total/20))});
}));
const actionSchema=z.object({action:z.enum(['suspend','restore','revoke-sessions','promote','demote']),reason:z.string().trim().min(3).max(250)}).strict();
router.post('/accounts/:id/action',wrap(async(req,res)=>{
 const id=String(req.params.id),parsed=actionSchema.safeParse(req.body);if(!mongoose.isObjectIdOrHexString(id)||!parsed.success){res.status(400).json({error:'Invalid request.'});return;}if(id===res.locals.userId){res.status(409).json({error:'Cannot modify your own administrative account.'});return;}
 const {action,reason}=parsed.data;await mutate(res,action,id,reason,async s=>{
 const u=await User.findById(id).session(s);if(!u)throw new AdminError(404,'Account not found.');
 if(action==='suspend'&&u.role==='admin')throw new AdminError(409,'Demote this administrator first.');
 if(action==='promote'&&(!u.emailVerifiedAt||u.suspendedAt))throw new AdminError(409,'Account must be verified and active.');
 if(action==='suspend')u.suspendedAt=new Date();if(action==='restore')u.suspendedAt=null;if(action==='promote')u.role='admin';if(action==='demote')u.role='user';
 if(action!=='revoke-sessions')await u.save({session:s});await Session.deleteMany({userId:u._id},{session:s});
 });
}));
router.get('/portfolio-list',wrap(async(req,res)=>{const p=page(req),q=search(req),filter:Record<string,any>={};if(q)filter.title={$regex:q,$options:'i'};const [rows,total]=await Promise.all([Portfolio.find(filter).select('title userId revision updatedAt').sort({updatedAt:-1,_id:-1}).skip((p-1)*20).limit(20).lean(),Portfolio.countDocuments(filter)]);res.json({rows:rows.map((x:any)=>({id:String(x._id),title:x.title,ownerId:String(x.userId),revision:x.revision,updatedAt:x.updatedAt})),total,pages:Math.max(1,Math.ceil(total/20))});}));
const configSchema=z.object({maintenance:z.boolean(),templateOrder:z.array(z.enum(['aurora','midnight','minimal','sunset','ocean','forest','rose','golden'])).min(1).max(8).refine(v=>new Set(v).size===v.length),registration:z.boolean(),cloudWrites:z.boolean(),aiEnabled:z.boolean(),ai:z.object({hero:z.boolean(),about:z.boolean(),skills:z.boolean(),description:z.boolean(),analyzer:z.boolean(),comparison:z.boolean(),githubanalysis:z.boolean(),cvgenerator:z.boolean(),jobmatch:z.boolean(),assistant:z.boolean()}).strict(),guestDailyPerFeature:z.number().int().min(0).max(1000000),userDailyPerFeature:z.number().int().min(0).max(1000000),announcementAr:z.string().trim().max(300),announcementEn:z.string().trim().max(300)}).strict();
router.get('/settings',wrap(async(_req,res)=>{res.json({config:await getConfig()});}));
router.put('/settings',wrap(async(req,res)=>{const config=configSchema.safeParse(req.body);if(!config.success){res.status(400).json({error:'Invalid settings.'});return;}await mutate(res,'update-settings','platform','Platform settings updated',async s=>{await Control.updateOne({_id:'platform'},{$set:{config:config.data}},{session:s});});}));
router.get('/audit',wrap(async(req,res)=>{const p=page(req);const [rows,total]=await Promise.all([Audit.find().select('actorId action target detail createdAt').sort({createdAt:-1,_id:-1}).skip((p-1)*20).limit(20).lean(),Audit.countDocuments()]);res.json({rows,total,pages:Math.max(1,Math.ceil(total/20))});}));
router.get('/usage',wrap(async(_req,res)=>{const since=new Date(Date.now()-29*86400000).toISOString().slice(0,10);const rows=await Usage.find({day:{$gte:since}}).select('day feature audience admitted success failed').sort({day:-1,feature:1}).lean();res.json({rows});}));
router.get('/system',wrap(async(_req,res)=>{const db=await connectDB();const database=db.connection.db;if(!database)throw new Error('Database unavailable');await database.admin().command({ping:1});const [storage,suspended,versions]=await Promise.all([Portfolio.aggregate([{$project:{bytes:{$bsonSize:'$$ROOT'}}},{$group:{_id:null,bytes:{$sum:'$bytes'},count:{$sum:1}}}]),User.countDocuments({suspendedAt:{$type:'date'}}),PortfolioVersion.aggregate([{$project:{bytes:{$bsonSize:'$$ROOT'}}},{$group:{_id:null,bytes:{$sum:'$bytes'}}}])]);res.json({database:'reachable',backend:'reachable',aiKeyConfigured:!!process.env.GEMINI_API_KEY?.trim(),smtpConfigured:!!(process.env.SMTP_HOST&&process.env.SMTP_USER&&process.env.SMTP_PASS),portfolioDocumentBytes:(storage[0]?.bytes||0)+(versions[0]?.bytes||0),suspendedAccounts:suspended,checkedAt:new Date().toISOString()});}));
router.get('/emails',wrap(async(req,res)=>{
  const p=page(req);
  const [rows,total]=await Promise.all([EmailEvent.find().select('purpose outcome createdAt').sort({createdAt:-1,_id:-1}).skip((p-1)*20).limit(20).lean(),EmailEvent.countDocuments()]);
  res.json({rows,total,pages:Math.max(1,Math.ceil(total/20))});
}));
export default router;
