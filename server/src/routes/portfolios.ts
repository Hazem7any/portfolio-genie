import { connectDB } from "../db.js";
import { PortfolioVersion, archivePortfolioVersion } from "../models/portfolioVersion.js";

import express, {
  Router,
  type Request,
  type Response,
  type NextFunction,
} from "express";

import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import { rateLimit } from "express-rate-limit";

import { Portfolio } from "../models/portfolio.js";
import { requireAuth } from "../middleware/requireAuth.js";

import {
  createPortfolioSchema,
  updatePortfolioSchema,
} from "../validators/portfolio.js";

const router = Router();

router.use(cookieParser());

router.use((req, res, next) => {
  const origin = req.get("origin");

  if (
    req.method !== "GET" &&
    origin &&
    (!process.env.APP_URL ||
      origin !== new URL(process.env.APP_URL).origin)
  ) {
    res.status(403).json({ error: "Invalid origin." });
    return;
  }

  next();
});

router.use(rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
}));

router.use(requireAuth);

router.use(express.json({ limit: "10mb" }));

function handle(
  fn: (req: Request, res: Response) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };
}

function validId(id: unknown): id is string {
  return typeof id === "string" &&
    mongoose.isObjectIdOrHexString(id);
}

function serialize(portfolio: any) {
  return {
    id: portfolio._id.toString(),
    title: portfolio.title,
    data: portfolio.data,
    revision: portfolio.revision,
    createdAt: portfolio.createdAt,
    updatedAt: portfolio.updatedAt,
  };
}

router.get("/", handle(async (_req, res) => {
  const portfolios = await Portfolio.find({
    userId: res.locals.userId,
  })
    .select("title revision createdAt updatedAt data.theme data.profile.name")
    .sort({ updatedAt: -1 })
    .limit(100)
    .lean();

  res.json({
    portfolios: portfolios.map(portfolio => ({
      id: portfolio._id.toString(),
      title: portfolio.title,
      theme: portfolio.data?.theme,
      name: portfolio.data?.profile?.name,
      revision: portfolio.revision,
      createdAt: portfolio.createdAt,
      updatedAt: portfolio.updatedAt,
    })),
  });
}));

router.post("/", handle(async (req, res) => {
  const parsed = createPortfolioSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      error: "Invalid portfolio data.",
      code: "VALIDATION_FAILED",
    });
    return;
  }

  const portfolio = await Portfolio.create({
    userId: res.locals.userId,
    title: parsed.data.title,
    data: parsed.data.data,
  });

  res.status(201).json({
    message: "Portfolio created successfully.",
    portfolio: serialize(portfolio),
  });
}));

router.get("/:id", handle(async (req, res) => {
  if (!validId(req.params.id)) {
    res.status(400).json({ error: "Invalid portfolio ID." });
    return;
  }

  const portfolio = await Portfolio.findOne({
    _id: req.params.id,
    userId: res.locals.userId,
  }).lean();

  if (!portfolio) {
    res.status(404).json({ error: "Portfolio not found." });
    return;
  }

  res.json({
    portfolio: serialize(portfolio),
  });
}));

router.put("/:id", handle(async (req, res) => {
  if (!validId(req.params.id)) {
    res.status(400).json({ error: "Invalid portfolio ID." });
    return;
  }

  const parsed = updatePortfolioSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      error: "Invalid portfolio data.",
      code: "VALIDATION_FAILED",
    });
    return;
  }

  const db = await connectDB();
  await PortfolioVersion.init();
  const portfolio = await db.connection.transaction(async session => {
    const filter = { _id: req.params.id, userId: res.locals.userId, revision: parsed.data.revision };
    const before = await Portfolio.findOne(filter).session(session).lean();
    if (!before) return null;
    const updated = await Portfolio.findOneAndUpdate(filter,
      { $set: { title: parsed.data.title, data: parsed.data.data }, $inc: { revision: 1 } },
      { new: true, runValidators: true, session });
    if (!updated) return null;
    await archivePortfolioVersion(before, session);
    return updated;
  });

  if (!portfolio) {
    const exists = await Portfolio.exists({
      _id: req.params.id,
      userId: res.locals.userId,
    });

    if (!exists) {
      res.status(404).json({ error: "Portfolio not found." });
      return;
    }

    res.status(409).json({
      error: "A newer portfolio version exists.",
      code: "REVISION_CONFLICT",
    });
    return;
  }

  res.json({
    message: "Portfolio saved successfully.",
    portfolio: serialize(portfolio),
  });
}));

router.delete("/:id", handle(async (req, res) => {
  if (!validId(req.params.id)) {
    res.status(400).json({ error: "Invalid portfolio ID." });
    return;
  }

  const result = await (await connectDB()).connection.transaction(async session => {
    const result = await Portfolio.deleteOne({ _id: req.params.id, userId: res.locals.userId }, { session });
    if (result.deletedCount) await PortfolioVersion.deleteMany({ portfolioId: req.params.id, userId: res.locals.userId }, { session });
    return result;
  });

  if (!result.deletedCount) {
    res.status(404).json({ error: "Portfolio not found." });
    return;
  }

  res.json({
    message: "Portfolio deleted successfully.",
  });
}));

router.get("/:id/versions", handle(async (req,res) => {
  const id=String(req.params.id);
  if(!validId(id)){res.status(400).json({error:"Invalid portfolio ID."});return;}
  const owner=res.locals.userId;
  if(!await Portfolio.exists({_id:id,userId:owner})){res.status(404).json({error:"Portfolio not found."});return;}
  const rows=await PortfolioVersion.find({portfolioId:id,userId:owner}).select("title sourceRevision sourceUpdatedAt createdAt").sort({sourceRevision:-1}).limit(5).lean();
  res.setHeader("Cache-Control","no-store");
  res.json({versions:rows.map(v=>({id:v._id.toString(),title:v.title,sourceRevision:v.sourceRevision,sourceUpdatedAt:v.sourceUpdatedAt,createdAt:v.createdAt}))});
}));
router.get("/:id/versions/:versionId", handle(async (req,res) => {
  const id=String(req.params.id),versionId=String(req.params.versionId),owner=res.locals.userId;
  if(!validId(id)||!validId(versionId)){res.status(400).json({error:"Invalid ID."});return;}
  if(!await Portfolio.exists({_id:id,userId:owner})){res.status(404).json({error:"Portfolio not found."});return;}
  const v=await PortfolioVersion.findOne({_id:versionId,portfolioId:id,userId:owner}).lean();
  if(!v){res.status(404).json({error:"Version not found."});return;}
  res.setHeader("Cache-Control","no-store");
  res.json({portfolio:{id:id,title:v.title,data:v.data,revision:v.sourceRevision}});
}));
export default router;
