
import {
  Router,
  type Request,
  type Response,
  type NextFunction,
} from "express";

import { rateLimit } from "express-rate-limit";
import { connectDB } from "../db.js";
import { User, Session } from "../models/auth.js";
import { sendAccountEmail } from "../services/mail.js";

import {
  generateToken,
  hashToken,
  hashPassword,
} from "../utils/auth.js";

const router = Router();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many requests. Try again later.",
  },
});

function handle(
  fn: (req: Request, res: Response) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };
}

function getEmail(req: Request) {
  return String(req.body?.email || "").trim().toLowerCase();
}

function getLanguage(req: Request): "ar" | "en" {
  return req.body?.language === "ar" ? "ar" : "en";
}

function validEmail(email: string) {
  return (
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  );
}

function validToken(token: unknown): token is string {
  return typeof token === "string" &&
    /^[a-f0-9]{64}$/.test(token);
}

export async function issueVerification(
  email: string,
  language: "ar" | "en" = "en"
) {
  await connectDB();

  const token = generateToken();

  const user = await User.findOneAndUpdate(
    {
      email,
      emailVerifiedAt: null,
    },
    {
      $set: {
        emailVerificationTokenHash: hashToken(token),
        emailVerificationExpiresAt: new Date(
          Date.now() + 24 * 60 * 60 * 1000
        ),
      },
    }
  );

  if (!user) return false;

  await sendAccountEmail(
    email,
    token,
    "verify",
    language
  );

  return true;
}

router.post("/verify-email", limiter, handle(async (req, res) => {
  const token = req.body?.token;

  if (!validToken(token)) {
    res.status(400).json({
      error: "Invalid or expired verification link.",
    });
    return;
  }

  await connectDB();

  const user = await User.findOneAndUpdate(
    {
      emailVerifiedAt: null,
      emailVerificationTokenHash: hashToken(token),
      emailVerificationExpiresAt: { $gt: new Date() },
    },
    {
      $set: {
        emailVerifiedAt: new Date(),
      },
      $unset: {
        emailVerificationTokenHash: 1,
        emailVerificationExpiresAt: 1,
      },
    }
  );

  if (!user) {
    res.status(400).json({
      error: "Invalid or expired verification link.",
    });
    return;
  }

  res.json({
    message: "Email verified successfully.",
  });
}));

router.post("/resend-verification", limiter, handle(async (req, res) => {
  const email = getEmail(req);

  if (!validEmail(email)) {
    res.status(400).json({
      error: "Invalid email address.",
    });
    return;
  }

  try {
    await issueVerification(email, getLanguage(req));
  } catch {
    console.warn("Verification email request failed.");
  }

  res.json({
    message: "If verification is required, an email will be sent.",
  });
}));

router.post("/forgot-password", limiter, handle(async (req, res) => {
  const email = getEmail(req);

  if (!validEmail(email)) {
    res.status(400).json({
      error: "Invalid email address.",
    });
    return;
  }

  await connectDB();

  const token = generateToken();

  const user = await User.findOneAndUpdate(
    {
      email,
      emailVerifiedAt: { $ne: null },
    },
    {
      $set: {
        passwordResetTokenHash: hashToken(token),
        passwordResetExpiresAt: new Date(
          Date.now() + 15 * 60 * 1000
        ),
      },
    }
  );

  if (user) {
    try {
      await sendAccountEmail(
        email,
        token,
        "reset",
        getLanguage(req)
      );
    } catch {
      console.warn("Password reset email failed.");
    }
  }

  res.json({
    message: "If the account exists, a reset link will be sent.",
  });
}));

router.post("/reset-password", limiter, handle(async (req, res) => {
  const { token, password } = req.body || {};

  if (
    !validToken(token) ||
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 128
  ) {
    res.status(400).json({
      error: "Invalid token or password.",
    });
    return;
  }

  const db = await connectDB();
  const passwordHash = await hashPassword(password);

  const changed = await db.connection.transaction(
    async (session) => {
      const user = await User.findOneAndUpdate(
        {
          passwordResetTokenHash: hashToken(token),
          passwordResetExpiresAt: { $gt: new Date() },
        },
        {
          $set: { passwordHash },
          $unset: {
            passwordResetTokenHash: 1,
            passwordResetExpiresAt: 1,
          },
        },
        { session }
      );

      if (!user) return false;

      await Session.deleteMany(
        { userId: user._id },
        { session }
      );

      return true;
    }
  );

  if (!changed) {
    res.status(400).json({
      error: "Invalid or expired password reset link.",
    });
    return;
  }

  res.clearCookie("pg_session", {
    httpOnly: true,
    secure: (process.env.APP_URL || "").startsWith("https://"),
    sameSite: "strict",
    path: "/",
  });

  res.json({
    message: "Password reset successfully. Please sign in again.",
  });
}));

export default router;
