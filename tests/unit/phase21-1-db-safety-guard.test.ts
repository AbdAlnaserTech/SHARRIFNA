import { describe, it, expect } from "vitest";
import {
  validateDisposableDatabaseConfig,
  verifyLiveDisposableDatabase,
  APPROVED_DISPOSABLE_DB_PATTERNS,
} from "../../scripts/lib/db_safety_guard.mjs";

describe("Phase 21.1: Mutating E2E Database Safety Guard Negative Proofs", () => {
  it("fails closed when TARGET_DB_CONFIRMED_DISPOSABLE is missing", () => {
    const result = validateDisposableDatabaseConfig({
      env: {
        APP_ENV: "development",
        DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/sharrifna_disposable_fresh?schema=public",
        // Missing TARGET_DB_CONFIRMED_DISPOSABLE
      },
    });
    expect(result.allowed).toBe(false);
    expect(result.code).toBe("EXPLICIT_CONFIRMATION_REQUIRED");
  });

  it("fails closed on production even if TARGET_DB_CONFIRMED_DISPOSABLE=true", () => {
    const result = validateDisposableDatabaseConfig({
      env: {
        APP_ENV: "production",
        TARGET_DB_CONFIRMED_DISPOSABLE: "true",
        DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/sharrifna_test?schema=public",
      },
    });
    expect(result.allowed).toBe(false);
    expect(result.code).toBe("ENVIRONMENT_PROHIBITED");
  });

  it("fails closed on staging even if TARGET_DB_CONFIRMED_DISPOSABLE=true", () => {
    const result = validateDisposableDatabaseConfig({
      env: {
        APP_ENV: "staging",
        TARGET_DB_CONFIRMED_DISPOSABLE: "true",
        DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/sharrifna_test?schema=public",
      },
    });
    expect(result.allowed).toBe(false);
    expect(result.code).toBe("ENVIRONMENT_PROHIBITED");
  });

  it("fails closed when targeting shared development database (sharrifna_dev) even if authorized", () => {
    const result = validateDisposableDatabaseConfig({
      env: {
        APP_ENV: "development",
        TARGET_DB_CONFIRMED_DISPOSABLE: "true",
        DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/sharrifna_dev?schema=public",
      },
    });
    expect(result.allowed).toBe(false);
    expect(result.code).toBe("PROTECTED_DATABASE_PROHIBITED");
  });

  it("fails closed when targeting staging database (sharrifna_staging) even if authorized", () => {
    const result = validateDisposableDatabaseConfig({
      env: {
        APP_ENV: "development",
        TARGET_DB_CONFIRMED_DISPOSABLE: "true",
        DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/sharrifna_staging?schema=public",
      },
    });
    expect(result.allowed).toBe(false);
    expect(result.code).toBe("PROTECTED_DATABASE_PROHIBITED");
  });

  it("fails closed when targeting production database (sharrifna_prod) even if authorized", () => {
    const result = validateDisposableDatabaseConfig({
      env: {
        APP_ENV: "development",
        TARGET_DB_CONFIRMED_DISPOSABLE: "true",
        DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/sharrifna_prod?schema=public",
      },
    });
    expect(result.allowed).toBe(false);
    expect(result.code).toBe("PROTECTED_DATABASE_PROHIBITED");
  });

  it("fails closed when database name is ambiguous or unapproved (e.g. custom_db)", () => {
    const result = validateDisposableDatabaseConfig({
      env: {
        APP_ENV: "development",
        TARGET_DB_CONFIRMED_DISPOSABLE: "true",
        DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/my_random_db?schema=public",
      },
    });
    expect(result.allowed).toBe(false);
    expect(result.code).toBe("UNAPPROVED_DATABASE_PATTERN");
  });

  it("fails closed when DATABASE_URL is malformed or missing", () => {
    const result = validateDisposableDatabaseConfig({
      env: {
        APP_ENV: "development",
        TARGET_DB_CONFIRMED_DISPOSABLE: "true",
        DATABASE_URL: "not_valid",
      },
    });
    expect(result.allowed).toBe(false);
    expect(result.code).toBe("MALFORMED_DATABASE_URL");
  });

  it("fails closed when targeting unsafe cloned test database (sharrifna_test) even if authorized", () => {
    const result = validateDisposableDatabaseConfig({
      env: {
        APP_ENV: "development",
        TARGET_DB_CONFIRMED_DISPOSABLE: "true",
        DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/sharrifna_test?schema=public",
      },
    });
    expect(result.allowed).toBe(false);
    expect(result.code).toBe("PROTECTED_DATABASE_PROHIBITED");
  });

  it("allows execution when targeting approved disposable test database with explicit authorization", () => {
    const result = validateDisposableDatabaseConfig({
      env: {
        APP_ENV: "development",
        TARGET_DB_CONFIRMED_DISPOSABLE: "true",
        DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/sharrifna_disposable_fresh?schema=public",
      },
    });
    expect(result.allowed).toBe(true);
    expect(result.dbName).toBe("sharrifna_disposable_fresh");
  });

  it("verifies live database identity and fails closed if connected database differs from configured URL", async () => {
    // Mock prisma client reporting sharrifna_dev instead of configured sharrifna_disposable_fresh
    const mockPrisma = {
      $queryRawUnsafe: async (sql: string) => {
        if (sql.includes("current_database")) return [{ db_name: "sharrifna_dev" }];
        return [{ usesuper: false }];
      },
    };

    const result = await verifyLiveDisposableDatabase(mockPrisma as any, {
      env: {
        APP_ENV: "development",
        TARGET_DB_CONFIRMED_DISPOSABLE: "true",
        DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/sharrifna_disposable_fresh?schema=public",
      },
    });

    expect(result.allowed).toBe(false);
    expect(result.code).toBe("DATABASE_IDENTITY_MISMATCH");
  });

  it("fails closed when connected as PostgreSQL superuser", async () => {
    const mockPrisma = {
      $queryRawUnsafe: async (sql: string) => {
        if (sql.includes("current_database")) return [{ db_name: "sharrifna_disposable_fresh" }];
        if (sql.includes("usesuper")) return [{ usesuper: true }];
        return [];
      },
    };

    const result = await verifyLiveDisposableDatabase(mockPrisma as any, {
      env: {
        APP_ENV: "development",
        TARGET_DB_CONFIRMED_DISPOSABLE: "true",
        DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/sharrifna_disposable_fresh?schema=public",
      },
    });

    expect(result.allowed).toBe(false);
    expect(result.code).toBe("SUPERUSER_EXECUTION_PROHIBITED");
  });

  it("verifies live database identity and succeeds when connected database is approved disposable and unprivileged role", async () => {
    const mockPrisma = {
      $queryRawUnsafe: async (sql: string) => {
        if (sql.includes("current_database")) return [{ db_name: "sharrifna_disposable_fresh" }];
        if (sql.includes("usesuper")) return [{ usesuper: false }];
        return [];
      },
    };

    const result = await verifyLiveDisposableDatabase(mockPrisma as any, {
      env: {
        APP_ENV: "development",
        TARGET_DB_CONFIRMED_DISPOSABLE: "true",
        DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/sharrifna_disposable_fresh?schema=public",
      },
    });

    expect(result.allowed).toBe(true);
    expect(result.liveDbName).toBe("sharrifna_disposable_fresh");
  });
});
