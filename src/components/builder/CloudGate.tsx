import { useEffect, useState, type ReactNode } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useLang } from "../../context/LangContext";
import { emptyData } from "../../hooks/usePortfolio";
import { cloudRequest, CloudError, readRecovery, writeRecovery, recoveryKey, type CloudPortfolio, type CloudDraft } from "../../services/cloudPortfolio";
import type { CloudStart } from "./CloudSave";
import "./CloudSave.css";
export default function CloudGate({id,children}:{id:string;children:(start:CloudStart)=>ReactNode}){
  const {user,loading}=useAuth();const {lang}=useLang();const t=(a:string,b:string)=>lang==="ar"?a:b;
  const [remote,setRemote]=useState<CloudDraft|null>(null);const [backup,setBackup]=useState<CloudDraft|null>(null);const [chosen,setChosen]=useState<CloudStart|null>(null);const [failed,setFailed]=useState("");const [attempt,setAttempt]=useState(0);const [recoveryError,setRecoveryError]=useState(false);
  const owner=user?.id;
  useEffect(()=>{if(!owner)return;const controller=new AbortController();let active=true;setRemote(null);setBackup(null);setChosen(null);setFailed("");setRecoveryError(false);
    async function load(){try{if(id!=="new"&&!/^[a-f0-9]{24}$/i.test(id))throw new CloudError(404);const saved=id==="new"?{id:"new",title:"",data:emptyData(),revision:0}:(await cloudRequest<{portfolio:CloudPortfolio}>(`/${id}`,"GET",undefined,controller.signal)).portfolio;
      if(!active)return;if(!saved?.data||saved.id!==id)throw new Error("Invalid portfolio");
      let recovered:CloudDraft|undefined;try{recovered=await readRecovery(recoveryKey(owner!,id));}catch{if(active)setRecoveryError(true);}if(!active)return;setRemote(saved);if(recovered&&recovered.id===id&&recovered.data&&Number.isInteger(recovered.revision)){setBackup(recovered);}else setChosen({record:saved,recovered:false});
    }catch(e){if(active)setFailed(e instanceof CloudError&&e.status===401?"auth":e instanceof CloudError&&e.status===404?"missing":"failed");}}
    void load();return()=>{active=false;controller.abort();};
  },[owner,id,attempt]);
  if(loading)return <main className="pg-cloud-gate" role="status">{t("جاري تحميل الحساب","Loading account...")}</main>;
  if(!user)return <Navigate to="/login" replace/>;
  if(chosen)return <>{children(chosen)}</>;
  const dismiss=async()=>{if(!remote||!owner)return;try{await writeRecovery(recoveryKey(owner,id));setChosen({record:remote,recovered:false});}catch{setRecoveryError(true);}};
  return <main className="pg-cloud-gate"><section className="card"><h2 className="gradient-text">{t("فتح البورتفوليو","Open portfolio")}</h2>{failed?<><p role="alert">{failed==="auth"?t("انتهت الجلسة. سجلي الدخول مرة أخرى.","Session expired. Sign in again."):failed==="missing"?t("العمل غير موجود أو لا تملكين صلاحية فتحه.","Portfolio not found or not accessible."):t("تعذر فتح البورتفوليو.","Could not open the portfolio.")}</p><div className="pg-cloud-actions"><button type="button" className="btn btn-line" onClick={()=>setAttempt(n=>n+1)}>{t("إعادة المحاولة","Retry")}</button>{failed==="auth"&&<Link className="btn btn-main" to="/login">{t("تسجيل الدخول","Sign in")}</Link>}</div></>:remote&&backup?<><p>{t("لديك تعديلات غير محفوظة. هل تريد استكمالها أم فتح آخر نسخة محفوظة؟","You have unsaved changes. Continue editing or open your last saved version.")}</p>{backup.revision!==remote.revision&&<p role="alert">{t("هناك نسخة أحدث محفوظة في حسابك. لن تستبدلها التعديلات السابقة تلقائيا.","A newer version is saved in your account. Continuing earlier edits will not overwrite it automatically.")}</p>}<div className="pg-cloud-actions"><button type="button" className="btn btn-main" onClick={()=>setChosen({record:backup,recovered:true})}>{t("استكمال التعديلات","Continue editing")}</button><button type="button" className="btn btn-line" onClick={()=>{if(window.confirm(t("تجاهل التعديلات غير المحفوظة وفتح النسخة المحفوظة؟","Discard unsaved edits and open the saved version?")))void dismiss();}}>{t("فتح النسخة المحفوظة","Open saved version")}</button></div></>:<p role="status">{t("جاري تحميل البورتفوليو","Loading portfolio...")}</p>}{recoveryError&&<p role="alert">{t("تعذر استعادة تعديلات غير محفوظة على هذا الجهاز.","Unable to recover unsaved edits on this device.")}</p>}<Link className="btn btn-line" to="/dashboard">{t("العودة لأعمالي","Back to my portfolios")}</Link></section></main>;
}
