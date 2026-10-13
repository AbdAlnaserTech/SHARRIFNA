import { NextResponse } from "next/server";
import { checkDatabaseConnection } from "@sharrifna/database";
import { validateEnvironmentConfig } from "@sharrifna/shared";

export async function GET() {
  const timestamp = new Date().toISOString();
  
  // 1. Verify Database Connectivity
  let dbStatus: "connected" | "disconnected" = "disconnected";
  try {
    const isConnected = await checkDatabaseConnection();
    dbStatus = isConnected ? "connected" : "disconnected";
  } catch {
    dbStatus = "disconnected";
  }

  // 2. Verify Redis / Rate Limit Connectivity (when configured or required in staging/production)
  let redisStatus: "connected" | "disconnected" | "not_configured" = "not_configured";
  const isRedisRequired = process.env.RATE_LIMIT_STORE === "REDIS" || process.env.APP_ENV === "staging";
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    try {
      const pingRes = await fetch(`${process.env.UPSTASH_REDIS_REST_URL}/ping`, {
        headers: { Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}` },
        signal: AbortSignal.timeout(3000),
      });
      redisStatus = pingRes.ok ? "connected" : "disconnected";
    } catch {
      redisStatus = "disconnected";
    }
  } else if (isRedisRequired) {
    redisStatus = "disconnected";
  }

  // 3. Verify Config Integrity
  const configCheck = validateEnvironmentConfig(process.env);

  // 4. Provider Readiness Status
  const providers = {
    database: dbStatus,
    redis: redisStatus,
    ai: process.env.AI_PROVIDER === "MOCK" ? "mock" : (process.env.GEMINI_API_KEY ? "ready" : "degraded"),
    messaging: process.env.MESSAGING_PROVIDER === "MOCK" ? "mock" : "ready",
    payments: process.env.PAYMENT_PROVIDER === "MOCK" ? "mock" : "ready",
  };

  // Readiness decision: In production/staging, database must be connected and required Redis must be connected
  const isRedisSatisfied = !isRedisRequired || redisStatus === "connected";
  const isReady = (process.env.NODE_ENV === "production" || process.env.APP_ENV === "staging")
    ? (dbStatus === "connected" && isRedisSatisfied && configCheck.isValid)
    : true;

  return NextResponse.json(
    {
      status: isReady ? "ready" : "not_ready",
      timestamp,
      checks: {
        database: dbStatus,
        redis: redisStatus,
        configuration: configCheck.isValid ? "valid" : "invalid",
        providers,
      },
      errors: configCheck.errors,
      warnings: configCheck.warnings,
      uptimeSeconds: Math.floor(process.uptime()),
    },
    { status: isReady ? 200 : 503 }
  );
}
