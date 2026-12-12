import { OAuth2Client } from "google-auth-library";
import { registrationAvailable } from "../services/platformPolicy.js";
import {
  Router,
  type Request,
  type Response,
  type NextFunction,
} from "express";

import { rateLimit } from "express-rate-limit";
import { connectDB } from "../db.js";
import { User, Session } from "../models/auth.js";

import {
  hashPassword,
  verifyPassword,
  generateToken,
  hashToken,
} from "../utils/auth.js";

import accountRecoveryRoutes, {
  issueVerification,
} from "./accountRecovery.js";
const router = Router();
const COOKIE_NAME = "pg_session";

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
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

function cookieOptions() {
  return {
    httpOnly: true,
    secure: (process.env.APP_URL || "").startsWith("https://"),
    sameSite: "strict" as const,
    path: "/",
  };
}

router.use((req, res, next) => {
  const origin = req.get("origin");
  const allowed = process.env.APP_URL;

  if (
    req.method !== "GET" &&
    origin &&
    (!allowed || origin !== new URL(allowed).origin)
  ) {
    res.status(403).json({ error: "Invalid origin" });
    return;
  }

  next();
});

router.post("/register", limiter, handle(async (req, res) => {
  const name = String(req.body?.name || "").trim();
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = req.body?.password;

  if (
    !name ||
    name.length > 100 ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 128
  ) {
    res.status(400).json({
      error: "Please enter valid account details.",
    });
    return;
  }

  await connectDB();
  await User.init();

  const passwordHash = await hashPassword(password);

  try {
    const user = await User.create({
      name,
      email,
      passwordHash,
    });
    let verificationEmailSent = false;

try {
  verificationEmailSent = await issueVerification(
    email,
    req.body?.language === "ar" ? "ar" : "en"
  );
} catch {
  console.warn("Account created but verification email failed.");
}

    res.status(201).json({
      message: "Account created successfully. Please verify your email.",
verificationRequired: true,
verificationEmailSent,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role === "admin" ? "admin" : "user",
      },
    });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      res.status(409).json({
        error: "Email is already registered.",
      });
      return;
    }

    throw error;
  }
}));

router.post("/login", limiter, handle(async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = req.body?.password;
  const rememberMe = req.body?.rememberMe === true;

  if (
    !email ||
    email.length > 254 ||
    typeof password !== "string" ||
    !password ||
    password.length > 128
  ) {
    res.status(400).json({
      error: "Email and password are required.",
    });
    return;
  }

  await connectDB();

  const user = await User.findOne({ email })
    .select("+passwordHash");

  const valid = await verifyPassword(
    password,
    user?.passwordHash || `${"0".repeat(32)}:${"0".repeat(128)}`
  );

  if (!user || !valid) {
    res.status(401).json({
      error: "Invalid email or password.",
    });
    return;
  }
if (!user.emailVerifiedAt) {
  res.status(403).json({
    error: "Please verify your email before signing in.",
    code: "EMAIL_NOT_VERIFIED",
  });
  return;
}
  const token = generateToken();

  const duration = rememberMe
    ? 30 * 24 * 60 * 60 * 1000
    : 24 * 60 * 60 * 1000;

  await Session.init();

  await Session.create({
    userId: user._id,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + duration),
  });

  res.cookie(COOKIE_NAME, token, {
    ...cookieOptions(),
    ...(rememberMe ? { maxAge: duration } : {}),
  });

  res.json({
    message: "Login successful.",
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role === "admin" ? "admin" : "user",
    },
  });
}));

router.get("/me", handle(async (req, res) => {
  const token = req.cookies?.[COOKIE_NAME];

  if (typeof token !== "string" || !token) {
    res.status(401).json({ error: "Not authenticated." });
    return;
  }

  await connectDB();

  const session = await Session.findOne({
    tokenHash: hashToken(token),
    expiresAt: { $gt: new Date() },
  });

  if (!session) {
    res.status(401).json({ error: "Session expired." });
    return;
  }

  const user = await User.findById(session.userId);

  if (!user) {
    res.status(401).json({ error: "User not found." });
    return;
  }

  res.json({
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role === "admin" ? "admin" : "user",
    },
  });
}));

router.post("/logout", handle(async (req, res) => {
  const token = req.cookies?.[COOKIE_NAME];

  if (typeof token === "string" && token) {
    await connectDB();

    await Session.deleteOne({
      tokenHash: hashToken(token),
    });
  }

  res.clearCookie(COOKIE_NAME, cookieOptions());

  res.json({
    message: "Logged out successfully.",
  });
}));


async function getAuthenticatedUser(req: Request) {
  const token = req.cookies?.[COOKIE_NAME];

  if (typeof token !== "string" || !token) {
    return null;
  }

  await connectDB();

  const session = await Session.findOne({
    tokenHash: hashToken(token),
    expiresAt: { $gt: new Date() },
  });

  if (!session) return null;

  return User.findById(session.userId)
    .select("+passwordHash");
}

router.patch("/profile", limiter, handle(async (req, res) => {
  const user = await getAuthenticatedUser(req);

  if (!user) {
    res.status(401).json({
      error: "Not authenticated.",
    });
    return;
  }

  const name = req.body?.name;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.trim().length > 100
  ) {
    res.status(400).json({
      error: "Please enter a valid name.",
    });
    return;
  }

  const updated = await User.findByIdAndUpdate(
    user._id,
    { $set: { name: name.trim() } },
    { new: true, runValidators: true }
  );

  if (!updated) {
    res.status(404).json({
      error: "User not found.",
    });
    return;
  }

  res.json({
    message: "Profile updated successfully.",
    user: {
      id: updated._id.toString(),
      name: updated.name,
      email: updated.email,
      role: updated.role === "admin" ? "admin" : "user",
    },
  });
}));

router.post("/change-password", limiter, handle(async (req, res) => {
  const user = await getAuthenticatedUser(req);

  if (!user) {
    res.status(401).json({
      error: "Not authenticated.",
    });
    return;
  }

  const { currentPassword, newPassword } = req.body || {};

  if (
    typeof currentPassword !== "string" ||
    currentPassword.length < 1 ||
    currentPassword.length > 128 ||
    typeof newPassword !== "string" ||
    newPassword.length < 8 ||
    newPassword.length > 128 ||
    currentPassword === newPassword
  ) {
    res.status(400).json({
      error: "Please enter valid and different passwords.",
    });
    return;
  }

  const valid = await verifyPassword(
    currentPassword,
    user.passwordHash
  );

  if (!valid) {
    res.status(400).json({
      error: "Current password is incorrect.",
    });
    return;
  }

  const passwordHash = await hashPassword(newPassword);
  const db = await connectDB();

  const changed = await db.connection.transaction(
    async (session) => {
      const result = await User.updateOne(
        {
          _id: user._id,
          passwordHash: user.passwordHash,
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

      if (result.modifiedCount !== 1) {
        return false;
      }

      await Session.deleteMany(
        { userId: user._id },
        { session }
      );

      return true;
    }
  );

  if (!changed) {
    res.status(409).json({
      error: "Account changed. Please try again.",
    });
    return;
  }

  res.clearCookie(COOKIE_NAME, cookieOptions());

  res.json({
    message: "Password changed successfully. Please sign in again.",
  });
}));

// Google Identity Services: verified ID token and browser-bound nonce.
const googleClientId = process.env.GOOGLE_CLIENT_ID || "543250638367-9f6t47hqqcnd0utt6p3ptqfkr4e9frj8.apps.googleusercontent.com";
const googleVerifier = new OAuth2Client(googleClientId);
const googleNonceCookie = "pg_google_nonce";
const googleNonceOptions = () => ({ ...cookieOptions(), path: "/api/auth/google" });
const googleLimiter = rateLimit({windowMs: 15 * 60 * 1000, limit: 40, standardHeaders: true, legacyHeaders: false});

router.get("/google/config", googleLimiter, handle(async (_req, res) => {
  const nonce = generateToken();
  res.cookie(googleNonceCookie, hashToken(nonce), {...googleNonceOptions(), maxAge: 10 * 60 * 1000});
  res.json({clientId: googleClientId, nonce});
}));

router.post("/google", limiter, handle(async (req, res) => {
  const origin = req.get("origin");
  if (!origin || !process.env.APP_URL || origin !== new URL(process.env.APP_URL).origin || !req.is("application/json")) {
    res.status(403).json({error: "Invalid origin"}); return;
  }
  const credential = req.body?.credential;
  const expected = req.cookies?.[googleNonceCookie];
  res.clearCookie(googleNonceCookie, googleNonceOptions());
  if (typeof credential !== "string" || credential.length > 12000 || typeof expected !== "string" || !/^[a-f0-9]{64}$/.test(expected)) {
    res.status(400).json({code:"GOOGLE_RETRY",error:"Please try Google sign-in again."}); return;
  }
  let claims: import("google-auth-library").TokenPayload | undefined;
  try {
    claims = (await googleVerifier.verifyIdToken({idToken: credential, audience: googleClientId})).getPayload();
  } catch {
    res.status(401).json({code:"GOOGLE_INVALID",error:"Google identity could not be verified."}); return;
  }
  const nonce = (claims as (typeof claims & {nonce?: unknown}))?.nonce;
  const email = claims?.email?.trim().toLowerCase();
  const subject = claims?.sub;
  if (!claims || claims.email_verified !== true || typeof nonce !== "string" || hashToken(nonce) !== expected || !email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !subject || subject.length > 255) {
    res.status(401).json({code:"GOOGLE_INVALID",error:"Google identity could not be verified."}); return;
  }
  // For third-party addresses Google may no longer control the mailbox.
  const gmail = email.endsWith("@gmail.com");
  if (!gmail && !claims.hd) {
    res.status(403).json({code:"GOOGLE_EMAIL_UNSUPPORTED",error:"Use email and password for this address."}); return;
  }
  const db = await connectDB();
  await User.init(); await Session.init();
  let user = await User.findOne({googleSubject: subject});
  if (!user) {
    const existing = await User.findOne({email});
    if (existing) {
      // Only Google-authoritative Gmail addresses with a verified, ordinary account may auto-link.
      if (!gmail || existing.role !== "user" || existing.suspendedAt || !existing.emailVerifiedAt || existing.googleSubject) {
        res.status(409).json({code:"GOOGLE_USE_PASSWORD",error:"Sign in with your existing email and password."}); return;
      }
      try {
        user = await User.findOneAndUpdate({_id:existing._id,email,role:"user",suspendedAt:null,emailVerifiedAt:{$ne:null},googleSubject:{$exists:false}},{$set:{googleSubject:subject}},{new:true,runValidators:true});
      } catch (error) { if ((error as {code?:number}).code !== 11000) throw error; }
    } else {
      if (!(await registrationAvailable())) {res.status(503).json({code:"REGISTRATION_DISABLED",error:"Registration temporarily unavailable."});return;}
      try {
        user = await User.create({name: (claims.name || email.split("@")[0]).trim().slice(0,100) || "Google user", email, passwordHash:await hashPassword(generateToken()), googleSubject:subject, emailVerifiedAt:new Date(), role:"user"});
      } catch (error) {if ((error as {code?:number}).code !== 11000) throw error;}
    }
  }
  if (!user || user.email !== email || user.role !== "user" || user.suspendedAt || !user.emailVerifiedAt) {
    res.status(403).json({code:"GOOGLE_USE_PASSWORD",error:"Sign in with your existing email and password."});return;
  }
  const token = generateToken();
  const duration = 24 * 60 * 60 * 1000;
  const id = user._id;
  // Write to the user within the session transaction to serialize with admin role changes.
  const signedIn = await db.connection.transaction(async (session) => {
    const active = await User.findOneAndUpdate({_id:id,email,googleSubject:subject,role:"user",suspendedAt:null,emailVerifiedAt:{$ne:null}},{$set:{googleLastLoginAt:new Date()}},{new:true,session});
    if (!active) return null;
    await Session.create([{userId:active._id,tokenHash:hashToken(token),expiresAt:new Date(Date.now()+duration)}],{session});
    return {id:active._id.toString(),name:active.name,email:active.email,role:"user"};
  });
  if (!signedIn) {res.status(403).json({code:"GOOGLE_USE_PASSWORD",error:"Sign in with your existing email and password."});return;}
  res.cookie(COOKIE_NAME,token,cookieOptions());
  res.json({message:"Login successful.",user:signedIn});
}));

router.use(accountRecoveryRoutes);
export default router;