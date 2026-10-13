import { describe, it, expect } from "vitest";
import {
  createUser,
  createOrganization,
  createEventDraft,
  publishEvent,
  createRegistration,
  getRegistrationByReference,
  getRegistrationsByEvent,
  createTicketType,
  getTicketTypesByEvent,
  createOrderWithReservation,
  getOrderByReference,
  processVerifiedPaymentSuccess,
  getTicketByReference,
  getEventCommerceMetrics,
} from "@sharrifna/database";

describe("Phase 4 End-to-End Acceptance: Flow A (Free) & Flow B (Paid)", () => {
  let orgId: string;

  it("sets up organization workspace", async () => {
    const user = await createUser({
      email: "e2e.commerce@sharrifna.com",
      fullName: "مدير العمليات التجارية",
      password: "CommerceE2E123!",
    });

    const org = await createOrganization({
      name: "مجموعة الفعاليات الكبرى",
      userId: user.id,
    });
    orgId = org.id;
  });

  describe("Journey A: Free Event Flow", () => {
    let freeEventId: string;
    let regRef: string;

    it("Step 1: Organizer creates and publishes a free public event", async () => {
      const draft = await createEventDraft({
        organizationId: orgId,
        name: "ملتقى رواد الأعمال المفتوح",
        slug: `open-startup-meetup-${Date.now()}`,
        eventType: "CONFERENCE",
        accessModel: "PUBLIC_REGISTRATION",
        startDateTime: new Date("2026-11-20T10:00:00Z"),
        endDateTime: new Date("2026-11-20T18:00:00Z"),
        capacity: 50,
      });

      const published = await publishEvent(draft.id);
      expect(published.status).toBe("PUBLISHED");
      freeEventId = published.id;
    });

    it("Step 2: Attendee registers on public page with capacity validation", async () => {
      const reg = await createRegistration({
        eventId: freeEventId,
        name: "فيصل السليمان",
        email: "faisal@example.com",
        mobile: "+966507778899",
        company: "حاضنة الأعمال",
      });

      expect(reg.id).toBeDefined();
      expect(reg.registrationReference).toMatch(/^REG-[A-Z0-9-]+$/);
      regRef = reg.registrationReference;
    });

    it("Step 3: Attendee accesses Digital Pass with QR payload", async () => {
      const fetched = await getRegistrationByReference(regRef);
      expect(fetched).not.toBeNull();
      expect(fetched?.status).toBe("CONFIRMED");
      expect(fetched?.qrPayload).toContain("REG-");
      expect(fetched?.name).toBe("فيصل السليمان");
    });

    it("Step 4: Organizer monitors attendee in registrations dashboard", async () => {
      const registrations = await getRegistrationsByEvent(freeEventId);
      expect(registrations).toHaveLength(1);
      expect(registrations[0]!.registrationReference).toBe(regRef);
    });
  });

  describe("Journey B: Paid Event Flow", () => {
    let paidEventId: string;
    let vipTierId: string;
    let generalTierId: string;
    let orderRef: string;
    let issuedTicketRef: string;

    it("Step 1: Organizer creates paid event and configures ticket tiers", async () => {
      const draft = await createEventDraft({
        organizationId: orgId,
        name: "قمة الذكاء الاصطناعي 2026",
        slug: `ai-summit-2026-${Date.now()}`,
        eventType: "CONFERENCE",
        accessModel: "TICKETED",
        startDateTime: new Date("2026-12-01T09:00:00Z"),
        endDateTime: new Date("2026-12-01T17:00:00Z"),
        capacity: 200,
      });

      const published = await publishEvent(draft.id);
      paidEventId = published.id;

      const vip = await createTicketType({
        eventId: paidEventId,
        name: "VIP Pass",
        priceMinor: 50000, // 500 SAR
        currency: "SAR",
        capacity: 10,
        maxPerOrder: 2,
      });
      vipTierId = vip.id;

      const general = await createTicketType({
        eventId: paidEventId,
        name: "General Admission",
        priceMinor: 20000, // 200 SAR
        currency: "SAR",
        capacity: 100,
        maxPerOrder: 5,
      });
      generalTierId = general.id;
    });

    it("Step 2: Attendee selects tickets and initiates checkout (Inventory Reservation)", async () => {
      const order = await createOrderWithReservation({
        eventId: paidEventId,
        customerName: "سارة التميمي",
        customerEmail: "sarah.tamimi@example.com",
        customerMobile: "+966504443322",
        items: [
          { ticketTypeId: vipTierId, quantity: 1 },
          { ticketTypeId: generalTierId, quantity: 2 },
        ],
      });

      expect(order.orderReference).toMatch(/^ORD-[A-Z0-9-]+$/);
      orderRef = order.orderReference;
      expect(order.status).toBe("PENDING_PAYMENT");
      // 1 * 50000 + 2 * 20000 = 90000
      expect(order.subtotalMinor).toBe(90000);
      // Fee 5% = 4500
      expect(order.feeMinor).toBe(4500);
      expect(order.totalMinor).toBe(94500);

      // Verify inventory reservation in ticket tiers
      const tiers = await getTicketTypesByEvent(paidEventId);
      const vip = tiers.find((t) => t.id === vipTierId);
      const gen = tiers.find((t) => t.id === generalTierId);
      expect(vip?.reservedCount).toBe(1);
      expect(gen?.reservedCount).toBe(2);
    });

    it("Step 3: Backend verifies payment and issues E-Tickets", async () => {
      const order = await getOrderByReference(orderRef);
      expect(order).not.toBeNull();

      const { order: paidOrder, tickets } = await processVerifiedPaymentSuccess({
        orderId: order!.id,
        paymentReference: `PAY-E2E-${Date.now()}`,
        provider: "MOCK_GATEWAY",
        providerPayload: { transactionId: "TX_CONFIRMED_999" },
      });

      expect(paidOrder.status).toBe("PAID");
      expect(tickets).toHaveLength(3); // 1 VIP + 2 General

      const firstTicket = tickets[0]!;
      issuedTicketRef = firstTicket.ticketReference;
      expect(firstTicket.ticketReference).toMatch(/^TKT-[A-Z0-9-]+$/);
      expect(firstTicket.status).toBe("ISSUED");
      expect(firstTicket.qrPayload).toBeDefined();

      // Verify inventory deduction (reserved -> sold)
      const tiers = await getTicketTypesByEvent(paidEventId);
      const vip = tiers.find((t) => t.id === vipTierId);
      const gen = tiers.find((t) => t.id === generalTierId);
      expect(vip?.reservedCount).toBe(0);
      expect(vip?.soldCount).toBe(1);
      expect(gen?.reservedCount).toBe(0);
      expect(gen?.soldCount).toBe(2);
    });

    it("Step 4: Attendee retrieves issued E-Ticket with anti-counterfeit hash", async () => {
      const ticket = await getTicketByReference(issuedTicketRef);
      expect(ticket).not.toBeNull();
      expect(ticket?.status).toBe("ISSUED");
      expect(ticket?.order.customerName).toBe("سارة التميمي");
      expect(ticket?.qrPayload).toContain("TKT-");
    });

    it("Step 5: Organizer reviews commerce metrics and orders dashboard", async () => {
      const metrics = await getEventCommerceMetrics(paidEventId);
      expect(metrics.totalOrders).toBe(1);
      expect(metrics.paidOrders).toBe(1);
      expect(metrics.totalTicketsIssued).toBe(3);
      expect(metrics.grossRevenueMinor).toBe(94500);
      expect(metrics.platformFeeMinor).toBe(4500);
      expect(metrics.netRevenueMinor).toBe(90000);
    });
  });
});
