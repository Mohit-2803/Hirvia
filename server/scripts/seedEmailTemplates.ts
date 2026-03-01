import { prisma } from "../src/lib/auth";

const defaultTemplates = [
  {
    name: "WELCOME_EMPLOYEE_EMAIL",
    subject: "Welcome to Hirvia HRMS - Your Login Credentials",
    bodyHtml: `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
  <div style="background-color: #1e3a8a; padding: 20px; text-align: center;">
    <h1 style="color: white; margin: 0; font-size: 24px;">Welcome to Hirvia</h1>
  </div>
  <div style="padding: 30px; background-color: #ffffff;">
    <p style="font-size: 16px; color: #334155;">Hello <strong>{{name}}</strong>,</p>
    <p style="font-size: 16px; color: #334155; line-height: 1.5;">
      Your employee account has been successfully created on the Hirvia HRMS platform.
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
      <a href="{{login_url}}" style="display: inline-block; background-color: #2563eb; color: white; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: bold; font-size: 16px;">Log In to Hirvia</a>
    </div>
  </div>
  <div style="background-color: #f1f5f9; padding: 15px; text-align: center; border-top: 1px solid #e2e8f0;">
    <p style="margin: 0; font-size: 12px; color: #94a3b8;">This is an automated message from the Hirvia system.</p>
  </div>
</div>
    `
  },
  {
    name: "WELCOME_MANAGER_EMAIL",
    subject: "Manager Access Granted - Welcome to Hirvia",
    bodyHtml: `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
  <div style="background-color: #047857; padding: 20px; text-align: center;">
    <h1 style="color: white; margin: 0; font-size: 24px;">Welcome to Hirvia Management</h1>
  </div>
  <div style="padding: 30px; background-color: #ffffff;">
    <p style="font-size: 16px; color: #334155;">Hello <strong>{{name}}</strong>,</p>
    <p style="font-size: 16px; color: #334155; line-height: 1.5;">
      You have been granted <strong>Manager Strategy Access</strong> on the Hirvia HRMS platform.
    </p>
    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 20px; margin: 25px 0;">
      <p style="margin: 0 0 10px 0; color: #64748b; font-size: 14px; text-transform: uppercase; font-weight: bold;">Your Leadership Credentials</p>
      <p style="margin: 0 0 8px 0; font-size: 16px; color: #0f172a;"><strong>Email:</strong> {{email}}</p>
      <p style="margin: 0; font-size: 16px; color: #0f172a;"><strong>Password:</strong> <span style="font-family: monospace; background: #e2e8f0; padding: 2px 6px; border-radius: 4px;">{{password}}</span></p>
    </div>
    <div style="text-align: center; margin-top: 30px;">
      <a href="{{login_url}}" style="display: inline-block; background-color: #059669; color: white; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: bold; font-size: 16px;">Access Manager Portal</a>
    </div>
  </div>
</div>
    `
  },
  {
    name: "FORGOT_PASSWORD_EMAIL",
    subject: "Hirvia HRMS - Password Reset Request",
    bodyHtml: `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
  <div style="background-color: #f59e0b; padding: 20px; text-align: center;">
    <h1 style="color: white; margin: 0; font-size: 24px;">Password Reset</h1>
  </div>
  <div style="padding: 30px; background-color: #ffffff;">
    <p style="font-size: 16px; color: #334155;">Hello <strong>{{name}}</strong>,</p>
    <p style="font-size: 16px; color: #334155; line-height: 1.5;">
      We received a request to reset the password associated with this email address (<strong>{{email}}</strong>).
    </p>
    <div style="text-align: center; margin-top: 30px;">
      <a href="{{reset_url}}" style="display: inline-block; background-color: #d97706; color: white; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: bold; font-size: 16px;">Reset My Password</a>
    </div>
    <p style="font-size: 14px; color: #64748b; margin-top: 30px;">
      <em>If you did not request this, you can safely ignore this email.</em>
    </p>
  </div>
</div>
    `
  }
];

async function seedTemplates() {
  console.log("Seeding default email templates...");

  for (const template of defaultTemplates) {
    await prisma.emailTemplate.upsert({
      where: { name: template.name },
      update: {}, // Don't wipe out their existing text if they already edited it
      create: template,
    });
    console.log(`Seeded or verified: ${template.name}`);
  }

  console.log("Templates seeding finished.");
}

seedTemplates()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
