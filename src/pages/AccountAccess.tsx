import GoogleSignIn from "../components/GoogleSignIn";

import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useLang } from "../context/LangContext";
import Icon from "../components/Icon";
import { authRequest, AuthError } from "../services/auth";
import "./Auth.css";
import { useAuth } from "../context/AuthContext";
type Mode = "register" | "forgot" | "reset" | "verify";

export default function AccountAccess({ mode }: { mode: Mode }) {
  const { lang } = useLang();
  const { setUser } = useAuth();
  const ar = lang === "ar";
  const [params] = useSearchParams();

  const token = params.get("token") || "";
  const validToken = /^[a-f0-9]{64}$/.test(token);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const t = (arabic: string, english: string) =>
    ar ? arabic : english;

  const titles = {
    register: t("أنشئ حسابك", "Create your account"),
    forgot: t("نسيت كلمة المرور؟", "Forgot password?"),
    reset: t("كلمة مرور جديدة", "Reset your password"),
    verify: t("تأكيد البريد الإلكتروني", "Verify your email"),
  };

  const descriptions = {
    register: t(
      "احفظ أعمالك وطور مسيرتك من أي مكان",
      "Save your work and build your future from anywhere."
    ),
    forgot: t(
      "أدخل بريدك الإلكتروني لإرسال رابط الاستعادة",
      "Enter your email to receive a password reset link."
    ),
    reset: t(
      "اختر كلمة مرور جديدة وآمنة لحسابك",
      "Choose a new and secure password for your account."
    ),
    verify: t(
      "أكد بريدك الإلكتروني لتفعيل حسابك",
      "Verify your email to activate your account."
    ),
  };

  const buttons = {
    register: t("إنشاء حساب", "Create account"),
    forgot: t("إرسال رابط الاستعادة", "Send reset link"),
    reset: t("تغيير كلمة المرور", "Reset password"),
    verify: t("تأكيد البريد الإلكتروني", "Verify email"),
  };

  const needsPassword = mode === "register" || mode === "reset";
  
  const needsEmail = mode === "register" || mode === "forgot";
  const needsToken = mode === "reset" || mode === "verify";

  const strength = [
    password.length >= 8,
    password.length >= 12,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password) && /[^a-zA-Z0-9]/.test(password),
  ].filter(Boolean).length;

  function handleError(err: unknown) {
    if (err instanceof AuthError) {
      if (err.status === 429) {
        return t(
          "طلبات كثيرة يرجى المحاولة لاحقا",
          "Too many requests. Try again later."
        );
      }

      if (err.status === 409 && mode === "register") {
        return t(
          "البريد الإلكتروني مسجل بالفعل",
          "This email is already registered."
        );
      }

      if (err.status === 400 && needsToken) {
        return t(
          "الرابط غير صالح أو انتهت صلاحيته",
          "This link is invalid or has expired."
        );
      }

      if (err.status === 400) {
        return t(
          "تحقق من البيانات المدخلة",
          "Please check the entered information."
        );
      }
    }

    return t(
      "تعذر إكمال الطلب حاول مرة أخرى",
      "Unable to complete your request. Try again."
    );
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (busy || done) return;

    setError("");
    setNotice("");

    if (needsToken && !validToken) {
      setError(t("الرابط غير صالح", "Invalid link."));
      return;
    }

    if (needsPassword && password.length < 8) {
      setError(t(
        "كلمة المرور يجب ألا تقل عن 8 أحرف",
        "Password must contain at least 8 characters."
      ));
      return;
    }

    if (needsPassword && password !== confirm) {
      setError(t(
        "كلمتا المرور غير متطابقتين",
        "Passwords do not match."
      ));
      return;
    }

    setBusy(true);

    try {
      if (mode === "register") {
        const result = await authRequest("register", "POST", {
          name,
          email,
          password,
          language: lang,
        });

        setNotice(
          result.verificationEmailSent
            ? t(
                "تم إنشاء حسابك تحقق من بريدك لتفعيله",
                "Account created. Check your email to activate it."
              )
            : t(
                "تم إنشاء حسابك أعد إرسال رسالة التأكيد",
                "Account created. Please resend the verification email."
              )
        );
      }

      if (mode === "forgot") {
        await authRequest("forgot-password", "POST", {
          email,
          language: lang,
        });

        setNotice(t(
          "إذا كان البريد مسجلا ستصلك رسالة استعادة",
          "If the account exists, a reset link will be sent."
        ));
      }

     if (mode === "reset") {
  await authRequest("reset-password", "POST", {
    token,
    password,
  });

  setUser(null);

  setNotice(t(
    "تم تغيير كلمة المرور بنجاح يمكنك تسجيل الدخول الآن",
    "Password reset successfully. You can now sign in."
  ));
}

      if (mode === "verify") {
        await authRequest("verify-email", "POST", { token });

        setNotice(t(
          "تم تأكيد بريدك الإلكتروني بنجاح",
          "Your email has been verified successfully."
        ));
      }

      setPassword("");
      setConfirm("");
      setDone(true);

      if (needsToken) {
        window.history.replaceState(
          window.history.state,
          "",
          window.location.pathname
        );
      }
    } catch (err) {
      setError(handleError(err));
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    if (busy) return;

    setBusy(true);
    setError("");

    try {
      await authRequest("resend-verification", "POST", {
        email,
        language: lang,
      });

      setNotice(t(
        "تحقق من بريدك الإلكتروني ومجلد الرسائل غير المرغوب فيها",
        "Check your inbox and spam folder for the verification email."
      ));
    } catch (err) {
      setError(handleError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="pg-auth-page">
      <section className={mode === "register" ? "pg-auth-card card pg-auth-register-card" : "pg-auth-card card"}>
        <div className="pg-auth-heading">
          <span className="pg-auth-mark">
            <Icon
              name={mode === "register" ? "user" : "mail"}
              size={28}
            />
          </span>

          <h1 className="gradient-text">{titles[mode]}</h1>
          <p>{descriptions[mode]}</p>
        </div>

        {!done && mode === "register" && <GoogleSignIn disabled={busy} onBusy={setBusy} />}
        {!done && (
          <form className="pg-auth-form" onSubmit={submit}>

            {mode === "register" && (
              <label className="pg-auth-field">
                <span>{t("الاسم الكامل", "Full name")}</span>

                <span className="pg-auth-input">
                  <Icon name="user" size={19} />

                  <input
                    type="text"
                    autoComplete="name"
                    value={name}
                    maxLength={100}
                    onChange={e => setName(e.target.value)}
                    required
                    disabled={busy}
                  />
                </span>
              </label>
            )}

            {needsEmail && (
              <label className="pg-auth-field">
                <span>{t("البريد الإلكتروني", "Email address")}</span>

                <span className="pg-auth-input">
                  <Icon name="mail" size={19} />

                  <input
                    type="email"
                    dir="ltr"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    maxLength={254}
                    onChange={e => setEmail(e.target.value)}
                    required
                    disabled={busy}
                  />
                </span>
              </label>
            )}

            {needsPassword && (
              <>
                <label className="pg-auth-field">
                  <span>{t("كلمة المرور", "Password")}</span>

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
                      onClick={() => setShow(!show)}
                      aria-pressed={show}
                      aria-label={t(
                        "إظهار أو إخفاء كلمة المرور",
                        "Show or hide password"
                      )}
                    >
                      <Icon name="eye" size={20} />
                    </button>
                  </span>
                </label>

                {password && (
                  <div className="pg-password-strength">
                    <div
                      className="pg-strength-bars"
                      data-strength={strength}
                      aria-hidden="true"
                    >
                      {[1, 2, 3, 4].map(level => (
                        <span
                          key={level}
                          className={strength >= level ? "active" : ""}
                        />
                      ))}
                    </div>

                    <span className="pg-strength-label">
                      {strength <= 1
                        ? t("كلمة مرور ضعيفة", "Weak password")
                        : strength <= 2
                        ? t("كلمة مرور متوسطة", "Fair password")
                        : strength === 3
                        ? t("كلمة مرور جيدة", "Good password")
                        : t("كلمة مرور قوية", "Strong password")}
                    </span>
                  </div>
                )}

                <label className="pg-auth-field">
                  <span>
                    {t("تأكيد كلمة المرور", "Confirm password")}
                  </span>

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
              </>
            )}

            {needsToken && !validToken && (
              <p role="alert" className="pg-auth-error">
                {t(
                  "رابط غير صالح يرجى طلب رابط جديد",
                  "Invalid link. Please request a new one."
                )}
              </p>
            )}

            <button
              className="btn btn-main pg-auth-submit"
              type="submit"
              disabled={busy || (needsToken && !validToken)}
            >
              {busy
                ? t("يرجى الانتظار", "Please wait...")
                : buttons[mode]}
            </button>
          </form>
        )}

        {error && (
          <p role="alert" className="pg-auth-error pg-auth-feedback">
            {error}
          </p>
        )}

        {notice && (
          <div role="status" className="pg-auth-notice pg-auth-feedback">
            {notice}
          </div>
        )}

        {done && mode === "register" && (
          <button
            className="btn btn-line pg-auth-submit pg-auth-feedback"
            disabled={busy}
            onClick={resend}
          >
            {busy
              ? t("يرجى الانتظار", "Please wait...")
              : t("إعادة إرسال رسالة التأكيد", "Resend verification email")}
          </button>
        )}

        {mode === "reset" && !done && (
          <p className="pg-auth-switch">
            <Link to="/forgot-password">
              {t("طلب رابط جديد", "Request a new link")}
            </Link>
          </p>
        )}

        <p className="pg-auth-switch">
          {mode === "register" && (
            <>{t("لديك حساب بالفعل؟", "Already have an account?")}{" "}</>
          )}

          <Link to="/login">
            {mode === "register" || done
              ? t("تسجيل الدخول", "Sign in")
              : t("العودة لتسجيل الدخول", "Back to sign in")}
          </Link>
        </p>

        <Link to="/builder" className="pg-auth-guest">
          {t("المتابعة بدون حساب", "Continue as guest")}
          <Icon name="arrow" size={18} />
        </Link>
      </section>
    </main>
  );
}
