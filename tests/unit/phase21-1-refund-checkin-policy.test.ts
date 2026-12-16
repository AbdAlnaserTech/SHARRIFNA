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
  confirmSeatBooking,
  processAtomicCheckIn,
  processVerifiedPaymentSuccess,
  processPaymentRefund,
  processPaymentFailure,
  getOrderById,
} from "@sharrifna/database";

describe("Phase 21.1: Provisional Refunds After Check-In Policy & Seat Invariants", () => {
  let testOrgId: string;
  let testUserId: string;
  let testEventId: string;
  let testSectionId: string;
  let testTicketTypeId: string;

  beforeAll(async () => {
    process.env.USE_REAL_DB = "true";
    disablePhaseCTestMemoryMock();

    const user = await prisma.user.create({
      data: {
        email: `tester-refund-checkin-${Date.now()}@invailix.test`,
        passwordHash: "dummyhash",
        fullName: "Refund Policy QA Tester",
        isVerified: true,
      },
    });
    testUserId = user.id;

    const org = await prisma.organization.create({
      data: {
        name: `INVAILIX Refund Test Org ${Date.now()}`,
        slug: `invailix-refund-org-${Date.now()}`,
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
      name: "مؤتمر سياسات استرداد التذاكر والمقاعد",
      slug: `refund-policy-event-${Date.now()}`,
      eventType: "CONFERENCE",
      accessModel: "PAID_TICKETS",
    });
    testEventId = event.id;

    await prisma.event.update({
      where: { id: testEventId },
      data: { status: "PUBLISHED" },
    });

    const ticketType = await prisma.ticketType.create({
      data: {
        eventId: testEventId,
        name: "تذكرة مقعد مميز",
        priceMinor: 50000, // 500 SAR
        capacity: 50,
      },
    });
    testTicketTypeId = ticketType.id;

    const venueMap = await upsertVenueMap(testEventId, testOrgId, {
      name: "مخطط قاعة المؤتمرات التجريبي",
    });

    const section = await createVenueSection(testEventId, testOrgId, {
      nameAr: "المقصورة الملكية",
      nameEn: "Royal Box",
      ticketTypeId: testTicketTypeId,
    });
    testSectionId = section.id;

    await batchGenerateSeats(testEventId, testOrgId, {
      sectionId: testSectionId,
      rows: [
        { rowLabel: "R", seatCount: 4, category: "STANDARD" },
      ],
    });
  });

  afterAll(async () => {
    // Clean up created event records scoped to this test event
    if (testEventId) {
      await prisma.venueSeat.deleteMany({ where: { eventId: testEventId } }).catch(() => {});
      await prisma.venueSection.deleteMany({ where: { eventId: testEventId } }).catch(() => {});
      await prisma.venueMap.deleteMany({ where: { eventId: testEventId } }).catch(() => {});
      await prisma.checkIn.deleteMany({ where: { eventId: testEventId } }).catch(() => {});
      await prisma.admissionCredential.deleteMany({
        where: { ticket: { eventId: testEventId } },
      }).catch(() => {});
      await prisma.ticket.deleteMany({ where: { eventId: testEventId } }).catch(() => {});
      await prisma.payment.deleteMany({ where: { order: { eventId: testEventId } } }).catch(() => {});
      await prisma.orderItem.deleteMany({ where: { order: { eventId: testEventId } } }).catch(() => {});
      await prisma.order.deleteMany({ where: { eventId: testEventId } }).catch(() => {});
      await prisma.ticketType.deleteMany({ where: { eventId: testEventId } }).catch(() => {});
      await prisma.event.delete({ where: { id: testEventId } }).catch(() => {});
    }
  });

  it("1. Standard Pre-Check-in Refund: releases seat back to AVAILABLE when attendee has NOT checked in", async () => {
    const seats = await prisma.venueSeat.findMany({
      where: { eventId: testEventId, rowLabel: "R" },
      orderBy: { seatIndex: "asc" },
    });
    const seatR1 = seats[0];

    // Hold and create order
    const hold = await holdSeats(testEventId, {
      seatIds: [seatR1.id],
      holderIdentifier: "attendee-session-r1",
      ttlMinutes: 10,
    });

    const orderRef = `ORD-R1-${Date.now()}`;
    const order = await prisma.order.create({
      data: {
        publicReference: orderRef,
        eventId: testEventId,
        organizationId: testOrgId,
        buyerName: "خالد الشمري",
        buyerEmail: "khaled.r1@test.sa",
        currency: "SAR",
        subtotalMinor: 50000,
        totalMinor: 50000,
        status: "PENDING",
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        items: {
          create: [{ ticketTypeId: testTicketTypeId, ticketNameSnapshot: "تذكرة مقعد مميز", quantity: 1, unitPriceMinor: 50000, lineTotalMinor: 50000 }],
        },
      },
    });

    await processVerifiedPaymentSuccess({
      orderId: order.id,
      provider: "MOYASAR",
      providerReference: `PAY-R1-${Date.now()}`,
      amountMinor: 50000,
      currency: "SAR",
      seatIds: [seatR1.id],
    });

    // Verify seat is BOOKED
    const seatAfterPay = await prisma.venueSeat.findUnique({ where: { id: seatR1.id } });
    expect(seatAfterPay?.status).toBe("BOOKED");
    expect(seatAfterPay?.ticketId).toBeDefined();

    // Now execute refund BEFORE check-in
    const refundResult = await processPaymentRefund({
      orderId: order.id,
      refundAmountMinor: 50000,
      reason: "Customer requested cancellation before event",
    });

    expect(refundResult.order.status).toBe("REFUNDED");

    // Invariant: Seat was NOT checked in -> Safely released to AVAILABLE
    const seatAfterRefund = await prisma.venueSeat.findUnique({ where: { id: seatR1.id } });
    expect(seatAfterRefund?.status).toBe("AVAILABLE");
    expect(seatAfterRefund?.ticketId).toBeNull();
  });

  it("2. Provisional Post-Check-in Refund Policy: preserves CHECKED_IN status and does NOT release seat for resale", async () => {
    const seats = await prisma.venueSeat.findMany({
      where: { eventId: testEventId, rowLabel: "R" },
      orderBy: { seatIndex: "asc" },
    });
    const seatR2 = seats[1];

    // Hold and pay order
    await holdSeats(testEventId, {
      seatIds: [seatR2.id],
      holderIdentifier: "attendee-session-r2",
      ttlMinutes: 10,
    });

    const orderRef = `ORD-R2-${Date.now()}`;
    const order = await prisma.order.create({
      data: {
        publicReference: orderRef,
        eventId: testEventId,
        organizationId: testOrgId,
        buyerName: "سارة العتيبي",
        buyerEmail: "sara.r2@test.sa",
        currency: "SAR",
        subtotalMinor: 50000,
        totalMinor: 50000,
        status: "PENDING",
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        items: {
          create: [{ ticketTypeId: testTicketTypeId, ticketNameSnapshot: "تذكرة مقعد مميز", quantity: 1, unitPriceMinor: 50000, lineTotalMinor: 50000 }],
        },
      },
    });

    const payResult = await processVerifiedPaymentSuccess({
      orderId: order.id,
      provider: "MOYASAR",
      providerReference: `PAY-R2-${Date.now()}`,
      amountMinor: 50000,
      currency: "SAR",
      seatIds: [seatR2.id],
    });

    const ticket = payResult.tickets[0];
    expect(ticket).toBeDefined();

    // Now attendee checks in at the gate!
    const checkInResult = await processAtomicCheckIn({
      credentialToken: ticket.admissionToken,
      eventId: testEventId,
      scannerOperatorId: testUserId,
    });

    expect(checkInResult.status).toBe("VALID_CHECKED_IN");

    // Verify seat is now CHECKED_IN
    const seatAfterCheckIn = await prisma.venueSeat.findUnique({ where: { id: seatR2.id } });
    expect(seatAfterCheckIn?.status).toBe("CHECKED_IN");

    // NOW execute full refund AFTER check-in
    const refundResult = await processPaymentRefund({
      orderId: order.id,
      refundAmountMinor: 50000,
      reason: "Disputed charge / Post-admission complaint",
    });

    expect(refundResult.order.status).toBe("REFUNDED");

    // INVARIANT 1: Ticket is REFUNDED
    const ticketAfterRefund = await prisma.ticket.findUnique({ where: { id: ticket.id } });
    expect(ticketAfterRefund?.status).toBe("REFUNDED");

    // INVARIANT 2: Admission Credential is REVOKED
    const credAfterRefund = await prisma.admissionCredential.findFirst({ where: { ticketId: ticket.id } });
    expect(credAfterRefund?.status).toBe("REVOKED");

    // INVARIANT 3 (CRITICAL): Seat REMAINS CHECKED_IN (is NOT set to AVAILABLE for resale)
    const seatAfterRefund = await prisma.venueSeat.findUnique({ where: { id: seatR2.id } });
    expect(seatAfterRefund?.status).toBe("CHECKED_IN");
    expect(seatAfterRefund?.status).not.toBe("AVAILABLE");

    // INVARIANT 4: Historical check-in record is preserved
    const checkIns = await prisma.checkIn.findMany({ where: { eventId: testEventId, credentialId: credAfterRefund?.id } });
    expect(checkIns.length).toBeGreaterThan(0);
    expect(checkIns[0]?.status).toBe("VALID_CHECKED_IN");

    // INVARIANT 5: Subsequent gate scan attempt with refunded ticket is rejected (CREDENTIAL_REVOKED)
    const secondScan = await processAtomicCheckIn({
      credentialToken: ticket.admissionToken,
      eventId: testEventId,
      scannerOperatorId: testUserId,
    });
    expect(secondScan.success).toBe(false);
    expect(secondScan.status).toBe("CREDENTIAL_REVOKED");
  });

  it("3. Refund Idempotency: duplicate refund calls return safe alreadyProcessed: true", async () => {
    const seats = await prisma.venueSeat.findMany({
      where: { eventId: testEventId, rowLabel: "R" },
      orderBy: { seatIndex: "asc" },
    });
    const seatR3 = seats[2];

    const orderRef = `ORD-R3-${Date.now()}`;
    const order = await prisma.order.create({
      data: {
        publicReference: orderRef,
        eventId: testEventId,
        organizationId: testOrgId,
        buyerName: "عبد الله الغامدي",
        buyerEmail: "ghamdi.r3@test.sa",
        currency: "SAR",
        subtotalMinor: 50000,
        totalMinor: 50000,
        status: "PENDING",
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        items: {
          create: [{ ticketTypeId: testTicketTypeId, ticketNameSnapshot: "تذكرة مقعد مميز", quantity: 1, unitPriceMinor: 50000, lineTotalMinor: 50000 }],
        },
      },
    });

    await processVerifiedPaymentSuccess({
      orderId: order.id,
      provider: "MOYASAR",
      providerReference: `PAY-R3-${Date.now()}`,
      amountMinor: 50000,
      currency: "SAR",
      seatIds: [seatR3.id],
    });

    const refund1 = await processPaymentRefund({ orderId: order.id });
    expect(refund1.alreadyProcessed).toBe(false);

    // Second refund: idempotent
    const refund2 = await processPaymentRefund({ orderId: order.id });
    expect(refund2.alreadyProcessed).toBe(true);
  });

  it("4. Delayed Payment Failure Immutability: delayed failed event cannot invalidate PAID or REFUNDED order", async () => {
    const orderRef = `ORD-IMMUTABLE-${Date.now()}`;
    const order = await prisma.order.create({
      data: {
        publicReference: orderRef,
        eventId: testEventId,
        organizationId: testOrgId,
        buyerName: "منصور الحارثي",
        buyerEmail: "mansour@test.sa",
        currency: "SAR",
        subtotalMinor: 50000,
        totalMinor: 50000,
        status: "PENDING",
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        items: {
          create: [{ ticketTypeId: testTicketTypeId, ticketNameSnapshot: "تذكرة مقعد مميز", quantity: 1, unitPriceMinor: 50000, lineTotalMinor: 50000 }],
        },
      },
    });

    await processVerifiedPaymentSuccess({
      orderId: order.id,
      provider: "MOYASAR",
      providerReference: `PAY-IMMUTABLE-${Date.now()}`,
      amountMinor: 50000,
      currency: "SAR",
    });

    const paidOrder = await getOrderById(order.id);
    expect(paidOrder?.status).toBe("PAID");

    // Out-of-order delayed payment failure arrives
    await processPaymentFailure({
      orderId: order.id,
      provider: "MOYASAR",
      providerReference: `FAIL-DELAYED-${Date.now()}`,
      errorMessage: "Late network failure notification",
    });

    // Invariant: Order MUST remain PAID
    const orderAfterFail = await getOrderById(order.id);
    expect(orderAfterFail?.status).toBe("PAID");
    expect(orderAfterFail?.tickets[0]?.status).toBe("VALID");
  });
});
