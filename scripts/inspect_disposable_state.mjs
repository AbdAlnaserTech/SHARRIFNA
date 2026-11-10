import { PrismaClient } from "@prisma/client";

const dbUrl = process.env.DATABASE_URL || process.env.DISPOSABLE_DATABASE_URL;
if (!dbUrl) {
  console.error("[FATAL CONFIGURATION ERROR] Missing mandatory DATABASE_URL environment variable.");
  process.exit(1);
}

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: dbUrl,
    },
  },
});

async function main() {
  const events = await prisma.event.findMany({
    select: { id: true, name: true, eventType: true, createdAt: true },
    orderBy: { createdAt: "desc" },
    take: 5,
  });
  console.log("Recent Events:", JSON.stringify(events, null, 2));

  const guests = await prisma.guest.findMany({
    select: { id: true, name: true, rsvpStatus: true, createdAt: true },
    orderBy: { createdAt: "desc" },
    take: 5,
  });
  console.log("Recent Guests:", JSON.stringify(guests, null, 2));

  const tables = await prisma.eventTable.findMany({
    select: { id: true, name: true, tableNumber: true, createdAt: true },
    orderBy: { createdAt: "desc" },
    take: 5,
  });
  console.log("Recent Tables:", JSON.stringify(tables, null, 2));

  const assignments = await prisma.tableSeatAssignment.findMany({
    select: { id: true, guestName: true, seatNumber: true, assignedAt: true },
    orderBy: { assignedAt: "desc" },
    take: 5,
  });
  console.log("Recent Table Seat Assignments:", JSON.stringify(assignments, null, 2));

  const orders = await prisma.order.findMany({
    select: { id: true, publicReference: true, status: true, totalMinor: true, createdAt: true },
    orderBy: { createdAt: "desc" },
    take: 5,
  });
  console.log("Recent Orders:", JSON.stringify(orders, null, 2));

  const tickets = await prisma.ticket.findMany({
    select: { id: true, publicReference: true, status: true, holderName: true, createdAt: true },
    orderBy: { createdAt: "desc" },
    take: 5,
  });
  console.log("Recent Tickets:", JSON.stringify(tickets, null, 2));

  const checkins = await prisma.checkInRecord.findMany({
    select: { id: true, result: true, scannedAt: true },
    orderBy: { scannedAt: "desc" },
    take: 5,
  });
  console.log("Recent Checkins:", JSON.stringify(checkins, null, 2));

  await prisma.$disconnect();
}

main().catch(console.error);
