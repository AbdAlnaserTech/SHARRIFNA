import crypto from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "@sharrifna/auth";
import { findPostgresUrl } from "../packages/database/src/index.ts";

const prisma = new PrismaClient();

function generateRandomSecurePassword(len = 20) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%^&*";
  const bytes = crypto.randomBytes(len);
  let pass = "";
  for (let i = 0; i < len; i++) {
    pass += chars[bytes[i] % chars.length];
  }
  return pass;
}

async function main() {
  const args = process.argv.slice(2);
  let email = process.env.ADMIN_EMAIL;
  let password = process.env.ADMIN_PASSWORD;
  let fullName = process.env.ADMIN_NAME || "مدير منصة إنفايليكس";

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--email" && args[i + 1]) email = args[i + 1];
    if (args[i] === "--password" && args[i + 1]) password = args[i + 1];
    if (args[i] === "--name" && args[i + 1]) fullName = args[i + 1];
  }

  if (!email) {
    email = `admin.${Date.now()}@invailix.internal`;
  }

  const generated = !password;
  if (!password) {
    password = generateRandomSecurePassword(22);
  }

  console.log("================================================================================");
  console.log("  INVAILIX — SECURE FIRST SUPER ADMIN PROVISIONER");
  console.log("================================================================================\n");

  const passwordHash = await hashPassword(password);

  try {
    // 1. Ensure or create master organization
    let org = await prisma.organization.findFirst({
      where: { slug: "invailix-hq" },
    });

    if (!org) {
      org = await prisma.organization.create({
        data: {
          name: "إدارة منصة إنفايليكس المركزية",
          slug: "invailix-hq",
        },
      });
    }

    // 2. Create or update Super Admin user
    const user = await prisma.user.upsert({
      where: { email: email.toLowerCase() },
      update: {
        passwordHash,
        fullName,
        platformRole: "SUPER_ADMIN",
        isVerified: true,
      },
      create: {
        email: email.toLowerCase(),
        passwordHash,
        fullName,
        platformRole: "SUPER_ADMIN",
        isVerified: true,
      },
    });

    // 3. Attach organization membership as OWNER
    await prisma.organizationMember.upsert({
      where: {
        organizationId_userId: {
          organizationId: org.id,
          userId: user.id,
        },
      },
      update: {
        role: "OWNER",
      },
      create: {
        organizationId: org.id,
        userId: user.id,
        role: "OWNER",
      },
    });

    console.log("✓ SUPER ADMIN ACCOUNT PROVISIONED SUCCESSFULLY:");
    console.log(`  - Name:          ${fullName}`);
    console.log(`  - Email:         ${email}`);
    console.log(`  - Platform Role: SUPER_ADMIN`);
    console.log(`  - Organization:  ${org.name} (${org.id})`);
    if (generated) {
      console.log(`  - Password:      ${password}  [EPHEMERAL / SAVE IMMEDIATELY]`);
    } else {
      console.log(`  - Password:      [SUPPLIED EXTERNALLY]`);
    }
    console.log(`\nAccess Admin Console: http://localhost:3005/admin`);
    console.log("================================================================================");
  } catch (err) {
    console.error("Provisioning failed:", err.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
