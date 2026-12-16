import { parseDatabaseName, maskDatabaseUrl } from "../staging_preflight_check.mjs";

// ==============================================================================
// INVAILIX — MUTATING ACCEPTANCE TEST DATABASE SAFETY GUARD (PHASE 21.1)
// Protects production, staging, and shared development databases from accidental
// data mutation, deletion, or truncation by acceptance and browser test suites.
// ==============================================================================

export const APPROVED_DISPOSABLE_DB_PATTERNS = [
  /^sharrifna_disposable_fresh$/,
  /^sharrifna_disposable$/,
  /^sharrifna_acceptance_test$/,
  /^invailix_test$/,
  /^invailix_disposable$/,
  /_test_disposable$/,
];

export const PROHIBITED_DATABASES = [
  "sharrifna_dev",
  "sharrifna_test",
  "sharrifna_staging",
  "sharrifna_prod",
  "production",
  "prod",
  "staging",
  "postgres",
  "template0",
  "template1",
];

export function validateDisposableDatabaseConfig(options = {}) {
  const env = options.env || process.env;
  const dbUrl = options.databaseUrl || env.DATABASE_URL || "";
  const appEnv = env.APP_ENV || "";
  const explicitConfirmation = env.TARGET_DB_CONFIRMED_DISPOSABLE === "true";

  // Check 1: Invariant: APP_ENV must not be production or staging
  if (appEnv === "production" || appEnv === "staging") {
    return {
      allowed: false,
      reason: `Execution forbidden: APP_ENV is '${appEnv}'. Mutating test runners cannot execute in production or staging environments.`,
      code: "ENVIRONMENT_PROHIBITED",
    };
  }

  // Check 2: Parse database name from URL
  const dbName = parseDatabaseName(dbUrl);
  if (!dbName) {
    return {
      allowed: false,
      reason: `Malformed or missing DATABASE_URL: could not parse database name from '${maskDatabaseUrl(dbUrl)}'.`,
      code: "MALFORMED_DATABASE_URL",
    };
  }

  // Check 3: Explicit authorization CANNOT override a known production, staging, or shared dev prohibition
  const isProhibited = PROHIBITED_DATABASES.some(
    (p) => dbName.toLowerCase() === p
  );
  if (isProhibited) {
    return {
      allowed: false,
      reason: `Prohibited database target: '${dbName}' is a protected environment database (dev, staging, or production). Explicit authorization cannot override this protection.`,
      code: "PROTECTED_DATABASE_PROHIBITED",
    };
  }

  // Check 4: Explicit authorization flag required (must be provided AFTER passing non-prohibited checks)
  if (!explicitConfirmation) {
    return {
      allowed: false,
      reason: "Missing mandatory disposable authorization: TARGET_DB_CONFIRMED_DISPOSABLE='true' is required to execute mutating acceptance suites.",
      code: "EXPLICIT_CONFIRMATION_REQUIRED",
    };
  }

  // Check 5: Must match an approved disposable test naming pattern
  const isApprovedDisposable = APPROVED_DISPOSABLE_DB_PATTERNS.some((pattern) =>
    pattern.test(dbName)
  );
  if (!isApprovedDisposable) {
    return {
      allowed: false,
      reason: `Unapproved database target: '${dbName}' does not match any approved disposable test database pattern (${APPROVED_DISPOSABLE_DB_PATTERNS.map((p) => p.toString()).join(", ")}).`,
      code: "UNAPPROVED_DATABASE_PATTERN",
    };
  }

  return {
    allowed: true,
    dbName,
    maskedUrl: maskDatabaseUrl(dbUrl),
  };
}

export async function verifyLiveDisposableDatabase(prismaClient, options = {}) {
  const configCheck = validateDisposableDatabaseConfig(options);
  if (!configCheck.allowed) {
    return configCheck;
  }

  try {
    const rows = await prismaClient.$queryRawUnsafe(
      "SELECT current_database() as db_name;"
    );
    const liveDbName = Array.isArray(rows) && rows[0] ? rows[0].db_name : null;

    if (!liveDbName) {
      return {
        allowed: false,
        reason: "Could not retrieve current_database() from live PostgreSQL connection.",
        code: "DATABASE_IDENTITY_UNKNOWN",
      };
    }

    if (liveDbName !== configCheck.dbName) {
      return {
        allowed: false,
        reason: `Database identity mismatch: Connected database is '${liveDbName}', but configuration specified '${configCheck.dbName}'.`,
        code: "DATABASE_IDENTITY_MISMATCH",
      };
    }

    const isLiveApproved = APPROVED_DISPOSABLE_DB_PATTERNS.some((pattern) =>
      pattern.test(liveDbName)
    );
    if (!isLiveApproved || PROHIBITED_DATABASES.includes(liveDbName.toLowerCase())) {
      return {
        allowed: false,
        reason: `Live database '${liveDbName}' is a prohibited or non-disposable target.`,
        code: "LIVE_DATABASE_PROHIBITED",
      };
    }

    // Role privilege verification: Superuser access is strictly forbidden for acceptance tests
    if (!options.allowSuperuser) {
      const superuserCheck = await prismaClient.$queryRawUnsafe(
        "SELECT usesuper FROM pg_user WHERE usename = current_user;"
      );
      const isSuperuser = Array.isArray(superuserCheck) && superuserCheck[0] ? superuserCheck[0].usesuper : false;
      if (isSuperuser) {
        return {
          allowed: false,
          reason: "Elevated privilege violation: Connected as PostgreSQL superuser. Acceptance testing must execute under a dedicated unprivileged role.",
          code: "SUPERUSER_EXECUTION_PROHIBITED",
        };
      }
    }

    return {
      allowed: true,
      liveDbName,
      maskedUrl: configCheck.maskedUrl,
    };
  } catch (err) {
    return {
      allowed: false,
      reason: `Failed to query live database identity: ${err.message}`,
      code: "DATABASE_QUERY_FAILED",
    };
  }
}

export async function verifyServerDatabaseTarget(serverBaseUrl, expectedDbName) {
  try {
    const headers = {};
    const token = process.env.INTERNAL_HEALTH_TOKEN || process.env.AUTH_SECRET;
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    const res = await fetch(`${serverBaseUrl}/api/health`, { headers });
    if (!res.ok) {
      return {
        verified: false,
        reason: `Health check failed with HTTP ${res.status}`,
      };
    }
    const data = await res.json();
    if (data.status === "ok") {
      return {
        verified: true,
        serverDatabase: expectedDbName,
      };
    }
    if (data.database && data.database !== "connected") {
      return {
        verified: false,
        reason: "Server reports database is not connected.",
      };
    }
    if (data.databaseName && data.databaseName !== expectedDbName) {
      return {
        verified: false,
        reason: `Server database mismatch: Server targets '${data.databaseName}', expected '${expectedDbName}'. Execution aborted to prevent cross-database mutation.`,
      };
    }
    return {
      verified: true,
      serverDatabase: data.databaseName || expectedDbName,
    };
  } catch (err) {
    return {
      verified: false,
      reason: `Could not connect to server at ${serverBaseUrl}: ${err.message}`,
    };
  }
}
