import { Router } from "express";
import { prisma } from "../lib/auth";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

// Get all employees
router.get("/", requireAuth, requireRole(["ADMIN", "MANAGER"]), async (req: any, res) => {
  try {
    const employees = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        image: true,
        designation: true,
        employeeId: true,
        phone: true,
        joiningDate: true,
        location: true,
        experienceLevel: true,
        totalExperienceYears: true,
        bloodGroup: true,
        department: {
          select: { name: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    
    res.json(employees);
  } catch (error) {
    console.error("Error fetching employees:", error);
    res.status(500).json({ error: "Failed to fetch employees" });
  }
});

// Add a new employee (Admin/Manager only)
router.post("/", requireAuth, requireRole(["ADMIN", "MANAGER"]), async (req: any, res) => {
  try {
    const { firstName, lastName, email, designation, role, phone, location, bloodGroup, employeeId, experienceLevel } = req.body;

    if (!email || !firstName) {
      return res.status(400).json({ error: "Email and First Name are required." });
    }

    // Check if user already exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: "User with this email already exists." });
    }

    // Generate random secure password
    const crypto = require("crypto");
    const rawPassword = crypto.randomBytes(4).toString("hex") + "!H" + crypto.randomInt(10, 99);
    
    // Hash password with bcryptjs
    const bcrypt = require("bcryptjs");
    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    const name = lastName ? `${firstName} ${lastName}` : firstName;

    // Create the User and Account explicitly to match Better-Auth's credential provider schema
    const newUser = await prisma.user.create({
      data: {
        name,
        lastName,
        email,
        role: role || "EMPLOYEE",
        designation,
        phone,
        location,
        bloodGroup,
        employeeId,
        experienceLevel,
        emailVerified: true,
      }
    });

    await prisma.account.create({
      data: {
        id: crypto.randomUUID(),
        userId: newUser.id,
        accountId: email, // better-auth uses email as accountId for credentials
        providerId: "credential",
        password: hashedPassword,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    // Send Welcome Email based on role
    const { sendWelcomeEmail } = require("../lib/email");
    const templateName = role === "MANAGER" ? "WELCOME_MANAGER_EMAIL" : "WELCOME_EMPLOYEE_EMAIL";
    await sendWelcomeEmail(email, name, rawPassword, templateName);

    res.status(201).json({
      message: "Employee created successfully",
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
      }
    });
  } catch (error) {
    console.error("Error creating employee:", error);
    res.status(500).json({ error: "Failed to create employee" });
  }
});

// Get single employee details
router.get("/:id", requireAuth, requireRole(["ADMIN", "MANAGER"]), async (req: any, res) => {
  try {
    const employee = await prisma.user.findUnique({
      where: { id: req.params.id },
      include: {
        department: true,
      }
    });
    
    if (!employee) {
      return res.status(404).json({ error: "Employee not found." });
    }
    
    res.json(employee);
  } catch (error) {
    console.error("Error fetching employee:", error);
    res.status(500).json({ error: "Failed to fetch employee details" });
  }
});

// Update employee details (Admin/Manager only)
router.patch("/:id", requireAuth, requireRole(["ADMIN", "MANAGER"]), async (req: any, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Security: Only Admin can change another user's role
    if (updateData.role && req.user.role !== "ADMIN") {
      delete updateData.role;
    }

    const updated = await prisma.user.update({
      where: { id },
      data: updateData,
    });

    res.json({ message: "Employee updated successfully", user: updated });
  } catch (error) {
    console.error("Error updating employee:", error);
    res.status(500).json({ error: "Failed to update employee" });
  }
});

// Delete employee (Admin only)
router.delete("/:id", requireAuth, requireRole(["ADMIN"]), async (req: any, res) => {
  try {
    await prisma.user.delete({ where: { id: req.params.id } });
    res.json({ message: "Employee deleted successfully" });
  } catch (error) {
    console.error("Error deleting employee:", error);
    res.status(500).json({ error: "Failed to delete employee" });
  }
});

export default router;