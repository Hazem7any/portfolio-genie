import type { PortfolioData, Project } from "../types/portfolio";
import type { Lang } from "../data/text";

export class AiServiceError extends Error {
  constructor(public readonly reason: "offline" | "unconfigured" | "provider" | "invalid" | "rate_limit" | "auth" | "model" | "format") {
    super(reason);
    this.name = "AiServiceError";
  }
}

export function getAiErrorMessage(error: unknown, lang: Lang): string {
  const ar = lang === "ar";
  const reason = error instanceof AiServiceError ? error.reason : "provider";
  if (reason === "offline") return ar ? "تعذر الاتصال بخدمة الذكاء الاصطناعي تحقق من اتصال الإنترنت أو حالة خدمة الموقع" : "Cannot reach the AI service. Check your connection or the site API status.";
  if (reason === "unconfigured") return ar ? "خدمة الذكاء الاصطناعي غير مفعلة أضف مفتاح GEMINI_API_KEY إلى بيئة الخادم" : "AI is not configured. Set GEMINI_API_KEY in the server environment.";
  if (reason === "rate_limit") return ar ? "تم الوصول إلى حد الاستخدام المتاح لخدمة الذكاء الاصطناعي يرجى المحاولة لاحقا" : "The AI provider rate limit has been reached Please try again later";
  if (reason === "auth") return ar ? "تعذر التحقق من مفتاح Gemini يرجى مراجعة إعدادات الخادم" : "Gemini API key is invalid or this project has no access";
  if (reason === "model") return ar ? "نموذج Gemini غير متاح لحسابك اختر نموذجا متاحا من Google AI Studio" : "This Gemini model is unavailable for your account Select an accessible model in AI Studio";
  if (reason === "format") return ar ? "لم نستطع قراءة تنسيق المحتوى من رد Gemini حاولي مرة أخرى" : "Gemini returned content in an unexpected format. Please try again.";
  if (reason === "invalid") return ar ? "تعذر قراءة الرد الوارد من خدمة الذكاء الاصطناعي" : "The AI service returned an invalid response.";
  return ar ? "تعذر توليد المحتوى تحقق من مفتاح الخدمة وسجلات الخادم وحاول مجددا" : "AI generation failed. Check the server logs and provider credentials, then try again.";
}

async function post(url: string, body: object): Promise<string> {
  let response: Response;
  try {
    response = await fetch(url, {method: "POST",headers: { "Content-Type": "application/json" },body: JSON.stringify(body)});
  } catch {
    throw new AiServiceError("offline");
  }
  let json: {text?:unknown;error?:string;source?:string} = {};
  try {json = await response.json();} catch {throw new AiServiceError(response.ok ? "invalid" : "offline");}
  if (!response.ok) {
    if (response.status===503 || json.error==="AI_NOT_CONFIGURED") throw new AiServiceError("unconfigured");
    if (response.status===429 || json.error==="AI_RATE_LIMIT") throw new AiServiceError("rate_limit");
    if (response.status===401 || json.error==="AI_AUTH_ERROR") throw new AiServiceError("auth");
    if (json.error==="AI_MODEL_UNAVAILABLE") throw new AiServiceError("model");
    throw new AiServiceError(response.status===404 ? "offline" : "provider");
  }
  if (json.source!=="ai" || typeof json.text!=="string" || !json.text.trim()) throw new AiServiceError("invalid");
  return json.text;
}

export async function suggestHero(data: PortfolioData, lang: Lang): Promise<{headline: string; intro: string}> {
  const raw = await post("/api/ai/hero", {
    name: data.profile.name,
    field: data.profile.specialty || "",
    title: data.profile.title,
    skills: data.profile.skills,
    projects: data.projects.slice(0, 5).map((project) => ({title: project.title, tech: project.tech, description: project.description.slice(0, 180)})),
    headline: data.profile.headline || "",
    intro: data.profile.intro || "",
    lang,
  });
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { throw new AiServiceError("format"); }
  if (!parsed || typeof parsed !== "object") throw new AiServiceError("format");
  const value = parsed as Record<string, unknown>;
  if (typeof value.headline !== "string" || typeof value.intro !== "string") throw new AiServiceError("format");
  const headline = value.headline.trim();
  const intro = value.intro.trim();
  if (!headline || !intro || headline.length > 150 || intro.length > 350) throw new AiServiceError("format");
  return {headline, intro};
}

export function improveDescription(project: Project, lang: Lang) {
  return post("/api/ai/description", {title:project.title,description:project.description,tech:project.tech,lang});
}

export function suggestAbout(data: PortfolioData, lang: Lang, codingStyle = "", codeSample = "") {
  return post("/api/ai/about", {name:data.profile.name,title:data.profile.title,skills:data.profile.skills,projects:data.projects.map(p=>({title:p.title,tech:p.tech})),codingStyle,codeSample,lang});
}

export async function suggestSkills(field:string,title:string,existing:string[],lang:Lang):Promise<{name:string;category:string}[]> {
  let response:Response;
  try {response=await fetch("/api/ai/skills",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({field,title,existing,lang})});}
  catch {throw new AiServiceError("offline");}
  const json: {source?:string;skills?:unknown;error?:string} = await response.json().catch(()=>({}));
  if(!response.ok) {
    if(response.status===503) throw new AiServiceError("unconfigured");
    if(response.status===429) throw new AiServiceError("rate_limit");
    if(response.status===401) throw new AiServiceError("auth");
    if(json.error==="AI_MODEL_UNAVAILABLE") throw new AiServiceError("model");
    if(json.error==="AI_SKILLS_FORMAT" || json.error==="AI_EMPTY_RESPONSE") throw new AiServiceError("format");
    throw new AiServiceError(response.status===404?"offline":"provider");
  }
  if(json.source!=="ai" || !Array.isArray(json.skills)) throw new AiServiceError("invalid");
  const allowed=["Core","Technical","Creative","Tools"];
  const items = json.skills.filter((v):v is {name:string;category:string}=>typeof v==="object" && v!==null && typeof v.name==="string" && typeof v.category==="string" && v.name.length<=65 && allowed.includes(v.category));
  if(!items.length) throw new AiServiceError("invalid");
  return items;
}
