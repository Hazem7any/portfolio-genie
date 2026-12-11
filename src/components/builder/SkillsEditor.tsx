import { useMemo, useState } from "react";
import { suggestSkills } from "../../services/api";
import { getAiErrorMessage } from "../../services/api";
import { cleanSkillCategory, getSkillCategoryOptions, skillCategoryLabel, suggestedSkillCategory } from "../../data/skillCategories";
import "./SkillsEditor.css";

type Skill = { name:string; level:number; category:string };
export default function SkillsEditor({value,onChange,ar,specialty,title}:{value:string;onChange:(s:string)=>void;ar:boolean;specialty?:string;title?:string}) {
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [suggestions,setSuggestions]=useState<{name:string;category:string}[]>([]);
 const skills = useMemo<Skill[]>(()=>value.split(",").map(s=>s.trim()).filter(Boolean).map(s=>{
   const parts=s.split("|").map(t=>t.trim());
   if(parts.length>=3) return {name:parts[0],level:Math.min(100,Math.max(0,Number(parts[1])||0)),category:cleanSkillCategory(parts[2])};
   const m=s.match(/^(.*?)(?:\s*[:|]\s*(\d{1,3})\s*%?)?$/);
   return {name:m?.[1]?.trim()||s,level:m?.[2]?Math.min(100,Math.max(0,+m[2])):70,category:getSkillCategoryOptions(specialty)[0]};
 }),[value]);
 const categoryOptions = getSkillCategoryOptions(specialty, skills.map(s=>s.category));
 const write=(items:Skill[])=>onChange(items.filter(s=>s.name.trim()).map(s=>`${s.name.trim()}|${Math.min(100,Math.max(0,s.level))}|${s.category}`).join(", "));
 const ask = async () => {
   if(!specialty?.trim() && !title?.trim()) {setError(ar?"حدد مجالك أو المسمى الوظيفي أولا":"Choose a field or enter your job title first");return;}
   setBusy(true);setError("");setSuggestions([]);
   try {setSuggestions(await suggestSkills(specialty||"",title||"",skills.map(s=>s.name),ar?"ar":"en"));}
   catch(e){setError(getAiErrorMessage(e,ar?"ar":"en"));}
   finally{setBusy(false);}
 };
 const add = (name:string,category:string) => {
   if(skills.some(s=>s.name.toLocaleLowerCase()===name.toLocaleLowerCase())) return;
   write([...skills,{name,category:suggestedSkillCategory(specialty,category),level:70}]);
   setSuggestions(list=>list.filter(item=>item.name!==name));
 };
 return <div className="skill-editor">
  <div className="skill-editor__head"><div><strong>{ar?"مهاراتك ونسب إتقانك":"Your skills & proficiency"}</strong><p>{ar?"أضف مهاراتك الحقيقية وحدد مستواك بنفسك":"Add your actual skills and set the proficiency yourself"}</p></div><button type="button" onClick={()=>write([...skills,{name:ar?"مهارة جديدة":"New skill",level:70,category:getSkillCategoryOptions(specialty)[0]}])}>+ {ar?"إضافة مهارة":"Add skill"}</button></div>
  <div className="skill-editor__ai"><div><strong>✦ {ar?"اقتراح مهارات بالذكاء الاصطناعي":"AI skill suggestions"}</strong><p>{ar?"اقتراحات حسب مجالك وليست معلومات مؤكدة عن خبرتك اختر ما تتقنه فقط":"Suggestions based on your field not claims about your experience Add only the skills you actually have"}</p></div><button type="button" disabled={busy} onClick={ask}>{busy?(ar?"جاري الاقتراح":"Suggesting..."):(ar?"اقترح مهارات":"Suggest skills with AI")}</button></div>
  {error&&<p className="form-error" role="alert">{error}</p>}
  {suggestions.length>0&&<div className="skill-editor__suggestions" role="group" aria-label={ar?"المهارات المقترحة":"Suggested skills"}>{suggestions.map(item=><button key={item.name} type="button" onClick={()=>add(item.name,item.category)}>+ {item.name}</button>)}</div>}
  <p className="skill-editor__category-help">{ar?"تصنيفات مقترحة حسب مجالك ويمكنك كتابة أي تصنيف آخر والفلاتر تظهر فقط للتصنيفات التي استخدمتها":"Groups adapt to your field You can type any custom group Only groups with skills become portfolio filters"}</p><datalist id="pg-skill-category-suggestions">{categoryOptions.map(cat=><option key={cat} value={cat} label={skillCategoryLabel(cat,ar)}/>)}</datalist>
  {skills.map((skill,i)=><div className="skill-editor__row" key={i}><input aria-label={ar?"اسم المهارة":"Skill name"} placeholder={ar?"اسم المهارة":"Skill name"} value={skill.name} onChange={e=>write(skills.map((s,j)=>j===i?{...s,name:e.target.value}:s))}/><div className="skill-editor__category"><input list="pg-skill-category-suggestions" aria-label={ar?`تصنيف ${skill.name}`:`${skill.name} category`} title={ar?"اكتب تصنيفا يناسب مجالك أو اختر من المقترحات":"Type your own group or pick a suggestion"} placeholder={ar?"تصنيف المهارة":"Skill category"} value={skill.category} onChange={e=>write(skills.map((s,j)=>j===i?{...s,category:cleanSkillCategory(e.target.value)}:s))}/></div><div className="skill-editor__range"><input aria-label={`${skill.name} proficiency`} type="range" min="0" max="100" step="5" value={skill.level} onChange={e=>write(skills.map((s,j)=>j===i?{...s,level:+e.target.value}:s))}/><output>{skill.level}%</output></div><button className="skill-editor__remove" type="button" aria-label={ar?"حذف المهارة":"Remove skill"} onClick={()=>write(skills.filter((_,j)=>j!==i))}>×</button></div>)}
  {!skills.length&&<div className="skill-editor__empty">{ar?"ابدأ بإضافة مهارة أو اطلب اقتراحات تناسب مجالك":"Add your first skill or ask AI for field-specific ideas"}</div>}
 </div>;
}
