import { describe, it, expect, beforeAll, afterAll } from "vitest";
import crypto from "node:crypto";
import {
  prisma,
  createEventDraft,
  disablePhaseCTestMemoryMock,
  upsertVenueMap,
  createVenueSection,
  batchGenerateSeats,
  holdSeats,
  releaseSeatsHold,
  cleanExpiredSeatHolds,
  confirmSeatBooking,
  getTicketByReference,
  processAtomicCheckIn,
  createEventTable,
  assignGuestToTable,
  createGate,
} from "@sharrifna/database";

describe("Phase 2: End-to-End Ticket & Registration Seating Lifecycle (PostgreSQL Database)", () => {
  let testOrgId: string;
  let testUserId: string;
  let testEventId: string;
  let testGateId: string;
  let testSectionId: string;
  let testTicketTypeId: string;
  let testOrderId: string;
  let testTicketId: string;
  let testTicketRef: string;
  let testRegId: string;
  let testRegRef: string;
  let testSeatA1Id: string;
  let testSeatA2Id: string;
  let testSeatA3Id: string;

  beforeAll(async () => {
    process.env.USE_REAL_DB = "true";
    disablePhaseCTestMemoryMock();

    // 1. Create isolated test organization & user
    const user = await prisma.user.create({
      data: {
        email: `tester-${Date.now()}@invailix.test`,
        passwordHash: "dummyhash",
        fullName: "Phase 2 QA Tester",
        isVerified: true,
      },
    });
    testUserId = user.id;

    const org = await prisma.organization.create({
      data: {
        name: `INVAILIX Seating Org ${Date.now()}`,
        slug: `invailix-seating-${Date.now()}`,
      },
    });
    testOrgId = org.id;

    await prisma.organizationMember.create({
      data: {
        organizationId: org.id,
        userId: user.id,
        role: "OWNER",
      },
    });

    // 2. Create Event with HYBRID seating profile via createEventDraft
    const event = await createEventDraft({
      organizationId: testOrgId,
      createdById: testUserId,
      name: "مؤتمر إنفايليكس العالمي للتقنية والمسرح",
      slug: `invailix-conference-${Date.now()}`,
      eventType: "CONFERENCE",
      accessModel: "PAID_TICKETS",
    });
    testEventId = event.id;

    // Update event to PUBLISHED with capacity and venue
    await prisma.event.update({
      where: { id: testEventId },
      data: {
        status: "PUBLISHED",
        venueName: "مركز الملك فهد الثقافي",
      },
    });

    // 3. Create a designated Event Gate
    const gate = await createGate({
      eventId: testEventId,
      name: "بوابة كبار الشخصيات VIP",
      description: "الممر الملكي للقاعات الرئيسية",
    });
    testGateId = gate.id;

    // 4. Create Ticket Type
    const ticketType = await prisma.ticketType.create({
      data: {
        id: `tt-${crypto.randomBytes(6).toString("hex")}`,
        eventId: testEventId,
        name: "تذكرة VIP ملكية مع مقعد محجوز",
        priceMinor: 50000,
        currency: "SAR",
        capacity: 100,
      },
    });
    testTicketTypeId = ticketType.id;
  });

  afterAll(async () => {
    // Clean up test data safely in reverse dependency order
    if (!testEventId) return;
    try {
      await prisma.venueSeat.deleteMany({ where: { eventId: testEventId } });
      await prisma.venueSection.deleteMany({ where: { eventId: testEventId } });
      await prisma.venueMap.deleteMany({ where: { eventId: testEventId } });
      await prisma.checkIn.deleteMany({ where: { eventId: testEventId } });
      await prisma.admissionCredential.deleteMany({ where: { eventId: testEventId } });
      await prisma.ticket.deleteMany({ where: { eventId: testEventId } });
      await prisma.registration.deleteMany({ where: { eventId: testEventId } });
      await prisma.orderItem.deleteMany({ where: { ticketType: { eventId: testEventId } } });
      await prisma.order.deleteMany({ where: { eventId: testEventId } });
      await prisma.ticketType.deleteMany({ where: { eventId: testEventId } });
      await prisma.tableSeatAssignment.deleteMany({ where: { eventId: testEventId } });
      await prisma.eventTable.deleteMany({ where: { eventId: testEventId } });
      await prisma.guest.deleteMany({ where: { eventId: testEventId } });
      await prisma.gate.deleteMany({ where: { eventId: testEventId } });
      await prisma.event.delete({ where: { id: testEventId } });
      await prisma.organizationMember.deleteMany({ where: { organizationId: testOrgId } });
      await prisma.organization.delete({ where: { id: testOrgId } });
    } catch (e) {
      // Ignore teardown cascades
    }
  });

  it("1. Sets up Venue Map with HYBRID layout, section linked to Gate, and batch generated seats", async () => {
    // Upsert VenueMap with HYBRID mode
    const vMap = await upsertVenueMap(testEventId, testOrgId, {
      name: "المسرح الملكي - مدرج القاعة الرئيسية",
      layoutType: "HYBRID",
      stagePosition: "NORTH",
      stageLabelAr: "خشبة المسرح والمنصة الرئيسية",
      stageLabelEn: "Main Stage & Presentation Screen",
      canvasWidth: 1200,
      canvasHeight: 800,
    });
    expect(vMap.layoutType).toBe("HYBRID");

    // Create Section linked to VIP Gate
    const section = await createVenueSection(testEventId, testOrgId, {
      nameAr: "المقصورة الملكية",
      nameEn: "Royal VIP Orchestra",
      category: "VIP_LOUNGE",
      color: "#BC9368",
      gateId: testGateId,
      stageDirection: "FACING_NORTH",
      sortOrder: 1,
    });
    testSectionId = section.id;
    expect(section.gateId).toBe(testGateId);

    // Batch generate seats: Row A (5 seats), Row B (5 seats)
    const genResult = await batchGenerateSeats(testEventId, testOrgId, {
      sectionId: section.id,
      rows: [
        { rowLabel: "A", seatCount: 5, category: "VIP", startSeatIndex: 1 },
        { rowLabel: "B", seatCount: 5, category: "VIP", startSeatIndex: 1 },
      ],
    });
    expect(genResult.createdCount).toBe(10);
    expect(genResult.sectionCapacity).toBe(10);

    // Query generated seats from DB
    const seats = await prisma.venueSeat.findMany({
      where: { sectionId: section.id },
      orderBy: [{ rowLabel: "asc" }, { seatIndex: "asc" }],
    });
    expect(seats.length).toBe(10);

    const seatA1 = seats.find((s) => s.rowLabel === "A" && s.seatIndex === 1);
    const seatA2 = seats.find((s) => s.rowLabel === "A" && s.seatIndex === 2);
    const seatA3 = seats.find((s) => s.rowLabel === "A" && s.seatIndex === 3);

    expect(seatA1).toBeDefined();
    expect(seatA2).toBeDefined();
    expect(seatA3).toBeDefined();

    testSeatA1Id = seatA1!.id;
    testSeatA2Id = seatA2!.id;
    testSeatA3Id = seatA3!.id;
  });

  it("2. Verifies cleanExpiredSeatHolds vacuums expired holds properly", async () => {
    // Manually mark seat A1 as HELD with an expired timestamp
    const pastDate = new Date(Date.now() - 600000); // 10 minutes ago
    await prisma.venueSeat.update({
      where: { id: testSeatA1Id },
      data: {
        status: "HELD",
        currentHoldToken: "expired-token-12345",
        holdExpiresAt: pastDate,
        holderIdentifier: "old-session",
      },
    });

    // Run cleanExpiredSeatHolds
    const releasedCount = await cleanExpiredSeatHolds(testEventId);
    expect(releasedCount).toBeGreaterThanOrEqual(1);

    const seatA1 = await prisma.venueSeat.findUnique({ where: { id: testSeatA1Id } });
    expect(seatA1?.status).toBe("AVAILABLE");
    expect(seatA1?.currentHoldToken).toBeNull();
    expect(seatA1?.holdExpiresAt).toBeNull();
  });

  it("3. Enforces holdSeats concurrency protection and deterministic row-locking", async () => {
    // Attendee 1 holds Seat A2
    const holdResult = await holdSeats(testEventId, {
      seatIds: [testSeatA2Id],
      holderIdentifier: "attendee-session-001",
      ttlMinutes: 10,
    });

    expect(holdResult.success).toBe(true);
    expect(holdResult.holdToken).toBeDefined();
    expect(holdResult.heldSeats.length).toBe(1);
    expect(holdResult.heldSeats[0].seatNumber).toBe("A-2");

    // Attendee 2 attempts to hold the same Seat A2 -> Must throw SeatingConflictError
    await expect(
      holdSeats(testEventId, {
        seatIds: [testSeatA2Id],
        holderIdentifier: "attendee-session-002",
        ttlMinutes: 10,
      })
    ).rejects.toThrow();

    // Re-attempt by the SAME holder identifier is permitted
    const reHold = await holdSeats(testEventId, {
      seatIds: [testSeatA2Id],
      holderIdentifier: "attendee-session-001",
      ttlMinutes: 10,
    });
    expect(reHold.success).toBe(true);

    // Explicitly release the hold so Seat A2 becomes available for subsequent tests
    const releaseSuccess = await releaseSeatsHold(testEventId, {
      seatIds: [testSeatA2Id],
      holdToken: reHold.holdToken,
    });
    expect(releaseSuccess).toBe(true);

    const seatA2AfterRelease = await prisma.venueSeat.findUnique({ where: { id: testSeatA2Id } });
    expect(seatA2AfterRelease?.status).toBe("AVAILABLE");
  });

  it("4. Creates paid order, binds seat to ticket, and verifies getTicketByReference attaches seat assignment", async () => {
    // Hold Seat A2 with checkout buyer session
    const hold = await holdSeats(testEventId, {
      seatIds: [testSeatA2Id],
      holderIdentifier: "checkout-buyer-session",
      ttlMinutes: 10,
    });

    // Create Order with Ticket
    testTicketRef = `TKT-${crypto.randomBytes(16).toString("hex").toUpperCase()}`;
    const order = await prisma.order.create({
      data: {
        id: `ord-${crypto.randomBytes(6).toString("hex")}`,
        publicReference: `ORD-${crypto.randomBytes(16).toString("hex").toUpperCase()}`,
        eventId: testEventId,
        organizationId: testOrgId,
        status: "PAID",
        buyerName: "سلطان العتيبي",
        buyerEmail: "sultan@example.sa",
        subtotalMinor: 50000,
        totalMinor: 50000,
        currency: "SAR",
        expiresAt: new Date(Date.now() + 3600000),
        paidAt: new Date(),
      },
    });
    testOrderId = order.id;

    const orderItem = await prisma.orderItem.create({
      data: {
        id: `oi-${crypto.randomBytes(6).toString("hex")}`,
        orderId: order.id,
        ticketTypeId: testTicketTypeId,
        ticketNameSnapshot: "تذكرة VIP ملكية مع مقعد محجوز",
        quantity: 1,
        unitPriceMinor: 50000,
        lineTotalMinor: 50000,
      },
    });

    const ticket = await prisma.ticket.create({
      data: {
        id: `tkt-${crypto.randomBytes(6).toString("hex")}`,
        eventId: testEventId,
        orderId: order.id,
        orderItemId: orderItem.id,
        ticketTypeId: testTicketTypeId,
        publicReference: testTicketRef,
        holderName: "سلطان العتيبي",
        status: "VALID",
      },
    });
    testTicketId = ticket.id;

    // Confirm and bind the held seat to the newly issued ticket
    const confirmResult = await confirmSeatBooking(testEventId, {
      seatIds: [testSeatA2Id],
      holdToken: hold.holdToken,
      ticketId: testTicketId,
    });
    expect(confirmResult).toBe(true);

    // Verify seat status in DB
    const bookedSeat = await prisma.venueSeat.findUnique({ where: { id: testSeatA2Id } });
    expect(bookedSeat?.status).toBe("BOOKED");
    expect(bookedSeat?.ticketId).toBe(testTicketId);

    // Fetch ticket via public API service getTicketByReference
    const ticketDoc = await getTicketByReference(testTicketRef);
    expect(ticketDoc).toBeDefined();
    expect(ticketDoc?.seatAssignment).toBeDefined();
    expect(ticketDoc?.seatAssignment?.sectionNameAr).toBe("المقصورة الملكية");
    expect(ticketDoc?.seatAssignment?.rowLabel).toBe("A");
    expect(ticketDoc?.seatAssignment?.seatNumber).toBe("A-2");
    expect(ticketDoc?.seatAssignment?.category).toBe("VIP");
    expect(ticketDoc?.seatAssignment?.assignedGateName).toBe("بوابة كبار الشخصيات VIP");
  });

  it("5. Admissibility & Gate Check-in: processAtomicCheckIn routes seat and transitions status to CHECKED_IN", async () => {
    // Process admission check-in through the designated VIP gate using ticket reference
    const checkInResult = await processAtomicCheckIn({
      eventId: testEventId,
      gateId: testGateId,
      token: testTicketRef,
    });

    expect(checkInResult.success).toBe(true);
    expect(checkInResult.status).toBe("VALID_CHECKED_IN");
    expect(checkInResult.seatAssignment).toBeDefined();
    expect(checkInResult.seatAssignment?.rowLabel).toBe("A");
    expect(checkInResult.seatAssignment?.seatNumber).toBe("A-2");
    expect(checkInResult.seatAssignment?.assignedGateName).toBe("بوابة كبار الشخصيات VIP");

    // Seat status in database must now be CHECKED_IN
    const seatAfterCheckIn = await prisma.venueSeat.findUnique({ where: { id: testSeatA2Id } });
    expect(seatAfterCheckIn?.status).toBe("CHECKED_IN");
  });

  it("6. Free Registration Seating: binds Seat A3 to Registration and verifies getTicketByReference", async () => {
    // Hold Seat A3
    const regHold = await holdSeats(testEventId, {
      seatIds: [testSeatA3Id],
      holderIdentifier: "registration-session-001",
      ttlMinutes: 10,
    });

    testRegRef = `REG-${crypto.randomBytes(16).toString("hex").toUpperCase()}`;
    const registration = await prisma.registration.create({
      data: {
        id: `reg-${crypto.randomBytes(6).toString("hex")}`,
        publicReference: testRegRef,
        eventId: testEventId,
        name: "نوف القحطاني",
        email: "nouf@example.sa",
        status: "ACTIVE",
      },
    });
    testRegId = registration.id;

    // Confirm booking bound to registrationId
    await confirmSeatBooking(testEventId, {
      seatIds: [testSeatA3Id],
      holdToken: regHold.holdToken,
      registrationId: testRegId,
    });

    // Check getTicketByReference for the registration
    const regTicket = await getTicketByReference(testRegRef);
    expect(regTicket).toBeDefined();
    expect(regTicket?.seatAssignment).toBeDefined();
    expect(regTicket?.seatAssignment?.seatNumber).toBe("A-3");
    expect(regTicket?.seatAssignment?.assignedGateName).toBe("بوابة كبار الشخصيات VIP");
  });

  it("7. Hybrid Coexistence: Event Tables and Numbered Venue Seats coexist without conflict", async () => {
    // Create banquet EventTable for wedding/hospitality in the same HYBRID event
    const table = await createEventTable({
      eventId: testEventId,
      organizationId: testOrgId,
      tableNumber: 101,
      name: "طاولة كبار الضيوف الملكية",
      capacity: 8,
      shape: "ROUND",
      zoneName: "القاعة الشرقية",
    });
    expect(table.tableNumber).toBe(101);

    // Create a Guest
    const guest = await prisma.guest.create({
      data: {
        id: `gst-${crypto.randomBytes(6).toString("hex")}`,
        eventId: testEventId,
        name: "الشيخ عبد الله الدوسري",
        email: "aldosari@example.sa",
        rsvpStatus: "CONFIRMED",
      },
    });

    // Assign Guest to Table
    const assignment = await assignGuestToTable(
      testEventId,
      testOrgId,
      table.id,
      guest.id,
      1
    );
    expect(assignment.tableId).toBe(table.id);

    // Verify both VenueSeats and EventTables exist happily together for this event
    const totalVenueSeats = await prisma.venueSeat.count({ where: { eventId: testEventId } });
    const totalTables = await prisma.eventTable.count({ where: { eventId: testEventId } });

    expect(totalVenueSeats).toBe(10);
    expect(totalTables).toBeGreaterThanOrEqual(1);
  });
});
