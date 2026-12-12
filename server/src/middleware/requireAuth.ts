
import {
  type Request,
  type Response,
  type NextFunction,
} from "express";

import { connectDB } from "../db.js";
import { User, Session } from "../models/auth.js";
import { hashToken } from "../utils/auth.js";

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const token = req.cookies?.pg_session;

    if (
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/.test(token)
    ) {
      res.status(401).json({
        error: "Authentication required.",
      });
      return;
    }

    await connectDB();

    const session = await Session.findOne({
      tokenHash: hashToken(token),
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      res.status(401).json({
        error: "Session expired.",
      });
      return;
    }

    const user = await User.findById(session.userId);

    if (!user || !user.emailVerifiedAt || user.suspendedAt) {
      res.status(401).json({
        error: "Authentication required.",
      });
      return;
    }

    res.locals.userId = user._id.toString();
    res.locals.role =
  user.role === "admin" ? "admin" : "user";

    next();
  } catch (error) {
    next(error);
  }
}
