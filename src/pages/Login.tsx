import GoogleSignIn from "../components/GoogleSignIn";

import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLang } from "../context/LangContext";
import Icon from "../components/Icon";
import {
  authRequest,
  AuthError,
} from "../services/auth";
import "./Auth.css";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [unverified, setUnverified] = useState(false);
  const [notice, setNotice] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;

    setBusy(true);
    setError("");
    setNotice("");
    setUnverified(false);

    try {
     const result = await authRequest("login", "POST", {
  email,
  password,
  rememberMe: remember,
});

if (!result.user) {
  throw new Error("INVALID_LOGIN_RESPONSE");
}

setUser(result.user);

      navigate(
  result.user.role === "admin"
    ? "/admin"
    : "/dashboard",
  { replace: true }
);
    } catch (err) {
      if (
        err instanceof AuthError &&
        err.code === "EMAIL_NOT_VERIFIED"
      ) {
        setUnverified(true);
        setError(ar
          ? "أكد بريدك الإلكتروني أولا"
          : "Please verify your email first.");
      } else if (
        err instanceof AuthError &&
        err.status === 401
      ) {
        setError(ar
          ? "البريد الإلكتروني أو كلمة المرور غير صحيحة"
          : "Invalid email or password.");
      } else if (
        err instanceof AuthError &&
        err.status === 429
      ) {
        setError(ar
          ? "محاولات كثيرة يرجى المحاولة لاحقا"
          : "Too many attempts. Try again later.");
      } else {
        setError(ar
          ? "تعذر تسجيل الدخول تحقق من الاتصال"
          : "Unable to sign in. Check your connection.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    if (busy) return;

    setBusy(true);
    setNotice("");

    try {
      await authRequest("resend-verification", "POST", {
        email,
        language: lang,
      });

      setNotice(ar
        ? "تحقق من بريدك الإلكتروني"
        : "Please check your inbox.");
    } catch {
      setError(ar
        ? "تعذر إرسال الطلب حاول مرة أخرى"
        : "Unable to send the request. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="pg-auth-page">
      <section className="pg-auth-card card">
        <div className="pg-auth-heading">
          <span className="pg-auth-mark">
            <Icon name="user" size={28} />
          </span>

          <h1 className="gradient-text">
            {ar ? "أهلا بعودتك" : "Welcome back"}
          </h1>

          <p>
            {ar
              ? "ابدأ رحلتك نحو بورتفوليو احترافي"
              : "Your next great portfolio starts here."}
          </p>
        </div>

        <GoogleSignIn disabled={busy} onBusy={setBusy} />
        <form className="pg-auth-form" onSubmit={submit}>
          <label className="pg-auth-field">
            <span>
              {ar ? "البريد الإلكتروني" : "Email address"}
            </span>

            <span className="pg-auth-input">
              <Icon name="mail" size={19} />
              <input
                type="email"
                dir="ltr"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                maxLength={254}
                onChange={e => {
                  setEmail(e.target.value);
                  setUnverified(false);
                  setError("");
                  setNotice("");
                }}
                required
                disabled={busy}
              />
            </span>
          </label>

          <label className="pg-auth-field">
            <span>
              {ar ? "كلمة المرور" : "Password"}
            </span>

            <span className="pg-auth-input">
              <input
                type={show ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                maxLength={128}
                onChange={e => setPassword(e.target.value)}
                required
                disabled={busy}
              />

              <button
                type="button"
                onClick={() => setShow(!show)}
                aria-pressed={show}
                aria-label={ar
                  ? "إظهار أو إخفاء كلمة المرور"
                  : "Show or hide password"}
              >
                <Icon name="eye" size={20} />
              </button>
            </span>
          </label>

          <div className="pg-auth-options">
            <label className="pg-auth-check">
              <input
                type="checkbox"
                checked={remember}
                onChange={e => setRemember(e.target.checked)}
              />
              {ar ? "تذكرني" : "Remember me"}
            </label>

            <Link to="/forgot-password">
              {ar ? "نسيت كلمة المرور؟" : "Forgot password?"}
            </Link>
          </div>

          {error && (
            <p role="alert" className="pg-auth-error">
              {error}
            </p>
          )}

          {unverified && (
            <button
              type="button"
              className="btn btn-line"
              disabled={busy}
              onClick={resend}
            >
              {ar
                ? "إعادة إرسال رسالة التأكيد"
                : "Resend verification email"}
            </button>
          )}

          {notice && (
            <p role="status" className="pg-auth-notice">
              {notice}
            </p>
          )}

          <button
            className="btn btn-main pg-auth-submit"
            type="submit"
            disabled={busy}
          >
            {busy
              ? ar ? "يرجى الانتظار..." : "Please wait..."
              : ar ? "تسجيل الدخول" : "Sign in"}
          </button>
        </form>

        <p className="pg-auth-switch">
          {ar ? "ليس لديك حساب؟" : "New to Portfolio Genie?"}
          {" "}
          <Link to="/register">
            {ar ? "إنشاء حساب" : "Create account"}
          </Link>
        </p>

        <Link to="/builder" className="pg-auth-guest">
          {ar ? "المتابعة بدون حساب" : "Continue as guest"}
          <Icon name="arrow" size={18} />
        </Link>
      </section>
    </main>
  );
}
