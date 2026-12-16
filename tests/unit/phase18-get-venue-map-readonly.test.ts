import { describe, it, expect, beforeAll, afterAll } from "vitest";
import {
  prisma,
  getVenueMap,
  upsertVenueMap,
  createVenueSection,
  batchGenerateSeats,
  holdSeats,
  cleanExpiredSeatHolds,
  createEventDraft,
  createOrderWithReservation,
  disablePhaseCTestMemoryMock,
} from "@sharrifna/database";

describe("Phase 18 Regression: getVenueMap Pure Read-Only & Concurrency Safety", () => {
  let testOrgId: string;
  let testUserId: string;
  let testEventId: string;
  let testSectionId: string;
  let testTicketTypeId: string;
  let testSeatIds: string[] = [];

  beforeAll(async () => {
    process.env.USE_REAL_DB = "true";
    disablePhaseCTestMemoryMock();

    const org = await prisma.organization.create({
      data: {
        name: `Read-Only Audit Org ${Date.now()}`,
        slug: `ro-audit-org-${Date.now()}`,
      },
    });
    testOrgId = org.id;

    const user = await prisma.user.create({
      data: {
        email: `ro-auditor-${Date.now()}@sharrifna.test`,
        fullName: "مدقق القراءة فقط",
        passwordHash: "mock_hash",
        isVerified: true,
      },
    });
    testUserId = user.id;

    await prisma.organizationMember.create({
      data: {
        organizationId: testOrgId,
        userId: testUserId,
        role: "OWNER",
      },
    });

    const event = await createEventDraft({
      organizationId: testOrgId,
      createdById: testUserId,
      name: "أمسية شعرية — مسرح الرياض",
      slug: `poetry-theatre-${Date.now()}`,
      eventType: "THEATRE",
      accessModel: "PAID_TICKETS",
    });
    testEventId = event.id;

    const ticketType = await prisma.ticketType.create({
      data: {
        eventId: testEventId,
        name: "تذكرة مقعد ذهبي",
        priceMinor: 10000,
        capacity: 20,
      },
    });
    testTicketTypeId = ticketType.id;

    await upsertVenueMap(testEventId, testOrgId, {
      name: "مخطط مسرح دار الأوبرا",
      layoutType: "NUMBERED_SEATS",
      stagePosition: "NORTH",
      stageLabelAr: "خشبة المسرح",
    });

    const section = await createVenueSection(testEventId, testOrgId, {
      nameAr: "الصف الأول",
      nameEn: "Row 1",
      category: "ORCHESTRA",
      ticketTypeId: testTicketTypeId,
      colorCode: "#BC9368",
    });
    testSectionId = section.id;

    await batchGenerateSeats(testEventId, testOrgId, {
      sectionId: testSectionId,
      rows: [
        { rowLabel: "A", seatCount: 6, category: "STANDARD", startSeatIndex: 1 },
      ],
    });
    const seats = await prisma.venueSeat.findMany({
      where: { sectionId: testSectionId },
      orderBy: { seatNumber: "asc" },
    });
    testSeatIds = seats.map((s) => s.id);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("proves getVenueMap NEVER mutates database rows on read (Pure Read-Only)", async () => {
    // 1. Put seat 0 on hold with past expiration (already expired hold)
    const pastDate = new Date(Date.now() - 5 * 60 * 1000); // 5 mins in the past
    await prisma.venueSeat.update({
      where: { id: testSeatIds[0] },
      data: {
        status: "HELD",
        currentHoldToken: "OLD_EXPIRED_TOKEN",
        holdExpiresAt: pastDate,
        holderIdentifier: "old-user",
      },
    });

    // Capture row state before getVenueMap
    const seatBefore = await prisma.venueSeat.findUnique({
      where: { id: testSeatIds[0] },
    });
    expect(seatBefore?.status).toBe("HELD");
    expect(seatBefore?.currentHoldToken).toBe("OLD_EXPIRED_TOKEN");

    // 2. Call getVenueMap
    const mapOverview = await getVenueMap(testEventId, testOrgId);
    expect(mapOverview).toBeDefined();

    // In memory, it dynamically resolved as AVAILABLE!
    const seatInMap = mapOverview?.venueMap.sections[0].seats.find((s) => s.id === testSeatIds[0]);
    expect(seatInMap?.status).toBe("AVAILABLE");

    // 3. Inspect PostgreSQL row: It must NOT have been updated by getVenueMap!
    const seatAfter = await prisma.venueSeat.findUnique({
      where: { id: testSeatIds[0] },
    });
    expect(seatAfter?.status).toBe("HELD");
    expect(seatAfter?.currentHoldToken).toBe("OLD_EXPIRED_TOKEN");
    expect(seatAfter?.updatedAt.getTime()).toBe(seatBefore?.updatedAt.getTime());
  });

  it("handles concurrent read queries without deadlocks or contention", async () => {
    // Fire 20 parallel getVenueMap calls
    const parallelCalls = Array.from({ length: 20 }).map(() =>
      getVenueMap(testEventId, testOrgId)
    );
    const results = await Promise.all(parallelCalls);

    expect(results.length).toBe(20);
    for (const res of results) {
      expect(res).toBeDefined();
      expect(res?.venueMap.sections[0].seats.length).toBe(6);
    }
  });

  it("preserves active pending holds (holdExpiresAt > now) in both memory and database", async () => {
    // Put seat 1 on hold with future expiration
    const futureDate = new Date(Date.now() + 10 * 60 * 1000); // 10 mins in future
    await prisma.venueSeat.update({
      where: { id: testSeatIds[1] },
      data: {
        status: "HELD",
        currentHoldToken: "ACTIVE_VALID_TOKEN",
        holdExpiresAt: futureDate,
        holderIdentifier: "active-user",
      },
    });

    const mapOverview = await getVenueMap(testEventId, testOrgId);
    const seatInMap = mapOverview?.venueMap.sections[0].seats.find((s) => s.id === testSeatIds[1]);
    expect(seatInMap?.status).toBe("HELD");
  });

  it("executes physical vacuum safely on write path via cleanExpiredSeatHolds", async () => {
    // Run physical cleanup for this event
    const cleanedCount = await cleanExpiredSeatHolds(testEventId);
    expect(cleanedCount).toBeGreaterThanOrEqual(1);

    // Now seat 0 in database is physically AVAILABLE
    const seat0InDb = await prisma.venueSeat.findUnique({
      where: { id: testSeatIds[0] },
    });
    expect(seat0InDb?.status).toBe("AVAILABLE");
    expect(seat0InDb?.currentHoldToken).toBeNull();
    expect(seat0InDb?.holdExpiresAt).toBeNull();

    // Active seat 1 must NOT have been cleaned!
    const seat1InDb = await prisma.venueSeat.findUnique({
      where: { id: testSeatIds[1] },
    });
    expect(seat1InDb?.status).toBe("HELD");
    expect(seat1InDb?.currentHoldToken).toBe("ACTIVE_VALID_TOKEN");
  });

  it("never touches BOOKED seats during cleanExpiredSeatHolds", async () => {
    // Mark seat 2 as BOOKED
    await prisma.venueSeat.update({
      where: { id: testSeatIds[2] },
      data: {
        status: "BOOKED",
        holdExpiresAt: new Date(Date.now() - 60000), // even if holdExpiresAt had a past value
      },
    });

    await cleanExpiredSeatHolds(testEventId);

    const seat2InDb = await prisma.venueSeat.findUnique({
      where: { id: testSeatIds[2] },
    });
    expect(seat2InDb?.status).toBe("BOOKED");
  });
});
