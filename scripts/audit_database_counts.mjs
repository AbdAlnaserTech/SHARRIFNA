import { PrismaClient } from "@prisma/client";

const TARGETS = [
  { name: "sharrifna_dev", env: "SHARRIFNA_DEV_DATABASE_URL" },
  { name: "sharrifna_test", env: "SHARRIFNA_TEST_DATABASE_URL" },
  { name: "sharrifna_disposable_fresh", env: "SHARRIFNA_DISPOSABLE_DATABASE_URL" },
];

function databaseUrlFor(target) {
  const value = process.env[target.env]?.trim();
  if (!value) {
    throw new Error(`Missing ${target.env}; refusing to infer or construct a database credential.`);
  }

  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${target.env} must be a valid PostgreSQL connection URL.`);
  }

  if (!["postgres:", "postgresql:"].includes(url.protocol)) {
    throw new Error(`${target.env} must use a PostgreSQL protocol.`);
  }

  return value;
}

async function countDb(target) {
  const p = new PrismaClient({ datasources: { db: { url: databaseUrlFor(target) } } });
  try {
    const [users, orgs, events, orders, tickets, checkIns] = await Promise.all([
      p.user.count(),
      p.organization.count(),
      p.event.count(),
      p.order.count(),
      p.ticket.count(),
      p.checkIn.count(),
    ]);
    console.log(`[${target.name}] COUNTS:`, { users, orgs, events, orders, tickets, checkIns });
  } finally {
    await p.$disconnect();
  }
}

async function main() {
  console.log("Auditing explicitly configured database targets...");
  for (const target of TARGETS) {
    await countDb(target);
  }
}

main().catch((error) => {
  console.error("Database count audit failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
