import { Router } from "express";
import { prisma } from "../lib/auth";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

// ============================================================
// 1. GET /api/activity-logs — Fetch activity logs
//    - Employees see only their own logs
//    - Admins/Managers can optionally filter by userId
// ============================================================
router.get("/", requireAuth, async (req: any, res) => {
  try {
    const { page = 1, limit = 20, userId, action } = req.query;
    const take = Math.min(Number(limit), 100); // Cap at 100
    const skip = (Number(page) - 1) * take;

    // Build the where clause
    const where: any = {};

    // Non-admin users can only see their own logs
    if (req.user.role === "EMPLOYEE") {
      where.userId = req.user.id;
    } else if (userId) {
      // Admins/Managers can filter by a specific user
      where.userId = userId;
    }

    // Optional action filter
    if (action) {
      where.action = action;
    }

    const [logs, total] = await Promise.all([
      prisma.activityLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take,
        include: {
          user: {
            select: { id: true, name: true, email: true, image: true },
          },
        },
      }),
      prisma.activityLog.count({ where }),
    ]);

    res.json({
      data: logs,
      pagination: {
        page: Number(page),
        limit: take,
        total,
        totalPages: Math.ceil(total / take),
      },
    });
  } catch (error) {
    console.error("Error fetching activity logs:", error);
    res.status(500).json({ error: "Failed to fetch activity logs" });
  }
});

// ============================================================
// 2. POST /api/activity-logs — Create an activity log entry
//    - Typically called internally by other routes/services
//    - Only Admins can manually create logs via API
// ============================================================
router.post(
  "/",
  requireAuth,
  requireRole(["ADMIN"]),
  async (req: any, res) => {
    try {
      const { action, description, userId, metadata } = req.body;

      if (!action || !description) {
        return res
          .status(400)
          .json({ error: "action and description are required" });
      }

      const log = await prisma.activityLog.create({
        data: {
          action,
          description,
          userId: userId || req.user.id,
          ipAddress: req.ip || req.headers["x-forwarded-for"] || null,
          userAgent: req.headers["user-agent"] || null,
          metadata: metadata || null,
        },
      });

      res.status(201).json(log);
    } catch (error) {
      console.error("Error creating activity log:", error);
      res.status(500).json({ error: "Failed to create activity log" });
    }
  }
);

// ============================================================
// 3. GET /api/activity-logs/my — Shortcut: my own logs only
// ============================================================
router.get("/my", requireAuth, async (req: any, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const take = Math.min(Number(limit), 100);
    const skip = (Number(page) - 1) * take;

    const [logs, total] = await Promise.all([
      prisma.activityLog.findMany({
        where: { userId: req.user.id },
        orderBy: { createdAt: "desc" },
        skip,
        take,
      }),
      prisma.activityLog.count({ where: { userId: req.user.id } }),
    ]);

    res.json({
      data: logs,
      pagination: {
        page: Number(page),
        limit: take,
        total,
        totalPages: Math.ceil(total / take),
      },
    });
  } catch (error) {
    console.error("Error fetching my activity logs:", error);
    res.status(500).json({ error: "Failed to fetch activity logs" });
  }
});

export default router;

// ============================================================
// Helper: Use this from other routes to log activity silently
// ============================================================
export async function logActivity(params: {
  userId: string;
  action: string;
  description: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  metadata?: any;
}) {
  try {
    await prisma.activityLog.create({ data: params as any });
  } catch (error) {
    // Silently fail — logging should never break the main flow
    console.error("Failed to log activity:", error);
  }
}
