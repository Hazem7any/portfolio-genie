import { DownloadMetric } from "../models/downloadMetrics.js";
import { Router } from 'express';
import { connectDB } from '../db.js';
import { User, Session } from '../models/auth.js';
import { Portfolio } from '../models/portfolio.js';
import { Usage, Audit } from '../services/platformPolicy.js';
const router=Router();
const DAY=86400000;
const day=(d:Date)=>d.toISOString().slice(0,10);
// Mounted only below the existing requireAdmin middleware. Never return portfolio contents or tokens.
router.get('/analytics',async(req,res,next)=>{try{
 await connectDB();
 const days=req.query.days==='7'?7:30;
 const now=new Date(),today=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()));
 const start=new Date(+today-(days-1)*DAY),previous=new Date(+start-days*DAY),end=new Date(+today+DAY);
 const dateRange={createdAt:{$gte:previous,$lt:end}};
 const group=[{$match:dateRange},{$group:{_id:{$dateToString:{format:'%Y-%m-%d',date:'$createdAt',timezone:'UTC'}},count:{$sum:1}}}];
 const [totalUsers,downloadDays,userDays,usage,recentUsers,recentPortfolios,audits,active]=await Promise.all([
  User.countDocuments(),DownloadMetric.find().select("_id count").lean(),User.aggregate(group),
  Usage.aggregate([{$match:{day:{$gte:day(previous),$lte:day(today)}}},{$group:{_id:{day:'$day',feature:'$feature'},success:{$sum:'$success'}}}]),
  User.find().select('name email role createdAt').sort({createdAt:-1,_id:-1}).limit(5).lean(),
  Portfolio.find().select('title createdAt').sort({createdAt:-1,_id:-1}).limit(5).lean(),
  Audit.find().select('action createdAt').sort({createdAt:-1,_id:-1}).limit(5).lean(),
  Session.aggregate([{$match:{createdAt:{$gte:today},expiresAt:{$gt:now}}},{$group:{_id:'$userId'}},{$count:'count'}])
 ]);
 const um=new Map<string,number>(userDays.map((x:any)=>[x._id,x.count]));
 const dm=new Map<string,number>(downloadDays.map((x:any)=>[String(x._id),Number(x.count)||0]));
 const totalDownloads=[...dm.values()].reduce((n,v)=>n+v,0);
 const am=new Map<string,number>(),features=new Map<string,number>();
 // Daily aggregates include only successful requests; never synthesize historical data.
 for(const x of usage){const n=Number(x.success)||0,k=String(x._id.day);am.set(k,(am.get(k)||0)+n);if(k>=day(start)&&n>0){const raw=String(x._id.feature);const f=['hero','about','skills','description','analyzer','jobmatch','assistant','interview'].includes(raw)?raw:'other';features.set(f,(features.get(f)||0)+n);}}
 const series=Array.from({length:days},(_,i)=>{const d=day(new Date(+start+i*DAY));return {day:d,users:um.get(d)||0,downloads:dm.get(d)||0,ai:am.get(d)||0};});
 const sum=(m:Map<string,number>,from:Date,to:Date)=>{let n=0;for(const [k,v]of m)if(k>=day(from)&&k<day(to))n+=v;return n;};
 const aiGenerations=sum(am,start,end),activeToday=Number(active[0]?.count)||0;
 const activity=[...recentUsers.map((u:any)=>({type:'user',label:String(u.name||''),at:u.createdAt})),...recentPortfolios.map((p:any)=>({type:'portfolio',label:String(p.title||''),at:p.createdAt})),...audits.map((a:any)=>({type:'admin',label:String(a.action||''),at:a.createdAt})),...series.filter(d=>d.downloads>0).slice(-3).map(d=>({type:'download',label:String(d.downloads),at:d.day+'T00:00:00.000Z'})),...series.filter(d=>d.ai>0).slice(-3).map(d=>({type:'ai',label:String(d.ai),at:d.day+'T00:00:00.000Z'}))].filter(a=>a.at).sort((a,b)=>+new Date(b.at)-+new Date(a.at)).slice(0,8);
 res.json({days,stats:{totalUsers,totalDownloads,aiGenerations,activeToday},period:{users:sum(um,start,end),downloads:sum(dm,start,end),ai:aiGenerations},previous:{users:sum(um,previous,start),downloads:sum(dm,previous,start),ai:sum(am,previous,start)},series,features:[...features].map(([feature,count])=>({feature,count})).sort((a,b)=>b.count-a.count),recentUsers:recentUsers.map((u:any)=>({id:String(u._id),name:u.name,email:u.email,role:u.role==='admin'?'admin':'user',createdAt:u.createdAt})),activity,checkedAt:now.toISOString()});
}catch(e){next(e);}});
export default router;
