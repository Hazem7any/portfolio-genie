import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useLang } from "../context/LangContext";
import { useTheme } from "../context/ThemeContext";
import Icon from "./Icon";
import "./Navbar.css";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { t, lang, toggleLang } = useLang();
const { user, loading } = useAuth();
const ar = lang === "ar";
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location]);

  // Follow the section currently passing underneath the sticky navigation
  // and keep the matching link highlighted even when the pointer is elsewhere
  useEffect(() => {
    if (location.pathname !== "/") {
      setActiveSection("");
      return;
    }
    const ids = ["home", "features", "how", "themes", "ai"];
    let raf = 0;
    const update = () => {
      raf = 0;
      const probe = window.scrollY + Math.min(window.innerHeight * .38, 310);
      let current = "home";
      for (const id of ids) {
        const node = document.getElementById(id);
        if (node && node.getBoundingClientRect().top + window.scrollY <= probe) current = id;
      }
      setActiveSection(previous => previous === current ? previous : current);
    };
    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, {passive: true});
    window.addEventListener("resize", schedule);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [location.pathname]);

  const links = [
    { to: "/#home", label: t.nav.home },
    { to: "/#features", label: t.nav.features },
    { to: "/#how", label: t.nav.how },
    { to: "/#themes", label: t.nav.themes },
    { to: "/#ai", label: t.nav.ai },
  ];

  return (
    <header className={`nav ${scrolled ? "nav-scrolled" : ""} ${open ? "nav-open" : ""}`}>
      <div className="container nav-inner">
        <Link to="/#home" className="logo" aria-label={t.nav.home}>
          <span className="logo-mark">
            <Icon name="sparkles" size={18} />
          </span>
          {t.appName}
        </Link>

        <nav className="nav-links" aria-label={t.menu}>
          {links.map((link) => {
            const active = location.pathname === "/" && activeSection === link.to.slice(2);
            return <Link key={link.to} to={link.to} className={active ? "nav-link--active" : undefined} aria-current={active ? "location" : undefined}>
              {link.label}
            </Link>;
          })}
        </nav>

        <div className="nav-tools">
          <button className="tool" onClick={toggleLang} aria-label={t.language}>
            <Icon name="globe" size={18} />
            <span>{t.language}</span>
          </button>
          <button
            className="tool tool-round"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? t.themeLight : t.themeDark}
          >
            <Icon name={theme === "dark" ? "sun" : "moon"} size={18} />
          </button>
          {!loading && (
  <Link
    to={
  user
    ? user.role === "admin"
      ? "/admin"
      : "/dashboard"
    : "/login"
}
    className={`tool tool-round pg-account-tool ${
      user ? "pg-account-active" : ""
    }`}
    title={user
      ? user.name
      : ar ? "تسجيل الدخول" : "Sign in"}
    aria-label={user
      ? ar ? "حسابي" : "My account"
      : ar ? "تسجيل الدخول" : "Sign in"}
  >
    {user ? (
      <strong>{Array.from(user.name.trim())[0]?.toUpperCase() || "U"}</strong>
    ) : (
      <Icon name="user" size={19} />
    )}
  </Link>
)}
          <Link to="/builder" className="btn btn-main nav-cta">
            <span>{t.nav.builder}</span>
          </Link>
          <button
            className="tool tool-round nav-burger"
            onClick={() => setOpen(!open)}
            aria-label={t.menu}
            aria-expanded={open}
          >
            <Icon name={open ? "close" : "menu"} size={20} />
          </button>
        </div>
      </div>

      <div className="nav-mobile" role="group" aria-label={t.menu}>
        {links.map((link) => {
          const active = location.pathname === "/" && activeSection === link.to.slice(2);
          return <Link key={link.to} to={link.to} className={active ? "nav-link--active" : undefined} aria-current={active ? "location" : undefined}>
            {link.label}
          </Link>;
        })}
        <Link to="/builder" className="btn btn-main">
          <span>{t.nav.builder}</span>
        </Link>
      </div>
    </header>
  );
}
