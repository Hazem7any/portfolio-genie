import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLang } from "../context/LangContext";
import { cloudRequest, CloudError, type CloudPortfolio } from "../services/cloudPortfolio";
import "./PortfolioHistory.css";

type Version = { id: string; title: string; sourceRevision: number; sourceUpdatedAt: string; createdAt: string };
export default function PortfolioHistory({id,onChanged}:{id:string;onChanged:()=>void}){
  const {lang}=useLang();const t=(a:string,b:string)=>lang==="ar"?a:b;
  const [open,setOpen]=useState(false);const [versions,setVersions]=useState<Version[]>([]);
  const [loading,setLoading]=useState(false);const [busy,setBusy]=useState(false);const [error,setError]=useState("");const [created,setCreated]=useState("");
  const lock=useRef(false);
  useEffect(()=>{if(!open)return;const controller=new AbortController();setLoading(true);setError("");setVersions([]);
    cloudRequest<{versions:Version[]}>(`/${id}/versions`,"GET",undefined,controller.signal).then(r=>{if(!controller.signal.aborted){if(!Array.isArray(r.versions))throw Error("Invalid response");setVersions(r.versions);}}).catch(()=>{if(!controller.signal.aborted)setError("load");}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return()=>controller.abort();
  },[id,open]);
  async function restore(v:Version){if(lock.current)return;if(!window.confirm(t("حفظ هذه النسخة كعمل جديد مستقل؟ لن يتم تغيير العمل الحالي.","Restore this version as a separate new portfolio? The current portfolio will not change.")))return;
    lock.current=true;setBusy(true);setError("");setCreated("");
    try {const r=await cloudRequest<{portfolio:CloudPortfolio}>(`/${id}/versions/${v.id}`);const body={title:(v.title.slice(0,94)+t(" - نسخة مستعادة"," - restored copy")).slice(0,120),data:r.portfolio.data};
      const result=await cloudRequest<{portfolio:CloudPortfolio}>("","POST",body);if(!result.portfolio?.id)throw Error("Invalid response");setCreated(result.portfolio.id);
    }catch(e){setError(e instanceof CloudError&&e.status===503?"disabled":"restore");}finally{lock.current=false;setBusy(false);}
  }
  return <section className="pg-version-history">
    <button type="button" className="btn btn-line" aria-expanded={open} disabled={busy} onClick={()=>setOpen(v=>!v)}>{open?t("إغلاق سجل النسخ","Close version history"):t("سجل النسخ","Version history")}</button>
    {open&&<div className="pg-version-list"><p>{t("حتى 5 نسخ سابقة ضمن حد 20 ميجابايت لكل عمل. الاستعادة تنشئ نسخة مستقلة.","Up to 5 previous versions within 20 MiB per portfolio. Restore creates a separate copy.")}</p>
      {loading?<p role="status">{t("جاري التحميل","Loading...")}</p>:!error&&!versions.length?<p>{t("لا توجد نسخ سابقة بعد. يبدأ السجل من الحفظ التالي.","No previous versions yet. History starts with the next save.")}</p>:versions.map(v=><div className="pg-version-row" key={v.id}><div><strong>{t("نسخة","Revision")} {v.sourceRevision}</strong><small>{new Date(v.sourceUpdatedAt).toLocaleString(lang==="ar"?"ar-EG":"en-US")}</small></div><button type="button" className="btn btn-line" disabled={busy} onClick={()=>void restore(v)}>{t("استعادة كنسخة","Restore copy")}</button></div>)}
      {error&&<p role="alert">{error==="load"?t("تعذر تحميل السجل. أغلقيه وافتحيه مجددا.","Could not load history. Close and reopen it to retry."):error==="disabled"?t("الحفظ السحابي غير متاح حاليا.","Cloud writing is unavailable."):t("تعذر تأكيد الاستعادة. حدثي قائمة أعمالك قبل المحاولة مجددا.","Could not confirm restoration. Refresh your portfolios before retrying.")}</p>}
      {created&&<div role="status"><p>{t("تم حفظ نسخة مستعادة مستقلة.","Restored as a separate portfolio.")}</p><div className="pg-dashboard-cloud-actions"><Link className="btn btn-main" to={`/builder?cloud=${created}`}>{t("فتح النسخة","Open copy")}</Link><button className="btn btn-line" type="button" onClick={onChanged}>{t("تحديث أعمالي","Refresh portfolios")}</button></div></div>}
    </div>}
  </section>;
}
