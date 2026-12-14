import {registerInterview} from "./interview.js";
import {registerBuilderAssistant} from "./builderAssistant.js";
import { registerCareerTools } from "./careerTools.js";
import { registerPortfolioReview } from "./portfolioReview.js";
import { Router, Request, Response } from "express";
import { askModel } from "../llm.js";
import { parseSuggestedSkills } from "../parseSkills.js";
import { parseHeroCopy } from "../parseHero.js";
import { aboutPrompt, aboutSystem, descriptionPrompt, descriptionSystem, skillsSystem, skillsPrompt, heroSystem, heroPrompt } from "../prompts.js";

const router = Router();

function read(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function readLang(value: unknown) {
  return value === "ar" ? "ar" : "en";
}

// Lightweight per-instance protection (not a global/distributed rate limit on Vercel).
const hits = new Map<string, { count: number; start: number }>();
const WINDOW_MS = 60_000;
const MAX_KEYS = 5_000;
const MAX_REQUESTS = 20;
let lastPrune = 0;
function pruneHits(now: number) {
  if (now - lastPrune < WINDOW_MS && hits.size < MAX_KEYS) return;
  lastPrune = now;
  for (const [key, value] of hits) {
    if (now - value.start > WINDOW_MS) hits.delete(key);
  }
  // Avoid an unbounded in-memory table when traffic comes from many IPs.
  while (hits.size >= MAX_KEYS) {
    const oldest = hits.keys().next().value;
    if (!oldest) break;
    hits.delete(oldest);
  }
}

router.get("/status", (_req, res) => {
  const configured = Boolean(process.env.GEMINI_API_KEY?.trim());
  res.status(200).json({ available: configured, mode: configured ? "gemini-key-present-not-verified" : "not-configured", provider: "gemini", model: process.env.AI_MODEL || "gemini-3.5-flash-lite" });
});

function requireAi(res: Response): boolean {
  if (process.env.GEMINI_API_KEY?.trim()) return true;
  res.status(503).json({ error: "AI_NOT_CONFIGURED", message: "Set GEMINI_API_KEY in the server environment to enable genuine AI content" });
  return false;
}

router.use((req, res, next) => {
  const ip = req.ip || "unknown";
  const now = Date.now();
  pruneHits(now);
  const entry = hits.get(ip);

  if (!entry || now - entry.start > WINDOW_MS) {
    hits.set(ip, { count: 1, start: now });
    return next();
  }

  entry.count += 1;
  if (entry.count > MAX_REQUESTS) {
    res.setHeader("Retry-After", "60");
    res.status(429).json({ error: "Too many requests, try again in a minute" });
    return;
  }
  next();
});

router.post("/description", async (req: Request, res: Response) => {
  const title = read(req.body?.title, 100);
  const description = read(req.body?.description, 1000);
  const tech = read(req.body?.tech, 200);
  const lang = readLang(req.body?.lang);

  if (!description) {
    res.status(400).json({ error: "description is required" });
    return;
  }

  if (!requireAi(res)) return;

  try {
    const text = await askModel(descriptionSystem, descriptionPrompt(title, description, tech, lang));
    if (!text?.trim()) {res.status(502).json({error: "AI_EMPTY_RESPONSE"});return;}
    res.json({ text, source: "ai" });
  } catch (error) {
    console.error("AI description request failed", error instanceof Error ? error.message : error);
    const code = error instanceof Error ? error.message : "AI_PROVIDER_ERROR";
    const status = code === "AI_RATE_LIMIT" ? 429 : code === "AI_AUTH_ERROR" ? 401 : code === "AI_MODEL_UNAVAILABLE" ? 404 : code === "AI_TIMEOUT" ? 504 : 502;
    res.status(status).json({ error: code.startsWith("AI_") ? code : "AI_PROVIDER_ERROR" });
  }
});

router.post("/about", async (req: Request, res: Response) => {
  const name = read(req.body?.name, 100);
  const title = read(req.body?.title, 100);
  const skills = read(req.body?.skills, 300);
  const codingStyle = read(req.body?.codingStyle, 400);
  const codeSample = read(req.body?.codeSample, 2400);
  const lang = readLang(req.body?.lang);

  const projects = (Array.isArray(req.body?.projects) ? req.body.projects : [])
    .slice(0, 10)
    .map((p: unknown) => {
      const item = (p ?? {}) as Record<string, unknown>;
      return { title: read(item.title, 100), tech: read(item.tech, 200) };
    });

  if (!title && !skills && projects.length === 0) {
    res.status(400).json({ error: "Not enough information" });
    return;
  }

  if (!requireAi(res)) return;

  try {
    const text = await askModel(aboutSystem, aboutPrompt(name, title, skills, projects, lang, codingStyle, codeSample));
    if (!text?.trim()) {res.status(502).json({error: "AI_EMPTY_RESPONSE"});return;}
    res.json({ text, source: "ai" });
  } catch (error) {
    console.error("AI about request failed", error instanceof Error ? error.message : error);
    const code = error instanceof Error ? error.message : "AI_PROVIDER_ERROR";
    const status = code === "AI_RATE_LIMIT" ? 429 : code === "AI_AUTH_ERROR" ? 401 : code === "AI_MODEL_UNAVAILABLE" ? 404 : code === "AI_TIMEOUT" ? 504 : 502;
    res.status(status).json({ error: code.startsWith("AI_") ? code : "AI_PROVIDER_ERROR" });
  }
});

router.post("/hero", async (req: Request, res: Response) => {
  const name = read(req.body?.name, 100);
  const field = read(req.body?.field, 120);
  const title = read(req.body?.title, 120);
  const skills = read(req.body?.skills, 500);
  const headline = read(req.body?.headline, 150);
  const intro = read(req.body?.intro, 350);
  const lang = readLang(req.body?.lang);
  const projects = (Array.isArray(req.body?.projects) ? req.body.projects : []).slice(0,5).map((p:unknown) => {
    const item=(p??{}) as Record<string,unknown>;
    return {title:read(item.title,100),tech:read(item.tech,200),description:read(item.description,180)};
  });
  if (!field && !title && !skills && !projects.some((p: { title: string; tech: string; description: string }) => Boolean(p.title))) { res.status(400).json({error:"PROFILE_REQUIRED"});return; }
  if (!requireAi(res)) return;
  try {
    const result = parseHeroCopy(await askModel(heroSystem,heroPrompt(name,field,title,skills,projects,headline,intro,lang)));
    if (!result) {res.status(502).json({error:"AI_HERO_FORMAT"});return;}
    res.json({text:JSON.stringify(result),source:"ai"});
  } catch (error) {
    const code = error instanceof Error ? error.message : "AI_PROVIDER_ERROR";
    console.error("AI hero request failed",code.startsWith("AI_") ? code : "AI_PROVIDER_ERROR");
    const status = code === "AI_RATE_LIMIT" ? 429 : code === "AI_AUTH_ERROR" ? 401 : code === "AI_MODEL_UNAVAILABLE" ? 404 : code === "AI_TIMEOUT" ? 504 : 502;
    res.status(status).json({error:code.startsWith("AI_") ? code : "AI_PROVIDER_ERROR"});
  }
});

router.post("/skills", async (req: Request, res: Response) => {
  const field = read(req.body?.field, 120);
  const title = read(req.body?.title, 120);
  const lang = readLang(req.body?.lang);
  const existing = (Array.isArray(req.body?.existing) ? req.body.existing : []).slice(0,40).map((x:unknown)=>read(x,65)).filter(Boolean);
  if (!field && !title) {res.status(400).json({error:"FIELD_REQUIRED"});return;}
  if (!requireAi(res)) return;
  try {
    const response = await askModel(skillsSystem,skillsPrompt(field,title,existing,lang));
    const skills = parseSuggestedSkills(response,existing);
    if (!skills.length) {console.error("AI skills response did not include parseable suggestions");res.status(502).json({error:"AI_SKILLS_FORMAT"});return;}
    res.json({skills,source:"ai"});
  } catch(error) {
    const code = error instanceof Error ? error.message : "AI_PROVIDER_ERROR";
    console.error("AI skills request failed", code.startsWith("AI_") ? code : "AI_PROVIDER_ERROR");
    const status = code === "AI_RATE_LIMIT" ? 429 : code === "AI_AUTH_ERROR" ? 401 : code === "AI_MODEL_UNAVAILABLE" ? 404 : code === "AI_TIMEOUT" ? 504 : 502;
    res.status(status).json({error:code.startsWith("AI_")?code:"AI_PROVIDER_ERROR"});
  }
});

registerPortfolioReview(router);

registerCareerTools(router);


registerBuilderAssistant(router);
registerInterview(router);
export default router;

