import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      fullName: true,
      platformRole: true,
      isVerified: true,
      memberships: {
        select: {
          role: true,
          organization: { select: { id: true, name: true, slug: true } },
        },
      },
    },
  });
  console.log("Total users:", users.length);
  users.forEach((u) => console.log(JSON.stringify(u)));

  const orgs = await prisma.organization.findMany({
    select: { id: true, name: true, slug: true },
  });
  console.log("\nTotal orgs:", orgs.length);
  orgs.slice(0, 5).forEach((o) => console.log(JSON.stringify(o)));

  const events = await prisma.event.findMany({
    select: { id: true, name: true, slug: true, eventType: true, status: true },
  });
  console.log("\nTotal events:", events.length);
  events.slice(0, 5).forEach((e) => console.log(JSON.stringify(e)));
}

main().finally(() => prisma.$disconnect());
