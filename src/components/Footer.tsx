import { Link, useNavigate } from "react-router-dom";
import { useLang } from "../context/LangContext";
import "./Footer.css";

export default function Footer() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const navigate = useNavigate();
  const goTop = () => { navigate("/"); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const sections = [
    { to: "/#features", name: ar ? "المميزات" : "Features" },
    { to: "/#how", name: ar ? "كيف تعمل" : "How it works" },
    { to: "/#themes", name: ar ? "القوالب" : "Templates" },
    { to: "/#ai", name: ar ? "الذكاء الاصطناعي" : "AI tools" },
  ];
  return (
    <footer className="genie-footer" aria-label={ar ? "تذييل الموقع" : "Site footer"}>
      <div className="genie-footer__aura genie-footer__aura--purple" aria-hidden="true" />
      <div className="genie-footer__aura genie-footer__aura--blue" aria-hidden="true" />
      <div className="genie-footer__mesh" aria-hidden="true" />
      <div className="container genie-footer__container">
        <div className="genie-footer__columns">
          <div className="genie-footer__brand">
            <Link to="/" className="genie-footer__logo" aria-label="Portfolio Genie home"><span className="genie-footer__logo-icon">✦</span><span>Portfolio<span className="genie-footer__logo-accent">Genie</span></span></Link>
            <p>{ar ? "مساحة لعرض مهاراتك ومشاريعك بأسلوب يعكس هويتك ويبرز أعمالك باحترافية" : "Your work deserves a space of its own. Build a portfolio that reflects your story, projects and creative ambition."}</p>
            <div className="genie-footer__status"><i />{ar ? "اصنع شيئًا مميزًا" : "Made for creators & builders"}</div>
          </div>
          <nav className="genie-footer__col" aria-label={ar ? "استكشف" : "Explore"}>
            <h3>{ar ? "استكشف" : "Explore"}</h3>
            {sections.map(item => <Link key={item.to} to={item.to}>{item.name}<span>↗</span></Link>)}
          </nav>
          <nav className="genie-footer__col" aria-label={ar ? "ابدأ" : "Get started"}>
            <h3>{ar ? "ابدأ" : "Get started"}</h3>
            <Link to="/builder">{ar ? "أنشئ بورتفوليو" : "Portfolio builder"}<span>↗</span></Link>
            <Link to="/#themes">{ar ? "اختر قالبًا" : "Choose a theme"}<span>↗</span></Link>
            <Link to="/#ai">{ar ? "حسّن المحتوى" : "Polish your content"}<span>↗</span></Link>
          </nav>
          <div className="genie-footer__col genie-footer__last">
            <h3>{ar ? "خلّي شغلك يتكلم" : "Made for your story"}</h3>
            <p>{ar ? "مشاريعك تستحق تتشاف في أفضل صورة" : "A good portfolio opens the door to your next opportunity."}</p>
            <Link to="/builder" className="genie-footer__mini-cta">{ar ? "ابدأ الآن" : "Start building"}<span>↗</span></Link>
          </div>
        </div>
        <div className="genie-footer__bottom">
          <span>© {new Date().getFullYear()} PortfolioGenie. {ar ? "جميع الحقوق محفوظة" : "All rights reserved"}.</span>
          <span className="genie-footer__bottom-note">{ar ? "صُمم بإبداع وطُوّر بشغف" : "Designed with purpose. Built with passion."}</span>
          <button type="button" onClick={goTop}>{ar ? "للأعلى" : "Back to top"}<span>↑</span></button>
        </div>
      </div>
    </footer>
  );
}
