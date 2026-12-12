
import { useEffect, useState, type FormEvent } from "react";
import { Navigate, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LangContext";
import { authRequest, AuthError } from "../services/auth";
import Icon from "../components/Icon";
import "./Auth.css";

export default function AccountSettings() {
  const { user, loading, setUser, logout } = useAuth();
  const { lang } = useLang();
  const navigate = useNavigate();

  const ar = lang === "ar";
  const t = (arabic: string, english: string) =>
    ar ? arabic : english;

  const [name, setName] = useState("");
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setName(user?.name || "");
  }, [user?.name]);

  function resetMessages() {
    setError("");
    setNotice("");
  }

  function handleError(err: unknown) {
    if (err instanceof AuthError && err.status === 401) {
      setUser(null);
      navigate("/login", { replace: true });
      return;
    }

    setError(t(
      "تعذر إكمال الطلب حاول مرة أخرى",
      "Unable to complete your request. Try again."
    ));
  }

  async function saveProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;

    resetMessages();
    setBusy(true);

    try {
      const result = await authRequest("profile", "PATCH", {
        name: name.trim(),
      });

      if (!result.user) {
        throw new Error("INVALID_PROFILE_RESPONSE");
      }

      setUser(result.user);
      setNotice(t(
        "تم حفظ بيانات حسابك بنجاح",
        "Profile updated successfully."
      ));
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  }

  async function changePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;

    resetMessages();

    if (
      password !== confirm ||
      password.length < 8 ||
      current === password
    ) {
      setError(t(
        "تأكد من تطابق كلمة المرور الجديدة واختلافها عن الحالية",
        "Choose a different password and confirm it correctly."
      ));
      return;
    }

    setBusy(true);

    try {
      await authRequest("change-password", "POST", {
        currentPassword: current,
        newPassword: password,
      });

      setCurrent("");
      setPassword("");
      setConfirm("");
      setUser(null);

      navigate("/login", { replace: true });
    } catch (err) {
      if (err instanceof AuthError && err.status === 400) {
        setError(t(
          "تحقق من كلمة المرور الحالية والجديدة",
          "Check your current and new passwords."
        ));
      } else {
        handleError(err);
      }
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    if (busy) return;

    resetMessages();
    setBusy(true);

    try {
      await logout();
      navigate("/", { replace: true });
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <main className="pg-auth-page" role="status">
        {t("جاري تحميل حسابك", "Loading your account...")}
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <main className="pg-auth-page">
      <section className="pg-auth-card pg-settings-card card">

        <div className="pg-auth-heading">
          <span className="pg-auth-mark pg-settings-avatar">
            {Array.from(user.name.trim())[0]?.toUpperCase() || "U"}
          </span>

          <h1 className="gradient-text">
            {t("حسابي", "My account")}
          </h1>

          <p>
            {t(
              "إدارة بيانات حسابك وإعدادات الأمان",
              "Manage your profile and security settings."
            )}
          </p>
        </div>

        {error && (
          <p role="alert" className="pg-auth-error pg-auth-feedback">
            {error}
          </p>
        )}

        {notice && (
          <p role="status" className="pg-auth-notice pg-auth-feedback">
            {notice}
          </p>
        )}

        <form className="pg-auth-form" onSubmit={saveProfile}>
          <h2 className="pg-settings-title">
            <Icon name="user" size={20} />
            {t("المعلومات الشخصية", "Personal information")}
          </h2>

          <label className="pg-auth-field">
            <span>{t("الاسم الكامل", "Full name")}</span>

            <span className="pg-auth-input">
              <input
                value={name}
                autoComplete="name"
                maxLength={100}
                onChange={e => setName(e.target.value)}
                required
                disabled={busy}
              />
            </span>
          </label>

          <label className="pg-auth-field">
            <span>{t("البريد الإلكتروني", "Email address")}</span>

            <span className="pg-auth-input">
              <Icon name="mail" size={19} />
              <input value={user.email} dir="ltr" readOnly />
              <Icon name="check" size={19} />
            </span>
          </label>

          <button
            className="btn btn-main pg-auth-submit"
            type="submit"
            disabled={busy || !name.trim() || name.trim() === user.name}
          >
            {t("حفظ التعديلات", "Save changes")}
          </button>
        </form>

        <div className="pg-settings-divider" />

        <form className="pg-auth-form" onSubmit={changePassword}>
          <h2 className="pg-settings-title">
            <Icon name="layers" size={20} />
            {t("الأمان وكلمة المرور", "Security & password")}
          </h2>

          <label className="pg-auth-field">
            <span>{t("كلمة المرور الحالية", "Current password")}</span>

            <span className="pg-auth-input">
              <input
                type={show ? "text" : "password"}
                autoComplete="current-password"
                value={current}
                maxLength={128}
                onChange={e => setCurrent(e.target.value)}
                required
                disabled={busy}
              />
            </span>
          </label>

          <label className="pg-auth-field">
            <span>{t("كلمة المرور الجديدة", "New password")}</span>

            <span className="pg-auth-input">
              <input
                type={show ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                minLength={8}
                maxLength={128}
                onChange={e => setPassword(e.target.value)}
                required
                disabled={busy}
              />

              <button
                type="button"
                aria-pressed={show}
                aria-label={t(
                  "إظهار أو إخفاء كلمة المرور",
                  "Show or hide password"
                )}
                onClick={() => setShow(!show)}
              >
                <Icon name="eye" size={20} />
              </button>
            </span>
          </label>

          <label className="pg-auth-field">
            <span>{t("تأكيد كلمة المرور", "Confirm password")}</span>

            <span className="pg-auth-input">
              <input
                type={show ? "text" : "password"}
                autoComplete="new-password"
                value={confirm}
                minLength={8}
                maxLength={128}
                onChange={e => setConfirm(e.target.value)}
                required
                disabled={busy}
              />
            </span>
          </label>

          <button
            className="btn btn-main pg-auth-submit"
            type="submit"
            disabled={busy}
          >
            {t("تغيير كلمة المرور", "Change password")}
          </button>
        </form>

        <div className="pg-settings-divider" />

        <div className="pg-settings-actions">
          <Link to="/builder" className="btn btn-line">
            {t("فتح محرر البورتفوليو", "Open builder")}
          </Link>

          <button
            type="button"
            className="btn btn-line pg-signout"
            disabled={busy}
            onClick={signOut}
          >
            {t("تسجيل الخروج", "Sign out")}
          </button>
        </div>

        {busy && (
          <p role="status" className="pg-auth-switch">
            {t("يرجى الانتظار", "Please wait...")}
          </p>
        )}

      </section>
    </main>
  );
}
