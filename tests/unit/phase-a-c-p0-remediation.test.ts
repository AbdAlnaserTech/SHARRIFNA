import { describe, it, expect, beforeAll, afterAll } from "vitest";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  prisma,
  createEventDraft,
  disablePhaseCTestMemoryMock,
  upsertVenueMap,
  createVenueSection,
  batchGenerateSeats,
  holdSeats,
  createOrderWithReservation,
  processVerifiedPaymentSuccess,
  getTicketByReference,
  processAtomicCheckIn,
  getEventCommerceMetrics,
} from "@sharrifna/database";
import { hashPassword, verifyPassword } from "@sharrifna/auth";

describe("P0 Security & Server-Authoritative Consistency Remediation Tests (Phase A, B, C)", () => {
  let testOrgId: string;
  let testUserId: string;
  let testUserEmail: string;
  let testUserPass: string;
  let testEventId: string;
  let testSectionId: string;
  let testTicketTypeId: string;

  beforeAll(async () => {
    process.env.USE_REAL_DB = "true";
    disablePhaseCTestMemoryMock();

    testUserEmail = `p0-tester-${Date.now()}@invailix.test`;
    testUserPass = "SecretP0Password!2026";
    const passwordHash = await hashPassword(testUserPass);

    const user = await prisma.user.create({
      data: {
        email: testUserEmail,
        passwordHash,
        fullName: "P0 Verification Tester",
        isVerified: true,
      },
    });
    testUserId = user.id;

    const org = await prisma.organization.create({
      data: {
        name: `P0 Test Org ${Date.now()}`,
        slug: `p0-org-${Date.now()}`,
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

    const event = await createEventDraft({
      organizationId: testOrgId,
      createdById: testUserId,
      name: "مؤتمر الرياض للتقنية المالية والحوسبة",
      slug: `p0-event-${Date.now()}`,
      eventType: "CONFERENCE",
      accessModel: "PAID_TICKETS",
    });
    testEventId = event.id;

    await prisma.event.update({
      where: { id: testEventId },
      data: {
        status: "PUBLISHED",
        venueName: "مركز الملك عبدالله المالي (KAFD)",
      },
    });

    const ticketType = await prisma.ticketType.create({
      data: {
        id: `tt-${crypto.randomBytes(6).toString("hex")}`,
        eventId: testEventId,
        name: "تذكرة الجلوس المخصص الفاخرة",
        priceMinor: 25000, // 250 SAR
        currency: "SAR",
        capacity: 100,
        status: "ACTIVE",
      },
    });
    testTicketTypeId = ticketType.id;

    const venueMap = await upsertVenueMap(testEventId, testOrgId, {
      name: "المسرح الملكي",
      layoutType: "NUMBERED_SEATS",
      totalCapacity: 100,
    });

    const section = await createVenueSection(testEventId, testOrgId, {
      nameAr: "منطقة الصفوة A",
      nameEn: "VIP Section A",
      category: "ORCHESTRA",
      capacity: 20,
      priceTierMinor: 25000,
    });
    testSectionId = section.id;

    await batchGenerateSeats(testEventId, testOrgId, {
      sectionId: section.id,
      rows: [
        {
          rowLabel: "A",
          seatCount: 10,
          category: "VIP",
          startSeatIndex: 1,
        },
      ],
    });
  });

  afterAll(async () => {
    try {
      await prisma.venueSeat.deleteMany({ where: { sectionId: testSectionId } });
      await prisma.venueSection.deleteMany({ where: { id: testSectionId } });
      await prisma.venueMap.deleteMany({ where: { eventId: testEventId } });
      await prisma.orderItem.deleteMany({ where: { order: { eventId: testEventId } } });
      await prisma.payment.deleteMany({ where: { order: { eventId: testEventId } } });
      await prisma.ticket.deleteMany({ where: { eventId: testEventId } });
      await prisma.order.deleteMany({ where: { eventId: testEventId } });
      await prisma.ticketType.deleteMany({ where: { eventId: testEventId } });
      await prisma.event.deleteMany({ where: { id: testEventId } });
      await prisma.organizationMember.deleteMany({ where: { organizationId: testOrgId } });
      await prisma.organization.deleteMany({ where: { id: testOrgId } });
      await prisma.user.deleteMany({ where: { id: testUserId } });
    } catch {
      // Ignore cleanup error
    }
  });

  describe("PHASE A: Security Remediation & Zero Backdoor Verification", () => {
    it("verifies the vulnerable dev demo-session route has been permanently removed from disk", () => {
      const devRoutePath = path.resolve("apps/web/src/app/api/v1/dev/demo-session/route.ts");
      const devDirPath = path.resolve("apps/web/src/app/api/v1/dev");
      expect(fs.existsSync(devRoutePath)).toBe(false);
      expect(fs.existsSync(devDirPath)).toBe(false);
    });

    it("verifies standard credentials authenticate successfully and invalid passwords fail", async () => {
      const user = await prisma.user.findUnique({ where: { email: testUserEmail } });
      expect(user).not.toBeNull();
      const valid = await verifyPassword(testUserPass, user!.passwordHash!);
      expect(valid).toBe(true);

      const invalid = await verifyPassword("WrongPassword123", user!.passwordHash!);
      expect(invalid).toBe(false);
    });
  });

  describe("PHASE B: Simulated Payment & Entitlement Isolation", () => {
    it("prevents simulated sandbox tickets from being admitted when APP_ENV=production", async () => {
      // 1. Create paid order with simulated sandbox gateway
      const order = await createOrderWithReservation({
        eventId: testEventId,
        buyerName: "Sandbox Attendee",
        buyerEmail: "sandbox@invailix.test",
        items: [{ ticketTypeId: testTicketTypeId, quantity: 1 }],
      });

      const paymentResult = await processVerifiedPaymentSuccess({
        orderId: order.id,
        provider: "SANDBOX_SIMULATED_GATEWAY",
        providerReference: `sim_${Date.now()}`,
        amountMinor: order.totalMinor,
        currency: order.currency,
      });

      expect(paymentResult.order.status).toBe("PAID");
      expect(paymentResult.tickets.length).toBe(1);
      const ticketRef = paymentResult.tickets[0].publicReference;

      // 2. Test in simulated production environment
      const originalAppEnv = process.env.APP_ENV;
      const originalNodeEnv = process.env.NODE_ENV;
      try {
        process.env.APP_ENV = "production";
        // To trigger the check, NODE_ENV must not be "test"
        (process.env as any).NODE_ENV = "production";

        const checkInResult = await processAtomicCheckIn({
          eventId: testEventId,
          credentialToken: ticketRef,
          staffUserId: testUserId,
        });

        expect(checkInResult.success).toBe(false);
        expect(checkInResult.status).toBe("INVALID_CREDENTIAL");
        expect(checkInResult.message).toContain("لا يمكن استخدام تذكرة تجريبية للدخول في بيئة الإنتاج المباشرة");
      } finally {
        process.env.APP_ENV = originalAppEnv;
        (process.env as any).NODE_ENV = originalNodeEnv;
      }
    });

    it("separates settled revenue from simulated gross revenue in accounting metrics", async () => {
      const metrics = await getEventCommerceMetrics(testEventId);
      expect(typeof metrics.simulatedGrossRevenueMinor).toBe("number");
      expect(typeof metrics.settledGrossRevenueMinor).toBe("number");
      // Simulated revenue recorded, but settled live revenue is 0
      expect(metrics.simulatedGrossRevenueMinor).toBeGreaterThan(0);
      expect(metrics.settledGrossRevenueMinor).toBe(0);
    });
  });

  describe("PHASE C: Server-Authoritative Seat-to-Ticket Transactional Binding", () => {
    let seatA1: any;
    let seatA2: any;
    let holdTokenA1: string;

    beforeAll(async () => {
      const seats = await prisma.venueSeat.findMany({
        where: { sectionId: testSectionId },
        orderBy: { seatIndex: "asc" },
      });
      seatA1 = seats[0];
      seatA2 = seats[1];
    });

    it("order creation locks seat and sets holderIdentifier to order publicReference", async () => {
      // 1. Hold seat A-1
      const holdRes = await holdSeats(testEventId, {
        seatIds: [seatA1.id],
        holderIdentifier: "temp_customer_session",
      });
      holdTokenA1 = holdRes.holdToken;
      expect(holdTokenA1).toBeDefined();

      // 2. Create order passing seatIds and holdToken
      const order = await createOrderWithReservation({
        eventId: testEventId,
        buyerName: "أحمد السبيعي",
        buyerEmail: "ahmed.subaie@invailix.test",
        items: [{ ticketTypeId: testTicketTypeId, quantity: 1 }],
        seatIds: [seatA1.id],
        holdToken: holdTokenA1,
      });

      expect(order.publicReference).toBeDefined();

      // 3. Verify seat is now linked to the order publicReference
      const updatedSeat = await prisma.venueSeat.findUnique({
        where: { id: seatA1.id },
      });
      expect(updatedSeat?.status).toBe("HELD");
      expect(updatedSeat?.holderIdentifier).toBe(order.publicReference);
    });

    it("rejects order creation with CONFLICT if holdToken is expired or invalid", async () => {
      await expect(
        createOrderWithReservation({
          eventId: testEventId,
          buyerName: "مشتري برمز منتهي",
          buyerEmail: "expired@invailix.test",
          items: [{ ticketTypeId: testTicketTypeId, quantity: 1 }],
          seatIds: [seatA2.id],
          holdToken: "invalid_or_expired_token_xyz",
        })
      ).rejects.toThrow(/SEAT_HOLD_EXPIRED|SEAT_HOLD_MISMATCH/);
    });

    it("rejects order creation with CONFLICT if seat is already booked or held by another buyer", async () => {
      // seatA1 is already held by previous order
      await expect(
        createOrderWithReservation({
          eventId: testEventId,
          buyerName: "مشتري متزامن",
          buyerEmail: "concurrent@invailix.test",
          items: [{ ticketTypeId: testTicketTypeId, quantity: 1 }],
          seatIds: [seatA1.id],
          holdToken: "random_token_123",
        })
      ).rejects.toThrow(/SEAT_HOLD_MISMATCH|SEAT_ALREADY_RESERVED/);
    });

    it("atomically binds seat to issued ticket and sets BOOKED on payment success", async () => {
      // Find the order that holds seatA1
      const order = await prisma.order.findFirst({
        where: {
          eventId: testEventId,
          buyerEmail: "ahmed.subaie@invailix.test",
        },
      });
      expect(order).not.toBeNull();

      // Process payment with seatIds and holdToken
      const paymentRes = await processVerifiedPaymentSuccess({
        orderId: order!.id,
        provider: "SANDBOX_SIMULATED_GATEWAY",
        providerReference: `pay_tx_${Date.now()}`,
        amountMinor: order!.totalMinor,
        currency: order!.currency,
        seatIds: [seatA1.id],
        holdToken: holdTokenA1,
      });

      expect(paymentRes.order.status).toBe("PAID");
      expect(paymentRes.tickets.length).toBe(1);
      const issuedTicket = paymentRes.tickets[0];

      // Verify seat is now BOOKED and ticketId points to the issued ticket
      const bookedSeat = await prisma.venueSeat.findUnique({
        where: { id: seatA1.id },
      });
      expect(bookedSeat?.status).toBe("BOOKED");
      expect(bookedSeat?.ticketId).toBe(issuedTicket.id);

      // Verify ticket detail via getTicketByReference returns seat assignment
      const ticketDetails = await getTicketByReference(issuedTicket.publicReference);
      expect(ticketDetails).not.toBeNull();
      expect(ticketDetails?.venueSeat).toBeDefined();
      expect(ticketDetails?.venueSeat?.seatNumber).toBe(bookedSeat?.seatNumber);
    });

    it("is completely idempotent: re-calling payment on paid order preserves seat binding without duplicates", async () => {
      const order = await prisma.order.findFirst({
        where: {
          eventId: testEventId,
          buyerEmail: "ahmed.subaie@invailix.test",
        },
      });

      const secondCall = await processVerifiedPaymentSuccess({
        orderId: order!.id,
        provider: "SANDBOX_SIMULATED_GATEWAY",
        providerReference: `duplicate_tx_${Date.now()}`,
        amountMinor: order!.totalMinor,
        currency: order!.currency,
        seatIds: [seatA1.id],
        holdToken: holdTokenA1,
      });

      expect(secondCall.alreadyProcessed).toBe(true);
      expect(secondCall.order.status).toBe("PAID");
      expect(secondCall.tickets.length).toBe(1);

      // Verify no duplicate tickets were created
      const allTickets = await prisma.ticket.findMany({
        where: { orderId: order!.id },
      });
      expect(allTickets.length).toBe(1);

      // Verify seat is still properly bound to the single ticket
      const seat = await prisma.venueSeat.findUnique({
        where: { id: seatA1.id },
      });
      expect(seat?.status).toBe("BOOKED");
      expect(seat?.ticketId).toBe(allTickets[0].id);
    });

    it("recovers reservation after browser interruption: webhook finalizes order & client recovers ticket with seat", async () => {
      // 1. Hold seat A-3 for a customer
      const seats = await prisma.venueSeat.findMany({
        where: { sectionId: testSectionId },
        orderBy: { seatIndex: "asc" },
      });
      const seatA3 = seats[2];
      const holdRes = await holdSeats(testEventId, {
        seatIds: [seatA3.id],
        holderIdentifier: "interrupted-browser-session",
      });

      // 2. Create order
      const order = await createOrderWithReservation({
        eventId: testEventId,
        buyerName: "عبدالله الدوسري (انقطع اتصاله)",
        buyerEmail: "abdullah.browser.interrupted@invailix.test",
        items: [{ ticketTypeId: testTicketTypeId, quantity: 1 }],
        seatIds: [seatA3.id],
        holdToken: holdRes.holdToken,
      });

      // 3. Simulate browser crash/disconnect: browser NEVER calls /seats/bind or callback
      // Instead, payment gateway webhook triggers processVerifiedPaymentSuccess directly
      const webhookPayment = await processVerifiedPaymentSuccess({
        orderId: order.id,
        provider: "SANDBOX_SIMULATED_GATEWAY",
        providerReference: `webhook_recovered_${Date.now()}`,
        amountMinor: order.totalMinor,
        currency: order.currency,
      });

      expect(webhookPayment.order.status).toBe("PAID");
      expect(webhookPayment.tickets.length).toBe(1);
      const issuedTicket = webhookPayment.tickets[0];

      // 4. Customer later reopens ticket link in browser: verify ticket & seat assignment recovered 100%
      const recoveredTicket = await getTicketByReference(issuedTicket.publicReference);
      expect(recoveredTicket).not.toBeNull();
      expect(recoveredTicket?.seatAssignment?.seatNumber).toBe(seatA3.seatNumber);
      expect(recoveredTicket?.seatAssignment?.sectionNameAr).toBe("منطقة الصفوة A");

      // Verify seat in DB is confirmed BOOKED with ticketId
      const seatInDb = await prisma.venueSeat.findUnique({ where: { id: seatA3.id } });
      expect(seatInDb?.status).toBe("BOOKED");
      expect(seatInDb?.ticketId).toBe(issuedTicket.id);
    });

    it("releases expired hold if customer abandons checkout before payment, preventing stranded seats", async () => {
      // 1. Hold seat A-4 with expired timestamp
      const seats = await prisma.venueSeat.findMany({
        where: { sectionId: testSectionId },
        orderBy: { seatIndex: "asc" },
      });
      const seatA4 = seats[3];

      await prisma.venueSeat.update({
        where: { id: seatA4.id },
        data: {
          status: "HELD",
          currentHoldToken: "abandoned_token_xyz",
          holderIdentifier: "abandoned_checkout_session",
          holdExpiresAt: new Date(Date.now() - 60000), // expired 1 minute ago
        },
      });

      // 2. Run cleanExpiredSeatHolds
      const { cleanExpiredSeatHolds } = await import("@sharrifna/database");
      const releasedCount = await cleanExpiredSeatHolds(testEventId);
      expect(releasedCount).toBeGreaterThanOrEqual(1);

      // 3. Verify seat is released back to AVAILABLE
      const refreshedSeat = await prisma.venueSeat.findUnique({ where: { id: seatA4.id } });
      expect(refreshedSeat?.status).toBe("AVAILABLE");
      expect(refreshedSeat?.currentHoldToken).toBeNull();
      expect(refreshedSeat?.holderIdentifier).toBeNull();
    });
  });
});
