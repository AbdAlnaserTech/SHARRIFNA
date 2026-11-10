import { describe, it, expect } from "vitest";
import { runStagingPreflight, parseDatabaseName, maskDatabaseUrl } from "../../scripts/staging_preflight_check.mjs";

describe("Phase 21.1: Staging Preflight Safety & Database Target Verification", () => {
  const baseValidEnv = {
    NODE_ENV: "production",
    APP_ENV: "staging",
    PAYMENT_PROVIDER: "MOYASAR",
    MOYASAR_SANDBOX_MODE: "true",
    ALLOW_SANDBOX_CHECKOUT: "false",
    AUTH_SECRET: "staging-isolated-auth-secret-key-32chars-min-non-prod-val",
    DATABASE_URL: "postgresql://staging_user:staging_pass@localhost:5432/sharrifna_staging?schema=public",
  };

  it("passes configuration validation when skipDbConnection is true", async () => {
    const result = await runStagingPreflight({
      env: baseValidEnv,
      skipDbConnection: true,
      verbose: false,
    });
    expect(result.success).toBe(true);
    expect(result.issues).toHaveLength(0);
  });

  it("fails closed when staging DB is absent / empty in configuration", async () => {
    const invalidEnv = { ...baseValidEnv, DATABASE_URL: "" };
    const result = await runStagingPreflight({
      env: invalidEnv,
      skipDbConnection: true,
      verbose: false,
    });
    expect(result.success).toBe(false);
    expect(result.issues.some((i) => i.name.includes("DATABASE_URL"))).toBe(true);
  });

  it("fails closed when staging DB is unreachable on live infrastructure", async () => {
    // Unreachable port
    const unreachableEnv = {
      ...baseValidEnv,
      DATABASE_URL: "postgresql://staging_user:staging_pass@localhost:59999/sharrifna_staging?schema=public",
    };
    const result = await runStagingPreflight({
      env: unreachableEnv,
      skipDbConnection: false,
      verbose: false,
    });
    expect(result.success).toBe(false);
    expect(result.issues.some((i) => i.name.includes("reachable and provisioned"))).toBe(true);
  });

  it("fails closed when staging DB URL is malformed", async () => {
    const malformedEnv = {
      ...baseValidEnv,
      DATABASE_URL: "not_a_valid_postgres_url",
    };
    const result = await runStagingPreflight({
      env: malformedEnv,
      skipDbConnection: true,
      verbose: false,
    });
    expect(result.success).toBe(false);
    expect(result.issues.some((i) => i.name.includes("well-formed"))).toBe(true);
  });

  it("fails closed when staging DATABASE_URL points to sharrifna_dev (prevents dev fallback)", async () => {
    const devTargetEnv = {
      ...baseValidEnv,
      DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/sharrifna_dev?schema=public",
    };
    const result = await runStagingPreflight({
      env: devTargetEnv,
      skipDbConnection: true,
      verbose: false,
    });
    expect(result.success).toBe(false);
    expect(result.issues.some((i) => i.name.includes("sharrifna_dev"))).toBe(true);
  });

  it("fails closed when staging DATABASE_URL points to production database", async () => {
    const prodTargetEnv = {
      ...baseValidEnv,
      DATABASE_URL: "postgresql://prod_user:secret@db.invailix.com:5432/sharrifna_prod?schema=public",
    };
    const result = await runStagingPreflight({
      env: prodTargetEnv,
      skipDbConnection: true,
      verbose: false,
    });
    expect(result.success).toBe(false);
    expect(result.issues.some((i) => i.name.includes("production database"))).toBe(true);
  });

  it("fails closed when APP_ENV is incorrect (e.g. development or production)", async () => {
    const wrongAppEnv = {
      ...baseValidEnv,
      APP_ENV: "development",
    };
    const result = await runStagingPreflight({
      env: wrongAppEnv,
      skipDbConnection: true,
      verbose: false,
    });
    expect(result.success).toBe(false);
    expect(result.issues.some((i) => i.name.includes("APP_ENV"))).toBe(true);
  });

  it("fails closed when sandbox checkout backdoor is enabled (ALLOW_SANDBOX_CHECKOUT=true)", async () => {
    const sandboxEnabledEnv = {
      ...baseValidEnv,
      ALLOW_SANDBOX_CHECKOUT: "true",
    };
    const result = await runStagingPreflight({
      env: sandboxEnabledEnv,
      skipDbConnection: true,
      verbose: false,
    });
    expect(result.success).toBe(false);
    expect(result.issues.some((i) => i.name.includes("Sandbox checkout backdoor"))).toBe(true);
  });

  it("masks credentials properly without leaking passwords in URLs", () => {
    const raw = "postgresql://my_user:super_secret_password_123@db.example.com:5432/my_db?schema=public";
    const masked = maskDatabaseUrl(raw);
    expect(masked).not.toContain("super_secret_password_123");
    expect(masked).toBe("postgresql://my_user:***@db.example.com:5432/my_db?schema=public");
  });

  it("parses database name accurately from connection strings", () => {
    expect(parseDatabaseName("postgresql://user:pass@localhost:5432/sharrifna_staging?schema=public")).toBe("sharrifna_staging");
    expect(parseDatabaseName("postgresql://user:pass@localhost:5432/sharrifna_test")).toBe("sharrifna_test");
    expect(parseDatabaseName("invalid_url")).toBe(null);
  });
});
