import nodemailer from "nodemailer";
import { prisma } from "./auth";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});

export const sendWelcomeEmail = async (to: string, name: string, tempPass: string, templateName: string = "WELCOME_EMPLOYEE_EMAIL") => {
  try {
    // 1. Fetch Dynamic Template from DB
    const template = await prisma.emailTemplate.findUnique({
      where: { name: templateName }
    });

    let subject = template?.subject || "Welcome to Hirvia HRMS - Your Login Credentials";
    let bodyHtml = template?.bodyHtml || `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
        <div style="background-color: #1e3a8a; padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 24px;">Welcome to Hirvia</h1>
        </div>
        <div style="padding: 30px; background-color: #ffffff;">
          <p style="font-size: 16px; color: #334155;">Hello <strong>{{name}}</strong>,</p>
          <p style="font-size: 16px; color: #334155; line-height: 1.5;">
            Your account has been successfully created on the Hirvia HRMS platform.
          </p>
          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 20px; margin: 25px 0;">
            <p style="margin: 0 0 10px 0; color: #64748b; font-size: 14px; text-transform: uppercase; font-weight: bold;">Your Login Credentials</p>
            <p style="margin: 0 0 8px 0; font-size: 16px; color: #0f172a;"><strong>Email:</strong> {{email}}</p>
            <p style="margin: 0; font-size: 16px; color: #0f172a;"><strong>Password:</strong> <span style="font-family: monospace; background: #e2e8f0; padding: 2px 6px; border-radius: 4px;">{{password}}</span></p>
          </div>
          <p style="font-size: 14px; color: #64748b;">
            <em>Please log in and change your password immediately from your Profile Settings.</em>
          </p>
          <div style="text-align: center; margin-top: 30px;">
            <a href="${process.env.CLIENT_URL || "http://localhost:3000"}/auth/login" style="display: inline-block; background-color: #2563eb; color: white; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: bold; font-size: 16px;">Log In to Hirvia</a>
          </div>
        </div>
        <div style="background-color: #f1f5f9; padding: 15px; text-align: center; border-top: 1px solid #e2e8f0;">
          <p style="margin: 0; font-size: 12px; color: #94a3b8;">This is an automated message from the Hirvia system. Please do not reply directly to this email.</p>
        </div>
      </div>
    `;

    // 2. Inject Variables
    bodyHtml = bodyHtml
      .replace(/{{name}}/g, name)
      .replace(/{{email}}/g, to)
      .replace(/{{password}}/g, tempPass);

    const mailOptions = {
      from: `"Hirvia HRMS" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html: bodyHtml,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent successfully:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Error sending email:", error);
    return { success: false, error };
  }
};
