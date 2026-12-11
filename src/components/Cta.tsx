import { Link } from "react-router-dom";
import { useLang } from "../context/LangContext";
import Icon from "./Icon";
import "./Cta.css";

export default function Cta() {
  const { lang } = useLang();
  const ar = lang === "ar";

  return (
    <section className="section pg-final-section" id="start-building" aria-labelledby="pg-final-title">
      <div className="pg-final-glow pg-final-glow-one" aria-hidden="true" />
      <div className="pg-final-glow pg-final-glow-two" aria-hidden="true" />
      <div className="pg-final-particles" aria-hidden="true">
        {Array.from({ length: 11 }, (_, i) => <span key={i} />)}
      </div>
      <div className="container pg-final-container">
        <div className="pg-final-card">
          <div className="pg-final-lines" aria-hidden="true" /><div className="pg-final-aurora" aria-hidden="true" /><div className="pg-final-beam pg-final-beam-one" aria-hidden="true" /><div className="pg-final-beam pg-final-beam-two" aria-hidden="true" /><div className="pg-final-orb pg-final-orb-one" aria-hidden="true" /><div className="pg-final-orb pg-final-orb-two" aria-hidden="true" />
          <div className="pg-final-halo" aria-hidden="true" />
          <div className="pg-final-content">
            <span className="pg-final-eyebrow"><span aria-hidden="true">✦</span>{ar ? "الخطوة التالية تبدأ هنا" : "YOUR NEXT CHAPTER STARTS HERE"}</span>
            <h2 id="pg-final-title">
              {ar ? "حان الوقت لتعرض أعمالك" : "Make your work"}
              <span>{ar ? "بالطريقة التي تستحقها" : "impossible to overlook"}</span>
            </h2>
            <p>{ar
              ? "أنشئ بورتفوليو يعكس هويتك ويجمع مشاريعك ومهاراتك في تجربة احترافية واحدة"
              : "Bring your projects and skills together in a portfolio that reflects who you are"}
            </p>
            <Link to="/builder" className="pg-final-button">
              <span>{ar ? "ابدأ إنشاء بورتفوليوك" : "Create your portfolio"}</span>
              <span className="pg-final-button-icon"><Icon name="arrow" size={19} /></span>
            </Link>
            <div className="pg-final-notes" role="group" aria-label={ar ? "مميزات المنصة" : "Platform benefits"}>
              <span><Icon name="check" size={15} />{ar ? "قوالب متعددة" : "Multiple themes"}</span>
              <span><Icon name="check" size={15} />{ar ? "معاينة مباشرة" : "Live preview"}</span>
              <span><Icon name="check" size={15} />{ar ? "تصدير البورتفوليو" : "Portfolio export"}</span>
            </div>
          </div>
          <div className="pg-final-orbit pg-final-orbit-one" aria-hidden="true" />
          <div className="pg-final-orbit pg-final-orbit-two" aria-hidden="true" />
          <span className="pg-final-star pg-final-star-one" aria-hidden="true">✦</span>
          <span className="pg-final-star pg-final-star-two" aria-hidden="true">✧</span>
          <span className="pg-final-star pg-final-star-three" aria-hidden="true">✦</span>
        </div>
      </div>
    </section>
  );
}
