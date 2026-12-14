import { Router, type Request, type Response, type NextFunction } from 'express';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import { connectDB } from '../db.js';
import { User, Session } from '../models/auth.js';
import { hashToken } from '../utils/auth.js';

export const aiFeatures = ['hero','about','skills','description','analyzer','comparison','githubanalysis','cvgenerator','jobmatch','assistant','interview'] as const;
export const platformTemplates = ['aurora','midnight','minimal','sunset','ocean','forest','rose','golden'] as const;
export const defaults = { maintenance:false, templateOrder:[...platformTemplates], registration: true, cloudWrites: true, aiEnabled: true, ai: {hero:true,about:true,skills:true,description:true,analyzer:true, comparison:false, githubanalysis:false, cvgenerator:false,jobmatch:true,assistant:true,interview:true}, guestDailyPerFeature: 0, userDailyPerFeature: 0 };
const controlSchema = new mongoose.Schema({_id:String, config:{type:mongoose.Schema.Types.Mixed,default:()=>({...defaults})}, serial:{type:Number,default:0}}, {timestamps:true});
export const Control = mongoose.models.PlatformControl || mongoose.model('PlatformControl',controlSchema);
const auditSchema = new mongoose.Schema({actorId:String,action:String,target:String,detail:String},{timestamps:true});
auditSchema.index({createdAt:-1,_id:-1});
export const Audit = mongoose.models.AdminAudit || mongoose.model('AdminAudit',auditSchema);
const usageSchema = new mongoose.Schema({_id:String,day:String,feature:String,audience:String,admitted:{type:Number,default:0},success:{type:Number,default:0},failed:{type:Number,default:0},expiresAt:Date});
usageSchema.index({expiresAt:1},{expireAfterSeconds:0});
usageSchema.index({day:1});
export const Usage = mongoose.models.AiUsageDaily || mongoose.model('AiUsageDaily',usageSchema);
export async function getConfig() { await connectDB(); const doc = await Control.findById('platform'); const storedAi = Object.fromEntries(Object.entries(doc?.config?.ai || {}).filter(([k])=>(aiFeatures as readonly string[]).includes(k))); return {...defaults,...Object.fromEntries(Object.entries(doc?.config || {}).filter(([key]) => Object.keys(defaults).includes(key))),ai:{...defaults.ai,...storedAi,comparison:false,githubanalysis:false,cvgenerator:false}} as typeof defaults; }
export async function ensureControl() {await connectDB(); try {await Control.updateOne({_id:'platform'},{$setOnInsert:{config:defaults,serial:0}},{upsert:true});} catch(e) {if((e as {code?:number}).code!==11000)throw e;} }
async function cookieUser(req:Request) {const token=req.cookies?.pg_session; if(typeof token!=='string'||! /^[a-f0-9]{64}$/.test(token))return null; await connectDB(); const s=await Session.findOne({tokenHash:hashToken(token),expiresAt:{$gt:new Date()}}); return s?User.findById(s.userId).select('role emailVerifiedAt suspendedAt'):null;}
function wrap(fn:(req:Request,res:Response,next:NextFunction)=>Promise<void>) {return (req:Request,res:Response,next:NextFunction)=>{fn(req,res,next).catch(next);};}
export const authPolicy=Router();
authPolicy.use(cookieParser());
authPolicy.use(wrap(async(req,res,next)=>{
 if(req.method==='POST'&&req.path==='/register'&&!(await registrationAvailable())){res.status(503).json({error:'Registration temporarily unavailable.',code:'REGISTRATION_DISABLED'});return;}
 if(req.method==='POST'&&req.path==='/login'&&typeof req.body?.email==='string') {await connectDB();const u=await User.findOne({email:req.body.email.trim().toLowerCase()}).select('suspendedAt');if(u?.suspendedAt){res.status(401).json({error:'Invalid email or password.'});return;}}
 if(['/me','/profile','/change-password'].includes(req.path)){const u=await cookieUser(req);if(u?.suspendedAt){res.status(401).json({error:'Authentication required.'});return;}}
 next();
}));
export const cloudPolicy=Router();
cloudPolicy.use(cookieParser());
cloudPolicy.use(wrap(async(req,res,next)=>{if(['POST','PUT','PATCH','DELETE'].includes(req.method)){const u=await cookieUser(req);if(u&&u.emailVerifiedAt&&!u.suspendedAt&&!(await cloudAvailable())){res.status(503).json({error:'Cloud editing temporarily unavailable.',code:'CLOUD_WRITES_DISABLED'});return;}}next();}));
export const aiPolicy=Router();
aiPolicy.use(cookieParser());
aiPolicy.use(wrap(async(req,res,next)=>{
 const feature=aiFeatures.find(f=>req.path===`/${f}`);if(req.method!=='POST'||!feature){next();return;}
 const config=await getConfig();if(config.maintenance||!config.aiEnabled||!config.ai[feature]){res.status(503).json({error:'AI_FEATURE_DISABLED'});return;}
 const u=await cookieUser(req);if(u?.suspendedAt){res.status(403).json({error:'ACCOUNT_SUSPENDED'});return;}
 const audience=u?.emailVerifiedAt?'user':'guest';const limit=audience==='user'?config.userDailyPerFeature:config.guestDailyPerFeature;
 const now=new Date();const day=now.toISOString().slice(0,10);const id=`${day}:${feature}:${audience}`;
 try{await Usage.updateOne({_id:id},{$setOnInsert:{day,feature,audience,expiresAt:new Date(now.getTime()+90*86400000),admitted:0,success:0,failed:0}},{upsert:true});}catch(e){if((e as {code?:number}).code!==11000)throw e;}
 const allowed=await Usage.findOneAndUpdate({_id:id,...(limit>0?{admitted:{$lt:limit}}:{})},{$inc:{admitted:1}});
 if(!allowed){res.status(429).json({error:'AI_DAILY_LIMIT'});return;}
 res.once('finish',()=>{void Usage.updateOne({_id:id},{$inc:res.statusCode>=200&&res.statusCode<300?{success:1}:{failed:1}}).catch(()=>console.error('AI metric update failed'));});next();
}));
export const publicPlatform=Router();
publicPlatform.get('/',wrap(async(_req,res)=>{const c=await getConfig();res.json({registration:c.registration&&!c.maintenance,maintenance:c.maintenance,templateOrder:c.templateOrder,aiEnabled:c.aiEnabled&&!c.maintenance,ai:c.ai});}));

export async function registrationAvailable(){const c=await getConfig();return !c.maintenance&&c.registration;}
export async function cloudAvailable(){const c=await getConfig();return !c.maintenance&&c.cloudWrites;}
