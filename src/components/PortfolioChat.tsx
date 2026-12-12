import {useEffect,useId,useRef,useState,type FormEvent,type KeyboardEvent} from "react";
import Icon from "./Icon";
import {useLang} from "../context/LangContext";
import "./PortfolioChat.css";
import {normalizeChatMessage,chatHistoryFor,isChatSubmitKey,fitChatPayload,type ChatHistoryEntry} from "../utils/chatInput";

type Message={id:number;role:"user"|"assistant";text:string};
type History=ChatHistoryEntry[];
type Props={mode:"builder";requestBody:()=>Record<string,unknown>;suggestions?:string[]};
export default function PortfolioChat({requestBody,suggestions=[]}:Props){
 const {lang}=useLang(); const t=(ar:string,en:string)=>lang==="ar"?ar:en;
 const [open,setOpen]=useState(false),[draft,setDraft]=useState(""),[messages,setMessages]=useState<Message[]>([]),[busy,setBusy]=useState(false),[failure,setFailure]=useState<{text:string;history:History;code:string}|null>(null);
 const active=useRef<AbortController|null>(null),mounted=useRef(true),sequence=useRef(0),input=useRef<HTMLTextAreaElement>(null),launch=useRef<HTMLButtonElement>(null),log=useRef<HTMLDivElement>(null),stick=useRef(true);const panelId=useId();
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;active.current?.abort();active.current=null;};},[]);
 useEffect(()=>{if(open){stick.current=true;input.current?.focus({preventScroll:true});}},[open]);
 useEffect(()=>{if(open&&stick.current&&log.current)log.current.scrollTop=log.current.scrollHeight;},[open,messages,busy,failure]);
 useEffect(()=>{if(input.current){input.current.style.height="auto";input.current.style.height=Math.min(input.current.scrollHeight,112)+"px";}},[draft,open]);
 function close(){setOpen(false);launch.current?.focus({preventScroll:true});}
 async function send(text:string,previous?:History){
  const question=normalizeChatMessage(text);if(!question||active.current)return;
  const history=previous??chatHistoryFor(messages);const controller=new AbortController();active.current=controller;stick.current=true;
  setBusy(true);setFailure(null);
  if(!previous){const id=++sequence.current;setMessages(old=>[...old,{id,role:"user",text:question}]);setDraft("");}
  const timeout=window.setTimeout(()=>controller.abort(),35000);
  try{
   const payload=fitChatPayload({...requestBody(),lang,question,history});
   const response=await fetch("/api/ai/assistant",{method:"POST",credentials:"same-origin",cache:"no-store",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload),signal:controller.signal});
   const result=await response.json().catch(()=>null);
   if(!response.ok||typeof result?.text!=="string"||!result.text.trim())throw Error(response.status===429?"limit":response.status===403||response.status===404||response.status===503?"unavailable":"failed");
   if(mounted.current&&active.current===controller){const id=++sequence.current;setMessages(old=>[...old,{id,role:"assistant",text:result.text}]);}
  }catch(e){if(mounted.current&&active.current===controller)setFailure({text:question,history,code:e instanceof Error?e.message:"failed"});}
  finally{window.clearTimeout(timeout);if(active.current===controller){active.current=null;if(mounted.current)setBusy(false);}}
 }
 function submit(e:FormEvent){e.preventDefault();void send(draft);}
 function keyDown(e:KeyboardEvent<HTMLTextAreaElement>){if(isChatSubmitKey(e.key,e.shiftKey,e.nativeEvent.isComposing,e.keyCode)){e.preventDefault();void send(draft);}}
 const title=t("مساعد البورتفوليو","Portfolio assistant");
 return <aside className="pg-chat" aria-label={title} onKeyDown={e=>{if(e.key==="Escape"&&open){e.stopPropagation();close();}}}>
 {open&&<section id={panelId} className="pg-chat-panel" aria-label={title}>
  <header className="pg-chat-head"><span className="pg-chat-avatar"><Icon name="sparkles" size={21}/></span><div><strong>{title}</strong><small>{t("مساعد بالذكاء الاصطناعي","AI assistant")}</small></div><button type="button" className="pg-chat-close" onClick={close} aria-label={t("إغلاق المحادثة","Close chat")}><Icon name="close" size={19}/></button></header>
  <div className="pg-chat-log" ref={log} role="log" aria-live="polite" aria-relevant="additions text" tabIndex={0} onScroll={()=>{const el=log.current;if(el)stick.current=el.scrollHeight-el.clientHeight-el.scrollTop<64;}}>
   <div className="pg-chat-message pg-chat-assistant" dir="auto">{t("أهلا! أنا هنا أساعدك تعمل بورتفوليو يعبر عنك. تحب نبدأ بإيه؟","Hi! I can help you build a portfolio that feels like you. What would you like to start with?")}</div>
   {!messages.length&&suggestions.map(s=><button className="pg-chat-suggestion" type="button" key={s} disabled={busy} onClick={()=>{setDraft(s);input.current?.focus();}}>{s}</button>)}
   {messages.map(m=><div key={m.id} className={`pg-chat-message pg-chat-${m.role}`} dir="auto"><span className="pg-chat-sr">{m.role==="user"?t("أنت: ","You: "):t("المساعد: ","Assistant: ")}</span>{m.text}</div>)}
   {busy&&<div className="pg-chat-typing" role="status" aria-label={t("جاري كتابة الرد","Writing a reply")}><i/><i/><i/></div>}
   {failure&&<div className="pg-chat-error" role="alert"><span>{failure.code==="limit"?t("وصلت لحد الاستخدام. حاول لاحقا.","Usage limit reached. Try again later."):failure.code==="unavailable"?t("المساعد غير متاح حاليا.","The assistant is unavailable right now."):t("تعذر إرسال الرد. حاول مرة أخرى.","Couldn't get a reply. Please try again.")}</span><button type="button" disabled={busy} onClick={()=>void send(failure.text,failure.history)}>{t("إعادة المحاولة","Retry")}</button></div>}
  </div>
  <footer className="pg-chat-footer"><form className="pg-chat-composer" onSubmit={submit}><textarea ref={input} rows={1} value={draft} maxLength={700} onChange={e=>setDraft(e.target.value)} onKeyDown={keyDown} placeholder={t("اكتب رسالة…","Type a message…")} aria-label={t("رسالتك","Your message")}/><button type="submit" className="pg-chat-send" disabled={busy||!draft.trim()} aria-label={t("إرسال الرسالة","Send message")}><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5m-7 7 7-7 7 7"/></svg></button></form><small>{t("تستخدم خدمة ذكاء اصطناعي خارجية رسالتك ومقتطفات من محتواك. تجنب البيانات الحساسة.","An external AI service uses your message and short content excerpts. Avoid sensitive information.")}</small></footer>
 </section>}
 <button type="button" ref={launch} className="pg-chat-launch" onClick={()=>open?close():setOpen(true)} aria-expanded={open} aria-controls={open?panelId:undefined} aria-label={open?t("إغلاق المحادثة","Close chat"):title}><Icon name={open?"close":"sparkles"} size={22}/>{!open&&<span>{t("مساعدة","Help")}</span>}</button>
 </aside>;
}
