import { NextResponse } from "next/server";
import { checkDatabaseConnection, getLastDatabaseError, prisma } from "@sharrifna/database";

export async function GET() {
  const timestamp = new Date().toISOString();
  let dbStatus: "connected" | "disconnected" = "disconnected";
  let activeDbName: string | null = null;

  try {
    const isConnected = await checkDatabaseConnection();
    dbStatus = isConnected ? "connected" : "disconnected";
    if (isConnected) {
      const res = await prisma.$queryRawUnsafe<Array<{ db_name: string }>>(
        "SELECT current_database() as db_name;"
      );
      if (Array.isArray(res) && res[0]) {
        activeDbName = res[0].db_name;
      }
    }
  } catch {
    dbStatus = "disconnected";
  }

  const isHealthy = dbStatus === "connected";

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
