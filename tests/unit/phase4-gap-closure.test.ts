import { describe, it, expect } from "vitest";
import {
  createUser,
  createOrganization,
  createEventDraft,
  publishEvent,
  createRegistration,
  createTicketType,
  createOrderWithReservation,
  getTicketTypesByEvent,
} from "@sharrifna/database";

describe("Phase 4 Final Gap Closure: Shared Contacts & Guaranteed Expiration", () => {
  let orgId: string;
  let freeEventId: string;
  let paidEventId: string;
  let singleSeatTierId: string;

  it("Step 1: Sets up test organization and published events", async () => {
    const user = await createUser({
      email: "gap.closure@sharrifna.com",
      fullName: "مشرف التحقق النهائي",
      password: "GapPassword123!",
    });

    const org = await createOrganization({
      name: "مؤسسة التدقيق التجاري",
      userId: user.id,
    });
    orgId = org.id;

    // Free event
    const freeDraft = await createEventDraft({
      organizationId: orgId,
      name: "ملتقى العائلات التقني",
      slug: `family-tech-meetup-${Date.now()}`,
      eventType: "CONFERENCE",
      accessModel: "PUBLIC_REGISTRATION",
      startDateTime: new Date("2026-11-20T10:00:00Z"),
      endDateTime: new Date("2026-11-20T18:00:00Z"),
      capacity: 10,
    });
    const publishedFree = await publishEvent(freeDraft.id);
    freeEventId = publishedFree.id;

    // Paid event
    const paidDraft = await createEventDraft({
      organizationId: orgId,
      name: "ورشة المقعد الحصري",
      slug: `exclusive-seat-workshop-${Date.now()}`,
      eventType: "WORKSHOP",
      accessModel: "TICKETED",
      startDateTime: new Date("2026-12-01T09:00:00Z"),
      endDateTime: new Date("2026-12-01T17:00:00Z"),
      capacity: 1,
    });
    const publishedPaid = await publishEvent(paidDraft.id);
    paidEventId = publishedPaid.id;

    const tier = await createTicketType({
      eventId: paidEventId,
      name: "المقعد الحصري الوحيد",
      priceMinor: 25000, // 250 SAR
      currency: "SAR",
      capacity: 1,
      maxPerOrder: 1,
    });
    singleSeatTierId = tier.id;
  });

  describe("Gap 1: Two Legitimate Registrations Sharing Same Mobile/Email", () => {
    it("permits family members or assistants to register using the same email/mobile without merging", async () => {
      // 1. Father / Assistant registers
      const attendee1 = await createRegistration({
        eventId: freeEventId,
        name: "خالد بن منصور",
        email: "family.contact@example.com",
        mobile: "+966551122334",
      });
      expect(attendee1.id).toBeDefined();
      expect(attendee1.name).toBe("خالد بن منصور");

      // 2. Daughter / Executive colleague registers with the exact same contact
      const attendee2 = await createRegistration({
        eventId: freeEventId,
        name: "ريم خالد",
        email: "family.contact@example.com",
        mobile: "+966551122334",
      });
      expect(attendee2.id).toBeDefined();
      expect(attendee2.name).toBe("ريم خالد");

      // Verify they are two distinct, autonomous registration records
      expect(attendee1.id).not.toBe(attendee2.id);
      expect(attendee1.registrationReference).not.toBe(attendee2.registrationReference);
    });

    it("still strictly rejects true duplicate attempt (identical name + identical contact)", async () => {
      await expect(
        createRegistration({
          eventId: freeEventId,
          name: "خالد بن منصور", // Exact same name
          email: "family.contact@example.com", // Exact same email
          mobile: "+966551122334",
        })
      ).rejects.toThrow("DUPLICATE_REGISTRATION");
    });
  });

  describe("Gap 2: Guaranteed Expiration (Capacity=1, Order A Expires, Buyer B Successfully Reserves)", () => {
    it("guarantees expired reservations are released during new reservation attempts without manual intervention", async () => {
      // Buyer A reserves the only ticket with an expired window (-1 minute reservation)
      const orderA = await createOrderWithReservation({
        eventId: paidEventId,
        customerName: "المشتري الأول (المنتهي)",
        customerEmail: "buyer.a@example.com",
        items: [{ ticketTypeId: singleSeatTierId, quantity: 1 }],
        reservationMinutes: -1, // Expired immediately
      });

      expect(orderA.id).toBeDefined();

      // Buyer B now attempts to reserve the ticket.
      // Lazy release must automatically release Order A and successfully grant the ticket to Buyer B!
      const orderB = await createOrderWithReservation({
        eventId: paidEventId,
        customerName: "المشتري الثاني (الناجح)",
        customerEmail: "buyer.b@example.com",
        items: [{ ticketTypeId: singleSeatTierId, quantity: 1 }],
      });

      expect(orderB.id).toBeDefined();
      expect(orderB.status).toBe("PENDING_PAYMENT");
      expect(orderB.customerName).toBe("المشتري الثاني (الناجح)");

      // Verify tier state: reservedCount = 1, soldCount = 0
      const tiers = await getTicketTypesByEvent(paidEventId);
      const tier = tiers.find((t) => t.id === singleSeatTierId);
      expect(tier?.reservedCount).toBe(1);
      expect(tier?.soldCount).toBe(0);
    });
  });
});
