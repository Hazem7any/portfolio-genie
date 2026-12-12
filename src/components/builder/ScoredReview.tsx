import {useEffect,useRef,useState,type CSSProperties} from "react";
import {useLang} from "../../context/LangContext";
import type {PortfolioData} from "../../types/portfolio";

import "./ScoredReview.css";
type Mode="analyzer"|"jobmatch";
type Requirement={label:string;status:"matched"|"partial"|"unknown";reason:string};
export type ReviewTarget="profile"|"skills"|"projects"|"about"|"experience";
type Improvement={text:string;target:ReviewTarget};
const targets:ReviewTarget[]=["profile","skills","projects","about","experience"];
type Result={score:number;dimensions?:number[];strengths?:string[];improvements?:Improvement[];requirements?:Requirement[]};
const cut=(v:unknown,n:number)=>typeof v==="string"?v.trim().slice(0,n):"";
function content(data:PortfolioData){const p=data.profile;return [cut(p.title,120),cut(p.specialty,100),cut(p.headline,120),cut(p.intro,220),cut(p.skills,450),cut(data.about,500),cut(data.experience,300),...data.projects.slice(0,5).map(x=>[cut(x.title,100),cut(x.tech,100),cut(x.description,200),cut(x.role,80)].filter(Boolean).join(" | ")),...(data.experienceItems||[]).slice(0,4).map(x=>[cut(x.title,80),cut(x.company,80),cut(x.period,60),cut(x.description,150)].filter(Boolean).join(" | "))].filter(Boolean).join("\n").slice(0,4400);}
const percent=(n:unknown):n is number=>typeof n==="number"&&Number.isInteger(n)&&n>=0&&n<=100;
const strings=(v:unknown):v is string[]=>Array.isArray(v)&&v.length<=3&&v.every(x=>typeof x==="string"&&x.length<=180);
function valid(v:unknown,mode:Mode):v is Result {if(!v||typeof v!=="object")return false;const x=v as Result;if(!percent(x.score))return false;return mode==="analyzer"?Array.isArray(x.dimensions)&&x.dimensions.length===4&&x.dimensions.every(percent)&&strings(x.strengths)&&Array.isArray(x.improvements)&&x.improvements.length<=3&&x.improvements.every(i=>i&&typeof i.text==="string"&&i.text.length<=180&&targets.includes(i.target)):Array.isArray(x.requirements)&&x.requirements.length>0&&x.requirements.length<=6&&x.requirements.every(r=>r&&typeof r.label==="string"&&typeof r.reason==="string"&&["matched","partial","unknown"].includes(r.status));}
function Score({score,label}:{score:number;label:string}){const [shown,setShown]=useState(0);useEffect(()=>{if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){setShown(score);return;}let frame=0;const start=performance.now();const tick=(now:number)=>{const p=Math.min(1,(now-start)/650);setShown(Math.round(score*(1-Math.pow(1-p,3))));if(p<1)frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);},[score]);return <div className="pg-score-hero"><div className="pg-score-ring" role="img" aria-label={`${label}: ${score}%`}><svg viewBox="0 0 112 112" aria-hidden="true"><circle cx="56" cy="56" r="48" className="pg-score-track"/><circle cx="56" cy="56" r="48" className="pg-score-arc" pathLength="100" strokeDasharray="100" strokeDashoffset={100-shown}/></svg><strong aria-hidden="true">{shown}<small>%</small></strong></div><div><h3>{label}</h3></div></div>;}
export default function ScoredReview({data,ready,mode,onImprove}:{data:PortfolioData;ready:boolean;mode:Mode;onImprove?:(target:ReviewTarget)=>void}){
 const {lang}=useLang();const t=(a:string,b:string)=>lang==="ar"?a:b;const isJob=mode==="jobmatch";
 const [open,setOpen]=useState(false),[job,setJob]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState(""),[result,setResult]=useState<{value:Result;input:string}|null>(null);const active=useRef<AbortController|null>(null);useEffect(()=>()=>active.current?.abort(),[]);
 const excerpt=content(data);const request=JSON.stringify({lang,content:excerpt,...(isJob?{job:job.trim()}: {})});
 async function run(){if(active.current||!ready||!excerpt||(isJob&&job.trim().length<40))return;if(new Blob([request]).size>19500){setError(t("النص طويل جدا","Input is too long."));return;}const c=new AbortController();active.current=c;setBusy(true);setError("");setResult(null);const timer=window.setTimeout(()=>c.abort(),35000);try{const res=await fetch(`/api/ai/${mode}`,{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:request,signal:c.signal});const json=await res.json().catch(()=>null);if(!res.ok||!valid(json,mode)){setError(res.status===429?t("تم بلوغ حد الاستخدام","Usage limit reached."):t("تعذر الحصول على التقييم حاول مرة أخرى","Unable to score. Try again."));return;}setResult({value:json,input:request});}catch{setError(t("تعذر الاتصال حاول مرة أخرى","Connection failed. Try again."));}finally{clearTimeout(timer);active.current=null;setBusy(false);}}
 const dimensions=[t("وضوح المحتوى","Clarity"),t("المهارات","Skills"),t("المشاريع","Projects"),t("أدلة الخبرة","Evidence")];const r=result?.input===request?result.value:null;
 const targetLabels:Record<ReviewTarget,string>={profile:t("البيانات الشخصية","Profile"),skills:t("المهارات","Skills"),projects:t("المشاريع","Projects"),about:t("النبذة","About"),experience:t("الخبرات","Experience")};
 const statusLabels={matched:t("مطابق","Matched"),partial:t("مطابقة جزئية","Partial match"),unknown:t("غير موثق","Not evidenced")};
 const summary=r? r.score>=80?t("نتيجة قوية","Strong result"):r.score>=60?t("نتيجة جيدة مع فرص للتحسين","Good, with room to improve"):t("توجد نقاط تحتاج تحسين","Room to improve"):"";
 return <section className="card pg-score-card">
  <div className="pg-score-header">
   <div className="pg-score-heading"><span className="pg-score-symbol" aria-hidden="true">{isJob?<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M5 19V5h14v14zM8 15l3-4 3 2 3-5"/></svg>}</span><div><h2 className="gradient-text">{isJob?t("مطابقة الوظيفة","Job match"):t("تقييم البورتفوليو","Portfolio review")}</h2><p>{isJob?t("اكتشف مدى توافق مهاراتك مع الوظيفة","See how your skills fit the role"):t("اعرف نقاط قوتك وكيف تحسن محتواك","Find strengths and improve your content")}</p></div></div>
   <button type="button" className="btn btn-line pg-score-toggle" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{open?t("إخفاء","Close"):isJob?t("مطابقة","Match"):t("تقييم","Review")}</button>
  </div>
  {open&&<div className="pg-score-body">
   {isJob&&<label className="pg-score-job"><span>{t("وصف الوظيفة","Job description")}</span><textarea rows={5} maxLength={2500} value={job} disabled={busy} onChange={e=>setJob(e.target.value)} placeholder={t("الصق متطلبات الوظيفة هنا…","Paste the job requirements here…")}/><span className="pg-score-field-meta"><span>{t("أضف 40 حرفا على الأقل","At least 40 characters")}</span><span>{job.length}/2500</span></span></label>}
   <div className="pg-score-actions"><button type="button" className="btn btn-main" onClick={()=>void run()} disabled={!ready||busy||!excerpt||(isJob&&job.trim().length<40)}>{busy?t("جاري التقييم…","Reviewing…"):isJob?t("احسب المطابقة","Check match"):t("قيّم البورتفوليو","Analyze portfolio")}</button></div>
   <small className="pg-score-disclosure">{t("تقييم تقديري لخدمة ذكاء اصطناعي خارجية باستخدام مقتطفات نصية. تجنب البيانات الحساسة.","AI estimate using text excerpts sent to an external service. Avoid sensitive information.")}</small>
   {busy&&<div className="pg-score-loading" role="status" aria-label={t("جاري التقييم","Reviewing")}/>}
   {error&&<p role="alert" className="pg-score-error">{error}</p>}
   {result&&!r&&<p className="pg-score-disclosure">{t("تم تعديل البيانات، أعد التقييم","Content changed. Run a new review.")}</p>}
   {r&&<div className="pg-score-result" aria-live="polite">
    <div className="pg-score-overview"><Score score={r.score} label={isJob?t("مطابقة المتطلبات","Requirements match"):t("جودة المحتوى","Content score")}/><p className="pg-score-verdict">{summary}</p></div>
    {isJob?<>
      <div className="pg-score-counts">{(["matched","partial","unknown"] as const).map(s=><div key={s} className={s}><strong>{r.requirements?.filter(x=>x.status===s).length||0}</strong><span>{statusLabels[s]}</span></div>)}</div>
      <h3 className="pg-score-section-title">{t("أسباب النتيجة","Why this score?")}</h3><div className="pg-score-reqs">{r.requirements?.map((x,i)=><div key={i} className="pg-score-req"><div className="pg-score-req-title"><strong>{x.label}</strong><span className={`pg-score-status ${x.status}`}>{statusLabels[x.status]}</span></div><p>{x.reason}</p></div>)}</div>
      <details className="pg-score-method"><summary>{t("كيف تحسب النسبة؟","How is the score calculated?")}</summary><p>{t("المتطلبات المطابقة تحسب كاملة، والجزئية بنصف درجة، وغير الموثقة بصفر. ليست احتمالية قبول.","Matched requirements count in full, partial ones count half, and unevidenced ones count zero. Not hiring probability.")}</p></details>
    </>:<>
      <h3 className="pg-score-section-title">{t("تفاصيل التقييم","Score breakdown")}</h3><div className="pg-score-meters">{r.dimensions?.map((n,i)=><div key={i}><div><span>{dimensions[i]}</span><strong>{n}%</strong></div><div className="pg-score-meter" role="meter" aria-label={dimensions[i]} aria-valuemin={0} aria-valuemax={100} aria-valuenow={n}><span style={{"--score-width":`${n}%`} as CSSProperties}/></div></div>)}</div>
      {!!r.strengths?.length&&<div className="pg-score-notes positive"><h3>{t("نقاط القوة","Strengths")}</h3><ul>{r.strengths.map((s,i)=><li key={i}><span aria-hidden="true" className="pg-score-check">✓</span><span>{s}</span></li>)}</ul></div>}
      {!!r.improvements?.length&&<div className="pg-score-notes improve"><h3>{t("تحسينات مقترحة","Suggested improvements")}</h3><ul>{r.improvements.map((s,i)=><li key={i}><span>{s.text}</span>{onImprove&&<button type="button" className="btn btn-line pg-score-fix" onClick={()=>onImprove(s.target)}>{t("تحسين","Improve")} {targetLabels[s.target]} <span aria-hidden="true">{lang==="ar"?"←":"→"}</span></button>}</li>)}</ul></div>}
      <small className="pg-score-disclosure">{t("متوسط أربعة جوانب من المحتوى، وليس تقييما للتصميم.","Average of four content dimensions, not a visual design score.")}</small>
    </>}
   </div>}
  </div>}
 </section>;
}
