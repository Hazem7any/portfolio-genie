import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLang } from "../context/LangContext";
import { useReveal } from "../hooks/useReveal";
import { ThemeName } from "../types/portfolio";
import { themeNames } from "../data/themes";
import "./Themes.css";

type ThemeStyle = ThemeName;

const previews: Array<{
  id: ThemeStyle;
  person: string;
  position: string;
  portrait: string;
  project: string;
}> = [
  {
    id: "aurora",
    person: "Maya Chen",
    position: "Creative Developer",
    portrait: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=380&h=460&fit=crop&auto=format",
    project: "https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=500&h=270&fit=crop&auto=format",
  },
  {
    id: "midnight",
    person: "Alex Rivera",
    position: "Full Stack Engineer",
    portrait: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=380&h=460&fit=crop&auto=format",
    project: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=500&h=270&fit=crop&auto=format",
  },
  {
    id: "minimal",
    person: "Noah Walker",
    position: "Product Designer",
    portrait: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=380&h=460&fit=crop&auto=format",
    project: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=500&h=270&fit=crop&auto=format",
  },
  {
    id: "sunset",
    person: "Lina Torres",
    position: "Visual Designer",
    portrait: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=380&h=460&fit=crop&auto=format",
    project: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=500&h=270&fit=crop&auto=format",
  },
  { id: "ocean", person: "Avery Brooks", position: "Frontend Engineer", portrait: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=380&h=460&fit=crop&auto=format", project: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=500&h=270&fit=crop&auto=format" },
  { id: "forest", person: "Emma Reed", position: "Product Designer", portrait: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=380&h=460&fit=crop&auto=format", project: "https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=500&h=270&fit=crop&auto=format" },
  { id: "rose", person: "Nora Ellis", position: "Creative Technologist", portrait: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=380&h=460&fit=crop&auto=format", project: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=500&h=270&fit=crop&auto=format" },
  { id: "golden", person: "Jordan Lee", position: "Digital Creator", portrait: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=380&h=460&fit=crop&auto=format", project: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=500&h=270&fit=crop&auto=format" },
];

function ThemePreview({
  preview,
  active,
}: {
  preview: (typeof previews)[number];
  active: boolean;
}) {
  return (
    <div className={`pg-tm-browser pg-tm-browser--${preview.id} ${active ? "is-active" : ""}`} aria-hidden="true">
      <div className="pg-tm-browser-bar">
        <span className="pg-tm-dots"><i /><i /><i /></span>
        <span className="pg-tm-browser-url">portfolio.genie / {preview.id}</span>
        <span className="pg-tm-browser-arrow">↗</span>
      </div>
      <div className="pg-tm-browser-page">
        <div className="pg-tm-page-nav"><strong>{preview.person.split(" ")[0]}<em>✦</em></strong><span>Work &nbsp; About &nbsp; Contact</span></div>
        <div className="pg-tm-profile">
          <div className="pg-tm-profile-copy">
            <span className="pg-tm-smallline">PORTFOLIO / 2026</span>
            <strong>{preview.id === "midnight" ? "Building the future" : preview.id === "minimal" ? "Design with purpose" : preview.id === "sunset" ? "Making ideas real" : "Ideas made real"}</strong>
            <span className="pg-tm-position">{preview.position}</span>
            <span className="pg-tm-mini-button">View Projects <b>↗</b></span>
          </div>
          <div className="pg-tm-portrait"><img src={preview.portrait} alt="" loading="lazy" decoding="async" /></div>
        </div>
        <div className="pg-tm-project"><img src={preview.project} alt="" loading="lazy" decoding="async" /><div><span>SELECTED WORK</span><strong>Featured projects</strong><small>Design · Development</small></div></div>
        <div className="pg-tm-page-foot"><span>Available for collaborations</span><span>© 2026</span></div>
      </div>
      <span className="pg-tm-sweep" />
    </div>
  );
}

export default function Themes() {
  const { lang, t } = useLang();
  const section = useReveal<HTMLElement>();
  const visibilityRef = useRef(false);
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(0);
  const ar = lang === "ar";

  useEffect(() => {
    const node = section.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      visibilityRef.current = entry.isIntersecting;
      setVisible(entry.isIntersecting);
    }, { threshold: 0.07 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [section]);

  useEffect(() => {
    if (!visible || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (visibilityRef.current) setActive((previous) => (previous + 1) % previews.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [visible]);

  return (
    <section className={`pg-tm-section section ${visible ? "" : "pg-tm-paused"}`} id="themes" ref={section}>
      <div className="pg-tm-glow pg-tm-glow-a" aria-hidden="true" />
      <div className="pg-tm-glow pg-tm-glow-b" aria-hidden="true" />
      <div className="pg-tm-glow pg-tm-glow-c" aria-hidden="true" />
      <div className="pg-tm-grid-bg" aria-hidden="true" />
      <div className="pg-tm-orbit pg-tm-orbit-one" aria-hidden="true" />
      <div className="pg-tm-orbit pg-tm-orbit-two" aria-hidden="true" />
      <div className="pg-tm-container container">
        <div className="pg-tm-heading reveal">
          <span className="pg-tm-kicker"><span aria-hidden="true">✦</span> {ar ? "تصميمات تعبر عن هويتك" : "DESIGNED AROUND YOU"}</span>
          <h2>{t.themes.title}</h2>
          <p>{t.themes.text}</p>
        </div>
        <div className="pg-tm-gallery" role="group" aria-label={ar ? "معرض تصميمات البورتفوليو" : "Portfolio theme showcase"}>
          {previews.filter((preview) => themeNames.includes(preview.id)).map((preview, index) => (
            <Link
              key={preview.id}
              to={`/builder?theme=${preview.id}`}
              className={`pg-tm-item pg-tm-selectable ${active === index ? "pg-tm-item--active" : ""}`}
              aria-label={ar ? `استخدم تصميم ${t.themes.items[index].name} وابدأ إدخال بياناتك` : `Use ${t.themes.items[index].name} and start building`}
            >
              <div className="pg-tm-visual">
                <ThemePreview preview={preview} active={active === index} />
                <span className="pg-tm-number">0{index + 1}</span>
                <span className="pg-tm-overlay-action" aria-hidden="true">
                  <span>{ar ? "استخدم هذا التصميم" : "Use this template"}</span>
                  <span className="pg-tm-action-arrow">↗</span>
                </span>
                <span className="pg-tm-hover-glint" aria-hidden="true" />
              </div>
              <div className="pg-tm-item-info">
                <div><h3>{t.themes.items[index].name}</h3><p>{t.themes.items[index].text}</p></div>
                <span className="pg-tm-item-star" aria-hidden="true">↗</span>
              </div>
              <span className="pg-tm-underlink">{ar ? "اختر التصميم وابدأ الآن" : "Choose this design and start now"}<span aria-hidden="true"> ← </span></span>
            </Link>
          ))}
        </div>
        <div className="pg-tm-footer reveal">
          <div className="pg-tm-progress" role="group" aria-label={ar ? "معاينة تلقائية للتصميمات" : "Automatic template preview"}>
            {previews.map((item, index) => <span key={item.id} className={`pg-tm-progress-dot ${index === active ? "is-active" : ""}`} />)}
          </div>
          <Link to="/builder" className="pg-tm-cta"><span>{ar ? "ابدأ تصميم بورتفوليوك" : "Build your portfolio"}</span><span aria-hidden="true">↗</span></Link>
        </div>
      </div>
    </section>
  );
}
