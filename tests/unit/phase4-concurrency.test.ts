import { describe, it, expect } from "vitest";
import {
  createUser,
  createOrganization,
  createEventDraft,
  publishEvent,
  createTicketType,
  createOrderWithReservation,
  getTicketTypesByEvent,
} from "@sharrifna/database";

describe("Phase 4 Concurrency & Race Condition Tests", () => {
  it("prevents overselling when multiple buyers concurrently reserve the exact last ticket", async () => {
    // Setup organizer, org, and event
    const user = await createUser({
      email: "concurrency.test@sharrifna.com",
      fullName: "مشرف التذاكر المتزامنة",
      password: "RacePassword123!",
    });

    const org = await createOrganization({
      name: "منظمة السباقات المتزامنة",
      userId: user.id,
    });

    const draft = await createEventDraft({
      organizationId: org.id,
      name: "فعالية التذكرة الوحيدة النادرة",
      slug: `exclusive-single-ticket-${Date.now()}`,
      eventType: "CONFERENCE",
      accessModel: "TICKETED",
      startDateTime: new Date("2026-11-25T10:00:00Z"),
      endDateTime: new Date("2026-11-25T18:00:00Z"),
      capacity: 1,
    });

    const event = await publishEvent(draft.id);

    // Create a tier with exactly capacity = 1
    const tier = await createTicketType({
      eventId: event.id,
      name: "المقعد الحصري الأخير (Last Seat)",
      priceMinor: 50000, // 500 SAR
      currency: "SAR",
      capacity: 1,
      maxPerOrder: 1,
    });

    // Run 2 simultaneous order reservation requests concurrently
    const buyer1Promise = createOrderWithReservation({
      eventId: event.id,
      customerName: "المتسابق الأول",
      customerEmail: "buyer1@example.com",
      items: [{ ticketTypeId: tier.id, quantity: 1 }],
    });

    const buyer2Promise = createOrderWithReservation({
      eventId: event.id,
      customerName: "المتسابق الثاني",
      customerEmail: "buyer2@example.com",
      items: [{ ticketTypeId: tier.id, quantity: 1 }],
    });

    const results = await Promise.allSettled([buyer1Promise, buyer2Promise]);

    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");

    // Exactly one must succeed and one must fail
    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);

    // The rejected error must explicitly be INVENTORY_EXCEEDED
    const rejectionReason = (rejected[0] as PromiseRejectedResult).reason;
    expect(rejectionReason.message).toMatch(/INVENTORY_EXCEEDED/);

    // Verify database state: soldCount + reservedCount must equal 1, never 2
    const tiers = await getTicketTypesByEvent(event.id);
    const updatedTier = tiers.find((t) => t.id === tier.id);
    expect(updatedTier?.reservedCount).toBe(1);
    expect(updatedTier?.soldCount).toBe(0);
    expect(updatedTier?.capacity).toBe(1);
  });
});
