import DashboardPortfolioActions from "../components/DashboardPortfolioActions";

import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LangContext";
import Icon from "../components/Icon";
import "./Dashboard.css";

interface PortfolioSummary {
  id: string;
  title: string;
  theme?: string;
  name?: string;
  revision: number;
  
  
  createdAt: string;
  updatedAt: string;
}

export default function Dashboard() {
  const { user, loading, setUser } = useAuth();
  const { lang } = useLang();
  const ar = lang === "ar";

  const t = (arabic: string, english: string) =>
    ar ? arabic : english;

  const [portfolios, setPortfolios] = useState<PortfolioSummary[]>([]);
  const [fetching, setFetching] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;

    const controller = new AbortController();

    setFetching(true);
    setFailed(false);
    setPortfolios([]);

    async function loadPortfolios() {
      try {
        const response = await fetch("/api/portfolios", {
          credentials: "same-origin",
          cache: "no-store",
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        if (response.status === 401) {
          setUser(null);
          return;
        }

        if (!response.ok) {
          throw new Error("LOAD_FAILED");
        }

        const result = await response.json();

        if (!Array.isArray(result.portfolios)) {
          throw new Error("INVALID_RESPONSE");
        }

        if (!controller.signal.aborted) {
          setPortfolios(result.portfolios);
        }
      } catch {
        if (!controller.signal.aborted) {
          setFailed(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setFetching(false);
        }
      }
    }

    loadPortfolios();

    return () => controller.abort();
  }, [userId, attempt, setUser]);

  if (loading) {
    return (
      <main className="pg-dashboard" role="status">
        {t("جاري تحميل حسابك", "Loading your account...")}
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  

  

  function formatDate(value: string) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat(
      ar ? "ar-EG" : "en-US",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    ).format(date);
  }

  const themeNames: Record<string, [string, string]> = {
    aurora: ["أورورا", "Aurora"],
    midnight: ["منتصف الليل", "Midnight"],
    minimal: ["مينيمال", "Minimal"],
    sunset: ["الغروب", "Sunset"],
    ocean: ["المحيط", "Ocean"],
    forest: ["الغابة", "Forest"],
    rose: ["الوردي", "Rose"],
    golden: ["الذهبي", "Golden"],
  };

  return (
    <main className="pg-dashboard">
      <div className="pg-dashboard-container">

        <header className="pg-dashboard-hero card">
          <div className="pg-dashboard-welcome">

            <span className="pg-dashboard-eyebrow">
              PORTFOLIO GENIE / WORKSPACE
            </span>

            <h1 className="gradient-text">
              {t("أهلا بك", "Welcome back")},{" "}
              {user.name}
            </h1>

            <p>
              {t(
                "مساحتك الشخصية لإدارة أعمالك وبناء مستقبلك المهني",
                "Your personal workspace to manage your work and build your professional future."
              )}
            </p>

            <div className="pg-dashboard-actions">
              <Link to="/builder?cloud=new" className="btn btn-main">{t("إنشاء بورتفوليو جديد", "Create new portfolio")}</Link>
              <Link to="/builder" className="btn btn-main">
                {t("فتح المحرر المحلي", "Open local builder")}
                <Icon name="arrow" size={18} />
              </Link>

              <Link to="/account" className="btn btn-line">
                <Icon name="user" size={18} />
                {t("إعدادات الحساب", "Account settings")}
              </Link>
            </div>

          </div>

          <div className="pg-dashboard-orbit" aria-hidden="true">
            <span />
            <span />
            <span />

            <div className="pg-dashboard-avatar">
              {Array.from(user.name.trim())[0]?.toUpperCase() || "U"}
            </div>
          </div>
        </header>

        <section className="pg-dashboard-stats">
          {[
            {
              title: t("البورتفوليوهات المحفوظة", "Saved portfolios"),
              count: portfolios.length,
            },
          ].map(item => (
            <article className="card pg-dashboard-stat" key={item.title}>
              <span>{item.title}</span>
              <strong className="gradient-text">
                {fetching || failed
                  ? "—"
                  : String(item.count).padStart(2, "0")}
              </strong>
            </article>
          ))}
        </section>

        <section className="pg-dashboard-library">

          <div className="pg-dashboard-section-heading">
            <div>
              <h2>{t("أعمالي", "My portfolios")}</h2>
              <p>
                {t(
                  "البورتفوليوهات المحفوظة على حسابك",
                  "Portfolios saved to your account."
                )}
              </p>
            </div>

            <button
              type="button"
              className="btn btn-line"
              disabled={fetching}
              onClick={() => setAttempt(value => value + 1)}
            >
              {t("تحديث", "Refresh")}
            </button>
          </div>

          {fetching ? (
            <div className="card pg-dashboard-empty" role="status">
              {t("جاري تحميل أعمالك", "Loading your portfolios...")}
            </div>
          ) : failed ? (
            <div className="card pg-dashboard-empty" role="alert">
              <h3>{t("تعذر تحميل الأعمال", "Unable to load portfolios")}</h3>
              <button
                className="btn btn-main"
                onClick={() => setAttempt(value => value + 1)}
              >
                {t("إعادة المحاولة", "Try again")}
              </button>
            </div>
          ) : portfolios.length === 0 ? (
            <div className="card pg-dashboard-empty">
              <div className="pg-dashboard-empty-icon">
                <Icon name="layers" size={36} />
              </div>

              <h3>
                {t("ابدأ رحلتك الإبداعية", "Start your creative journey")}
              </h3>

              <p>
                {t(
                  "لا توجد بورتفوليوهات محفوظة على حسابك حتى الآن",
                  "You don't have any cloud-saved portfolios yet."
                )}
              </p>

              <Link to="/builder" className="btn btn-main">
                {t("فتح محرر البورتفوليو", "Open portfolio builder")}
                <Icon name="arrow" size={18} />
              </Link>
            </div>
          ) : (
            <div className="pg-dashboard-grid">
              {portfolios.map(portfolio => (
                <article
                  className="card pg-dashboard-portfolio"
                  key={portfolio.id}
                >
                  <div className="pg-dashboard-preview" aria-hidden="true">
                    <div className="pg-preview-line" />
                    <div className="pg-preview-title" />
                    <div className="pg-preview-line" />
                    <div className="pg-preview-button" />
                  </div>

                  <div className="pg-dashboard-portfolio-body">

                    

                    <h3>{portfolio.title}</h3>

                    <p>{portfolio.name || "Portfolio Genie"}</p>

                    <div className="pg-dashboard-meta">
                      <span>
                        {portfolio.theme && themeNames[portfolio.theme]
                          ? themeNames[portfolio.theme][ar ? 0 : 1]
                          : portfolio.theme || "—"}
                      </span>

                      <span>
                        {t("النسخة", "Version")} {portfolio.revision}
                      </span>
                    </div>

                    <DashboardPortfolioActions id={portfolio.id} title={portfolio.title} onDeleted={() => setAttempt(value => value + 1)} />
                    <small>
                      {t("آخر تعديل", "Updated")}{" "}
                      {formatDate(portfolio.updatedAt)}
                    </small>

                  </div>
                </article>
              ))}
            </div>
          )}

        </section>
      </div>
    </main>
  );
}
