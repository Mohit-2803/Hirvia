import { Router } from "express";
import { prisma } from "../lib/auth";
import { requireAuth } from "../middleware/auth";

const router = Router();

// GET /api/settings/company
router.get("/company", async (req, res) => {
  try {
    let settings = await prisma.companySettings.findUnique({
      where: { id: "global" }
    });

    if (!settings) {
      settings = await prisma.companySettings.create({
        data: { id: "global" }
      });
    }

    res.json(settings);
  } catch (err) {
    console.error("Failed to fetch company settings:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// PUT /api/settings/company
router.put("/company", requireAuth, async (req: any, res) => {
  try {
    // Only Admin or Manager should be able to update global settings
    if (req.user.role !== "ADMIN" && req.user.role !== "MANAGER") {
      return res.status(403).json({ error: "Forbidden. Admin or Manager only." });
    }

    const { logoUrl } = req.body;

    const settings = await prisma.companySettings.upsert({
      where: { id: "global" },
      update: { logoUrl },
      create: { id: "global", logoUrl }
    });

    res.json({ message: "Settings updated successfully", settings });
  } catch (err) {
    console.error("Failed to update company settings:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// ==========================================
// EMAIL TEMPLATES
// ==========================================

// GET /api/settings/email/template/:name
router.get("/email/template/:name", requireAuth, async (req: any, res) => {
  try {
    const { name } = req.params;
    
    // Only Admin or Manager
    if (req.user.role !== "ADMIN" && req.user.role !== "MANAGER") {
      return res.status(403).json({ error: "Forbidden." });
    }

    const template = await prisma.emailTemplate.findUnique({
      where: { name }
    });

    res.json(template || { name, subject: "", bodyHtml: "" }); // Return empty shell if not found
  } catch (err) {
    console.error("Failed to fetch email template:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// PUT /api/settings/email/template/:name
router.put("/email/template/:name", requireAuth, async (req: any, res) => {
  try {
    const { name } = req.params;
    const { subject, bodyHtml } = req.body;
    
    // Only Admin or Manager
    if (req.user.role !== "ADMIN" && req.user.role !== "MANAGER") {
      return res.status(403).json({ error: "Forbidden." });
    }

    if (!subject || !bodyHtml) {
      return res.status(400).json({ error: "Subject and bodyHtml are required." });
    }

    const template = await prisma.emailTemplate.upsert({
      where: { name },
      update: { subject, bodyHtml },
      create: { name, subject, bodyHtml }
    });

    res.json({ message: "Template saved successfully", template });
  } catch (err) {
    console.error("Failed to save email template:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;
