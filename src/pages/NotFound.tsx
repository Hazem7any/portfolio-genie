import { Link } from "react-router-dom";
import { useLang } from "../context/LangContext";

export default function NotFound() {
  const { t } = useLang();

  return (
    <div className="container" style={{ padding: "120px 0", textAlign: "center" }}>
      <h1>404</h1>
      <p style={{ margin: "12px 0 24px", color: "var(--text-soft)" }}>{t.notFound}</p>
      <Link to="/" className="btn btn-main">
        {t.backHome}
      </Link>
    </div>
  );
}
