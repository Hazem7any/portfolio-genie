import "./DashboardActionsExperience.css";
import PortfolioHistory from "./PortfolioHistory";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useLang } from "../context/LangContext";
import { useAuth } from "../context/AuthContext";
import { cloudRequest, CloudError, readRecovery, recoveryKey } from "../services/cloudPortfolio";
import "./builder/CloudSave.css";
export default function DashboardPortfolioActions({id,title,onDeleted}:{id:string;title:string;onDeleted:()=>void}){
  const {lang}=useLang();const {user}=useAuth();const t=(a:string,b:string)=>lang==="ar"?a:b;const [busy,setBusy]=useState(false);const [error,setError]=useState("");
  async function remove(){if(busy||!user)return;setBusy(true);setError("");try{
    const backup=await readRecovery(recoveryKey(user.id,id)).catch(()=>undefined);
    if(backup){setError(t("استكملي أو احذفي مسودة الاستعادة من المحرر أولا.","Recover or discard the unsaved local draft in the editor first."));return;}
    if(!window.confirm(t(`حذف ${title} نهائيا من الحساب؟ المسودة المحلية الأصلية لن تحذف.`,`Permanently delete ${title} from your account? The original local draft will not be deleted.`)))return;
    await cloudRequest(`/${id}`,"DELETE");onDeleted();
  }catch(e){setError(e instanceof CloudError&&e.status===503?t("الحذف غير متاح حاليا.","Deletion is currently unavailable."):t("تعذر تأكيد الحذف. حدثي القائمة قبل إعادة المحاولة.","Could not confirm deletion. Refresh the list before retrying."));}finally{setBusy(false);}}
  return <><div className="pg-dashboard-cloud-actions"><Link className="btn btn-main" to={`/builder?cloud=${id}`}>{t("تعديل","Edit")}</Link><button type="button" className="btn btn-line" disabled={busy} onClick={()=>void remove()}>{busy?t("جاري الحذف","Deleting..."):t("حذف","Delete")}</button></div><details className="pg-portfolio-extra"><summary>{t("النسخ السابقة","Previous versions")}</summary><PortfolioHistory id={id} onChanged={onDeleted}/></details>{error&&<p role="alert">{error}</p>}</>;
}
