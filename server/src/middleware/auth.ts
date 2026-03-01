import { Request, Response, NextFunction } from "express";
import { auth } from "../lib/auth"; // Your Better Auth instance
import { fromNodeHeaders } from "better-auth/node";

export const requireAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // Attach session to request object for further use
    (req as any).user = session.user;
    (req as any).session = session.session;

    next();
  } catch (error) {
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

export const requireRole = (allowedRoles: string[]) => {
  return (req: any, res: any, next: any) => {
    // 1. Ensure the user exists (requireAuth should run before this)
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized: Please log in." });
    }

    // 2. Check if the user's role is in the allowed list
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: "Forbidden: You do not have permission to perform this action." 
      });
    }

    // 3. User has the right role, proceed!
    next();
  };
};