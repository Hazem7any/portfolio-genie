import {Router} from 'express';
import {rateLimit} from 'express-rate-limit';
import {connectDB} from '../db.js';
import {recordPortfolioDownload} from '../models/downloadMetrics.js';
const router=Router();
const limiter=rateLimit({windowMs:60000,limit:60,standardHeaders:true,legacyHeaders:false});
router.post('/download',limiter,async(req,res,next)=>{
  try {
    const origin=req.get('origin');
    const configured=process.env.APP_URL;
    // Browser events only, from the configured site; no request body or user ID.
    if(!configured || origin!==new URL(configured).origin || req.get('sec-fetch-site')==='cross-site'){
      res.status(403).json({error:'Invalid origin'});return;
    }
    await connectDB();
    await recordPortfolioDownload(new Date().toISOString().slice(0,10));
    res.status(204).end();
  } catch(error){next(error);}
});
export default router;
