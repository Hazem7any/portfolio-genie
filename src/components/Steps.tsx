import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLang } from "../context/LangContext";
import "./Steps.css";

const STEPS_COUNT = 3;

function StepVisual({ index, active, ar }: { index: number; active: boolean; ar: boolean }) {
  if (index === 1) {
    return (
      <div className="ps-visual ps-visual--form" aria-hidden="true">
        <div className="ps-window-head"><span className="ps-window-dots"><i/><i/><i/></span><span>{ar ? "ملفك الشخصي" : "Your profile"}</span><span>02 / 03</span></div>
        <div className="ps-form-grid">
          <div className="ps-form-avatar">S</div>
          <div className="ps-form-lines"><span className="ps-form-label">{ar ? "الاسم" : "Name"}</span><strong>{ar ? "سارة أحمد" : "Sara Ahmed"}</strong><span className="ps-line-skeleton"/></div>
          <div className="ps-form-field"><small>{ar ? "المسمى الوظيفي" : "Your role"}</small><span>{ar ? "مطورة واجهات" : "Frontend developer"}</span></div>
          <div className="ps-form-field ps-form-field--glow"><small>{ar ? "المشروع" : "Project"}</small><span>{ar ? "تطبيق لإدارة المهام" : "Task management app"}</span><b className="ps-field-cursor"/></div>
        </div>
        <div className="ps-visual-chip"><span className="ps-chip-dot"/>{ar ? "إدخال البيانات" : "Adding details"}</div>
      </div>
    );
  }
  if (index === 0) {
    return (
      <div className="ps-visual ps-visual--themes" aria-hidden="true">
        <div className="ps-theme-browser"><span className="ps-theme-title">{ar ? "اختر طابعك" : "Choose your style"}</span><span className="ps-theme-counter">01 / 03</span></div>
        <div className="ps-theme-row">
          <div className={`ps-theme-sheet ps-theme-sheet--first ${active ? "ps-theme-live" : ""}`}><span>PORTFOLIO</span><strong>SARA.</strong><i/><i/><i/></div>
          <div className={`ps-theme-sheet ps-theme-sheet--second ${active ? "ps-theme-live" : ""}`}><span>PORTFOLIO</span><strong>Design<br/>your story</strong><i/><i/></div>
          <div className={`ps-theme-sheet ps-theme-sheet--third ${active ? "ps-theme-live" : ""}`}><span>PORTFOLIO</span><strong>HELLO.</strong><i/><i/><i/></div>
        </div>
        <div className="ps-theme-swatches"><span/><span/><span/><span/></div>
      </div>
    );
  }
  return (
    <div className="ps-visual ps-visual--export" aria-hidden="true">
      <div className="ps-export-window">
        <div className="ps-window-head"><span className="ps-window-dots"><i/><i/><i/></span><span>portfolio.html</span><span>↗</span></div>
        <div className="ps-export-inner"><div className="ps-export-badge">✦</div><span className="ps-export-eyebrow">{ar ? "ملف بورتفوليو" : "PORTFOLIO FILE"}</span><strong>{ar ? "جاهز للعرض" : "Ready to share"}</strong><div className="ps-export-progress"><span/></div><small>{ar ? "المعاينة والتصدير" : "Preview and export"}</small></div>
      </div>
      <div className="ps-export-float">✓ <span>{ar ? "ملف مستقل" : "Standalone HTML"}</span></div>
    </div>
  );
}

export default function Steps() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [active, setActive] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(media.matches);
    sync();
    media.addEventListener?.("change", sync);
    return () => media.removeEventListener?.("change", sync);
  }, []);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.08 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || reducedMotion) return;
    const id = window.setInterval(() => setActive((value) => (value + 1) % STEPS_COUNT), 4400);
    return () => window.clearInterval(id);
  }, [inView, reducedMotion]);

  const copy = ar ? {
    overline: "رحلتك تبدأ بخطوات بسيطة",
    heading: "من أفكارك إلى حضور رقمي يليق بك",
    description: "اختر التصميم ثم أضف بياناتك ومشاريعك وبعدها عاين البورتفوليو النهائي وصدّره",
    steps: [
      { title: "اختر تصميمك", text: "اختر التصميم الذي يعبر عنك من القوالب المتاحة أو ابدأ بالقالب الذي اخترته من الصفحة الرئيسية", tag: "الخطوة الأولى" },
      { title: "أضف معلوماتك", text: "أدخل بياناتك ومهاراتك ومشاريعك ونبذتك وخبراتك في خطوات منظمة", tag: "الخطوة الثانية" },
      { title: "عاين ثم صدّر", text: "راجع النتيجة النهائية وصدّر موقعك كملف مستقل", tag: "الخطوة الثالثة" },
    ],
    button: "ابدأ إنشاء بورتفوليوك", label: "من البداية إلى النتيجة"
  } : {
    overline: "YOUR JOURNEY STARTS HERE",
    heading: "From your ideas to an unforgettable online presence",
    description: "Choose a theme then add your details and projects before previewing and exporting your portfolio",
    steps: [
      { title: "Choose your style", text: "Pick a theme first or continue with the template you selected on the homepage", tag: "STEP ONE" },
      { title: "Add your details", text: "Fill in your profile skills projects biography and experience using guided steps", tag: "STEP TWO" },
      { title: "Preview and export", text: "Review your finished portfolio and export a standalone website", tag: "STEP THREE" },
    ],
    button: "Build my portfolio", label: "FROM IDEA TO PORTFOLIO"
  };

  return (
    <section id="how" ref={sectionRef} className={`ps-section ${inView ? "ps-section--inview" : "ps-section--paused"}`}>
      <div className="ps-background" aria-hidden="true"><span className="ps-glow ps-glow--a"/><span className="ps-glow ps-glow--b"/><span className="ps-glow ps-glow--c"/><span className="ps-grid"/><span className="ps-trail ps-trail--one"/><span className="ps-trail ps-trail--two"/></div>
      <div className="ps-container">
        <div className="ps-heading"><span className="ps-kicker"><span>✦</span> {copy.overline} <span>✦</span></span><h2>{copy.heading}</h2><p>{copy.description}</p></div>
        <div className="ps-timeline" role="group" aria-label={copy.label}>
          <div className="ps-timeline-rail" aria-hidden="true"><span style={{ transform: `scaleX(${(active + 0.5) / STEPS_COUNT})` }} /></div>
          {copy.steps.map((step, index) => (
            <div key={index} className={`ps-step ${active === index ? "ps-step--active" : ""}`}>
              <div className="ps-step-index"><span>{String(index + 1).padStart(2, "0")}</span><i/></div>
              <div className="ps-step-card"><div className="ps-step-top"><span>{step.tag}</span><span className="ps-step-spark">✦</span></div><StepVisual index={index} active={active === index} ar={ar}/><h3>{step.title}</h3><p>{step.text}</p><div className="ps-step-meter"><span/></div></div>
            </div>
          ))}
        </div>
        <div className="ps-outro"><span className="ps-outro-decoration" aria-hidden="true">✧</span><Link className="ps-cta" to="/builder"><span>{copy.button}</span><span aria-hidden="true">↗</span></Link><span className="ps-outro-decoration" aria-hidden="true">✧</span></div>
      </div>
    </section>
  );
}
