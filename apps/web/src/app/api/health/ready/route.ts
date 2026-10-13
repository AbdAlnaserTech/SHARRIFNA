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

  // 2. Verify Config Integrity
  const configCheck = validateEnvironmentConfig(process.env);

  // 3. Provider Readiness Status
  const providers = {
    database: dbStatus,
    ai: process.env.AI_PROVIDER === "MOCK" ? "mock" : (process.env.GEMINI_API_KEY ? "ready" : "degraded"),
    messaging: process.env.MESSAGING_PROVIDER === "MOCK" ? "mock" : "ready",
    payments: process.env.PAYMENT_PROVIDER === "MOCK" ? "mock" : "ready",
  };

  // Readiness decision: In production, database must be connected
  const isReady = process.env.NODE_ENV === "production" ? (dbStatus === "connected" && configCheck.isValid) : true;

  return NextResponse.json(
    {
      status: isReady ? "ready" : "not_ready",
      timestamp,
      checks: {
        database: dbStatus,
        configuration: configCheck.isValid ? "valid" : "invalid",
        providers,
      },
      warnings: configCheck.warnings,
      uptimeSeconds: Math.floor(process.uptime()),
    },
    { status: isReady ? 200 : 503 }
  );
}
