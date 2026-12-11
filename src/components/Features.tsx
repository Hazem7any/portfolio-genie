import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLang } from "../context/LangContext";
import "./Features.css";

function useActiveSection() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setActive(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setActive(entry.isIntersecting);
    }, { rootMargin: "80px 0px 80px 0px", threshold: 0.05 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return { ref, active };
}

const templateNames = ["Aurora", "Midnight", "Minimal", "Sunset"] as const;

export default function Features() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const { ref, active } = useActiveSection();
  const [tick, setTick] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!active || reduced) return;
    const timer = window.setInterval(() => setTick((value) => value + 1), 3200);
    return () => window.clearInterval(timer);
  }, [active, reduced]);

  const stage = reduced ? 1 : tick % 2;
  const currentTheme = templateNames[reduced ? 0 : tick % templateNames.length];
  const copy = ar ? {
    eyebrow: "مميزات مصممة لتصنع الفرق",
    title: "كل ما تحتاجه لصناعة حضور رقمي استثنائي",
    subtitle: "من أول فكرة إلى موقع شخصي احترافي يمكنك معاينته وتخصيصه ومشاركته",
    ai: "وصف مشاريع أكثر احترافية",
    aiDesc: "حوّل أفكارك الأولية إلى وصف واضح ومنظم بمساعدة الذكاء الاصطناعي",
    before: "قبل التحسين",
    after: "بعد التحسين",
    rough: "أنشأت تطبيق مهام باستخدام React",
    polished: "طورت تطبيقا تفاعليا لإدارة المهام باستخدام React مع واجهة متجاوبة وتجربة استخدام سلسة",
    improving: "تحسين المحتوى",
    preview: "معاينة مباشرة أثناء الإنشاء",
    previewDesc: "تابع مظهر بورتفوليوك أثناء إضافة بياناتك وتعديل مشروعاتك",
    editor: "محرر البيانات",
    name: "الاسم",
    person: "سارة أحمد",
    job: "مصممة واجهات",
    project: "مشروعي الجديد",
    online: "معاينة مباشرة",
    templates: "قوالب تعبر عن شخصيتك",
    templatesDesc: "اختر الطابع المناسب لمشاريعك واستعرض شكل القوالب المختلفة",
    selected: "القالب الحالي",
    export: "ملف مستقل جاهز للاستخدام",
    exportDesc: "صدّر بورتفوليوك كصفحة HTML يمكن عرضها أو نشرها",
    ready: "جاهز للتصدير",
    file: "portfolio.html",
    complete: "اكتمل إعداد الملف",
    action: "ابدأ إنشاء بورتفوليوك",
    note: "تجربة متكاملة من الإدخال إلى المعاينة",
  } : {
    eyebrow: "FEATURES BUILT AROUND YOUR WORK",
    title: "Everything you need to make your work stand out",
    subtitle: "From your first idea to a professional website you can preview customize and share",
    ai: "Better project descriptions",
    aiDesc: "Turn rough project notes into clear professional content with AI assistance",
    before: "Before refinement",
    after: "After refinement",
    rough: "I built a task app with React",
    polished: "Developed an interactive React task manager with a responsive interface and smooth user experience",
    improving: "Refining content",
    preview: "See your portfolio take shape",
    previewDesc: "Watch your preview update while you edit your profile and projects",
    editor: "Profile editor",
    name: "Name",
    person: "Sara Ahmed",
    job: "UI Designer",
    project: "My latest project",
    online: "Live preview",
    templates: "Designs that feel like you",
    templatesDesc: "Choose a visual direction and explore distinct portfolio themes",
    selected: "Selected theme",
    export: "A standalone site you can share",
    exportDesc: "Export your portfolio as an HTML page ready to view or publish",
    ready: "Ready to export",
    file: "portfolio.html",
    complete: "File prepared successfully",
    action: "Create your portfolio",
    note: "From editing to preview in one experience",
  };

  return (
    <section ref={ref} id="features" className={`pf-section ${active ? "pf-section--visible" : "pf-section--paused"}`}>
      <div className="pf-atmosphere" aria-hidden="true"><span/><span/><span/></div>
      <div className="pf-motion-field" aria-hidden="true">
        <span className="pf-motion-beam pf-motion-beam--one" />
        <span className="pf-motion-beam pf-motion-beam--two" />
        <span className="pf-motion-orbit pf-motion-orbit--one" />
        <span className="pf-motion-orbit pf-motion-orbit--two" />
        <span className="pf-motion-spark pf-motion-spark--one" />
        <span className="pf-motion-spark pf-motion-spark--two" />
        <span className="pf-motion-spark pf-motion-spark--three" />
        <span className="pf-motion-spark pf-motion-spark--four" />
        <span className="pf-motion-spark pf-motion-spark--five" />
      </div>
      <div className="pf-shell">
        <header className="pf-intro">
          <span className="pf-overline"><span className="pf-overline-mark">✦</span>{copy.eyebrow}</span>
          <h2>{copy.title}</h2>
          <p>{copy.subtitle}</p>
        </header>

        <div className="pf-grid">
          <article className="pf-panel pf-panel--ai">
            <div className="pf-panel-copy">
              <span className="pf-number">01 <span>✦ AI</span></span>
              <h3>{copy.ai}</h3>
              <p>{copy.aiDesc}</p>
            </div>
            <div className="pf-ai-window" role="group" aria-label={copy.ai}><span className="pf-visual-sheen" aria-hidden="true" />
              <div className="pf-window-head"><span className="pf-window-dots"><i/><i/><i/></span><span>AI Writing Studio</span><span className="pf-status-pulse"/></div>
              <div className="pf-ai-body">
                <div className={`pf-ai-text ${stage === 0 ? "pf-ai-text--active" : ""}`}><small>{copy.before}</small><p>{copy.rough}</p></div>
                <div className="pf-ai-progress"><span>✦</span><div className="pf-ai-track"><i/></div><small>{copy.improving}</small></div>
                <div className={`pf-ai-text pf-ai-text--result ${stage === 1 ? "pf-ai-text--active" : ""}`}><small>{copy.after}</small><p>{copy.polished}</p></div>
              </div>
            </div>
          </article>

          <article className="pf-panel pf-panel--preview">
            <div className="pf-panel-copy">
              <span className="pf-number">02 <span>◉ LIVE</span></span>
              <h3>{copy.preview}</h3>
              <p>{copy.previewDesc}</p>
            </div>
            <div className="pf-preview-scene" role="group" aria-label={copy.preview}><span className="pf-preview-path" aria-hidden="true" />
              <div className="pf-editor-mini">
                <div className="pf-mini-heading"><span className="pf-editor-icon">✎</span>{copy.editor}</div>
                <small>{copy.name}</small><div className="pf-input-sample">{copy.person}</div>
                <small>{ar ? "التخصص" : "Role"}</small><div className="pf-input-sample">{copy.job}</div>
                <div className="pf-typing-bar"><i/></div>
              </div>
              <div className="pf-preview-mini">
                <div className="pf-preview-nav"><b>PORTFOLIO</b><span>● ● ●</span></div>
                <div className="pf-preview-main"><div><small>{copy.online}</small><strong>{copy.person}</strong><span>{copy.job}</span><i/></div><div className="pf-preview-avatar">✦</div></div>
                <div className="pf-preview-project"><span>{copy.project}</span><span>↗</span></div>
              </div>
              <span className="pf-sync-badge">● {copy.online}</span>
            </div>
          </article>

          <article className="pf-panel pf-panel--templates">
            <div className="pf-panel-copy">
              <span className="pf-number">03 <span>◈ DESIGN</span></span>
              <h3>{copy.templates}</h3>
              <p>{copy.templatesDesc}</p>
            </div>
            <div className="pf-theme-display" role="group" aria-label={`${copy.selected} ${currentTheme}`}><span className="pf-theme-orbit" aria-hidden="true" />
              <div className={`pf-theme-art pf-theme-art--${currentTheme.toLowerCase()}`}>
                <div className="pf-theme-menu"><span>PORTFOLIO</span><span>☰</span></div>
                <div className="pf-theme-layout"><div><small>{ar ? "مرحبا أنا" : "HELLO I'M"}</small><strong>{ar ? "نور" : "NOUR"}</strong><span>Creative Developer</span></div><i/></div>
                <div className="pf-theme-lines"><span/><span/><span/></div>
              </div>
              <div className="pf-theme-meta"><span>{copy.selected}</span><strong>{currentTheme}</strong><div className="pf-theme-dots">{templateNames.map((theme) => <i key={theme} className={theme === currentTheme ? "is-active" : ""}/>)}</div></div>
            </div>
          </article>

          <article className="pf-panel pf-panel--export">
            <div className="pf-panel-copy">
              <span className="pf-number">04 <span>↗ EXPORT</span></span>
              <h3>{copy.export}</h3>
              <p>{copy.exportDesc}</p>
            </div>
            <div className="pf-export-scene" role="group" aria-label={copy.export}><span className="pf-export-glint" aria-hidden="true" />
              <div className="pf-export-card"><div className="pf-export-icon">&lt;/&gt;</div><div className="pf-export-details"><strong>{copy.file}</strong><span>HTML DOCUMENT</span></div><span className="pf-export-check">✓</span></div>
              <div className="pf-export-track"><span/></div>
              <div className="pf-export-ready"><span>✓</span><strong>{copy.ready}</strong></div>
              <small>{copy.complete}</small>
            </div>
          </article>
        </div>

        <div className="pf-outro"><span>{copy.note}</span><Link to="/builder" className="pf-action"><span>{copy.action}</span><span aria-hidden="true">↗</span></Link></div>
      </div>
    </section>
  );
}
