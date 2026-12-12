import { useState } from "react";
import Field from "../Field";
import Icon from "../Icon";
import { PortfolioData, ExperienceEntry } from "../../types/portfolio";
import { Lang, Text } from "../../data/text";
import { suggestAbout, getAiErrorMessage } from "../../services/api";

interface AboutStepProps {
  data: PortfolioData;
  labels: Text["builder"]["about"];
  errorText: Text["builder"]["errors"];
  error?: string;
  lang: Lang;
  onChange: (value: string) => void;
  onExperienceAdd: () => void;
  onExperienceRemove: (id: string) => void;
  onExperienceChange: (id: string, field: keyof ExperienceEntry, value: string) => void;
}

export default function AboutStep({ data, labels, error, lang, onChange, onExperienceAdd, onExperienceRemove, onExperienceChange }: AboutStepProps) {
  const [busy, setBusy] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiSuggestion, setAiSuggestion] = useState("");
  const [codingStyle, setCodingStyle] = useState("");
  const [codeSample, setCodeSample] = useState("");

  const suggest = async () => {
    setBusy(true);
    setAiError("");
    try {
      // Suggestions are never inserted automatically: preserve the writer's content.
      setAiSuggestion(await suggestAbout(data, lang, codingStyle, codeSample));
    } catch (error) {
      setAiError(getAiErrorMessage(error,lang));
    }
    setBusy(false);
  };

  return (
    <div>
      <div data-preview-section="pv-about"><Field label={labels.label} hint={labels.hint} error={error}>
        <textarea rows={8} value={data.about} onChange={(e) => onChange(e.target.value)} />
      </Field>
      </div>
      <div className="pg-about-ai">
      <div className="full" style={{ marginTop: 12 }}>
        <Field label={lang === "ar" ? "أسلوبك في كتابة الكود (اختياري)" : "Your coding style (optional)"}
          hint={lang === "ar" ? "اكتبي وصفًا حقيقيًا لأسلوبك مثل إعادة استخدام المكونات أو الاختبارات. ويمكنك إضافة عينة كود أدناه لتحليلها" : "Describe real habits, e.g. reusable components or tests. You may also provide a code sample below."}>
          <textarea rows={2} maxLength={400} value={codingStyle} onChange={e => setCodingStyle(e.target.value)} />
        </Field>
      </div>
      <details className="full" style={{ marginBottom: 12 }}>
        <summary style={{ cursor: "pointer", fontSize: 13, fontWeight: 700 }}>{lang === "ar" ? "تحليل عينة من الكود (اختياري)" : "Analyze a code sample (optional)"}</summary>
        <Field label={lang === "ar" ? "عينة من كودك" : "Your code sample"}
          hint={lang === "ar" ? "أضف مقتطفا غير حساس من كودك فقط سيرسل إلى خدمة الذكاء الاصطناعي عند طلب الاقتراح ولا تضف مفاتيح أو كلمات مرور" : "Paste a short, non-sensitive excerpt of your own code. It is sent to the AI provider only when you request a suggestion. Never include keys or passwords."}>
          <textarea rows={4} maxLength={2400} value={codeSample} onChange={e => setCodeSample(e.target.value)} spellCheck={false} />
        </Field>
      </details>
      <button type="button" className="ai-button" disabled={busy} onClick={suggest}>
        <Icon name="sparkles" size={16} />
        {busy ? labels.writing : labels.suggest}
      </button>
      {aiError && <p className="form-error" role="alert">{aiError}</p>}
      {aiSuggestion && <div className="pg-experience-builder__card" role="status" style={{ marginTop: 12 }}>
        <strong>{lang === "ar" ? "اقتراح من الذكاء الاصطناعي — راجعيه قبل تطبيقه" : "AI suggestion — review before applying"}</strong>
        <p style={{ whiteSpace: "pre-wrap" }}>{aiSuggestion}</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" className="btn btn-main" onClick={() => { onChange(aiSuggestion); setAiSuggestion(""); }}>
            {lang === "ar" ? "استخدمي الاقتراح" : "Use suggestion"}
          </button>
          <button type="button" className="btn btn-line" onClick={() => setAiSuggestion("")}>
            {lang === "ar" ? "تجاهل" : "Discard"}
          </button>
        </div>
      </div>}
      </div>
      <div className="pg-experience-builder" data-preview-section="pv-experience">
        <div className="pg-experience-builder__head"><strong>{lang === "ar" ? "الخبرات اختيارية" : "Experience (optional)"}</strong><button type="button" className="btn btn-line" onClick={onExperienceAdd}>+ {lang === "ar" ? "أضف خبرة" : "Add experience"}</button></div>
        {(data.experienceItems || []).map((item, i) => <div className="pg-experience-builder__card" key={item.id}>
          <div className="pg-experience-builder__title"><strong>{lang === "ar" ? "الخبرة" : "Experience"} {i+1}</strong><button className="link-button" type="button" onClick={() => onExperienceRemove(item.id)}>{lang === "ar" ? "حذف" : "Remove"}</button></div>
          <div className="form-grid">
            <Field label={lang === "ar" ? "المسمى الوظيفي" : "Job title"}><input value={item.title} onChange={e => onExperienceChange(item.id,"title",e.target.value)} /></Field>
            <Field label={lang === "ar" ? "الشركة أو المؤسسة" : "Company / Organization"}><input value={item.company} onChange={e => onExperienceChange(item.id,"company",e.target.value)} /></Field>
            <div className="full"><Field label={lang === "ar" ? "الفترة" : "Period"}><input value={item.period} placeholder="2024 – Present" onChange={e => onExperienceChange(item.id,"period",e.target.value)} /></Field></div>
            <div className="full"><Field label={lang === "ar" ? "الإنجازات (كل نقطة في سطر)" : "Achievements (one per line)"}><textarea rows={4} value={item.description} onChange={e => onExperienceChange(item.id,"description",e.target.value)} /></Field></div>
          </div>
        </div>)}
        {(data.experienceItems || []).length === 0 && <p className="pg-experience-builder__empty">{lang === "ar" ? "أضف خبراتك لتظهر ضمن الخط الزمني في البورتفوليو" : "Add your roles to populate the portfolio's experience timeline."}</p>}
      </div>
    </div>
  );
}
