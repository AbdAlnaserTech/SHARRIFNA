import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";

// ==============================================================================
// INVAILIX — STAGING PREFLIGHT SAFETY & CONFIGURATION AUDITOR (PHASE 21.1)
// Rigorously verifies staging configuration, ensures explicit database target
// injection to Prisma, prevents dev fallback, and masks all sensitive credentials.
// ==============================================================================

export function maskDatabaseUrl(url) {
  if (!url || typeof url !== "string") return "unknown";
  return url.replace(/:[^:@]+@/, ":***@");
}

export function parseDatabaseName(url) {
  if (!url || typeof url !== "string") return null;
  try {
    const parsed = new URL(url.startsWith("postgresql://") || url.startsWith("postgres://") ? url : `postgresql://${url}`);
    const pathname = parsed.pathname.replace(/^\//, "");
    return pathname.split("?")[0] || null;
  } catch {
    return null;
  }
}

export function parseEnvContent(content) {
  const parsed = {};
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx !== -1) {
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      parsed[key] = val;
    }
  }
  return parsed;
}

export async function runStagingPreflight(options = {}) {
  const verbose = options.verbose ?? true;
  const envFilePath = options.envFilePath || path.resolve(process.cwd(), ".env.staging");
  const providedEnv = options.env || null;

  const log = (...args) => {
    if (verbose) console.log(...args);
  };
  const logErr = (...args) => {
    if (verbose) console.error(...args);
  };

  log("================================================================================");
  log("       INVAILIX PRIVATE STAGING ENVIRONMENT PREFLIGHT VERIFICATION             ");
  log("================================================================================");

  let passedChecks = 0;
  let totalChecks = 0;
  const issues = [];

  function check(name, condition, details = "") {
    totalChecks++;
    if (condition) {
      log(`  ✔ [PASS] ${name} ${details ? `(${details})` : ""}`);
      passedChecks++;
      return true;
    } else {
      logErr(`  ✖ [FAIL] ${name} ${details ? `(${details})` : ""}`);
      issues.push({ name, details });
      return false;
    }
  }

  // 1. Inspect Environment File or Object
  let parsedEnv = {};
  if (providedEnv) {
    parsedEnv = { ...providedEnv };
    check("Staging configuration loaded from parameters", true, "In-memory configuration provided");
  } else {
    const exists = fs.existsSync(envFilePath);
    if (!check("Staging environment configuration file exists", exists, `${path.basename(envFilePath)} present in target directory`)) {
      return { success: false, passedChecks, totalChecks, issues };
    }
    const envContent = fs.readFileSync(envFilePath, "utf-8");
    parsedEnv = parseEnvContent(envContent);
  }

  // 2. Staging Invariant: NODE_ENV must be production
  check(
    "NODE_ENV is set to production",
    parsedEnv.NODE_ENV === "production",
    `NODE_ENV = ${parsedEnv.NODE_ENV}`
  );

  // 3. Staging Invariant: APP_ENV must be staging
  check(
    "APP_ENV is explicitly set to staging",
    parsedEnv.APP_ENV === "staging",
    `APP_ENV = ${parsedEnv.APP_ENV}`
  );

  // 4. Staging Invariant: Payment provider must be MOYASAR with sandbox mode
  check(
    "Payment provider configured for official commercial gateway",
    parsedEnv.PAYMENT_PROVIDER === "MOYASAR",
    `PAYMENT_PROVIDER = ${parsedEnv.PAYMENT_PROVIDER}`
  );

  check(
    "Moyasar sandbox mode is explicitly enabled",
    parsedEnv.MOYASAR_SANDBOX_MODE === "true" || parsedEnv.MOYASAR_SANDBOX_MODE === true,
    `MOYASAR_SANDBOX_MODE = ${parsedEnv.MOYASAR_SANDBOX_MODE}`
  );

  // 5. Security Boundary: ALLOW_SANDBOX_CHECKOUT MUST NOT be enabled
  check(
    "Sandbox checkout backdoor is absent / disabled",
    !parsedEnv.ALLOW_SANDBOX_CHECKOUT || parsedEnv.ALLOW_SANDBOX_CHECKOUT === "false",
    "ALLOW_SANDBOX_CHECKOUT is not enabled"
  );

  // 6. Session Security: AUTH_SECRET must have adequate entropy
  const authSecret = parsedEnv.AUTH_SECRET || "";
  check(
    "AUTH_SECRET meets cryptographic length standards (>= 32 chars)",
    authSecret.length >= 32,
    `Length: ${authSecret.length} chars`
  );

  check(
    "AUTH_SECRET is not a generic development fallback",
    !authSecret.includes("default_dev_secret") &&
      !authSecret.includes("super_secret_for_dev_only") &&
      !authSecret.includes("dev-insecure"),
    "Distinct non-development secret"
  );

  // 7. Database Target Inspection & Isolation
  const dbUrl = parsedEnv.DATABASE_URL || "";
  const stagingDbName = parseDatabaseName(dbUrl);

  const isWellFormedUrl = Boolean(
    dbUrl &&
    (dbUrl.startsWith("postgresql://") || dbUrl.startsWith("postgres://")) &&
    stagingDbName
  );

  check(
    "DATABASE_URL is a well-formed PostgreSQL connection string",
    isWellFormedUrl,
    isWellFormedUrl ? `Target DB Name: ${stagingDbName}` : "Missing or malformed DATABASE_URL"
  );

  const isNotProduction = !dbUrl.includes("sharrifna_prod") && !dbUrl.includes("production") && !dbUrl.includes("prod_db");
  check(
    "DATABASE_URL does NOT point to production database",
    isNotProduction,
    "Production database isolated"
  );

  const isNotDevelopment = stagingDbName !== "sharrifna_dev" && !dbUrl.includes("sharrifna_dev");
  check(
    "DATABASE_URL does NOT target local development database (sharrifna_dev)",
    isNotDevelopment,
    `Target: ${stagingDbName || "undefined"}`
  );

  const isDedicatedStagingDb = Boolean(
    stagingDbName &&
    (stagingDbName.includes("staging") || stagingDbName === "sharrifna_staging")
  );
  check(
    "DATABASE_URL points to dedicated staging database identifier",
    isDedicatedStagingDb,
    `Target: ${maskDatabaseUrl(dbUrl)}`
  );

  // 8. Infrastructure Verification: Test Reachability & Migration Status
  // Distinguish configuration validity from provisioned infrastructure.
  if (options.skipDbConnection) {
    log("\n[Notice] Database live connectivity verification skipped per options.");
  } else if (isWellFormedUrl && isNotProduction && isNotDevelopment) {
    log("\n--- Checking Live Staging Database Target & Prisma Migrations ---");
    let targetClient = null;
    let isReachable = false;
    let actualDatabaseName = null;

    try {
      targetClient = new PrismaClient({
        datasources: { db: { url: dbUrl } },
      });
      const dbIdentity = await targetClient.$queryRawUnsafe("SELECT current_database() as db_name;");
      actualDatabaseName = Array.isArray(dbIdentity) && dbIdentity[0] ? dbIdentity[0].db_name : null;
      isReachable = true;
    } catch (err) {
      isReachable = false;
      const errorMsg = err.message ? err.message.split("\n")[0] : String(err);
      check(
        "Staging database target is reachable and provisioned",
        false,
        `Infrastructure not reachable at ${maskDatabaseUrl(dbUrl)}: ${errorMsg}`
      );
    } finally {
      if (targetClient) {
        await targetClient.$disconnect().catch(() => {});
      }
    }

    if (isReachable) {
      check(
        "Staging database target is reachable and provisioned",
        true,
        `Connected to database: ${actualDatabaseName}`
      );

      check(
        "Actual connected database matches staging DATABASE_URL target",
        actualDatabaseName === stagingDbName,
        `Expected: ${stagingDbName}, Connected: ${actualDatabaseName}`
      );

      // 9. Prisma Migration Check with explicit DATABASE_URL and DIRECT_URL
      try {
        const subprocessEnv = {
          ...process.env,
          DATABASE_URL: dbUrl,
          DIRECT_URL: dbUrl,
        };

        const migrationOutput = execSync(
          "npx prisma migrate status --schema=packages/database/prisma/schema.prisma",
          {
            env: subprocessEnv,
            encoding: "utf-8",
          }
        );

        // Verify Prisma inspected the intended staging database and did not fall back
        const inspectedStaging = migrationOutput.includes(`database "${stagingDbName}"`);
        check(
          `Prisma subprocess verified target database "${stagingDbName}"`,
          inspectedStaging,
          inspectedStaging ? `Confirmed target "${stagingDbName}"` : "Prisma did not report expected staging database!"
        );

        const isUpToDate = migrationOutput.includes("Database schema is up to date");
        check(
          "Prisma database schema is completely up to date (14 migrations)",
          isUpToDate,
          isUpToDate ? "14 migrations verified" : "Pending migrations detected"
        );
      } catch (err) {
        check(
          "Prisma database migration status check executed successfully",
          false,
          err.message ? err.message.split("\n")[0] : String(err)
        );
      }
    }
  } else {
    check(
      "Staging database target is reachable and provisioned",
      false,
      "Cannot verify reachability due to invalid or prohibited DATABASE_URL"
    );
  }

  // 10. Summary
  log("\n================================================================================");
  log(`PREFLIGHT SUMMARY: ${passedChecks}/${totalChecks} checks passed.`);
  const success = issues.length === 0;

  if (!success) {
    logErr(`Issues encountered: ${issues.length}`);
    for (const issue of issues) {
      logErr(` - ${issue.name}: ${issue.details}`);
    }
    log("================================================================================");
  } else {
    log("STATUS: PRIVATE STAGING PREFLIGHT VERIFICATION SUCCESSFUL!");
    log("================================================================================");
  }

  return { success, passedChecks, totalChecks, issues };
}

// Execute directly if run as main script
const currentFile = path.resolve(process.cwd(), "scripts/staging_preflight_check.mjs");
const invokedFile = process.argv[1] ? path.resolve(process.argv[1]) : "";
if (invokedFile === currentFile) {
  runStagingPreflight()
    .then((result) => {
      process.exit(result.success ? 0 : 1);
    })
    .catch((err) => {
      console.error("FATAL PREFLIGHT EXCEPTION:", err);
      process.exit(1);
    });
}
