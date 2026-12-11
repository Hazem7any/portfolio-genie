import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useLang } from "../context/LangContext";
import "./AiSection.css";

type Example = { label: string; original: string; improved: string; tag: string };

const samples: Record<"ar" | "en", Example[]> = {
  ar: [
    {
      label: "وصف المشروع",
      tag: "تحسين وصف المشاريع",
      original: "أنشأت موقعا لعرض المنتجات باستخدام React",
      improved: "طورت تجربة ويب تفاعلية باستخدام React لعرض المنتجات وتنظيم محتواها مع التركيز على سرعة التصفح وسهولة الاستخدام"
    },
    {
      label: "نبذة شخصية",
      tag: "صياغة نبذة احترافية",
      original: "أنا مطور واجهات وأحب تصميم المواقع",
      improved: "مطور واجهات أمامية شغوف ببناء تجارب رقمية واضحة وسريعة أركز على التفاصيل التي تجعل المنتجات أسهل وأكثر متعة في الاستخدام"
    }
  ],
  en: [
    {
      label: "Project description",
      tag: "Project description enhancement",
      original: "I built a website to show products with React",
      improved: "Developed an interactive React experience to showcase products and organize content with a focus on fast navigation and intuitive usability"
    },
    {
      label: "About me",
      tag: "Professional profile writing",
      original: "I am a frontend developer and I like websites",
      improved: "Frontend developer passionate about building clear and responsive digital experiences with thoughtful details that make products easier and more enjoyable to use"
    }
  ]
};

export default function AiSection() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [visible, setVisible] = useState(false);
  const [index, setIndex] = useState(0);
  const [characters, setCharacters] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const example = samples[lang][index];

  useEffect(() => {
    const section = document.getElementById("ai");
    if (!section) return;
    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
    }, { threshold: 0.12 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    setIndex(0);
    setCharacters(0);
  }, [lang]);

  useEffect(() => {
    if (!visible || reducedMotion) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % samples[lang].length);
    }, 7900);
    return () => window.clearInterval(timer);
  }, [visible, lang, reducedMotion]);

  useEffect(() => {
    setCharacters(0);
    if (!visible || reducedMotion) return;
    let interval: number | undefined;
    const delay = window.setTimeout(() => {
      interval = window.setInterval(() => {
        setCharacters((previous) => Math.min(previous + 2, example.improved.length));
      }, 32);
    }, 700);
    return () => {
      window.clearTimeout(delay);
      if (interval !== undefined) window.clearInterval(interval);
    };
  }, [example.improved, visible, reducedMotion]);

  const text = reducedMotion ? example.improved : example.improved.slice(0, characters);
  const complete = reducedMotion || characters >= example.improved.length;

  return (
    <section id="ai" className={`pga-section ${visible ? "pga-visible" : "pga-paused"}`}>
      <div className="pga-background" aria-hidden="true">
        <span className="pga-aurora pga-aurora-a" />
        <span className="pga-aurora pga-aurora-b" />
        <span className="pga-aurora pga-aurora-c" />
        <span className="pga-orbit pga-orbit-a" />
        <span className="pga-orbit pga-orbit-b" />
        <span className="pga-spark pga-spark-a" />
        <span className="pga-spark pga-spark-b" />
        <span className="pga-spark pga-spark-c" />
      </div>
      <div className="pga-container">
        <div className="pga-copy">
          <span className="pga-kicker"><span className="pga-kicker-star">✦</span> {ar ? "قوة الذكاء الاصطناعي" : "THE POWER OF AI"}</span>
          <h2>{ar ? "من فكرة بسيطة" : "From a simple idea"}<span>{ar ? "إلى قصة تستحق أن تروى" : "to a story worth telling"}</span></h2>
          <p>{ar ? "اجعل وصف مشاريعك ونبذتك الشخصية أكثر وضوحا واحترافية بمساعدة أدوات الكتابة الذكية داخل المنصة" : "Give your projects and personal introduction a clearer more polished voice with smart writing tools inside the builder"}</p>
          <div className="pga-benefits">
            <span><i>✦</i>{ar ? "صياغة أكثر احترافية" : "Clearer professional writing"}</span>
            <span><i>✦</i>{ar ? "محتوى يعبر عنك" : "Writing that sounds like you"}</span>
            <span><i>✦</i>{ar ? "تعديل النص قبل اعتماده" : "Review before you use it"}</span>
          </div>
          <Link className="pga-cta" to="/builder"><span>{ar ? "ابدأ إنشاء بورتفوليوك" : "Build your portfolio"}</span><span aria-hidden="true">↗</span></Link>
          <span className="pga-demo-note">{ar ? "محاكاة توضيحية لأسلوب تحسين المحتوى" : "Illustrative preview of content enhancement"}</span>
        </div>
        <div className="pga-demo" role="group" aria-label={ar ? "مثال توضيحي لتحسين النص" : "Example of writing enhancement"}>
          <div className="pga-window-bar"><div className="pga-window-dots"><i /><i /><i /></div><span>PortfolioGenie AI</span><span className="pga-window-icon">✦</span></div>
          <div className="pga-demo-body">
            <div className="pga-demo-heading"><span className="pga-demo-pulse" />{example.tag}<span className="pga-demo-label">{ar ? "عرض مباشر" : "LIVE DEMO"}</span></div>
            <div className="pga-source"><div className="pga-card-header"><span>{ar ? "النص الأصلي" : "BEFORE"}</span><span className="pga-source-symbol">○</span></div><p>{example.original}</p></div>
            <div className="pga-transform"><span className="pga-transform-line"/><span className="pga-transform-icon">✦</span><span className="pga-transform-line"/></div>
            <div className="pga-result"><div className="pga-card-header"><span>{ar ? "بعد التحسين" : "AFTER AI"}</span><span className="pga-result-status">{complete ? (ar ? "اكتمل" : "READY") : (ar ? "جار التحسين" : "REFINING")}</span></div><p className="pga-result-text">{text}<span className="pga-screen-reader-only">{example.improved}</span></p><div className={`pga-progress ${complete ? "pga-progress-done" : ""}`}><span style={{ width: `${Math.min(100, (characters / example.improved.length) * 100)}%` }} /></div></div>
            <div className="pga-demo-bottom"><span><span className="pga-mini-dot" />{ar ? "تحسين قابل للمراجعة" : "Review before applying"}</span><div className="pga-dots" aria-hidden="true">{samples[lang].map((sample, sampleIndex) => <span key={sample.label} className={index === sampleIndex ? "pga-dot-active" : ""}/>)}</div></div>
          </div>
        </div>
      </div>
    </section>
  );
}
