import { useState } from "react";
import Field from "../Field";
import { useLang } from "../../context/LangContext";
import SkillsEditor from "./SkillsEditor";
import { Profile, Project } from "../../types/portfolio";
import { suggestHero, getAiErrorMessage } from "../../services/api";
import { Text } from "../../data/text";
import { specialties } from "../../data/specialties";

interface ProfileStepProps {
  profile: Profile;
  projects: Project[];
  labels: Text["builder"]["profile"];
  errors: Record<string, string>;
  onChange: (field: keyof Profile, value: string) => void;
  onSkillsEdit?: () => void;
}

export default function ProfileStep({ profile, projects, labels, errors, onChange, onSkillsEdit }: ProfileStepProps) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [cvError, setCvError] = useState("");
  const [heroLoading,setHeroLoading] = useState(false);
  const [heroError,setHeroError] = useState("");
  const [heroIdea,setHeroIdea] = useState<{headline:string;intro:string}|null>(null);
  const askHero = async () => {
    if (heroLoading) return;
    setHeroLoading(true);
    setHeroError("");
    setHeroIdea(null);
    try {
      setHeroIdea(await suggestHero({profile, projects, about:"", theme:"aurora"},lang));
    } catch (error) {
      setHeroError(getAiErrorMessage(error,lang));
    } finally {setHeroLoading(false);}
  };
  const uploadCv = (file?: File) => {
    if (!file) return;
    if ((!file.type.includes("pdf") && !/\.pdf$/i.test(file.name)) || file.size > 2.5 * 1024 * 1024) {
      setCvError(ar ? "يرجى رفع ملف PDF لا يتجاوز حجمه اثنين ونصف ميجابايت" : "Choose a PDF smaller than 2.5 MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCvError("");
        onChange("cvUrl", reader.result.replace(/^data:[^;]*;base64,/, "data:application/pdf;base64,"));
      }
    };
    reader.onerror = () => setCvError(ar ? "تعذر قراءة الملف" : "Could not read the file");
    reader.readAsDataURL(file);
  };
  const photoChange = (file?: File) => {
    if (!file || !file.type.startsWith("image/")) return;
    const picture = new Image();
    picture.onload = () => {
      const max = 640;
      const factor = Math.min(1, max / Math.max(picture.width, picture.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(picture.width * factor);
      canvas.height = Math.round(picture.height * factor);
      const context = canvas.getContext("2d");
      if (!context) return;
      context.drawImage(picture, 0, 0, canvas.width, canvas.height);
      onChange("avatar", canvas.toDataURL("image/jpeg", 0.83));
    };
    const reader = new FileReader();
    reader.onload = () => { if (typeof reader.result === "string") picture.src = reader.result; };
    reader.readAsDataURL(file);
  };
  return (
    <div className="form-grid">
      <div className="full pg-upload">
        <div className="pg-upload__avatar">{profile.avatar ? <img src={profile.avatar} alt=""/> : <svg viewBox="0 0 120 120" width="65" height="65" aria-hidden="true"><circle cx="60" cy="42" r="23" fill="currentColor" opacity=".94"/><path d="M13 114c0-29 19-47 47-47s47 18 47 47" fill="currentColor" opacity=".72"/></svg>}</div>
        <div className="pg-upload__copy">
          <strong>{ar ? "الصورة الشخصية اختيارية" : "Profile photo (optional)"}</strong>
          <p>{ar ? "إذا لم تضف صورة شخصية فستظهر أيقونة مناسبة داخل التصميم النهائي" : "No photo? Your portfolio will display a polished graphic avatar."}</p>
          <div className="pg-upload__actions"><label className="pg-upload__pick">{ar ? "اختر صورة" : "Choose photo"}<input type="file" accept="image/*" onChange={(e) => {photoChange(e.target.files?.[0]);e.currentTarget.value="";}}/></label>
          {profile.avatar && <button type="button" className="pg-upload__remove" onClick={() => onChange("avatar", "")}>{ar ? "إزالة الصورة" : "Remove photo"}</button>}</div>
        </div>
      </div>
      <Field label={labels.name} error={errors.name}>
        <input value={profile.name} onChange={(e) => onChange("name", e.target.value)} />
      </Field>
      <div className="full pg-specialty" data-preview-section="pv-top"><label htmlFor="pg-specialty-select">{ar ? "ما مجالك المهني" : "What is your professional field"}</label><p>{ar ? "اختر تخصصك لتناسبه اقتراحات المهارات ومحتوى البورتفوليو" : "Choose your field to personalize skill ideas and portfolio copy"}</p><select id="pg-specialty-select" value={specialties.some(s=>s.id===profile.specialty) ? profile.specialty : profile.specialty ? "other" : ""} onChange={e=>onChange("specialty",e.target.value)}>{specialties.map(s=><option value={s.id} key={s.id}>{ar?s.ar:s.en}</option>)}</select>{(profile.specialty === "other" || (profile.specialty && !specialties.some(s=>s.id===profile.specialty))) && <input aria-label={ar?"اسم تخصصك":"Your field"} placeholder={ar?"اكتب مجالك المهني":"Type your professional field"} value={profile.specialty==="other"?"":profile.specialty} onChange={e=>onChange("specialty",e.target.value || "other")} />}</div>
      <Field label={labels.title} error={errors.title}>
        <input value={profile.title} onChange={(e) => onChange("title", e.target.value)} />
      </Field>
      <Field label={labels.email} error={errors.email}>
        <input type="email" dir="ltr" value={profile.email} onChange={(e) => onChange("email", e.target.value)} />
      </Field>
      <Field label={labels.github}>
        <input dir="ltr" value={profile.github} onChange={(e) => onChange("github", e.target.value)} />
      </Field>
      <Field label={ar ? "رابط LinkedIn اختياري" : "LinkedIn profile URL (optional)"}>
        <input type="url" dir="ltr" placeholder="https://linkedin.com/in/username" value={profile.linkedin || ""} onChange={e => onChange("linkedin", e.target.value)} />
      </Field>
      <div className="full pg-cv-upload">
        <div className="pg-input-heading"><span className="pg-input-heading__icon">PDF</span><div><strong>{ar ? "السيرة الذاتية" : "Your CV or resume"}</strong><p>{ar ? "ارفع ملف PDF ليظهر زر تنزيله داخل البورتفوليو النهائي" : "Upload a PDF and your visitor will be able to download it from your portfolio"}</p></div></div>
        <div className="pg-cv-upload__row">
          <label className="pg-upload__pick">{ar ? "اختيار ملف PDF" : "Choose a PDF file"}<input type="file" accept="application/pdf,.pdf" onChange={e=>{uploadCv(e.target.files?.[0]);e.currentTarget.value="";}}/></label>
          {profile.cvUrl?.startsWith("data:application/pdf") && <><span className="pg-cv-upload__ready">{ar ? "تم إرفاق السيرة الذاتية" : "CV attached"}</span><button type="button" className="pg-upload__remove" onClick={()=>onChange("cvUrl","")}>{ar ? "إزالة الملف" : "Remove file"}</button></>}
          {profile.cvUrl && !profile.cvUrl.startsWith("data:") && <button type="button" className="pg-upload__remove" onClick={()=>onChange("cvUrl","")}>{ar ? "إزالة رابط السيرة القديم" : "Remove old CV link"}</button>}
        </div>
        {cvError && <p role="alert" className="form-error">{cvError}</p>}
        <small>{ar ? "أقصى حجم للملف اثنان ونصف ميجابايت ليبقى ملف الموقع قابلًا للتنزيل" : "Maximum size 2.5 MB to keep your exported portfolio manageable"}</small>
      </div>
      <Field label={ar ? "رقم واتساب الدولي اختياري" : "WhatsApp number, international format (optional)"}>
        <input dir="ltr" placeholder="201234567890" value={profile.whatsapp || ""} onChange={e => onChange("whatsapp", e.target.value)} />
      </Field>
      <Field label={ar ? "رقم الهاتف للاتصال اختياري" : "Phone number for calls (optional)"}>
        <input type="tel" dir="ltr" placeholder="+201234567890" value={profile.phone || ""} onChange={e => onChange("phone", e.target.value)} />
      </Field>
      <div className="full pg-hero-fields">
        <span className="pg-section-kicker">{ar ? "الواجهة الرئيسية للبورتفوليو" : "PORTFOLIO HERO SECTION"}</span>
        <strong>{ar ? "محتوى الهيرو الشخصي" : "Your portfolio hero"}</strong>
        <p>{ar ? "اكتب الجملة الرئيسية والتعريف القصير بدل النص الافتراضي" : "Write a headline and a short description shown under your job title in the final portfolio."}</p>
        <div className="pg-hero-ai">
          <div className="pg-hero-ai__intro"><strong>{ar ? "اقتراح العنوان والوصف بالذكاء الاصطناعي" : "AI hero writing assistant"}</strong><p>{ar ? "اقتراحات مبنية على مجالك ومهاراتك ومشاريعك ويمكنك تعديلها قبل استخدامها" : "Get ideas based on your field, skills and projects, then edit them before using them."}</p></div>
          <button type="button" className="pg-hero-ai__action" onClick={askHero} disabled={heroLoading || !(profile.title.trim() || profile.specialty?.trim() || profile.skills.trim() || projects.length)}>{heroLoading ? (ar ? "جار إنشاء الاقتراح" : "Generating...") : (ar ? "اقترح العنوان والوصف" : "Suggest headline & description")}</button>
        </div>
        {heroError && <p role="alert" className="form-error">{heroError}</p>}
        {heroIdea && <div className="pg-hero-ai__result" aria-live="polite">
          <strong>{ar ? "اقتراح Gemini" : "Gemini suggestions"}</strong>
          <div><span>{ar ? "العنوان المقترح" : "Suggested headline"}</span><p>{heroIdea.headline}</p><button type="button" onClick={()=>onChange("headline",heroIdea.headline)}>{ar ? "استخدم العنوان" : "Use headline"}</button></div>
          <div><span>{ar ? "الوصف المقترح" : "Suggested description"}</span><p>{heroIdea.intro}</p><button type="button" onClick={()=>onChange("intro",heroIdea.intro)}>{ar ? "استخدم الوصف" : "Use description"}</button></div>
          <button type="button" className="pg-hero-ai__apply" onClick={()=>{onChange("headline",heroIdea.headline);onChange("intro",heroIdea.intro);}}>{ar ? "استخدم الاقتراحين" : "Use both suggestions"}</button>
        </div>}
        <Field label={ar ? "العنوان الرئيسي" : "Hero headline"}>
          <textarea rows={2} maxLength={150} placeholder={ar ? "أصنع تجارب رقمية تفاعلية" : "Crafting interactive and modern web experiences"} value={profile.headline || ""} onChange={e=>onChange("headline",e.target.value)}/>
        </Field>
        <Field label={ar ? "وصف قصير يظهر تحت المسمى الوظيفي" : "Short description below your role"}>
          <textarea rows={3} maxLength={350} placeholder={ar ? "أحول الأفكار إلى منتجات رقمية مميزة" : "I turn ideas into useful, memorable digital products."} value={profile.intro || ""} onChange={e=>onChange("intro",e.target.value)}/>
        </Field>
      </div>
      <div className="full pg-skills-field" data-preview-section="pv-skills"><span className="pg-section-kicker">{ar ? "المهارات" : "SKILLS SECTION"}</span><SkillsEditor value={profile.skills} specialty={profile.specialty} title={profile.title} onChange={value=>{onChange("skills",value);onSkillsEdit?.();}} ar={ar}/></div>
    </div>
  );
}
