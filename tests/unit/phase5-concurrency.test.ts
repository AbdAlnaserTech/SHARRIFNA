import { describe, it, expect, beforeAll } from "vitest";
import {
  createUser,
  createOrganization,
  createEventDraft,
  publishEvent,
  createTicketType,
  createOrderWithReservation,
  processVerifiedPaymentSuccess,
  createGate,
  getOrCreateTicketCredential,
  processAtomicCheckIn,
  getEventAttendanceMetrics,
} from "@sharrifna/database";

describe("Phase 5 Admission Engine: Concurrency & Duplicate Race Prevention", () => {
  let userId: string;
  let orgId: string;
  let eventId: string;
  let gateAId: string;
  let gateBId: string;

  beforeAll(async () => {
    const user = await createUser({
      email: `concurrency.tester.${Date.now()}@sharrifna.com`,
      fullName: "مهندس فحص التزامن",
      password: "RaceConditionPassword123!",
    });
    userId = user.id;

    const org = await createOrganization({
      name: "Concurrency Test Org",
      userId,
    });
    orgId = org.id;

    const draft = await createEventDraft({
      organizationId: orgId,
      createdById: userId,
      name: "Massive Concurrency Expo 2026",
      slug: `concurrency-expo-${Date.now()}`,
      accessModel: "PUBLIC_TICKETED",
      eventType: "EXHIBITION",
      startDateTime: new Date("2026-11-25T08:00:00Z"),
      endDateTime: new Date("2026-11-25T20:00:00Z"),
      capacity: 1000,
    });
    const event = await publishEvent(draft.id);
    eventId = event.id;

    const gateA = await createGate({
      eventId,
      name: "North Turnstile Gate A",
    });
    gateAId = gateA.id;

    const gateB = await createGate({
      eventId,
      name: "South Turnstile Gate B",
    });
    gateBId = gateB.id;
  });

  it("1. Two simultaneous scans of the exact same credential: EXACTLY 1 succeeds and 1 is rejected", async () => {
    // Issue a ticket and its credential
    const tier = await createTicketType({
      eventId,
      name: "Race Condition VIP Pass",
      priceMinor: 25000,
      capacity: 10,
    });

    const order = await createOrderWithReservation({
      eventId,
      buyerName: "Rapid Runner",
      buyerEmail: "rapid@example.sa",
      items: [{ ticketTypeId: tier.id, quantity: 1 }],
    });

    const { tickets } = await processVerifiedPaymentSuccess({
      orderId: order.id,
      provider: "CONCURRENCY_TEST_PAYMENT",
    });
    const cred = await getOrCreateTicketCredential(tickets[0].id);

    // Fire two concurrent scans targeting Gate A and Gate B simultaneously
    const [scanGateA, scanGateB] = await Promise.all([
      processAtomicCheckIn({
        eventId,
        token: cred.token,
        gateId: gateAId,
        staffUserId: "scanner-turnstile-A",
      }),
      processAtomicCheckIn({
        eventId,
        token: cred.token,
        gateId: gateBId,
        staffUserId: "scanner-turnstile-B",
      }),
    ]);

    const results = [scanGateA, scanGateB];
    const successes = results.filter((r) => r.status === "VALID_CHECKED_IN");
    const duplicates = results.filter((r) => r.status === "ALREADY_CHECKED_IN");

    // Exactly one admitted, exactly one duplicate rejected
    expect(successes.length).toBe(1);
    expect(duplicates.length).toBe(1);
    expect(successes[0].success).toBe(true);
    expect(duplicates[0].success).toBe(false);
  });

  it("2. High concurrency load: 20 simultaneous distinct attendee scans all succeed cleanly", async () => {
    const tier = await createTicketType({
      eventId,
      name: "General Concurrency Pass",
      priceMinor: 5000,
      capacity: 50,
    });

    // Create 20 distinct orders and issue credentials
    const credentialTokens: string[] = [];
    for (let i = 0; i < 20; i++) {
      const order = await createOrderWithReservation({
        eventId,
        buyerName: `Attendee ${i + 1}`,
        buyerEmail: `attendee.${i + 1}@example.sa`,
        items: [{ ticketTypeId: tier.id, quantity: 1 }],
      });
      const { tickets } = await processVerifiedPaymentSuccess({
        orderId: order.id,
        provider: "CONCURRENCY_TEST_PAYMENT",
      });
      const cred = await getOrCreateTicketCredential(tickets[0].id);
      credentialTokens.push(cred.token);
    }

    // Fire all 20 scans in parallel across alternating gates
    const scanPromises = credentialTokens.map((token, idx) =>
      processAtomicCheckIn({
        eventId,
        token,
        gateId: idx % 2 === 0 ? gateAId : gateBId,
        staffUserId: `staff-${idx}`,
      })
    );

    const scanResults = await Promise.all(scanPromises);

    // All 20 must succeed with VALID_CHECKED_IN
    const allSuccessful = scanResults.every((r) => r.status === "VALID_CHECKED_IN");
    expect(allSuccessful).toBe(true);

    // Verify metrics reflect total checked in
    const metrics = await getEventAttendanceMetrics(eventId);
    // 1 from previous test + 20 from this test = 21 checked in
    expect(metrics.checkedIn).toBe(21);
  });
});
