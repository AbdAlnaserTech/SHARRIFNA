import { PrismaClient } from "@prisma/client";
import { findPostgresUrl } from "../packages/database/src/index.ts";

const prisma = new PrismaClient();

async function runDoctor() {
  console.log("================================================================================");
  console.log("  INVAILIX — SYSTEM HEALTH & ENVIRONMENT DOCTOR (dev:doctor)");
  console.log("================================================================================\n");

  let allChecksPassed = true;

  // 1. Database Connection Check
  process.stdout.write("Checking PostgreSQL connectivity... ");
  try {
    const rawPgUrl = findPostgresUrl();
    const result = await prisma.$queryRaw`SELECT current_database(), version(), now()`;
    console.log("✓ CONNECTED");
    if (Array.isArray(result) && result[0]) {
      console.log(`  - Database: ${result[0].current_database}`);
      console.log(`  - Server Time: ${result[0].now}`);
    }
  } catch (err) {
    console.log("✗ FAILED");
    console.error("  Error:", err.message);
    allChecksPassed = false;
  }

  // 2. Migration and Schema Validation
  process.stdout.write("\nChecking essential schema tables... ");
  try {
    const [userCount, orgCount, eventCount, seatCount] = await Promise.all([
      prisma.user.count(),
      prisma.organization.count(),
      prisma.event.count(),
      prisma.venueSeat.count(),
    ]);
    console.log("✓ VALID");
    console.log(`  - Users: ${userCount}`);
    console.log(`  - Organizations: ${orgCount}`);
    console.log(`  - Events: ${eventCount}`);
    console.log(`  - Venue Seats: ${seatCount}`);
  } catch (err) {
    console.log("✗ FAILED");
    console.error("  Error querying schema tables:", err.message);
    allChecksPassed = false;
  }

  // 3. Web Server Liveness Check
  process.stdout.write("\nChecking Web Server Liveness (http://localhost:3000/api/health/live)... ");
  try {
    const liveRes = await fetch("http://localhost:3000/api/health/live");
    if (liveRes.status === 200) {
      const data = await liveRes.json();
      console.log("✓ LIVE (200 OK)");
      console.log(`  - Uptime: ${data.uptimeSeconds} seconds`);
    } else {
      console.log(`✗ UNEXPECTED STATUS (${liveRes.status})`);
      allChecksPassed = false;
    }
  } catch (err) {
    console.log("✗ UNREACHABLE (Is the server running on port 3000?)");
    console.log("  Notice: Start server using `npm run start --workspace=apps/web` or `npm run dev`");
    allChecksPassed = false;
  }

  // 4. Provider Readiness Status Check
  process.stdout.write("\nChecking Staging/Production Provider Readiness (/api/health/ready)... ");
  try {
    const readyRes = await fetch("http://localhost:3000/api/health/ready");
    const readyData = await readyRes.json();
    console.log(`✓ COMPLETED (Status Code: ${readyRes.status})`);
    console.log(`  - Local Database: ${readyData.checks?.database}`);
    console.log(`  - Redis Status: ${readyData.checks?.redis}`);
    console.log(`  - Payments Provider: ${readyData.checks?.payments}`);
    console.log(`  - Messaging Provider: ${readyData.checks?.messaging}`);
    console.log(`  - AI Provider: ${readyData.checks?.ai}`);
    if (readyData.warnings && readyData.warnings.length > 0) {
      console.log("  - Environment Notices:");
      readyData.warnings.forEach((w) => console.log(`    * ${w}`));
    }
  } catch (err) {
    console.log("✗ UNREACHABLE");
  }

  console.log("\n================================================================================");
  if (allChecksPassed) {
    console.log("  SUMMARY: LOCAL DEVELOPMENT & OWNER DEMO ENVIRONMENT IS FULLY OPERATIONAL");
  } else {
    console.log("  SUMMARY: SOME CHECKS FAILED — REVIEW THE DIAGNOSTICS ABOVE");
  }
  console.log("================================================================================\n");
}

runDoctor()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());
