import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useLang } from "../../context/LangContext";
import type { PortfolioData } from "../../types/portfolio";
import { cloudRequest, CloudError, recoveryKey, writeRecovery, type CloudPortfolio, type CloudDraft } from "../../services/cloudPortfolio";
import "./CloudSave.css";
export interface CloudStart { record: CloudDraft; recovered: boolean; }
export default function CloudSave({data, ready, start}: {data:PortfolioData;ready:boolean;start?:CloudStart}) {
  const {user,loading}=useAuth(); const {lang}=useLang(); const ar=lang==="ar"; const t=(a:string,b:string)=>ar?a:b;
  const [record,setRecord]=useState<CloudDraft|undefined>(start?.record);
  const [title,setTitle]=useState(start?.record.title||"");
  const [saved,setSaved]=useState<{data:PortfolioData;title:string}|null>(start&&!start.recovered?{data:start.record.data,title:start.record.title}:null);
  const [busy,setBusy]=useState(false); const [message,setMessage]=useState(""); const [error,setError]=useState(""); const [conflict,setConflict]=useState(false);const [backupError,setBackupError]=useState(false);
  const [autoSync,setAutoSync]=useState(false);
  const [online,setOnline]=useState(()=>navigator.onLine);
  const savingLock=useRef(false);
  useEffect(()=>{const refresh=()=>setOnline(navigator.onLine);window.addEventListener("online",refresh);window.addEventListener("offline",refresh);return()=>{window.removeEventListener("online",refresh);window.removeEventListener("offline",refresh);};},[]);
  const active=useRef(true); useEffect(()=>{active.current=true;return()=>{active.current=false;};},[]);
  const dirty=!!(start||record)&&(!saved||saved.data!==data||saved.title!==title);
  const owner=user?.id;
  const latest=useRef({data,title});latest.current={data,title};
  useEffect(()=>{
    if(!start||!owner||!record||!dirty)return;
    let current=true;void writeRecovery(recoveryKey(owner,record.id),{id:record.id,revision:record.revision,title,data}).then(()=>{if(current)setBackupError(false);}).catch(()=>{if(current)setBackupError(true);});return()=>{current=false;};
  },[start,owner,record,dirty,title,data]);
  useEffect(()=>{if(!dirty)return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue="";};window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn);},[dirty]);
  async function save(copy=false){
    if(savingLock.current||busy||!owner||!ready||!title.trim()||!navigator.onLine||(!copy&&conflict))return;
    savingLock.current=true;
    const snapshot={title:title.trim(),data};const previous=record;const create=copy||!previous||previous.id==="new";
    setBusy(true);setError("");setMessage("");
    try{
      const body=create?snapshot:{...snapshot,revision:previous!.revision};
      const bytes=new Blob([JSON.stringify(body)]).size;
      if(bytes>10*1024*1024)throw new CloudError(413);
      const result=await cloudRequest<{portfolio:CloudPortfolio}>(create?"":`/${previous!.id}`,create?"POST":"PUT",body);
      if(!active.current)return;
      if(!result.portfolio?.id||!Number.isInteger(result.portfolio.revision))throw new Error("Invalid response");
      if(start){
        const current=latest.current;
        try {
          if(current.data!==snapshot.data||current.title.trim()!==snapshot.title) await writeRecovery(recoveryKey(owner,result.portfolio.id),{id:result.portfolio.id,revision:result.portfolio.revision,title:current.title,data:current.data});
          else await writeRecovery(recoveryKey(owner,result.portfolio.id));
          if(previous&&previous.id!==result.portfolio.id)await writeRecovery(recoveryKey(owner,previous.id));
        } catch {if(active.current)setBackupError(true);}
        if(!active.current)return;
        setRecord(result.portfolio);setConflict(false);setSaved(snapshot);
        if(title===snapshot.title||title.trim()===snapshot.title)setTitle(snapshot.title);
      }
      if(!start){setRecord(result.portfolio);setSaved(snapshot);setConflict(false);}
      setMessage(create?"created":"saved");
    }catch(e){if(!active.current)return;setAutoSync(false); if(e instanceof CloudError){if(e.status===409){setConflict(true);setError("conflict");}else if(e.status===413)setError("large");else if(e.status===401)setError("auth");else if(e.status===503)setError("disabled");else if(e.status===404){setConflict(true);setError("missing");}else if(e.status===400)setError("validation");else setError("failed");}else setError("failed");}
    finally{savingLock.current=false;if(active.current)setBusy(false);}
  }
  // Opt-in, only for an existing cloud editor; never create a record automatically.
  const eligible=!!start&&!!owner&&!!record&&record.id!=="new"&&record.id===start.record.id;
  useEffect(()=>{
    if(!eligible||!autoSync||!online||!dirty||!ready||busy||conflict||error||!title.trim())return;
    const timer=window.setTimeout(()=>{void save();},4000);
    return()=>window.clearTimeout(timer);
  },[eligible,autoSync,online,dirty,ready,busy,conflict,error,title,data,record?.revision,owner]);
  function exportBackup(){const url=URL.createObjectURL(new Blob([JSON.stringify({title,data,revision:record?.revision},null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="portfolio-recovery.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  const errors:Record<string,string>={conflict:t("هناك نسخة أحدث محفوظة. احفظ عملك كنسخة جديدة.","A newer version exists. Save your work as a new copy."),large:t("الملفات كبيرة جدا للحفظ. قلل حجم الصور أو الملفات وحاول مجددا.","Files are too large to save. Reduce their size and try again."),auth:t("انتهت الجلسة. سجلي الدخول مرة أخرى في تبويب آخر أو احفظي نسخة احتياطية.","Session expired. Sign in again in another tab or export a backup."),disabled:t("الحفظ غير متاح حاليا.","Saving is currently unavailable."),missing:t("البورتفوليو غير موجود. يمكنك حفظ نسخة جديدة.","Portfolio no longer exists. You can save a new copy."),validation:t("البيانات غير مقبولة من السيرفر. لم يتم حذف مسودتك.","The server rejected this data. Your draft was not deleted."),failed:t("تعذر تأكيد الحفظ. راجعي الداشبورد قبل إعادة المحاولة لتجنب تكرار النسخ.","Could not confirm saving. Check the dashboard before retrying to avoid duplicates.")};
  if(loading&&!start)return null;
  return <section className="card pg-cloud-save" aria-label={t("الحفظ السحابي","Cloud storage")}>
    <div><strong>{start?t("حفظ عملك","Save your work"):t("احفظ البورتفوليو","Save your portfolio")}</strong><p>{start?t("احفظ تعديلاتك أو فعّل الحفظ التلقائي.","Save your changes or turn on auto-save."):t("احفظ البورتفوليو في حسابك لتعود إليه لاحقا. التنزيل متاح بدون حساب.","Save to your account to continue later. You can download without an account.")}</p></div>
    {user?<><label className="pg-cloud-title"><span>{t("اسم البورتفوليو","Portfolio title")}</span><input value={title} onChange={e=>{setTitle(e.target.value);setMessage("");}} maxLength={120} disabled={busy} placeholder={t("اسم العمل","Portfolio name")}/></label><div className="pg-cloud-actions">
    <button type="button" className="btn btn-main" disabled={!online||busy||!ready||!title.trim()||conflict||(!!start&&record?.id!=="new"&&!dirty&&!!saved)} onClick={()=>void save()}>{busy?t("جاري الحفظ","Saving..."):record&&record.id!=="new"?t("حفظ التعديلات","Save changes"):t("حفظ على الحساب","Save to account")}</button>
    {start&&record?.id!=="new"&&<button type="button" className="btn btn-line" disabled={!online||busy||!ready||!title.trim()} onClick={()=>void save(true)}>{t("حفظ كنسخة جديدة","Save as new copy")}</button>}
    <Link className="btn btn-line" to="/dashboard">{t("أعمالي","My portfolios")}</Link></div></>:<Link className="btn btn-line" to="/login">{t("سجل الدخول للحفظ","Sign in to save")}</Link>}
    {eligible&&<label className="pg-auto-sync"><input type="checkbox" checked={autoSync} disabled={conflict} onChange={e=>{if(e.target.checked)setError("");setAutoSync(e.target.checked);}}/>{t("حفظ التعديلات تلقائيا","Save changes automatically")}</label>}
    {!online&&<p role="status">{t("أنت غير متصل بالإنترنت. الحفظ في الحساب متوقف مؤقتا.","You are offline. Saving to your account is paused.")}</p>}
    {start&&<div className="pg-cloud-actions"><span role="status">{dirty||record?.id==="new"?t("تعديلات غير محفوظة","Unsaved changes"):t("تم الحفظ","Saved")}</span><button type="button" className="btn btn-line" onClick={exportBackup}>{t("تنزيل نسخة احتياطية","Download backup")}</button></div>}
    {backupError&&<p role="alert">{t("تعذر حفظ نسخة احتياطية. نزل نسخة قبل المغادرة.","Unable to save a backup. Download a copy before leaving.")}</p>}
    {error&&<p role="alert" className="pg-cloud-error">{errors[error]}</p>}
    {message&&!error&&<p role="status">{message==="created"?t("تم حفظ البورتفوليو في حسابك","Saved to your account"):t("تم حفظ التعديلات","Changes saved")}</p>}
  </section>;
}
