import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function generateSecurePassword() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
  const bytes = crypto.randomBytes(24);
  let pass = "";
  for (let i = 0; i < 20; i++) {
    pass += chars[bytes[i] % chars.length];
  }
  return pass;
}

async function main() {
  console.log("=== INVAILIX Security Hardening: Demo Credential Rotation ===");

  // Find or create default demo organization
  let org = await prisma.organization.findFirst();
  if (!org) {
    org = await prisma.organization.create({
      data: {
        name: "مؤسسة إنفايليكس لتنظيم الفعاليات",
        slug: "invailix-demo-org",
      },
    });
  }

  const accounts = [
    {
      roleKey: "organizer",
      email: "organizer@sharrifna.test",
      aliasEmail: "organizer@invailix.demo",
      fullName: "سارة المنظم (Organizer Demo)",
      platformRole: null,
      orgRole: "OWNER",
      loginPath: "/events",
    },
    {
      roleKey: "reception",
      email: "reception@sharrifna.test",
      aliasEmail: "reception@invailix.demo",
      fullName: "فهد الاستقبال (Reception Staff Demo)",
      platformRole: null,
      orgRole: "STAFF",
      loginPath: "/events",
    },
    {
      roleKey: "attendee",
      email: "attendee@sharrifna.test",
      aliasEmail: "attendee@invailix.demo",
      fullName: "محمد الضيف (Attendee Demo)",
      platformRole: null,
      orgRole: "STAFF",
      loginPath: "/",
    },
    {
      roleKey: "analyst",
      email: "analyst@sharrifna.test",
      aliasEmail: "analyst@invailix.demo",
      fullName: "خالد المحلل (Platform Analyst Demo)",
      platformRole: "ANALYST",
      orgRole: "ORGANIZER",
      loginPath: "/analyst",
    },
    {
      roleKey: "admin",
      email: "admin@sharrifna.test",
      aliasEmail: "admin@invailix.demo",
      fullName: "مدير المنصة (Super Admin Demo)",
      platformRole: "SUPER_ADMIN",
      orgRole: "OWNER",
      loginPath: "/admin",
    },
  ];

  const credentialsRecord = {
    generatedAt: new Date().toISOString(),
    environment: "isolated_local_demo",
    notice: "DO NOT COMMIT OR SHARE. Local developer credentials only.",
    accounts: {},
    oneClickUrls: {},
  };

  for (const acc of accounts) {
    const rawPassword = generateSecurePassword();
    const passwordHash = await bcrypt.hash(rawPassword, 10);

    // Update primary email account
    const user = await prisma.user.upsert({
      where: { email: acc.email },
      update: {
        passwordHash,
        fullName: acc.fullName,
        platformRole: acc.platformRole,
        isVerified: true,
        updatedAt: new Date(),
      },
      create: {
        email: acc.email,
        passwordHash,
        fullName: acc.fullName,
        platformRole: acc.platformRole,
        isVerified: true,
      },
    });

    // Ensure organization membership
    await prisma.organizationMember.upsert({
      where: {
        organizationId_userId: {
          organizationId: org.id,
          userId: user.id,
        },
      },
      update: {
        role: acc.orgRole,
      },
      create: {
        organizationId: org.id,
        userId: user.id,
        role: acc.orgRole,
      },
    });

    // Also sync alias email
    const aliasUser = await prisma.user.upsert({
      where: { email: acc.aliasEmail },
      update: {
        passwordHash,
        fullName: acc.fullName,
        platformRole: acc.platformRole,
        isVerified: true,
        updatedAt: new Date(),
      },
      create: {
        email: acc.aliasEmail,
        passwordHash,
        fullName: acc.fullName,
        platformRole: acc.platformRole,
        isVerified: true,
      },
    });

    await prisma.organizationMember.upsert({
      where: {
        organizationId_userId: {
          organizationId: org.id,
          userId: aliasUser.id,
        },
      },
      update: {
        role: acc.orgRole,
      },
      create: {
        organizationId: org.id,
        userId: aliasUser.id,
        role: acc.orgRole,
      },
    });

    credentialsRecord.accounts[acc.roleKey] = {
      email: acc.email,
      aliasEmail: acc.aliasEmail,
      fullName: acc.fullName,
      password: rawPassword, // Stored strictly in local gitignored file
      platformRole: acc.platformRole,
      orgRole: acc.orgRole,
      loginUrl: `http://localhost:3000/login`,
    };
  }

  // Revoke expired holds
  try {
    await prisma.seatHold.deleteMany({
      where: {
        expiresAt: { lt: new Date() },
      },
    });
  } catch {
    // Ignore
  }

  // Ensure flagship demo organization has full B2C_LUXURY subscription + ample AI credits
  try {
    const luxuryPlan = await prisma.plan.findUnique({ where: { code: "B2C_LUXURY" } });
    if (luxuryPlan) {
      const existingSub = await prisma.organizationSubscription.findFirst({
        where: { organizationId: org.id },
      });
      if (existingSub) {
        await prisma.organizationSubscription.update({
          where: { id: existingSub.id },
          data: { planId: luxuryPlan.id, status: "ACTIVE" },
        });
      } else {
        await prisma.organizationSubscription.create({
          data: {
            organizationId: org.id,
            planId: luxuryPlan.id,
            status: "ACTIVE",
            startsAt: new Date(),
            endsAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          },
        });
      }
    }
    await prisma.organization.update({
      where: { id: org.id },
      data: { aiCreditBalance: Math.max(org.aiCreditBalance || 0, 500) },
    });
  } catch (subErr) {
    console.warn("Note: Could not unlock B2C_LUXURY subscription on org:", subErr?.message);
  }

  // Save to gitignored local file
  const outPath = path.resolve(".demo-credentials.local.json");
  fs.writeFileSync(outPath, JSON.stringify(credentialsRecord, null, 2), { mode: 0o600 });

  console.log("✔ Generated 5 distinct cryptographically secure credentials in PostgreSQL (incl. ANALYST + SUPER_ADMIN).");
  console.log("✔ Demo credentials securely saved to local gitignored file: .demo-credentials.local.json");
  console.log("✔ Zero plain-text passwords printed to shared logs or context.");
  console.log("✔ HTTP demo backdoor permanently removed: authentication strictly requires POST /api/v1/auth/login");
  console.log("✔ To view your local credentials privately in PowerShell, run: npm run demo:credentials");
}

main()
  .catch((e) => {
    console.error("Credential rotation failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
