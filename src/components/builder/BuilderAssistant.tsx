import {useLang} from "../../context/LangContext";
import type {PortfolioData} from "../../types/portfolio";
import {AssistantContextBridge} from "../GlobalAssistant";
export default function BuilderAssistant({data,step}:{data:PortfolioData;step:number}){
 const {lang}=useLang();const t=(a:string,b:string)=>lang==="ar"?a:b;
 const prompts=[t("كيف أختار التصميم المناسب؟","How do I choose a design?"),t("كيف أكتب عنوانا مهنيا؟","How do I write a headline?"),t("كيف أصف مشاريعي؟","How should I describe my projects?"),t("ماذا أكتب في النبذة؟","What should I write about myself?"),t("ما الذي أراجعه قبل التنزيل؟","What should I review before downloading?")];
 const context=[data.profile.title,data.profile.specialty,data.profile.skills,data.profile.headline,data.about,...data.projects.slice(0,3).map(p=>p.title+" "+p.description)].filter(Boolean).map(v=>String(v).slice(0,300)).join("\n").slice(0,1600);
 return <AssistantContextBridge step={step} context={context} suggestion={prompts[step]??prompts[0]}/>;
}
