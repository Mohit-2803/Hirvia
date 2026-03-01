import { Router } from "express";
import { prisma } from "../lib/auth";
import { requireAuth } from "../middleware/auth";

const router = Router();

// 1. GET: Fetch my own profile
router.get("/me", requireAuth, async (req: any, res) => {
  try {
    const profile = await prisma.user.findUnique({
      where: { id: req.user.id },
      // Select everything EXCEPT the password/sensitive auth data
      select: {
        id: true, email: true, name: true, middleName: true, lastName: true,
        image: true, phone: true, role: true, dateOfBirth: true,
        employeeId: true, designation: true, gender: true, maritalStatus: true,
        bloodGroup: true, placeOfBirth: true, nationality: true,
        joiningDate: true, location: true, department: true,
        alternatePhone: true, personalEmail: true, linkedin: true,
        github: true, twitter: true, instagram: true, portfolio: true,
        currentStreet: true, currentCity: true, currentState: true, currentPincode: true, currentCountry: true,
        permanentStreet: true, permanentCity: true, permanentState: true, permanentPincode: true, permanentCountry: true,
        experienceLevel: true, totalExperienceYears: true, totalExperienceMonths: true
      }
    });
    res.json(profile);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch profile" });
  }
});

// 2. PUT: Update my own profile (Self-Service)
router.put("/me", requireAuth, async (req: any, res) => {
  try {
    // Destructure ONLY the fields an employee is allowed to change.
    // Notice we do NOT include employeeId, designation, or joiningDate here!
    const { 
      name, middleName, lastName, gender, image, phone, dateOfBirth, address,
      maritalStatus, bloodGroup, placeOfBirth, nationality,
      alternatePhone, personalEmail, linkedin, github, twitter, instagram, portfolio,
      currentStreet, currentCity, currentState, currentPincode, currentCountry,
      permanentStreet, permanentCity, permanentState, permanentPincode, permanentCountry,
      experienceLevel, totalExperienceYears, totalExperienceMonths
    } = req.body;

    // Build update data — only include fields that were actually sent
    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (middleName !== undefined) updateData.middleName = middleName;
    if (lastName !== undefined) updateData.lastName = lastName;
    if (gender !== undefined) updateData.gender = gender;
    if (image !== undefined) updateData.image = image;
    if (phone !== undefined) updateData.phone = phone;
    if (dateOfBirth !== undefined) updateData.dateOfBirth = dateOfBirth ? new Date(dateOfBirth) : null;
    if (address !== undefined) updateData.address = address;
    if (maritalStatus !== undefined) updateData.maritalStatus = maritalStatus;
    if (bloodGroup !== undefined) updateData.bloodGroup = bloodGroup;
    if (placeOfBirth !== undefined) updateData.placeOfBirth = placeOfBirth;
    if (nationality !== undefined) updateData.nationality = nationality;

    // New social & contact fields
    if (alternatePhone !== undefined) updateData.alternatePhone = alternatePhone;
    if (personalEmail !== undefined) updateData.personalEmail = personalEmail;
    if (linkedin !== undefined) updateData.linkedin = linkedin;
    if (github !== undefined) updateData.github = github;
    if (twitter !== undefined) updateData.twitter = twitter;
    if (instagram !== undefined) updateData.instagram = instagram;
    if (portfolio !== undefined) updateData.portfolio = portfolio;

    // Address fields
    if (currentStreet !== undefined) updateData.currentStreet = currentStreet;
    if (currentCity !== undefined) updateData.currentCity = currentCity;
    if (currentState !== undefined) updateData.currentState = currentState;
    if (currentPincode !== undefined) updateData.currentPincode = currentPincode;
    if (currentCountry !== undefined) updateData.currentCountry = currentCountry;
    if (permanentStreet !== undefined) updateData.permanentStreet = permanentStreet;
    if (permanentCity !== undefined) updateData.permanentCity = permanentCity;
    if (permanentState !== undefined) updateData.permanentState = permanentState;
    if (permanentPincode !== undefined) updateData.permanentPincode = permanentPincode;
    if (permanentCountry !== undefined) updateData.permanentCountry = permanentCountry;

    // Experience fields
    if (experienceLevel !== undefined) updateData.experienceLevel = experienceLevel;
    if (totalExperienceYears !== undefined) updateData.totalExperienceYears = totalExperienceYears;
    if (totalExperienceMonths !== undefined) updateData.totalExperienceMonths = totalExperienceMonths;

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData,
    });

    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ error: "Failed to update profile" });
  }
});

// 3. GET: Fetch Family Members
router.get("/family", requireAuth, async (req: any, res) => {
  try {
    const family = await prisma.familyMember.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'asc' }
    });
    res.json(family);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch family members" });
  }
});

// 4. POST: Add or Update Family Member
router.post("/family", requireAuth, async (req: any, res) => {
  try {
    const { id, relationship, name, gender, dateOfBirth, occupation, mobile, aadhaar, isLate, isHandicap } = req.body;
    
    const data = {
      relationship,
      name,
      gender,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
      occupation: occupation || null,
      mobile: mobile || null,
      aadhaar: aadhaar || null,
      isLate: !!isLate,
      isHandicap: !!isHandicap
    };

    if (id) {
      // Find the existing one and ensure it belongs to the user
      const existing = await prisma.familyMember.findUnique({ where: { id } });
      if (!existing || existing.userId !== req.user.id) {
        return res.status(403).json({ error: "Unauthorized" });
      }
      const updated = await prisma.familyMember.update({
        where: { id },
        data
      });
      return res.json(updated);
    } else {
      const created = await prisma.familyMember.create({
        data: {
          ...data,
          userId: req.user.id
        }
      });
      return res.json(created);
    }
  } catch (error) {
    console.error("Failed to save family member:", error);
    res.status(500).json({ error: "Failed to save family member" });
  }
});

// 5. DELETE: Remove Family Member
router.delete("/family/:id", requireAuth, async (req: any, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.familyMember.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.user.id) {
      return res.status(403).json({ error: "Unauthorized" });
    }
    
    await prisma.familyMember.delete({ where: { id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete family member" });
  }
});
// ==========================================
// EDUCATION ROUTES
// ==========================================

router.get("/education", requireAuth, async (req: any, res) => {
  try {
    const education = await prisma.education.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'asc' }
    });
    res.json(education);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch education" });
  }
});

router.post("/education", requireAuth, async (req: any, res) => {
  try {
    const { id, degree, institution, fieldOfStudy, startYear, endYear, grade, attachment } = req.body;
    const data = { degree, institution, fieldOfStudy, startYear, endYear, grade, attachment };

    if (id) {
      const existing = await prisma.education.findUnique({ where: { id } });
      if (!existing || existing.userId !== req.user.id) return res.status(403).json({ error: "Unauthorized" });
      const updated = await prisma.education.update({ where: { id }, data });
      return res.json(updated);
    } else {
      const created = await prisma.education.create({
        data: { ...data, userId: req.user.id }
      });
      return res.json(created);
    }
  } catch (error) {
    res.status(500).json({ error: "Failed to save education" });
  }
});

router.delete("/education/:id", requireAuth, async (req: any, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.education.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.user.id) return res.status(403).json({ error: "Unauthorized" });
    await prisma.education.delete({ where: { id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete education" });
  }
});

// ==========================================
// CERTIFICATION ROUTES
// ==========================================

router.get("/certification", requireAuth, async (req: any, res) => {
  try {
    const certifications = await prisma.certification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'asc' }
    });
    res.json(certifications);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch certifications" });
  }
});

router.post("/certification", requireAuth, async (req: any, res) => {
  try {
    const { id, name, issuingOrg, issueDate, expirationDate, credentialId, credentialUrl, attachment } = req.body;
    const data = { name, issuingOrg, issueDate, expirationDate, credentialId, credentialUrl, attachment };

    if (id) {
      const existing = await prisma.certification.findUnique({ where: { id } });
      if (!existing || existing.userId !== req.user.id) return res.status(403).json({ error: "Unauthorized" });
      const updated = await prisma.certification.update({ where: { id }, data });
      return res.json(updated);
    } else {
      const created = await prisma.certification.create({
        data: { ...data, userId: req.user.id }
      });
      return res.json(created);
    }
  } catch (error) {
    res.status(500).json({ error: "Failed to save certification" });
  }
});

router.delete("/certification/:id", requireAuth, async (req: any, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.certification.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.user.id) return res.status(403).json({ error: "Unauthorized" });
    await prisma.certification.delete({ where: { id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete certification" });
  }
});

// ==========================================
// EXPERIENCE ROUTES
// ==========================================

router.get("/experience", requireAuth, async (req: any, res) => {
  try {
    const experiences = await prisma.experience.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'asc' }
    });
    res.json(experiences);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch experience" });
  }
});

router.post("/experience", requireAuth, async (req: any, res) => {
  try {
    const { id, companyName, department, jobTitle, startDate, endDate, attachment } = req.body;
    const data = { companyName, department, jobTitle, startDate, endDate, attachment };

    if (id) {
      const existing = await prisma.experience.findUnique({ where: { id } });
      if (!existing || existing.userId !== req.user.id) return res.status(403).json({ error: "Unauthorized" });
      const updated = await prisma.experience.update({ where: { id }, data });
      return res.json(updated);
    } else {
      const created = await prisma.experience.create({
        data: { ...data, userId: req.user.id }
      });
      return res.json(created);
    }
  } catch (error) {
    res.status(500).json({ error: "Failed to save experience" });
  }
});

router.delete("/experience/:id", requireAuth, async (req: any, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.experience.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.user.id) return res.status(403).json({ error: "Unauthorized" });
    await prisma.experience.delete({ where: { id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete experience" });
  }
});

export default router;