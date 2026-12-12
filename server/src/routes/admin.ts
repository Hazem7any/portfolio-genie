import managementRoutes from "./adminManagement.js";

import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import { requireAuth } from "../middleware/requireAuth.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { User, Session } from "../models/auth.js";
import { Portfolio } from "../models/portfolio.js";

const router = Router();

router.use((_, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

router.use(rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
}));

router.use(requireAuth);
router.use(requireAdmin);

router.get("/overview", async (_req, res, next) => {
  try {
    const now = new Date();

    const [
      totalUsers,
      verifiedUsers,
      admins,
      totalPortfolios,
      activeSessions,
      newUsers,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({
        emailVerifiedAt: { $type: "date" },
      }),
      User.countDocuments({
        role: "admin",
      }),
      Portfolio.countDocuments(),
      Session.countDocuments({
        expiresAt: { $gt: now },
      }),
      User.countDocuments({
        createdAt: {
          $gte: new Date(
            now.getTime() - 7 * 24 * 60 * 60 * 1000
          ),
        },
      }),
    ]);

    res.json({
      stats: {
        totalUsers,
        verifiedUsers,
        unverifiedUsers: totalUsers - verifiedUsers,
        admins,
        totalPortfolios,
        activeSessions,
        newUsersLast7Days: newUsers,
      },
      generatedAt: now.toISOString(),
    });
  } catch (error) {
    next(error);
  }
});



router.get("/users", async (req, res, next) => {
  try {
    const page = Math.min(
      10000,
      Math.max(1, Number.parseInt(String(req.query.page), 10) || 1)
    );

    const limit = 20;

    const search = typeof req.query.search === "string"
      ? req.query.search.trim().slice(0, 100)
      : "";

    const role = req.query.role;
    const status = req.query.status;

    const filter: Record<string, any> = {};

    if (search) {
      const escaped = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { name: { $regex: escaped, $options: "i" } },
        { email: { $regex: escaped, $options: "i" } },
      ];
    }

    if (role === "admin") {
      filter.role = "admin";
    } else if (role === "user") {
      filter.role = { $ne: "admin" };
    }

    if (status === "verified") {
      filter.emailVerifiedAt = { $type: "date" };
    } else if (status === "unverified") {
      filter.emailVerifiedAt = null;
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select("name email role emailVerifiedAt createdAt")
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      User.countDocuments(filter),
    ]);

    res.json({
      users: users.map(user => ({
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role === "admin" ? "admin" : "user",
        verified: Boolean(user.emailVerifiedAt),
        createdAt: user.createdAt,
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    next(error);
  }
});

router.use(managementRoutes);

export default router;
