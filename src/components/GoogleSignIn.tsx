import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LangContext";
import { useTheme } from "../context/ThemeContext";
import { authRequest, AuthError } from "../services/auth";
import "./GoogleSignIn.css";

type GoogleId = { initialize: (options:{client_id:string;nonce:string;callback:(r:{credential?:string})=>void;auto_select:boolean;ux_mode:"popup"})=>void; renderButton:(el:HTMLElement,options:{theme:string;size:string;type:string;text:string;shape:string;locale:string;width:number})=>void };
const getGoogle = () => (window as unknown as {google?:{accounts?:{id?:GoogleId}}}).google?.accounts?.id;
let scriptPromise:Promise<GoogleId>|undefined;
function loadGoogle():Promise<GoogleId> {
  const existing = getGoogle(); if(existing) return Promise.resolve(existing);
  if(scriptPromise) return scriptPromise;
  scriptPromise = new Promise<GoogleId>((resolve,reject)=>{
    const s=document.createElement("script"); s.src="https://accounts.google.com/gsi/client"; s.async=true;
    const timer=window.setTimeout(()=>{s.remove();reject(new Error("GOOGLE_LOAD"));},15000);
    s.onload=()=>{window.clearTimeout(timer);const api=getGoogle(); if(api)resolve(api);else reject(new Error("GOOGLE_LOAD"));};
    s.onerror=()=>{window.clearTimeout(timer);s.remove();reject(new Error("GOOGLE_LOAD"));};
    document.head.appendChild(s);
  }).catch(e=>{scriptPromise=undefined;throw e;});
  return scriptPromise;
}
type Config={clientId:string;nonce:string};
async function config():Promise<Config>{
  const r=await fetch("/api/auth/google/config",{credentials:"same-origin",cache:"no-store"});
  if(!r.ok)throw new Error("GOOGLE_CONFIG");
  const d=await r.json() as Config; if(!d.clientId||!d.nonce)throw new Error("GOOGLE_CONFIG");return d;
}
export default function GoogleSignIn({disabled=false,onBusy}:{disabled?:boolean;onBusy:(value:boolean)=>void}){
  const {lang}=useLang();const ar=lang==="ar";const {theme}=useTheme();const {setUser}=useAuth();const navigate=useNavigate();
  const host=useRef<HTMLDivElement>(null);const request=useRef<Promise<Config>|null>(null);const lock=useRef(false);const disabledRef=useRef(disabled);disabledRef.current=disabled;
  const live=useRef(false);const [retry,setRetry]=useState(0);const [busy,setBusy]=useState(false);const [status,setStatus]=useState<"loading"|"ready"|"error"|"password"|"registration"|"unsupported">("loading");
  useEffect(()=>{live.current=true;return()=>{live.current=false;};},[]);
  useEffect(()=>{
    let active=true;let observer:ResizeObserver|undefined;setStatus("loading");
    request.current ||= config();
    Promise.all([request.current,loadGoogle()]).then(([c,api])=>{
      if(!active||!host.current)return;
      api.initialize({client_id:c.clientId,nonce:c.nonce,auto_select:false,ux_mode:"popup",callback:async ({credential})=>{
        if(!live.current||!active||lock.current||disabledRef.current||!credential)return;
        lock.current=true;setBusy(true);onBusy(true);
        try{
          const result=await authRequest("google","POST",{credential});
          if(!result.user)throw new Error("GOOGLE_RESPONSE");
          if(live.current){setUser(result.user);navigate(result.user.role==="admin"?"/admin":"/dashboard",{replace:true});}
        }catch(e){if(live.current){const code=e instanceof AuthError?e.code:undefined;setStatus(code==="GOOGLE_USE_PASSWORD"?"password":code==="REGISTRATION_DISABLED"?"registration":code==="GOOGLE_EMAIL_UNSUPPORTED"?"unsupported":"error");}}
        finally{lock.current=false;if(live.current){setBusy(false);onBusy(false);}}
      }});
      let lastWidth=0;const render=()=>{if(!active||!host.current)return;const el=host.current;const width=Math.min(260,Math.floor(el.clientWidth));if(width<100||width===lastWidth)return;lastWidth=width;el.replaceChildren();api.renderButton(el,{theme:theme==="dark"?"filled_black":"outline",size:"large",type:"standard",text:"continue_with",shape:"pill",locale:lang,width});};
      render(); if(typeof ResizeObserver!=="undefined"){observer=new ResizeObserver(render);observer.observe(host.current);}setStatus("ready");
    }).catch(()=>{if(active)setStatus("error");});
    return()=>{active=false;observer?.disconnect();};
  },[retry,theme,lang,navigate,setUser,onBusy]);
  const failed=status!=="ready"&&status!=="loading";
  return <div className="pg-google-auth">
    <div className="pg-google-host" ref={host} style={{visibility:status==="ready"?"visible":"hidden",height:status==="ready"?undefined:0,pointerEvents:disabled||busy?"none":undefined,opacity:disabled||busy?0.6:1}} />
    {busy&&<p role="status">{ar?"جار تسجيل الدخول...":"Signing in..."}</p>}
    {status==="loading"&&<p role="status">{ar?"جار تجهيز تسجيل الدخول باستخدام Google...":"Loading Google sign-in..."}</p>}
    {failed&&<div className="pg-google-message" role="alert"><p>{status==="password"?(ar?"استخدم البريد وكلمة المرور لحسابك الحالي.":"Use email and password for your existing account."):status==="registration"?(ar?"إنشاء الحسابات غير متاح حاليا.":"Registration is temporarily unavailable."):status==="unsupported"?(ar?"استخدم التسجيل بالبريد وكلمة المرور لهذا العنوان.":"Use email and password for this address."):(ar?"تعذر تسجيل الدخول باستخدام Google.":"Google sign-in is unavailable.")}</p><button type="button" className="btn btn-line" disabled={busy||disabled} onClick={()=>{request.current=null;setRetry(v=>v+1);}}>{ar?"إعادة المحاولة":"Try again"}</button></div>}
    <div className="pg-google-divider"><span>{ar?"أو بالبريد الإلكتروني":"or with email"}</span></div>
  </div>;
}
