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
  createGate,
  processVerifiedPaymentSuccess,
  processPaymentRefund,
  getEventCommerceMetrics,
  findGuestByInvitationToken,
} from "@sharrifna/database";

describe("Phase 3: Core Platform Completion & Production Readiness (Database & Integration)", () => {
  let tenantAOrgId: string;
  let tenantAUserId: string;
  let tenantAEventId: string;
  let tenantBOrgId: string;
  let tenantBUserId: string;
  let tenantBEventId: string;

  let testGateId: string;
  let testSectionId: string;
  let testTicketTypeId: string;
  let seatA1Id: string;
  let seatA2Id: string;

  beforeAll(async () => {
    process.env.USE_REAL_DB = "true";
    disablePhaseCTestMemoryMock();

    // 1. Tenant A Setup
    const userA = await prisma.user.create({
      data: {
        email: `tenant-a-${Date.now()}@invailix.test`,
        passwordHash: "dummyhash_a",
        fullName: "Tenant A Lead",
        isVerified: true,
      },
    });
    tenantAUserId = userA.id;

    const orgA = await prisma.organization.create({
      data: {
        name: `Tenant A Organization ${Date.now()}`,
        slug: `tenant-a-org-${Date.now()}`,
      },
    });
    tenantAOrgId = orgA.id;

    await prisma.organizationMember.create({
      data: {
        organizationId: orgA.id,
        userId: userA.id,
        role: "OWNER",
      },
    });

    const eventA = await createEventDraft({
      organizationId: tenantAOrgId,
      createdById: tenantAUserId,
      name: "مؤتمر إنفايليكس للتقنية والموسيقى",
      slug: `invailix-phase3-conf-${Date.now()}`,
      eventType: "CONFERENCE",
      accessModel: "PAID_TICKETS",
    });
    tenantAEventId = eventA.id;

    await prisma.event.update({
      where: { id: tenantAEventId },
      data: {
        status: "PUBLISHED",
        venueName: "مركز الملك فهد للمؤتمرات",
        registrationCapacity: 500,
      },
    });

    // 2. Tenant B Setup (For Multi-Tenant Isolation Verification)
    const userB = await prisma.user.create({
      data: {
        email: `tenant-b-${Date.now()}@invailix.test`,
        passwordHash: "dummyhash_b",
        fullName: "Tenant B Lead",
        isVerified: true,
      },
    });
    tenantBUserId = userB.id;

    const orgB = await prisma.organization.create({
      data: {
        name: `Tenant B Organization ${Date.now()}`,
        slug: `tenant-b-org-${Date.now()}`,
      },
    });
    tenantBOrgId = orgB.id;

    await prisma.organizationMember.create({
      data: {
        organizationId: orgB.id,
        userId: userB.id,
        role: "OWNER",
      },
    });

    const eventB = await createEventDraft({
      organizationId: tenantBOrgId,
      createdById: tenantBUserId,
      name: "منتدى الأعمال المستقل",
      slug: `invailix-tenant-b-forum-${Date.now()}`,
      eventType: "CORPORATE",
      accessModel: "PAID_TICKETS",
    });
    tenantBEventId = eventB.id;

    // 3. Create Gate for Event A
    const gate = await createGate({
      eventId: tenantAEventId,
      name: "بوابة كبار الشخصيات VIP",
      description: "الممر المباشر لمقاعد الدرجة الأولى",
    });
    testGateId = gate.id;

    // 4. Create Venue Map, Section, and Seats for Event A
    await upsertVenueMap(tenantAEventId, tenantAOrgId, {
      name: "مخطط قاعة المؤتمر الكبرى",
      layoutType: "HYBRID",
      stagePosition: "NORTH",
    });

    const section = await createVenueSection(tenantAEventId, tenantAOrgId, {
      nameAr: "المقصورة الملكية",
      nameEn: "Royal VIP Tier",
      category: "VIP_LOUNGE",
      gateId: testGateId,
      color: "#D4AF37",
    });
    testSectionId = section.id;

    await batchGenerateSeats(tenantAEventId, tenantAOrgId, {
      sectionId: testSectionId,
      rows: [
        { rowLabel: "A", seatCount: 4, category: "VIP", startSeatIndex: 1 },
      ],
    });

    const seats = await prisma.venueSeat.findMany({
      where: { sectionId: testSectionId },
      orderBy: { seatIndex: "asc" },
    });
    seatA1Id = seats[0].id;
    seatA2Id = seats[1].id;

    // 5. Create Ticket Type for Event A
    const ticketType = await prisma.ticketType.create({
      data: {
        id: `tt-${crypto.randomBytes(6).toString("hex")}`,
        eventId: tenantAEventId,
        name: "تذكرة مقصورة كبار الشخصيات",
        priceMinor: 100000, // 1,000 SAR
        currency: "SAR",
        capacity: 50,
        soldCount: 0,
        reservedCount: 0,
      },
    });
    testTicketTypeId = ticketType.id;
  });

  afterAll(async () => {
    try {
      if (tenantAEventId) {
        await prisma.venueSeat.deleteMany({ where: { eventId: tenantAEventId } });
        await prisma.venueSection.deleteMany({ where: { eventId: tenantAEventId } });
        await prisma.venueMap.deleteMany({ where: { eventId: tenantAEventId } });
        await prisma.checkIn.deleteMany({ where: { eventId: tenantAEventId } });
        await prisma.admissionCredential.deleteMany({ where: { eventId: tenantAEventId } });
        await prisma.ticket.deleteMany({ where: { eventId: tenantAEventId } });
        await prisma.registration.deleteMany({ where: { eventId: tenantAEventId } });
        await prisma.orderItem.deleteMany({ where: { ticketType: { eventId: tenantAEventId } } });
        await prisma.order.deleteMany({ where: { eventId: tenantAEventId } });
        await prisma.ticketType.deleteMany({ where: { eventId: tenantAEventId } });
        await prisma.tableSeatAssignment.deleteMany({ where: { eventId: tenantAEventId } });
        await prisma.eventTable.deleteMany({ where: { eventId: tenantAEventId } });
        await prisma.guest.deleteMany({ where: { eventId: tenantAEventId } });
        await prisma.gate.deleteMany({ where: { eventId: tenantAEventId } });
        await prisma.event.delete({ where: { id: tenantAEventId } });
        await prisma.organizationMember.deleteMany({ where: { organizationId: tenantAOrgId } });
        await prisma.organization.delete({ where: { id: tenantAOrgId } });
      }
      if (tenantBEventId) {
        await prisma.event.delete({ where: { id: tenantBEventId } });
        await prisma.organizationMember.deleteMany({ where: { organizationId: tenantBOrgId } });
        await prisma.organization.delete({ where: { id: tenantBOrgId } });
      }
    } catch {
      // Ignore cleanup cascade errors
    }
  });

  it("1. Verifies order refund releases associated VenueSeat back to AVAILABLE", async () => {
    // A. Hold seat A1
    const holdRes = await holdSeats(tenantAEventId, {
      seatIds: [seatA1Id],
      attendeeSessionId: "session-refund-test-1",
    });
    expect(holdRes.success).toBe(true);

    // B. Create order with 1 ticket and reserve inventory
    await prisma.ticketType.update({
      where: { id: testTicketTypeId },
      data: { reservedCount: { increment: 1 } },
    });

    const order = await prisma.order.create({
      data: {
        eventId: tenantAEventId,
        organizationId: tenantAOrgId,
        publicReference: `ORD-REFUND-${Date.now()}`,
        status: "PENDING",
        buyerName: "أحمد عبد الله",
        buyerEmail: "ahmed.test@invailix.com",
        buyerMobile: "+966500000001",
        currency: "SAR",
        subtotalMinor: 100000,
        platformFeeMinor: 2500,
        gatewayFeeMinor: 1500,
        totalMinor: 104000,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
    });

    await prisma.orderItem.create({
      data: {
        orderId: order.id,
        ticketTypeId: testTicketTypeId,
        quantity: 1,
        unitPriceMinor: 100000,
        lineTotalMinor: 100000,
        ticketNameSnapshot: "تذكرة مقصورة كبار الشخصيات",
      },
    });

    // C. Confirm payment and issue tickets
    const payResult = await processVerifiedPaymentSuccess({
      orderId: order.id,
      provider: "MOYASAR",
      providerReference: `pay_ref_test_${Date.now()}`,
      amountMinor: 104000,
      currency: "SAR",
    });

    expect(payResult.order.status).toBe("PAID");
    expect(payResult.tickets.length).toBe(1);
    const issuedTicket = payResult.tickets[0];

    // D. Bind seat A1 to this ticket
    const bindResult = await confirmSeatBooking(tenantAEventId, {
      seatIds: [seatA1Id],
      holdToken: holdRes.holdToken,
      ticketId: issuedTicket.id,
    });
    expect(bindResult).toBe(true);

    // Verify seat is BOOKED and linked to ticket
    let bookedSeat = await prisma.venueSeat.findUnique({ where: { id: seatA1Id } });
    expect(bookedSeat?.status).toBe("BOOKED");
    expect(bookedSeat?.ticketId).toBe(issuedTicket.id);

    // E. Execute Order Refund
    const refundRes = await processPaymentRefund({
      orderId: order.id,
      reason: "Customer requested cancellation before event",
    });

    expect(refundRes.order.status).toBe("REFUNDED");
    expect(refundRes.alreadyProcessed).toBe(false);

    // F. Verify invariant: Ticket is REFUNDED
    const refundedTicket = await prisma.ticket.findUnique({ where: { id: issuedTicket.id } });
    expect(refundedTicket?.status).toBe("REFUNDED");

    // G. Verify invariant: Admission Credential is REVOKED
    const revokedCred = await prisma.admissionCredential.findFirst({
      where: { ticketId: issuedTicket.id },
    });
    expect(revokedCred?.status).toBe("REVOKED");

    // H. Verify invariant: VenueSeat is RELEASED back to AVAILABLE with ticketId null
    const releasedSeat = await prisma.venueSeat.findUnique({ where: { id: seatA1Id } });
    expect(releasedSeat?.status).toBe("AVAILABLE");
    expect(releasedSeat?.ticketId).toBeNull();
  });

  it("2. Verifies getEventCommerceMetrics accurately accounts for refunds, fees, and net revenue", async () => {
    // Create a new paid order (Order 2: 2000 SAR)
    const orderPaid = await prisma.order.create({
      data: {
        eventId: tenantAEventId,
        organizationId: tenantAOrgId,
        publicReference: `ORD-PAID-${Date.now()}`,
        status: "PAID",
        buyerName: "سارة خالد",
        buyerEmail: "sara.test@invailix.com",
        buyerMobile: "+966500000002",
        currency: "SAR",
        subtotalMinor: 200000,
        platformFeeMinor: 5000,
        gatewayFeeMinor: 3000,
        totalMinor: 208000,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
    });

    // Create a cancelled order (Order 3)
    await prisma.order.create({
      data: {
        eventId: tenantAEventId,
        organizationId: tenantAOrgId,
        publicReference: `ORD-CANCELLED-${Date.now()}`,
        status: "CANCELLED",
        buyerName: "عمر فهد",
        buyerEmail: "omar.test@invailix.com",
        buyerMobile: "+966500000003",
        currency: "SAR",
        subtotalMinor: 50000,
        platformFeeMinor: 1250,
        gatewayFeeMinor: 750,
        totalMinor: 52000,
        expiresAt: new Date(Date.now() - 1000),
      },
    });

    const metrics = await getEventCommerceMetrics(tenantAEventId);

    // We have 1 refunded order (Order 1: 104,000 minor) + 1 paid order (Order 2: 208,000 minor) + 1 cancelled order
    expect(metrics.paidOrders).toBe(1);
    expect(metrics.refundedOrders).toBe(1);
    expect(metrics.cancelledOrders).toBe(1);

    // Gross revenue includes total received
    expect(metrics.grossRevenueMinor).toBe(104000 + 208000);
    expect(metrics.refundedAmountMinor).toBe(104000);

    // Net revenue = gross - (refunded + platform fees + gateway fees)
    // Order 1 fees: 2500 + 1500 = 4000
    // Order 2 fees: 5000 + 3000 = 8000
    // Total fees: 12000
    // Net revenue = (104000 + 208000) - (104000 + 12000) = 196000 minor
    expect(metrics.netRevenueMinor).toBe(196000);
    expect(metrics.activeRegistrations).toBeDefined();
  });

  it("3. Verifies findGuestByInvitationToken includes numbered VenueSeat details", async () => {
    const rawToken = `inv_test_${crypto.randomBytes(16).toString("hex")}`;
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

    // Create guest
    const guest = await prisma.guest.create({
      data: {
        eventId: tenantAEventId,
        name: "د. عبد العزيز الفهد",
        email: "fahad@invailix.test",
        mobile: "+966500000099",
        invitationTokenHash: tokenHash,
        rsvpStatus: "CONFIRMED",
        accessType: "VIP",
      },
    });

    // Assign seat A2 to guest
    await prisma.venueSeat.update({
      where: { id: seatA2Id },
      data: {
        status: "BOOKED",
        guestId: guest.id,
      },
    });

    // Fetch guest by invitation token
    const resolvedGuest = await findGuestByInvitationToken(rawToken);
    expect(resolvedGuest).not.toBeNull();
    expect(resolvedGuest?.id).toBe(guest.id);
    expect((resolvedGuest as any)?.venueSeat).toBeDefined();
    expect((resolvedGuest as any)?.venueSeat.id).toBe(seatA2Id);
    expect((resolvedGuest as any)?.venueSeat.section?.nameAr).toBe("المقصورة الملكية");
    expect((resolvedGuest as any)?.venueSeat.section?.gate?.name).toBe("بوابة كبار الشخصيات VIP");
  });

  it("4. Verifies strict multi-tenant isolation: Tenant B cannot access Tenant A metrics or data", async () => {
    // Metrics for Tenant B event should be completely isolated (0 orders, 0 revenue)
    const metricsB = await getEventCommerceMetrics(tenantBEventId);
    expect(metricsB.paidOrders).toBe(0);
    expect(metricsB.grossRevenueMinor).toBe(0);
    expect(metricsB.refundedOrders).toBe(0);
    expect(metricsB.netRevenueMinor).toBe(0);

    // Verify seats for Tenant A are NOT visible or queryable by Tenant B
    const seatsInEventB = await prisma.venueSeat.findMany({
      where: { eventId: tenantBEventId },
    });
    expect(seatsInEventB.length).toBe(0);
  });
});
