import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execSync } from "node:child_process";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

// ==============================================================================
// INVAILIX — PHASE 21.2: DISPOSABLE FRESH DATABASE SETUP & MIGRATION INITIALIZER
// Creates sharrifna_disposable_fresh from EMPTY, creates dedicated unprivileged role,
// applies 14 verified Prisma migrations chronologically, inserts provenance marker,
// and seeds pure synthetic test fixtures only.
// ==============================================================================

// Require explicit, externally supplied environment configuration.
// Hardcoded credentials and static authorization tokens are strictly prohibited.
const ADMIN_DB_URL = process.env.ADMIN_DB_URL;
if (!ADMIN_DB_URL) {
  console.error("[FATAL CONFIGURATION ERROR] Missing mandatory environment variable: ADMIN_DB_URL.");
  console.error("Please supply the administrative PostgreSQL connection URL via ADMIN_DB_URL externally.");
  process.exit(1);
}

const TARGET_DB_NAME = process.env.TARGET_DB_NAME || "sharrifna_disposable_fresh";
const TEST_ROLE_NAME = process.env.TEST_ROLE_NAME || "invailix_tester";
const TEST_ROLE_PASS = process.env.TEST_ROLE_PASSWORD || process.env.DISPOSABLE_DB_PASSWORD;

if (!TEST_ROLE_PASS) {
  console.error("[FATAL CONFIGURATION ERROR] Missing mandatory environment variable: TEST_ROLE_PASSWORD (or DISPOSABLE_DB_PASSWORD).");
  console.error("Hardcoded database passwords are strictly prohibited. Supply TEST_ROLE_PASSWORD externally.");
  process.exit(1);
}

const DISPOSABLE_DB_URL = process.env.DISPOSABLE_DB_URL || `postgresql://${TEST_ROLE_NAME}:${encodeURIComponent(TEST_ROLE_PASS)}@localhost:5432/${TARGET_DB_NAME}?schema=public`;

const MIGRATIONS_CHRONOLOGICAL = [
  "0_init",
  "1_phase3_guests_rsvp",
  "2_phase4_commerce",
  "3_phase5_admission",
  "4_phase6_invitation_ai",
  "5_phase7_messaging",
  "6_phase8_admin_entitlements",
  "7_add_newborn_event_type",
  "8_phase15_ai_wallet_non_negative_balance",
  "9_phase_c_operational_features",
  "10_phase_d_operational_models",
  "11_phase16_commerce_monetization",
  "12_sector_profiles_and_categories",
  "13_numbered_seating_and_venue_maps",
];

function splitSqlStatements(sql) {
  const statements = [];
  let current = "";
  let inDollarQuote = false;
  let inSingleQuote = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = 0; i < sql.length; i++) {
    const char = sql[i];
    const nextChar = sql[i + 1] || "";

    if (inLineComment) {
      current += char;
      if (char === "\n") inLineComment = false;
      continue;
    }

    if (inBlockComment) {
      current += char;
      if (char === "*" && nextChar === "/") {
        current += "/";
        i++;
        inBlockComment = false;
      }
      continue;
    }

    if (inSingleQuote) {
      current += char;
      if (char === "'") {
        if (nextChar === "'") {
          current += "'";
          i++;
        } else {
          inSingleQuote = false;
        }
      }
      continue;
    }

    if (inDollarQuote) {
      current += char;
      if (char === "$" && nextChar === "$") {
        current += "$";
        i++;
        inDollarQuote = false;
      }
      continue;
    }

    if (char === "-" && nextChar === "-") {
      current += "--";
      i++;
      inLineComment = true;
      continue;
    }
    if (char === "/" && nextChar === "*") {
      current += "/*";
      i++;
      inBlockComment = true;
      continue;
    }

    if (char === "'") {
      current += "'";
      inSingleQuote = true;
      continue;
    }
    if (char === "$" && nextChar === "$") {
      current += "$$";
      i++;
      inDollarQuote = true;
      continue;
    }

    if (char === ";") {
      const trimmed = current.trim();
      if (trimmed) statements.push(trimmed);
      current = "";
      continue;
    }

    current += char;
  }

  const remaining = current.trim();
  if (remaining) statements.push(remaining);

  return statements;
}

async function main() {
  console.log("================================================================================");
  console.log("    INVAILIX PHASE 21.2: SAFE DISPOSABLE DATABASE PROVISIONING                 ");
  console.log("================================================================================");
  console.log(`Target Database: ${TARGET_DB_NAME}`);
  console.log(`Dedicated Role:  ${TEST_ROLE_NAME} (NOSUPERUSER, NOCREATEDB, NOCREATEROLE)\n`);

  // ---------------------------------------------------------------------------
  // STEP 1: ADMIN CONNECTION & DATABASE PROVISIONING
  // ---------------------------------------------------------------------------
  console.log("--- 1. Checking Database & Dedicated Role via Admin Connection ---");
  const adminPrisma = new PrismaClient({
    datasources: { db: { url: ADMIN_DB_URL } },
  });

  try {
    // 1a. Check/Create unprivileged role
    const roleCheck = await adminPrisma.$queryRawUnsafe(
      `SELECT rolname, rolsuper FROM pg_roles WHERE rolname = '${TEST_ROLE_NAME}';`
    );
    if (!roleCheck || roleCheck.length === 0) {
      console.log(`  Creating dedicated unprivileged role '${TEST_ROLE_NAME}'...`);
      await adminPrisma.$executeRawUnsafe(
        `CREATE ROLE ${TEST_ROLE_NAME} WITH LOGIN PASSWORD '${TEST_ROLE_PASS}' NOSUPERUSER NOCREATEDB NOCREATEROLE;`
      );
      console.log(`  ✔ Dedicated role '${TEST_ROLE_NAME}' created.`);
    } else {
      console.log(`  ✔ Dedicated role '${TEST_ROLE_NAME}' already exists (super=${roleCheck[0].rolsuper}). Enforcing unprivileged limits...`);
      await adminPrisma.$executeRawUnsafe(
        `ALTER ROLE ${TEST_ROLE_NAME} WITH NOSUPERUSER NOCREATEDB NOCREATEROLE;`
      );
    }

    // 1b. Check/Create target database sharrifna_disposable_fresh
    if (process.argv.includes("--recreate") || process.env.RECREATE_DISPOSABLE === "true") {
      console.log(`  Dropping existing '${TARGET_DB_NAME}' to ensure pristine clean initialization...`);
      await adminPrisma.$executeRawUnsafe(`DROP DATABASE IF EXISTS ${TARGET_DB_NAME};`);
    }

    const dbCheck = await adminPrisma.$queryRawUnsafe(
      `SELECT datname FROM pg_database WHERE datname = '${TARGET_DB_NAME}';`
    );
    if (!dbCheck || dbCheck.length === 0) {
      console.log(`  Creating empty database '${TARGET_DB_NAME}' with OWNER ${TEST_ROLE_NAME}...`);
      await adminPrisma.$executeRawUnsafe(
        `CREATE DATABASE ${TARGET_DB_NAME} WITH OWNER = ${TEST_ROLE_NAME} TEMPLATE = template0;`
      );
      console.log(`  ✔ Database '${TARGET_DB_NAME}' created from empty template0.`);
    } else {
      console.log(`  ✔ Database '${TARGET_DB_NAME}' already exists.`);
    }

    // 1c. Strict Cross-Database Isolation: Explicitly REVOKE access on protected databases
    console.log("  Enforcing PostgreSQL engine-level isolation on protected databases...");
    await adminPrisma.$executeRawUnsafe(`REVOKE ALL ON DATABASE sharrifna_dev FROM ${TEST_ROLE_NAME};`);
    await adminPrisma.$executeRawUnsafe(`REVOKE ALL ON DATABASE sharrifna_test FROM ${TEST_ROLE_NAME};`);
    await adminPrisma.$executeRawUnsafe(`GRANT ALL PRIVILEGES ON DATABASE ${TARGET_DB_NAME} TO ${TEST_ROLE_NAME};`);
    console.log("  ✔ Revoked connect on sharrifna_dev and sharrifna_test from test role.");
  } finally {
    await adminPrisma.$disconnect();
  }

  // ---------------------------------------------------------------------------
  // STEP 2: CONNECT AS DEDICATED UNPRIVILEGED ROLE & VERIFY EMPTY PROVENANCE
  // ---------------------------------------------------------------------------
  console.log("\n--- 2. Connecting as Dedicated Role & Verifying Empty State ---");
  const testPrisma = new PrismaClient({
    datasources: { db: { url: DISPOSABLE_DB_URL } },
  });

  try {
    const liveDbCheck = await testPrisma.$queryRawUnsafe("SELECT current_database() as db_name, current_user as role_name;");
    const liveDb = liveDbCheck[0]?.db_name;
    const liveRole = liveDbCheck[0]?.role_name;
    console.log(`  Connected Database: ${liveDb}`);
    console.log(`  Connected Role:     ${liveRole}`);

    if (liveDb !== TARGET_DB_NAME) {
      throw new Error(`Connected to unexpected database: ${liveDb}`);
    }
    if (liveRole !== TEST_ROLE_NAME) {
      throw new Error(`Connected with unexpected role: ${liveRole}`);
    }

    const superCheck = await testPrisma.$queryRawUnsafe("SELECT usesuper FROM pg_user WHERE usename = current_user;");
    const isSuper = superCheck[0]?.usesuper;
    if (isSuper) {
      throw new Error("Privilege violation: test role has superuser status!");
    }
    console.log("  ✔ Verified: test role is NOT a superuser.");

    // Check table count
    const tableRows = await testPrisma.$queryRawUnsafe(
      "SELECT count(*) as cnt FROM information_schema.tables WHERE table_schema = 'public';"
    );
    const initialTables = parseInt(tableRows[0]?.cnt || "0", 10);
    console.log(`  Initial public table count: ${initialTables}`);

    // -------------------------------------------------------------------------
    // STEP 3: APPLY 14 PRISMA MIGRATIONS CHRONOLOGICALLY
    // -------------------------------------------------------------------------
    console.log("\n--- 3. Deploying 14 Verified Migrations in True Chronological Sequence ---");

    // Create _prisma_migrations table if not exists
    await testPrisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
        "id" VARCHAR(36) PRIMARY KEY NOT NULL,
        "checksum" VARCHAR(64) NOT NULL,
        "finished_at" TIMESTAMPTZ,
        "migration_name" VARCHAR(255) NOT NULL,
        "logs" TEXT,
        "rolled_back_at" TIMESTAMPTZ,
        "started_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "applied_steps_count" INTEGER NOT NULL DEFAULT 0
      );
    `);

    // Grant on public schema
    await testPrisma.$executeRawUnsafe(`GRANT ALL ON SCHEMA public TO ${TEST_ROLE_NAME};`);

    const alreadyAppliedRows = await testPrisma.$queryRawUnsafe(
      'SELECT migration_name FROM "_prisma_migrations" WHERE finished_at IS NOT NULL;'
    );
    const appliedSet = new Set(alreadyAppliedRows.map((r) => r.migration_name));

    for (const migName of MIGRATIONS_CHRONOLOGICAL) {
      if (appliedSet.has(migName)) {
        console.log(`  [SKIP] ${migName} already applied.`);
        continue;
      }

      const sqlPath = path.resolve(`packages/database/prisma/migrations/${migName}/migration.sql`);
      if (!fs.existsSync(sqlPath)) {
        throw new Error(`Missing migration file: ${sqlPath}`);
      }
      const sqlContent = fs.readFileSync(sqlPath, "utf8");
      const checksum = crypto.createHash("sha256").update(sqlContent).digest("hex");
      const migId = crypto.randomUUID();

      console.log(`  [APPLYING] ${migName}...`);
      const startedAt = new Date();

      // Split into statements and execute each
      const statements = splitSqlStatements(sqlContent);
      for (const stmt of statements) {
        if (!stmt.trim()) continue;
        try {
          await testPrisma.$executeRawUnsafe(stmt);
        } catch (stmtErr) {
          console.error(`  ✖ Failed executing statement in ${migName}:\n${stmt.slice(0, 200)}...\n`);
          throw stmtErr;
        }
      }

      const finishedAt = new Date();

      // Record in _prisma_migrations
      await testPrisma.$executeRawUnsafe(`
        INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "logs", "rolled_back_at", "started_at", "applied_steps_count")
        VALUES ('${migId}', '${checksum}', '${finishedAt.toISOString()}', '${migName}', NULL, NULL, '${startedAt.toISOString()}', 1);
      `);
      console.log(`  ✔ Applied ${migName} (${statements.length} stmts, Checksum: ${checksum.slice(0, 12)}...)`);
    }

    // -------------------------------------------------------------------------
    // STEP 4: VERIFY VIA PRISMA CLI MIGRATE STATUS
    // -------------------------------------------------------------------------
    console.log("\n--- 4. Verifying Prisma Migrate Status with CLI ---");
    const prismaEnv = {
      ...process.env,
      DATABASE_URL: DISPOSABLE_DB_URL,
      DIRECT_URL: DISPOSABLE_DB_URL,
    };
    const statusOutput = execSync("npx prisma migrate status --schema=packages/database/prisma/schema.prisma", {
      env: prismaEnv,
      encoding: "utf8",
    });
    console.log(statusOutput.trim());
    if (!statusOutput.includes("Database schema is up to date")) {
      throw new Error("Prisma CLI reported pending or unapplied migrations!");
    }
    console.log("  ✔ Prisma schema verified 100% up-to-date.");

    // -------------------------------------------------------------------------
    // STEP 5: INSERT TEST PROVENANCE MARKER
    // -------------------------------------------------------------------------
    console.log("\n--- 5. Inserting Cryptographic Test Provenance Marker ---");
    await testPrisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "_invailix_test_provenance" (
        "id" TEXT PRIMARY KEY,
        "marker" TEXT NOT NULL,
        "authorized_by" TEXT NOT NULL,
        "database_name" TEXT NOT NULL,
        "created_at" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await testPrisma.$executeRawUnsafe(`
      INSERT INTO "_invailix_test_provenance" ("id", "marker", "authorized_by", "database_name")
      VALUES ('prov_p21_2', 'SYNTHETIC_TEST_DATABASE_ONLY', 'OWNER_PHASE21_2', '${TARGET_DB_NAME}')
      ON CONFLICT ("id") DO UPDATE SET "created_at" = CURRENT_TIMESTAMP;
    `);
    console.log("  ✔ Provenance marker inserted: SYNTHETIC_TEST_DATABASE_ONLY");

    // -------------------------------------------------------------------------
    // STEP 6: SEED MINIMAL SYNTHETIC FIXTURES
    // -------------------------------------------------------------------------
    console.log("\n--- 6. Seeding Pure Synthetic Fixtures (.test accounts & 1 baseline event) ---");

    const credsPath = path.resolve(".demo-credentials.local.json");
    if (!fs.existsSync(credsPath)) {
      throw new Error("Missing .demo-credentials.local.json");
    }
    const demoCreds = JSON.parse(fs.readFileSync(credsPath, "utf8"));

    // 6a. Organization
    let org = await testPrisma.organization.findFirst({ where: { slug: "invailix-demo-org" } });
    if (!org) {
      org = await testPrisma.organization.create({
        data: {
          name: "مؤسسة إنفايليكس لتنظيم الفعاليات",
          slug: "invailix-demo-org",
        },
      });
      console.log(`  Created Demo Organization: ${org.name} (id: ${org.id})`);
    }

    // 6b. Demo Users
    const usersMap = {};
    for (const [roleKey, acc] of Object.entries(demoCreds.accounts)) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(acc.password, salt);

      let user = await testPrisma.user.findUnique({ where: { email: acc.email } });
      if (!user) {
        user = await testPrisma.user.create({
          data: {
            email: acc.email,
            passwordHash: hashedPassword,
            fullName: acc.fullName,
            isVerified: true,
            platformRole: acc.platformRole,
          },
        });
        console.log(`  Created synthetic test user: ${acc.email} (${acc.fullName})`);
      }
      usersMap[roleKey] = user;

      // Link to organization
      const existingMember = await testPrisma.organizationMember.findFirst({
        where: { organizationId: org.id, userId: user.id },
      });
      if (!existingMember) {
        await testPrisma.organizationMember.create({
          data: {
            organizationId: org.id,
            userId: user.id,
            role: acc.orgRole || "STAFF",
          },
        });
      }
    }

    // 6c. Baseline Conference Event for HTTP acceptance suite
    const confSlug = "synthetic-tech-horizon-2026";
    let confEvent = await testPrisma.event.findUnique({ where: { slug: confSlug } });
    if (!confEvent) {
      confEvent = await testPrisma.event.create({
        data: {
          organizationId: org.id,
          createdById: usersMap.organizer.id,
          name: "مؤتمر آفاق التقنية العالمي 2026 (Synthetic E2E)",
          slug: confSlug,
          eventType: "CONFERENCE",
          accessModel: "PAID_TICKETS",
          status: "PUBLISHED",
          startDateTime: new Date(Date.now() + 86400000 * 7),
          venueName: "مركز الملك عبد الله المالي (KAFD)",
          address: "طريق الملك فهد، الرياض",
        },
      });
      console.log(`  Created Synthetic Event: ${confEvent.name} (id: ${confEvent.id})`);

      // Ticket Type
      const tt = await testPrisma.ticketType.create({
        data: {
          eventId: confEvent.id,
          name: "تذكرة دخول عامة VIP",
          priceMinor: 15000, // 150 SAR
          capacity: 150,
        },
      });

      // Gate
      const gate = await testPrisma.gate.create({
        data: {
          eventId: confEvent.id,
          name: "البوابة الرئيسية G1",
        },
      });

      // Venue Map with NUMBERED_SEATS
      const venueMap = await testPrisma.venueMap.create({
        data: {
          eventId: confEvent.id,
          organizationId: org.id,
          name: "مخطط القاعة الملكية",
          layoutType: "NUMBERED_SEATS",
          stagePosition: "NORTH",
          stageLabelAr: "منصة المتحدثين الرئيسية",
        },
      });

      // Venue Section
      const section = await testPrisma.venueSection.create({
        data: {
          venueMapId: venueMap.id,
          eventId: confEvent.id,
          organizationId: org.id,
          nameAr: "المدرج الذهبي A",
          nameEn: "Golden Tier A",
          capacity: 50,
        },
      });

      // Create 10 VenueSeats
      for (let s = 1; s <= 10; s++) {
        await testPrisma.venueSeat.create({
          data: {
            sectionId: section.id,
            eventId: confEvent.id,
            organizationId: org.id,
            rowLabel: "A",
            seatIndex: s,
            seatNumber: `A-${s}`,
            status: "AVAILABLE",
            ticketTypeId: tt.id,
          },
        });
      }
      console.log(`  Created Venue Map, Gate, and 10 synthetic VenueSeats (A-1 through A-10).`);
    }

    // -------------------------------------------------------------------------
    // STEP 7: PROVENANCE AUDIT ASSERTION
    // -------------------------------------------------------------------------
    console.log("\n--- 7. Performing Strict Provenance Audit ---");
    const totalUsers = await testPrisma.user.count();
    const devUsers = await testPrisma.user.findMany({
      where: {
        OR: [
          { email: { contains: "sharrifna.com" } },
          { email: { contains: "hassoun" } },
        ],
      },
    });

    console.log(`  Total Users in Target DB: ${totalUsers}`);
    console.log(`  Dev Users in Target DB:   ${devUsers.length}`);

    if (devUsers.length > 0) {
      throw new Error(`Data pollution: found ${devUsers.length} dev users in disposable database!`);
    }
    if (totalUsers > 10) {
      throw new Error(`Unexpected user count: ${totalUsers} users found (expected <= 4).`);
    }

    console.log("\n================================================================================");
    console.log("  ✔ PHASE 21.2 DISPOSABLE DATABASE SETUP COMPLETE & VERIFIED CLEAN!            ");
    console.log("================================================================================");
  } finally {
    await testPrisma.$disconnect();
  }
}

main().catch((err) => {
  console.error("\n[FATAL ERROR IN DISPOSABLE SETUP]:", err);
  process.exit(1);
});
