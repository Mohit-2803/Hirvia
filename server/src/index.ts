import express, { Request, Response } from "express";
import cors from "cors";
import "dotenv/config";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth";
import { requireAuth } from "./middleware/auth";
import employeeRoutes from "./routes/employees";
import activityLogRoutes from "./routes/activityLogs";
import profileRoutes from "./routes/profile";
import settingsRoutes from "./routes/settings";

const app = express();
const PORT = 4000;

// Middleware
app.use(express.json());

app.use(
  cors({
    origin: process.env.CLIENT_URL, // http://localhost:3000
    credentials: true, // Required for Auth cookies
    methods: ["GET", "POST", "PUT", "DELETE"],
  })
);

// Auth Route
app.all(["/api/auth", "/api/auth/*path"], toNodeHandler(auth));

// 2. Health Check
app.get("/", (req: Request, res: Response) => {
  res.send("Server is running!");
});

app.get("/api/me", requireAuth, (req: any, res) => {
  res.json({
    message: "You are logged in!",
    user: req.user,
  });
});

app.use("/api/employees", employeeRoutes)
app.use("/api/activity-logs", activityLogRoutes)
app.use("/api/profile", profileRoutes)
app.use("/api/settings", settingsRoutes)

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
