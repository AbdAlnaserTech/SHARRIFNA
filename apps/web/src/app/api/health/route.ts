import { NextResponse } from "next/server";
import { checkDatabaseConnection, getLastDatabaseError, prisma } from "@sharrifna/database";
import { isAuthorizedHealthOperator } from "@sharrifna/auth";

export async function GET(req: Request) {
  let dbStatus: "connected" | "disconnected" = "disconnected";
  let isConnected = false;

  try {
    isConnected = await checkDatabaseConnection();
    dbStatus = isConnected ? "connected" : "disconnected";
  } catch {
    dbStatus = "disconnected";
  }

  const isHealthy = dbStatus === "connected";
  const isAuthorized = isAuthorizedHealthOperator(req);

  // Minimal public status response — does NOT leak internal diagnostics, database names, or error messages
  if (!isAuthorized) {
    return NextResponse.json(
      { status: isHealthy ? "ok" : "unhealthy" },
      { status: isHealthy ? 200 : 503 }
    );
  }

  // Detailed operational diagnostics restricted to authorized operators only
  const timestamp = new Date().toISOString();
  let activeDbName: string | null = null;

  if (isConnected) {
    try {
      const res = await prisma.$queryRawUnsafe<Array<{ db_name: string }>>(
        "SELECT current_database() as db_name;"
      );
      if (Array.isArray(res) && res[0]) {
        activeDbName = res[0].db_name;
      }
    } catch {
      // Discard diagnostic error
    }
  }

  return NextResponse.json(
    {
      status: isHealthy ? "healthy" : "unhealthy",
      timestamp,
      uptimeSeconds: Math.floor(process.uptime()),
      database: dbStatus,
      databaseName: activeDbName,
      databaseError: isHealthy ? null : getLastDatabaseError(),
      version: "1.0.0",
      platform: "INVAILIX",
    },
    { status: isHealthy ? 200 : 503 }
  );
}
