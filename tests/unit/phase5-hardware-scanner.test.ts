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
} from "@sharrifna/database";

describe("Phase 5 Admission Engine: Hardware Scanner (USB/Bluetooth HID) Integration", () => {
  let userId: string;
  let orgId: string;
  let eventId: string;
  let gateId: string;

  beforeAll(async () => {
    const user = await createUser({
      email: `scanner.tester.${Date.now()}@sharrifna.com`,
      fullName: "مشرف أجهزة المسح الميدانية",
      password: "HardwareScannerPassword123!",
    });
    userId = user.id;

    const org = await createOrganization({
      name: "Hardware Scanner Test Org",
      userId,
    });
    orgId = org.id;

    const draft = await createEventDraft({
      organizationId: orgId,
      createdById: userId,
      name: "Saudi Tech Summit 2026",
      slug: `tech-summit-hw-${Date.now()}`,
      accessModel: "PUBLIC_TICKETED",
      eventType: "CONFERENCE",
      startDateTime: new Date("2026-11-20T09:00:00Z"),
      endDateTime: new Date("2026-11-20T18:00:00Z"),
      capacity: 500,
    });
    const event = await publishEvent(draft.id);
    eventId = event.id;

    const gate = await createGate({
      eventId,
      name: "Main Turnstile A (USB Laser)",
      description: "Dedicated Zebra DS2208 Scanner",
    });
    gateId = gate.id;
  });

  it("1. Successfully processes scanner output with CR/LF (Enter) suffix", async () => {
    const tier = await createTicketType({
      eventId,
      name: "Delegate Pass",
      priceMinor: 10000,
      capacity: 10,
    });

    const order = await createOrderWithReservation({
      eventId,
      buyerName: "Sultan Al-Otaibi",
      buyerEmail: "sultan@example.sa",
      items: [{ ticketTypeId: tier.id, quantity: 1 }],
    });

    const { tickets } = await processVerifiedPaymentSuccess({
      orderId: order.id,
      provider: "HARDWARE_TEST_PAYMENT",
    });
    const cred = await getOrCreateTicketCredential(tickets[0].id);

    // Simulate standard Zebra/Honeywell barcode scanner output with Carriage Return and Line Feed
    const rawScannerOutputWithSuffix = `  ${cred.token}\r\n  `;

    const result = await processAtomicCheckIn({
      eventId,
      credentialToken: rawScannerOutputWithSuffix,
      gateId,
      staffUserId: "usher-station-1",
      deviceId: "zebra-ds2208-hw01",
    });

    expect(result.success).toBe(true);
    expect(result.status).toBe("VALID_CHECKED_IN");
    expect(result.attendeeName).toBe("Sultan Al-Otaibi");
  });

  it("2. Successfully processes manual 40-bit displayCode scanned via Bluetooth scanner with Tab suffix", async () => {
    const tier = await createTicketType({
      eventId,
      name: "VIP Speaker Pass",
      priceMinor: 50000,
      capacity: 5,
    });

    const order = await createOrderWithReservation({
      eventId,
      buyerName: "Dr. Noura Al-Ghamdi",
      buyerEmail: "noura@example.sa",
      items: [{ ticketTypeId: tier.id, quantity: 1 }],
    });

    const { tickets } = await processVerifiedPaymentSuccess({
      orderId: order.id,
      provider: "HARDWARE_TEST_PAYMENT",
    });
    const cred = await getOrCreateTicketCredential(tickets[0].id);

    // Simulate scanner outputting human-readable display code with Tab terminator
    const rawScannerOutputWithTab = `${cred.displayCode}\t`;

    const result = await processAtomicCheckIn({
      eventId,
      credentialToken: rawScannerOutputWithTab,
      gateId,
      staffUserId: "usher-station-2",
      deviceId: "inateck-bcst70-bt",
    });

    expect(result.success).toBe(true);
    expect(result.status).toBe("VALID_CHECKED_IN");
    expect(result.attendeeName).toBe("Dr. Noura Al-Ghamdi");
  });

  it("3. Buffer simulation: Rapid character bursts (<50ms) are recognized as hardware scan", () => {
    // Test the wedge buffer logic in isolation
    const simulatedKeystrokes = [
      { key: "C", time: 0 },
      { key: "R", time: 10 },
      { key: "E", time: 20 },
      { key: "D", time: 30 },
      { key: "-", time: 40 },
      { key: "T", time: 50 },
      { key: "E", time: 60 },
      { key: "S", time: 70 },
      { key: "T", time: 80 },
      { key: "Enter", time: 90 },
    ];

    let buffer = "";
    let lastTime = 0;
    let submittedPayload = "";

    for (const stroke of simulatedKeystrokes) {
      const diff = stroke.time - lastTime;
      lastTime = stroke.time;

      if (diff > 80) {
        buffer = "";
      }

      if (stroke.key === "Enter") {
        if (buffer.length >= 4) {
          submittedPayload = buffer;
          buffer = "";
        }
      } else {
        buffer += stroke.key;
      }
    }

    expect(submittedPayload).toBe("CRED-TEST");
  });

  it("4. Buffer simulation: Slow human typing (>120ms) does not trigger accidental scan submission", () => {
    // Human slowly typing letters into a field
    const humanKeystrokes = [
      { key: "h", time: 0 },
      { key: "e", time: 250 }, // >80ms gap
      { key: "l", time: 500 }, // >80ms gap
      { key: "l", time: 750 }, // >80ms gap
      { key: "o", time: 1000 },
      { key: "Enter", time: 1300 },
    ];

    let buffer = "";
    let lastTime = 0;
    let submittedPayload = "";

    for (const stroke of humanKeystrokes) {
      const diff = stroke.time - lastTime;
      lastTime = stroke.time;

      if (diff > 80 && stroke.time > 0) {
        buffer = ""; // Resets because it's human typing
      }

      if (stroke.key === "Enter") {
        if (buffer.length >= 4) {
          submittedPayload = buffer;
          buffer = "";
        }
      } else {
        buffer += stroke.key;
      }
    }

    // Because each stroke had > 80ms delay, the buffer was continuously reset
    expect(submittedPayload).toBe("");
  });
});
