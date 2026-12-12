import express, { type ErrorRequestHandler } from "express";
import aiRoutes from "./routes/ai.js";
import { connectDB } from "./db.js";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.js";

const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");
// Defense-in-depth headers for the JSON API; the front-end remains independently served.
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});
app.use(express.json({ limit: "20kb" }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.get("/api/db/health", async (_req, res) => {
  try {
    const db = await connectDB();
    await db.connection.db!.command({ ping: 1 });

    res.json({
      status: "connected",
      database: db.connection.name,
    });
  } catch {
    res.status(503).json({
      status: "disconnected",
    });
  }
});
app.use("/api/ai", aiRoutes);
app.use("/api/auth", authRoutes);
app.use((_req, res) => res.status(404).json({ error: "Not found" }));
const onError: ErrorRequestHandler = (err, _req, res, _next) => {
  const bad = err instanceof SyntaxError;
  res.status(bad ? 400 : 500).json({ error: bad ? "Invalid JSON" : "Server error" });
};
app.use(onError);
export default app;
