import {
  type Request,
  type Response,
  type NextFunction,
} from "express";

export function requireAdmin(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  if (res.locals.role !== "admin") {
    res.status(403).json({
      error: "Administrator access required.",
      code: "ADMIN_REQUIRED",
    });
    return;
  }

  next();
}