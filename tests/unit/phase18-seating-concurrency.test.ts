import { describe, it, expect, beforeAll, afterAll } from "vitest";
import crypto from "crypto";
import {
  prisma,
  createEventDraft,
  createVenueSection,
  batchGenerateSeats,
  holdSeats,
  releaseSeatsHold,
  confirmSeatBooking,
  getPublicSeatMap,
  processAtomicCheckIn,
  createOrderWithReservation,
  disablePhaseCTestMemoryMock,
  SeatingConflictError,
} from "@sharrifna/database";

describe("Phase 2: Mandatory Concurrency Protection & ISS-01/ISS-02 Audits", () => {
  let testOrgId: string;
  let testUserId: string;
  let testEventId: string;
  let testEventSlug: string;
  let testSectionId: string;
  let testGateId: string;
  let testTicketTypeId: string;
  let testSeatIds: string[] = [];

  beforeAll(async () => {
    process.env.USE_REAL_DB = "true";
    disablePhaseCTestMemoryMock();

    const org = await prisma.organization.create({
      data: {
        name: `Concurrency Org ${Date.now()}`,
        slug: `conc-org-${Date.now()}`,
      },
    });
    testOrgId = org.id;

    const user = await prisma.user.create({
      data: {
        email: `conc-lead-${Date.now()}@sharrifna.test`,
        fullName: "مهندس الحجوزات المتزامنة",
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

    testEventSlug = `theatre-concurrency-${Date.now()}`;
    const event = await createEventDraft({
      organizationId: testOrgId,
      createdById: testUserId,
      name: "عرض مسرحية العمارية — مسرح الدرعية",
      slug: testEventSlug,
      eventType: "THEATRE",
      accessModel: "PAID_TICKETS",
    });
    testEventId = event.id;

    // Create a Gate
    const gate = await prisma.gate.create({
      data: {
        eventId: testEventId,
        name: "بوابة المسرح الرئيسية A1",
      },
    });
    testGateId = gate.id;

    // Create a Ticket Type
    const ticketType = await prisma.ticketType.create({
      data: {
        eventId: testEventId,
        name: "تذكرة مقعد ذهبي (Golden Pass)",
        priceMinor: 15000, // 150 SAR
        capacity: 100,
      },
    });
    testTicketTypeId = ticketType.id;

    // Create Section linked to Gate & TicketType
    const section = await createVenueSection(testEventId, testOrgId, {
      nameAr: "المقصورة الملكية A",
      nameEn: "Royal Box A",
      category: "BOX_TIER",
      gateId: testGateId,
      ticketTypeId: testTicketTypeId,
      colorCode: "#BC9368",
    });
    testSectionId = section.id;

    // Batch generate 2 rows of 5 seats each (total 10 seats)
    await batchGenerateSeats(testEventId, testOrgId, {
      sectionId: testSectionId,
      rows: [
        { rowLabel: "VIP-A", seatCount: 5, category: "VIP", startSeatIndex: 1 },
        { rowLabel: "VIP-B", seatCount: 5, category: "STANDARD", startSeatIndex: 1 },
      ],
    });

    const seats = await prisma.venueSeat.findMany({
      where: { sectionId: testSectionId },
      orderBy: { seatNumber: "asc" },
    });
    testSeatIds = seats.map((s) => s.id);
  });

  afterAll(async () => {
    try {
      if (testEventId) {
        await prisma.checkIn.deleteMany({ where: { eventId: testEventId } }).catch(() => {});
        await prisma.admissionCredential.deleteMany({ where: { eventId: testEventId } }).catch(() => {});
        await prisma.venueSeat.deleteMany({ where: { eventId: testEventId } }).catch(() => {});
        await prisma.venueSection.deleteMany({ where: { eventId: testEventId } }).catch(() => {});
        await prisma.venueMap.deleteMany({ where: { eventId: testEventId } }).catch(() => {});
        await prisma.ticket.deleteMany({ where: { eventId: testEventId } }).catch(() => {});
        await prisma.orderItem.deleteMany({ where: { order: { eventId: testEventId } } }).catch(() => {});
        await prisma.order.deleteMany({ where: { eventId: testEventId } }).catch(() => {});
        await prisma.ticketType.deleteMany({ where: { eventId: testEventId } }).catch(() => {});
        await prisma.gate.deleteMany({ where: { eventId: testEventId } }).catch(() => {});
        await prisma.event.delete({ where: { id: testEventId } }).catch(() => {});
      }
      if (testOrgId) {
        await prisma.organizationMember.deleteMany({ where: { organizationId: testOrgId } }).catch(() => {});
        await prisma.organization.delete({ where: { id: testOrgId } }).catch(() => {});
      }
      if (testUserId) {
        await prisma.user.delete({ where: { id: testUserId } }).catch(() => {});
      }
    } catch (e) {
      // ignore
    }
  });

  // -------------------------------------------------------------
  // 1. Concurrent Hold Protection (Zero Double-Booking)
  // -------------------------------------------------------------
  describe("1. Real Concurrent Reservation Protection", () => {
    it("handles 30 simultaneous requests for the exact same seat: exactly 1 wins, 29 rejected with 409", async () => {
      const targetSeatId = testSeatIds[0]!;
      const concurrencyCount = 30;

      const promises = Array.from({ length: concurrencyCount }, (_, i) => {
        const holderIdentifier = `buyer_session_${i}_${Date.now()}`;
        return holdSeats(testEventId, {
          seatIds: [targetSeatId],
          holderIdentifier,
          ttlMinutes: 10,
        })
          .then((res) => ({ status: "SUCCESS" as const, res, holder: holderIdentifier }))
          .catch((err) => ({ status: "REJECTED" as const, error: err, holder: holderIdentifier }));
      });

      const results = await Promise.all(promises);

      const successful = results.filter((r) => r.status === "SUCCESS");
      const rejected = results.filter((r) => r.status === "REJECTED");

      // STRICT CONCURRENCY INVARIANT: Exactly 1 customer wins the lock!
      expect(successful).toHaveLength(1);
      expect(rejected).toHaveLength(concurrencyCount - 1);

      // Verify that all 29 rejected errors are SeatingConflictError (409)
      for (const rej of rejected) {
        expect(rej.error).toBeInstanceOf(SeatingConflictError);
        expect(rej.error.code).toBe("SEAT_ALREADY_RESERVED");
        expect(rej.error.statusCode).toBe(409);
      }

      // Verify DB state: seat is HELD with the winner's token
      const winner = successful[0]!;
      const seatInDb = await prisma.venueSeat.findUnique({
        where: { id: targetSeatId },
      });
      expect(seatInDb?.status).toBe("HELD");
      expect(seatInDb?.currentHoldToken).toBe(winner.res.holdToken);
      expect(seatInDb?.holderIdentifier).toBe(winner.holder);
    });
  });

  // -------------------------------------------------------------
  // 2. ISS-01: Multi-Seat Deterministic Lock Ordering
  // -------------------------------------------------------------
  describe("2. ISS-01: Multi-Seat Deterministic Lock Ordering", () => {
    it("sorts seat IDs lexicographically before acquiring locks to prevent deadlocks", async () => {
      // Pick 3 seats and scramble order
      const unsortedSeats = [testSeatIds[3]!, testSeatIds[1]!, testSeatIds[2]!];

      const res = await holdSeats(testEventId, {
        seatIds: unsortedSeats,
        holderIdentifier: "multi_seat_buyer_101",
        ttlMinutes: 10,
      });

      expect(res.success).toBe(true);
      expect(res.heldSeats).toHaveLength(3);

      // Ensure hold token is shared across the batch
      const seatsInDb = await prisma.venueSeat.findMany({
        where: { id: { in: unsortedSeats } },
      });
      for (const s of seatsInDb) {
        expect(s.status).toBe("HELD");
        expect(s.currentHoldToken).toBe(res.holdToken);
        expect(s.holderIdentifier).toBe("multi_seat_buyer_101");
      }

      // Release hold cleanly
      await releaseSeatsHold(testEventId, {
        seatIds: unsortedSeats,
        holdToken: res.holdToken,
      });

      const releasedSeats = await prisma.venueSeat.findMany({
        where: { id: { in: unsortedSeats } },
      });
      for (const s of releasedSeats) {
        expect(s.status).toBe("AVAILABLE");
        expect(s.currentHoldToken).toBeNull();
      }
    });
  });

  // -------------------------------------------------------------
  // 3. ISS-02: Effective Availability Calculation & Expired Holds
  // -------------------------------------------------------------
  describe("3. ISS-02: Effective Seat Availability & Expired Hold TTL", () => {
    it("immediately exposes expired holds as AVAILABLE in public seat map without cron job", async () => {
      const expiredSeatId = testSeatIds[4]!;

      // Manually set holdExpiresAt to 5 minutes ago (simulating an expired 10-minute hold)
      const pastTime = new Date(Date.now() - 5 * 60 * 1000);
      await prisma.venueSeat.update({
        where: { id: expiredSeatId },
        data: {
          status: "HELD",
          currentHoldToken: "expired_token_123",
          holdExpiresAt: pastTime,
          holderIdentifier: "abandoned_cart_session",
        },
      });

      // 1. Fetch via Public Seat Map API
      const publicMap = await getPublicSeatMap(testEventSlug);
      const publicSeat = publicMap.venueMap?.sections
        .flatMap((s) => s.seats || [])
        .find((s) => s.id === expiredSeatId);

      // ISS-02 Invariant: The expired hold MUST be exposed as AVAILABLE to the public!
      expect(publicSeat).toBeDefined();
      expect(publicSeat?.status).toBe("AVAILABLE");
      expect(publicSeat?.holderIdentifier).toBeNull(); // Masked for privacy

      // 2. Another attendee attempts to hold the expired seat
      const newHoldRes = await holdSeats(testEventId, {
        seatIds: [expiredSeatId],
        holderIdentifier: "fresh_buyer_session",
        ttlMinutes: 10,
      });

      expect(newHoldRes.success).toBe(true);

      const dbSeatAfter = await prisma.venueSeat.findUnique({
        where: { id: expiredSeatId },
      });
      expect(dbSeatAfter?.status).toBe("HELD");
      expect(dbSeatAfter?.holderIdentifier).toBe("fresh_buyer_session");
    });
  });

  // -------------------------------------------------------------
  // 4. Ticket Binding & Idempotent Confirmation
  // -------------------------------------------------------------
  describe("4. Seat-to-Ticket Binding & Idempotent Confirmation", () => {
    let bookedSeatId: string;
    let holdTokenForBooking: string;
    let issuedTicketId: string;

    beforeAll(async () => {
      bookedSeatId = testSeatIds[5]!;

      // Hold the seat first
      const holdRes = await holdSeats(testEventId, {
        seatIds: [bookedSeatId],
        holderIdentifier: "checkout_buyer_404",
        ttlMinutes: 10,
      });
      holdTokenForBooking = holdRes.holdToken;

      // Create a test ticket in PostgreSQL
      const order = await prisma.order.create({
        data: {
          eventId: testEventId,
          organizationId: testOrgId,
          publicReference: `ORD-${Date.now()}`,
          buyerName: "عبدالرحمن بن سعود التميمي",
          buyerEmail: "abdulrahman@sharrifna.test",
          subtotalMinor: 15000,
          totalMinor: 15000,
          status: "PAID",
          expiresAt: new Date(Date.now() + 30 * 60 * 1000),
        },
      });

      const orderItem = await prisma.orderItem.create({
        data: {
          orderId: order.id,
          ticketTypeId: testTicketTypeId,
          ticketNameSnapshot: "تذكرة مقعد ذهبي (Golden Pass)",
          quantity: 1,
          unitPriceMinor: 15000,
          lineTotalMinor: 15000,
        },
      });

      const ticket = await prisma.ticket.create({
        data: {
          eventId: testEventId,
          orderId: order.id,
          orderItemId: orderItem.id,
          ticketTypeId: testTicketTypeId,
          publicReference: `TKT-SEAT-${Date.now()}`,
          holderName: "عبدالرحمن بن سعود التميمي",
          status: "VALID",
        },
      });
      issuedTicketId = ticket.id;
    });

    it("confirms seat booking and atomically binds ticketId to VenueSeat", async () => {
      const confirmed = await confirmSeatBooking(testEventId, {
        seatIds: [bookedSeatId],
        holdToken: holdTokenForBooking,
        ticketId: issuedTicketId,
      });

      expect(confirmed).toBe(true);

      const seatInDb = await prisma.venueSeat.findUnique({
        where: { id: bookedSeatId },
      });
      expect(seatInDb?.status).toBe("BOOKED");
      expect(seatInDb?.ticketId).toBe(issuedTicketId);
      expect(seatInDb?.currentHoldToken).toBeNull();
    });

    it("verifies idempotency: repeating confirmSeatBooking for same ticket succeeds without error", async () => {
      const repeated = await confirmSeatBooking(testEventId, {
        seatIds: [bookedSeatId],
        holdToken: holdTokenForBooking,
        ticketId: issuedTicketId,
      });

      expect(repeated).toBe(true);
    });

    it("rejects attempt by another buyer to hold an already BOOKED seat", async () => {
      await expect(
        holdSeats(testEventId, {
          seatIds: [bookedSeatId],
          holderIdentifier: "intruder_session",
          ttlMinutes: 10,
        })
      ).rejects.toThrow(SeatingConflictError);
    });
  });

  // -------------------------------------------------------------
  // 5. QR Check-in Integration & Gate Routing
  // -------------------------------------------------------------
  describe("5. QR Check-in & Gate Scanner Integration", () => {
    let credentialToken: string;
    let credentialDisplayCode: string;
    let targetSeatNumber: string;

    beforeAll(async () => {
      const seatForCheckin = testSeatIds[6]!;
      const seatRec = await prisma.venueSeat.findUnique({ where: { id: seatForCheckin } });
      targetSeatNumber = seatRec!.seatNumber;

      // Create Order & Ticket for this seat
      const order = await prisma.order.create({
        data: {
          eventId: testEventId,
          organizationId: testOrgId,
          publicReference: `ORD-GATE-${Date.now()}`,
          buyerName: "سلطان العتيبي",
          buyerEmail: "sultan@sharrifna.test",
          subtotalMinor: 15000,
          totalMinor: 15000,
          status: "PAID",
          expiresAt: new Date(Date.now() + 30 * 60 * 1000),
        },
      });

      const orderItem = await prisma.orderItem.create({
        data: {
          orderId: order.id,
          ticketTypeId: testTicketTypeId,
          ticketNameSnapshot: "تذكرة مقعد ذهبي (Golden Pass)",
          quantity: 1,
          unitPriceMinor: 15000,
          lineTotalMinor: 15000,
        },
      });

      const ticket = await prisma.ticket.create({
        data: {
          eventId: testEventId,
          orderId: order.id,
          orderItemId: orderItem.id,
          ticketTypeId: testTicketTypeId,
          publicReference: `TKT-GATE-${Date.now()}`,
          holderName: "سلطان العتيبي",
          status: "VALID",
        },
      });

      // Bind seat to ticket
      await prisma.venueSeat.update({
        where: { id: seatForCheckin },
        data: {
          status: "BOOKED",
          ticketId: ticket.id,
        },
      });

      // Issue Admission Credential with token
      credentialToken = `CRED-TEST-${crypto.randomBytes(16).toString("hex").toUpperCase()}`;
      const tokenHash = crypto.createHash("sha256").update(credentialToken).digest("hex");
      credentialDisplayCode = `ADM-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

      await prisma.admissionCredential.create({
        data: {
          eventId: testEventId,
          credentialType: "TICKET",
          ticketId: ticket.id,
          tokenHash,
          displayCode: credentialDisplayCode,
          status: "ACTIVE",
        },
      });
    });

    it("returns seatAssignment in processAtomicCheckIn with gate matching", async () => {
      const checkInResult = await processAtomicCheckIn({
        eventId: testEventId,
        credentialToken,
        gateId: testGateId, // Correct gate!
        staffUserId: testUserId,
      });

      expect(checkInResult.success).toBe(true);
      expect(checkInResult.status).toBe("VALID_CHECKED_IN");
      expect(checkInResult.seatAssignment).toBeDefined();

      const sa = checkInResult.seatAssignment;
      expect(sa.seatNumber).toBe(targetSeatNumber);
      expect(sa.sectionNameAr).toBe("المقصورة الملكية A");
      expect(sa.isGateMatched).toBe(true);
      expect(sa.assignedGateName).toBe("بوابة المسرح الرئيسية A1");

      // Verify seat status transitioned to CHECKED_IN in DB
      const seatInDb = await prisma.venueSeat.findFirst({
        where: { seatNumber: targetSeatNumber, sectionId: testSectionId },
      });
      expect(seatInDb?.status).toBe("CHECKED_IN");
    });

    it("rejects duplicate check-in atomically and preserves seat record", async () => {
      const duplicateResult = await processAtomicCheckIn({
        eventId: testEventId,
        credentialToken,
        gateId: testGateId,
        staffUserId: testUserId,
      });

      expect(duplicateResult.success).toBe(false);
      expect(duplicateResult.status).toBe("ALREADY_CHECKED_IN");
    });
  });
});
