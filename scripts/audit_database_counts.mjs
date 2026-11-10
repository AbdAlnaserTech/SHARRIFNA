import { PrismaClient } from "@prisma/client";

async function countDb(dbName) {
  const url = `postgresql://postgres:postgres@localhost:5432/${dbName}?schema=public`;
  const p = new PrismaClient({ datasources: { db: { url } } });
  try {
    const [users, orgs, events, orders, tickets, checkIns] = await Promise.all([
      p.user.count(),
      p.organization.count(),
      p.event.count(),
      p.order.count(),
      p.ticket.count(),
      p.checkIn.count(),
    ]);
    console.log(`[${dbName}] COUNTS:`, { users, orgs, events, orders, tickets, checkIns });
  } catch (err) {
    console.error(`[${dbName}] ERROR:`, err.message);
  } finally {
    await p.$disconnect();
  }
}

async function main() {
  console.log("Auditing database integrity across local instances...");
  await countDb("sharrifna_dev");
  await countDb("sharrifna_test");
  await countDb("sharrifna_disposable_fresh");
}

main();
