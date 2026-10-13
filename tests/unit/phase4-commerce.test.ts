import { describe, it, expect } from "vitest";
import {
  createUser,
  createOrganization,
  createEventDraft,
  publishEvent,
  createRegistration,
  getRegistrationByReference,
  getRegistrationsByEvent,
  cancelRegistration,
  createTicketType,
  getTicketTypesByEvent,
  createOrderWithReservation,
  getOrderByReference,
  releaseExpiredOrder,
  processVerifiedPaymentSuccess,
  processPaymentFailure,
  getTicketByReference,
  getEventCommerceMetrics,
} from "@sharrifna/database";

describe("Phase 4 Commerce & Registration Unit Tests", () => {
  let userId: string;
  let orgId: string;
  let eventId: string;
  let freeEventId: string;
  let ticketTypeId: string;

  it("sets up test organization and published events", async () => {
    const user = await createUser({
      email: "commerce.unit@sharrifna.com",
      fullName: "خبير مبيعات التذاكر",
      password: "CommercePassword123!",
    });
    userId = user.id;

    const org = await createOrganization({
      name: "مؤسسة القمة للفعاليات",
      userId,
    });
    orgId = org.id;

    // Free event with capacity 3 (1 for Abdullah, 1 for Sarah family sharing contact, 1 for Noura, 4th fails)
    const freeDraft = await createEventDraft({
      organizationId: orgId,
      name: "الملتقى المجاني للتقنية",
      slug: `tech-free-meetup-${Date.now()}`,
      eventType: "CONFERENCE",
      accessModel: "PUBLIC_REGISTRATION",
      startDateTime: new Date("2026-11-20T10:00:00Z"),
      endDateTime: new Date("2026-11-20T18:00:00Z"),
      capacity: 3,
    });
    const publishedFree = await publishEvent(freeDraft.id);
    freeEventId = publishedFree.id;

    // Paid event
    const paidDraft = await createEventDraft({
      organizationId: orgId,
      name: "المؤتمر السنوي للمصممين",
      slug: `design-summit-${Date.now()}`,
      eventType: "CONFERENCE",
      accessModel: "TICKETED",
      startDateTime: new Date("2026-12-01T09:00:00Z"),
      endDateTime: new Date("2026-12-01T17:00:00Z"),
      capacity: 100,
    });
    const publishedPaid = await publishEvent(paidDraft.id);
    eventId = publishedPaid.id;
  });

  describe("Free Registration & Capacity Guardrails", () => {
    it("successfully creates free registration with QR payload and reference", async () => {
      const reg = await createRegistration({
        eventId: freeEventId,
        name: "عبدالله السعيد",
        email: "abdullah@example.com",
        mobile: "+966501112233",
        jobTitle: "مهندس برمجيات",
        company: "شركة الحلول",
      });

      expect(reg.id).toBeDefined();
      expect(reg.registrationReference).toMatch(/^REG-[A-Z0-9-]+$/);
      expect(reg.status).toBe("CONFIRMED");
      expect(reg.qrPayload).toBeDefined();

      const fetched = await getRegistrationByReference(reg.registrationReference);
      expect(fetched).not.toBeNull();
      expect(fetched?.email).toBe("abdullah@example.com");
    });

    it("rejects actual duplicates (identical attendee name and email/mobile)", async () => {
      await expect(
        createRegistration({
          eventId: freeEventId,
          name: "عبدالله السعيد", // Exact same name as first registration
          email: "abdullah@example.com",
          mobile: "+966509999999",
        })
      ).rejects.toThrow("DUPLICATE_REGISTRATION");
    });

    it("permits family or colleague registration sharing the same mobile/email with distinct attendee name", async () => {
      // Family member (e.g. spouse or assistant) using same email/mobile is legally permitted
      const familyReg = await createRegistration({
        eventId: freeEventId,
        name: "سارة السعيد", // Different attendee
        email: "abdullah@example.com", // Shared family email
        mobile: "+966501112233", // Shared phone
      });

      expect(familyReg.id).toBeDefined();
      expect(familyReg.name).toBe("سارة السعيد");
      expect(familyReg.email).toBe("abdullah@example.com");
      expect(familyReg.status).toBe("CONFIRMED");
    });

    it("enforces event capacity limits on free registration", async () => {
      // 1st slot: Abdullah, 2nd slot: Sarah. Fill 3rd slot (capacity is 3)
      await createRegistration({
        eventId: freeEventId,
        name: "نورة القحطاني",
        email: "noura@example.com",
        mobile: "+966502223344",
      });

      // 4th attempt must exceed capacity
      await expect(
        createRegistration({
          eventId: freeEventId,
          name: "سعد الشهري",
          email: "saad@example.com",
          mobile: "+966503334455",
        })
      ).rejects.toThrow("CAPACITY_EXCEEDED");
    });
  });

  describe("Ticket Types & Tier Management", () => {
    it("creates ticket tier with integer minor units", async () => {
      const tier = await createTicketType({
        eventId,
        name: "تذكرة دخول عام (General)",
        priceMinor: 15000, // 150.00 SAR
        currency: "SAR",
        capacity: 10,
        maxPerOrder: 4,
      });

      expect(tier.id).toBeDefined();
      expect(tier.priceMinor).toBe(15000);
      expect(tier.soldCount).toBe(0);
      expect(tier.reservedCount).toBe(0);
      ticketTypeId = tier.id;
    });
  });

  describe("Server Pricing & Order Reservation", () => {
    it("computes server-authoritative price regardless of client input", async () => {
      const order = await createOrderWithReservation({
        eventId,
        customerName: "سلطان العتيبي",
        customerEmail: "sultan@example.com",
        customerMobile: "+966555555555",
        items: [
          {
            ticketTypeId,
            quantity: 2,
          },
        ],
      });

      expect(order.orderReference).toMatch(/^ORD-[A-Z0-9-]+$/);
      expect(order.status).toBe("PENDING_PAYMENT");
      // 2 * 15000 = 30000
      expect(order.subtotalMinor).toBe(30000);
      // Platform fee 5% of 30000 = 1500
      expect(order.feeMinor).toBe(1500);
      // Total = 31500
      expect(order.totalMinor).toBe(31500);
      expect(order.items).toHaveLength(1);
      expect(order.items[0]!.unitPriceMinor).toBe(15000);
      expect(order.items[0]!.subtotalMinor).toBe(30000);

      // Verify reserved count incremented to 2
      const tiers = await getTicketTypesByEvent(eventId);
      const updatedTier = tiers.find((t) => t.id === ticketTypeId);
      expect(updatedTier?.reservedCount).toBe(2);
      expect(updatedTier?.soldCount).toBe(0);
    });

    it("releases expired reservations correctly", async () => {
      // Create order with 1 ticket
      const order = await createOrderWithReservation({
        eventId,
        customerName: "منصور العلي",
        customerEmail: "mansoor@example.com",
        items: [{ ticketTypeId, quantity: 1 }],
      });

      let tiers = await getTicketTypesByEvent(eventId);
      let tier = tiers.find((t) => t.id === ticketTypeId);
      expect(tier?.reservedCount).toBe(3); // 2 previous + 1

      // Release order
      const released = await releaseExpiredOrder(order.id);
      expect(released.status).toBe("EXPIRED");

      tiers = await getTicketTypesByEvent(eventId);
      tier = tiers.find((t) => t.id === ticketTypeId);
      expect(tier?.reservedCount).toBe(2); // Decremented back
    });
  });

  describe("Payment Verification & Idempotency", () => {
    it("processes verified payment, deducts reserved count, increments sold, issues E-Tickets", async () => {
      const order = await createOrderWithReservation({
        eventId,
        customerName: "ريم الدوسري",
        customerEmail: "reem@example.com",
        items: [{ ticketTypeId, quantity: 2 }],
      });

      const { order: paidOrder, tickets, alreadyProcessed } = await processVerifiedPaymentSuccess({
        orderId: order.id,
        paymentReference: `PAY-${Date.now()}`,
        provider: "MOCK_GATEWAY",
        providerPayload: { transaction: "MOCK_SUCCESS_123" },
      });

      expect(alreadyProcessed).toBe(false);
      expect(paidOrder.status).toBe("PAID");
      expect(paidOrder.paidAt).not.toBeNull();
      expect(tickets).toHaveLength(2);

      const firstTicket = tickets[0]!;
      expect(firstTicket.ticketReference).toMatch(/^TKT-[A-Z0-9-]+$/);
      expect(firstTicket.status).toBe("ISSUED");
      expect(firstTicket.qrPayload).toBeDefined();

      // Check ticket types table
      const tiers = await getTicketTypesByEvent(eventId);
      const tier = tiers.find((t) => t.id === ticketTypeId);
      expect(tier?.soldCount).toBe(2); // Incremented
    });

    it("guarantees payment idempotency: duplicate webhook or verify call issues no duplicate tickets", async () => {
      const order = await createOrderWithReservation({
        eventId,
        customerName: "خالد المطيري",
        customerEmail: "khaled@example.com",
        items: [{ ticketTypeId, quantity: 1 }],
      });

      // First execution
      const firstResult = await processVerifiedPaymentSuccess({
        orderId: order.id,
        paymentReference: `PAY-IDEM-${Date.now()}`,
        provider: "MOCK_GATEWAY",
      });
      expect(firstResult.alreadyProcessed).toBe(false);
      expect(firstResult.tickets).toHaveLength(1);

      // Second execution (replay / duplicate webhook)
      const secondResult = await processVerifiedPaymentSuccess({
        orderId: order.id,
        paymentReference: `PAY-IDEM-DUPLICATE`,
        provider: "MOCK_GATEWAY",
      });

      expect(secondResult.alreadyProcessed).toBe(true);
      expect(secondResult.order.status).toBe("PAID");
      expect(secondResult.tickets).toHaveLength(1); // Same 1 ticket, NOT 2

      // Check tier soldCount did not increment twice
      const tiers = await getTicketTypesByEvent(eventId);
      const tier = tiers.find((t) => t.id === ticketTypeId);
      expect(tier?.soldCount).toBe(3); // 2 from previous test + 1 from this order
    });
  });

  describe("Commerce Telemetry & Metrics", () => {
    it("accurately returns gross revenue, net revenue, and ticket counts", async () => {
      const metrics = await getEventCommerceMetrics(eventId);
      expect(metrics.totalOrders).toBeGreaterThanOrEqual(2);
      expect(metrics.paidOrders).toBeGreaterThanOrEqual(2);
      expect(metrics.totalTicketsIssued).toBe(3);
      expect(metrics.grossRevenueMinor).toBeGreaterThan(0);
      expect(metrics.netRevenueMinor).toBe(metrics.grossRevenueMinor - metrics.platformFeeMinor);
    });
  });
});
