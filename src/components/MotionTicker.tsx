import { useEffect, useRef, useState } from "react";
import { useLang } from "../context/LangContext";
import "./MotionTicker.css";

export default function MotionTicker() {
  const { lang } = useLang();
  const words = lang === "ar"
    ? ["صمم", "ابتكر", "اعرض", "شارك", "طوّر", "تميز"]
    : ["DESIGN", "CREATE", "PREVIEW", "SHARE", "BUILD", "INSPIRE"];
  const measure = useRef<HTMLDivElement>(null);
  const [repeats, setRepeats] = useState(8);

  useEffect(() => {
    const update = () => {
      const singleWidth = measure.current?.getBoundingClientRect().width || 440;
      const required = Math.max(3, Math.ceil(window.innerWidth / singleWidth) + 2);
      setRepeats((previous) => previous === required ? previous : required);
    };
    update();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    if (measure.current) observer?.observe(measure.current);
    window.addEventListener("resize", update, { passive: true });
    return () => { observer?.disconnect(); window.removeEventListener("resize", update); };
  }, [lang]);

  return (
    <section className="pg-ticker" aria-label={lang === "ar" ? "مراحل إنشاء البورتفوليو" : "Portfolio creation journey"}>
      <div className="pg-ticker__shine" aria-hidden="true" />
      <div className="pg-ticker__measure" ref={measure} aria-hidden="true">
        {words.map((word, i) => <span className="pg-ticker__item" key={i}>{word}<b>✦</b></span>)}
      </div>
      <div className="pg-ticker__track" style={{ animationDuration: `${Math.max(18, repeats * 6)}s` }}>
        {[0, 1].map(cycle => (
          <div className="pg-ticker__cycle" key={cycle} aria-hidden={cycle === 1}>
            {Array.from({ length: repeats }, (_, n) => (
              <div className="pg-ticker__set" key={n}>
                {words.map((word, i) => <span className="pg-ticker__item" key={i}>{word}<b>✦</b></span>)}
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
