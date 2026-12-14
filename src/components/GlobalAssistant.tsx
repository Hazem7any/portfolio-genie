import {createContext,useContext,useEffect,useLayoutEffect,useState,type Dispatch,type SetStateAction,type ReactNode} from "react";
import {useLocation} from "react-router-dom";
import {useAuth} from "../context/AuthContext";
import {useLang} from "../context/LangContext";
import PortfolioChat from "./PortfolioChat";

type PageContext = {scope:string;mode:"builder";step:number;context:string;suggestion:string};
const Registration=createContext<Dispatch<SetStateAction<PageContext|null>>|null>(null);
function scopeFor(path:string,search:string){return path==="/builder"?path+":"+(new URLSearchParams(search).get("cloud")??"local"):path;}
export function AssistantContextBridge({step,context,suggestion}:{step:number;context:string;suggestion:string}){
 const register=useContext(Registration);const {pathname,search}=useLocation();const scope=scopeFor(pathname,search);
 useLayoutEffect(()=>{if(!register)return;const value:PageContext={scope,mode:"builder",step,context,suggestion};register(value);return()=>register(old=>old===value?null:old);},[register,scope,step,context,suggestion]);
 return null;
}
function GlobalAssistant({page}:{page:PageContext|null}){
 const {pathname,search}=useLocation();const {user}=useAuth();const {lang}=useLang();
 const [policy,setPolicy]=useState<{assistant:boolean}|null>(null);
 useEffect(()=>{let stopped=false;let controller:AbortController|undefined;let timeout:number|undefined;
  async function refresh(){controller?.abort();window.clearTimeout(timeout);const c=new AbortController();controller=c;timeout=window.setTimeout(()=>c.abort(),5000);
   try{const r=await fetch("/api/platform",{credentials:"omit",cache:"no-store",signal:c.signal});if(!r.ok)throw Error();const d=await r.json();if(stopped||c.signal.aborted)return;if(typeof d.aiEnabled!=="boolean"||typeof d.ai?.assistant!=="boolean")return;setPolicy({assistant:d.aiEnabled&&!d.maintenance&&d.ai.assistant});}catch{/* retain last confirmed policy; the API enforces access */}finally{if(controller===c)window.clearTimeout(timeout);}}
  void refresh();const interval=window.setInterval(refresh,30000);window.addEventListener("focus",refresh);
  return()=>{stopped=true;controller?.abort();window.clearTimeout(timeout);window.clearInterval(interval);window.removeEventListener("focus",refresh);};
 },[pathname]);
 const scope=scopeFor(pathname,search);const current=page?.scope===scope?page:null;
 const identity=user?.id??"guest";
 // Reset conversation when switching accounts, private drafts.
 if(policy?.assistant===false)return null;
 const editing=pathname==="/builder";
 const builder=current?.mode==="builder"&&editing?current:null;
 const suggestion=builder?.suggestion??(lang==="ar"?"كيف أبدأ في إنشاء بورتفوليو؟":"How do I get started with my portfolio?");
 const label=pathname==="/"?"Home":pathname==="/builder"?"Portfolio builder":pathname==="/admin"?"Admin settings":pathname==="/dashboard"?"My portfolios":pathname==="/login"||pathname==="/register"?"Account access":"Website help";
 return <PortfolioChat key={`assistant:${identity}:${editing?scope:"site"}`} mode="builder" suggestions={[suggestion]} requestBody={()=>{if(policy?.assistant!==true)throw Error("unavailable");return {step:builder?.step??0,context:builder?.context??`Current page: ${label}. General help with Portfolio Genie; no private account information is included.`};}}/>;
}
export default function GlobalAssistantProvider({children}:{children:ReactNode}){
 const [page,setPage]=useState<PageContext|null>(null);
 const {pathname}=useLocation();
 return <Registration.Provider value={setPage}>{children}{!/^\/admin\/?$/i.test(pathname)&&<GlobalAssistant page={page}/>} </Registration.Provider>;
}
