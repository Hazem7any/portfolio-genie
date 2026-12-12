import { EmailEvent } from "../models/emailEvent.js";
import { connectDB as connectMailLogDB } from "../db.js";

import nodemailer from "nodemailer";

type MailPurpose = "verify" | "reset";
type Language = "ar" | "en";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function sendAccountEmailInternal(
  email: string,
  token: string,
  purpose: MailPurpose,
  language: Language = "en"
) {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const appUrl = process.env.APP_URL;

  if (!user || !pass || !appUrl) {
    throw new Error("EMAIL_SERVICE_NOT_CONFIGURED");
  }

  const secure = process.env.SMTP_SECURE === "true";

  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT || 465),
    secure,
    requireTLS: !secure,
    auth: { user, pass },
  });

  const isArabic = language === "ar";
  const isVerify = purpose === "verify";

  const url = new URL(
    isVerify ? "/verify-email" : "/reset-password",
    appUrl
  );

  url.searchParams.set("token", token);

  const title = isVerify
    ? isArabic
      ? "تأكيد البريد الإلكتروني"
      : "Verify your email"
    : isArabic
      ? "استعادة كلمة المرور"
      : "Reset your password";

  const description = isVerify
    ? isArabic
      ? "أهلا بك في Portfolio Genie. أكد بريدك الإلكتروني لتفعيل حسابك."
      : "Welcome to Portfolio Genie. Verify your email to activate your account."
    : isArabic
      ? "اضغط على الزر لتعيين كلمة مرور جديدة لحسابك."
      : "Click the button below to reset your account password.";

  const expiry = isVerify
    ? isArabic
      ? "الرابط صالح لمدة 24 ساعة."
      : "This link expires in 24 hours."
    : isArabic
      ? "الرابط صالح لمدة 15 دقيقة."
      : "This link expires in 15 minutes.";

  const ignore = isArabic
    ? "إذا لم تطلب هذه الرسالة يمكنك تجاهلها."
    : "If you did not request this email, you can safely ignore it.";

  const link = escapeHtml(url.toString());

  const html = `
    <div dir="${isArabic ? "rtl" : "ltr"}"
      style="background:#f4f2fa;padding:40px 15px;font-family:Arial,sans-serif">

      <div style="max-width:520px;margin:auto;background:#ffffff;
        border-radius:20px;overflow:hidden;border:1px solid #e9e2f5">

        <div style="background:#7047eb;padding:32px;text-align:center;color:white">
          <h1 style="margin:0;font-size:26px">Portfolio Genie</h1>
          <p style="margin:10px 0 0">Your future starts here.</p>
        </div>

        <div style="padding:35px;color:#201a32">
          <h2 style="font-size:23px">${title}</h2>

          <p style="line-height:1.8">${description}</p>

          <div style="text-align:center;margin:32px 0">
            <a href="${link}"
              style="display:inline-block;background:#7047eb;
              color:#ffffff;padding:15px 30px;border-radius:10px;
              text-decoration:none;font-weight:bold">
              ${title}
            </a>
          </div>

          <p style="color:#776c8a;font-size:13px">${expiry}</p>
          <p style="color:#776c8a;font-size:13px">${ignore}</p>
        </div>

        <div style="background:#f9f7fc;padding:20px;
          text-align:center;color:#887e99;font-size:12px">
          Portfolio Genie | AI-Powered Portfolio Builder
        </div>

      </div>
    </div>
  `;

  const info = await transport.sendMail({
    from: {
      name: process.env.MAIL_FROM_NAME || "Portfolio Genie",
      address: user,
    },
    to: email,
    subject: `Portfolio Genie - ${title}`,
    text: `${title}\n${description}\n${url.toString()}\n${expiry}\n${ignore}`,
    html,
  });

  if (!info.accepted.length) {
    throw new Error("EMAIL_NOT_ACCEPTED");
  }

  return info;
}

async function logMailOutcome(purpose:unknown,outcome:"completed"|"failed"){
 if(purpose!=="verify"&&purpose!=="reset")return;
 try{await connectMailLogDB();await EmailEvent.create({purpose,outcome,expiresAt:new Date(Date.now()+30*86400000)});}catch{console.error("Email event logging failed");}
}
export async function sendAccountEmail(...args:Parameters<typeof sendAccountEmailInternal>){
 try{const result=await sendAccountEmailInternal(...args);void logMailOutcome(args[2],(result as unknown)===false?"failed":"completed");return result;}
 catch(error){void logMailOutcome(args[2],"failed");throw error;}
}
