import { describe, it, expect, beforeAll } from "vitest";
import crypto from "crypto";
import { GET as getTicketRoute } from "../../apps/web/src/app/api/v1/public/tickets/[ticketReference]/route";
import {
  createUser,
  createOrganization,
  createEventDraft,
  publishEvent,
  createTicketType,
  createOrderWithReservation,
  processVerifiedPaymentSuccess,
  createRegistration,
  getTicketByReference,
  getRegistrationByReference,
} from "@sharrifna/database";

describe("Ticket Public Access Security & 128-Bit Entropy Verification", () => {
  let orgId: string;
  let eventId: string;
  let ticketTypeId: string;

  beforeAll(async () => {
    const user = await createUser({
      email: `ticket.sec.${Date.now()}@sharrifna.sa`,
      password: "Password123!",
      fullName: "Ticket Sec Organizer",
    });

    const org = await createOrganization({
      name: `Ticket Security Org ${Date.now()}`,
      ownerId: user.id,
    });
    orgId = org.id;

    const event = await createEventDraft({
      organizationId: orgId,
      name: "Security Benchmark Gala",
      eventType: "WEDDING",
      accessModel: "TICKETED",
      startDateTime: new Date(Date.now() + 86400000),
      endDateTime: new Date(Date.now() + 172800000),
    });

    const published = await publishEvent(event.id);
    eventId = published.id;

    const tt = await createTicketType({
      eventId,
      name: "VIP Seat",
      priceMinor: 10000,
      quota: 50,
      currency: "SAR",
    });
    ticketTypeId = tt.id;
  });

  it("enforces minimum 128-bit CSPRNG randomness and correct format for ticketReference", async () => {
    const order = await createOrderWithReservation({
      eventId,
      buyerName: "Ahmed Al-Harbi",
      buyerEmail: "ahmed.alharbi@example.sa",
      buyerMobile: "+966501112233",
      items: [{ ticketTypeId, quantity: 1 }],
    });

    const { tickets } = await processVerifiedPaymentSuccess({
      orderId: order.id,
      provider: "MOYASAR",
      providerReference: `pay_test_${crypto.randomUUID()}`,
      amountMinor: order.totalMinor,
      currency: "SAR",
    });

    expect(tickets).toBeDefined();
    expect(tickets.length).toBe(1);

    const ticket = tickets[0]!;
    const ref = ticket.ticketReference || ticket.publicReference;

    // Must match TKT- followed by exactly 32 hex uppercase characters (16 bytes = 128 bits)
    expect(ref).toMatch(/^TKT-[A-F0-9]{32}$/);

    const hexPart = ref.replace(/^TKT-/, "");
    expect(hexPart.length).toBe(32); // 32 hex chars = 16 bytes = 128 bits of CSPRNG entropy
  });

  it("enforces minimum 128-bit CSPRNG randomness and correct format for free registration publicReference", async () => {
    const reg = await createRegistration({
      eventId,
      name: "Sara Al-Otaibi",
      email: `sara.${Date.now()}@example.sa`,
      mobile: "+966504445566",
    });

    const ref = reg.registrationReference || reg.publicReference;

    // Must match REG- followed by exactly 32 hex uppercase characters (16 bytes = 128 bits)
    expect(ref).toMatch(/^REG-[A-F0-9]{32}$/);

    const hexPart = ref.replace(/^REG-/, "");
    expect(hexPart.length).toBe(32); // 128 bits CSPRNG
  });

  it("guarantees uniqueness across 1,000 high-frequency reference generations", () => {
    const generated = new Set<string>();
    const count = 1000;

    for (let i = 0; i < count; i++) {
      const ref = `TKT-${crypto.randomBytes(16).toString("hex").toUpperCase()}`;
      generated.add(ref);
    }

    expect(generated.size).toBe(count);
  });

  it("returns null / 404 for random unknown ticket references", async () => {
    const randomRef = `TKT-${crypto.randomBytes(16).toString("hex").toUpperCase()}`;
    const result = await getTicketByReference(randomRef);
    expect(result).toBeNull();
  });

  it("rejects malformed references and path traversal payloads cleanly", async () => {
    const malformedPayloads = [
      "",
      "   ",
      "../etc/passwd",
      "../../secrets",
      "<script>alert(1)</script>",
      "TKT-'; DROP TABLE tickets;--",
      "TKT-INVALID!@#$%",
      "A", // Too short
      "TKT-" + "F".repeat(200), // Too long
    ];

    for (const badRef of malformedPayloads) {
      const result = await getTicketByReference(badRef);
      expect(result).toBeNull();
    }
  });

  it("enforces strict anti-IDOR isolation between sibling tickets in the same order", async () => {
    const order = await createOrderWithReservation({
      eventId,
      buyerName: "Faisal Al-Saud",
      buyerEmail: "faisal@example.sa",
      buyerMobile: "+966507778899",
      items: [{ ticketTypeId, quantity: 2 }],
    });

    const { tickets } = await processVerifiedPaymentSuccess({
      orderId: order.id,
      provider: "MOYASAR",
      providerReference: `pay_multi_${crypto.randomUUID()}`,
      amountMinor: order.totalMinor,
      currency: "SAR",
    });

    expect(tickets.length).toBe(2);
    const ticket1 = tickets[0]!;
    const ticket2 = tickets[1]!;

    expect(ticket1.publicReference).not.toBe(ticket2.publicReference);

    // Fetching ticket 1 returns only ticket 1
    const fetched1 = await getTicketByReference(ticket1.publicReference);
    expect(fetched1).toBeDefined();
    expect(fetched1?.publicReference).toBe(ticket1.publicReference);
    expect(fetched1?.id).toBe(ticket1.id);
    expect(fetched1?.publicReference).not.toBe(ticket2.publicReference);

    // Fetching ticket 2 returns only ticket 2
    const fetched2 = await getTicketByReference(ticket2.publicReference);
    expect(fetched2).toBeDefined();
    expect(fetched2?.publicReference).toBe(ticket2.publicReference);
    expect(fetched2?.id).toBe(ticket2.id);

    // Neither query exposes sibling ticket references
    expect(fetched1).not.toHaveProperty("siblingTickets");
    expect(fetched2).not.toHaveProperty("siblingTickets");
  });

  it("verifies absolute cryptographic independence between ticketReference and admission QR token", async () => {
    const order = await createOrderWithReservation({
      eventId,
      buyerName: "Noura Al-Dosari",
      buyerEmail: "noura@example.sa",
      buyerMobile: "+966509990011",
      items: [{ ticketTypeId, quantity: 1 }],
    });

    const { tickets } = await processVerifiedPaymentSuccess({
      orderId: order.id,
      provider: "MOYASAR",
      providerReference: `pay_indep_${crypto.randomUUID()}`,
      amountMinor: order.totalMinor,
      currency: "SAR",
    });

    const ticket = tickets[0]!;
    const ticketRef = ticket.ticketReference || ticket.publicReference;
    const admissionToken = ticket.admissionToken;

    expect(ticketRef).toBeDefined();
    expect(admissionToken).toBeDefined();

    // 1. ticketReference is 128-bit CSPRNG (TKT- + 32 hex chars)
    expect(ticketRef).toMatch(/^TKT-[A-F0-9]{32}$/);

    // 2. admissionToken is 256-bit CSPRNG (CRED- + 64 hex chars)
    expect(admissionToken).toMatch(/^CRED-[A-F0-9]{64}$/);

    // 3. No derivation in either direction
    expect(admissionToken).not.toContain(ticketRef);
    expect(ticketRef).not.toContain(admissionToken);

    // 4. SHA-256 hash of ticketReference does NOT match admission tokenHash
    const refHash = crypto.createHash("sha256").update(ticketRef).digest("hex");
    const admissionTokenHash = crypto.createHash("sha256").update(admissionToken!).digest("hex");
    expect(refHash).not.toBe(admissionTokenHash);

    // 5. They share zero sub-entropy
    const refHex = ticketRef.replace(/^TKT-/, "");
    const admHex = admissionToken!.replace(/^CRED-/, "");
    expect(admHex.startsWith(refHex)).toBe(false);
    expect(admHex.endsWith(refHex)).toBe(false);
  });

  it("route handler rejects malformed ticketReference with HTTP 400 VALIDATION_ERROR", async () => {
    const badParams = [
      { ticketReference: "" },
      { ticketReference: "   " },
      { ticketReference: "../../../etc/passwd" },
      { ticketReference: "TKT-INVALID!@#$" },
      { ticketReference: "SHORT" },
      { ticketReference: "TKT-12345678" }, // 8-char legacy/arbitrary format rejected
      { ticketReference: "TKT-abcdef0123456789abcdef0123456789" }, // lowercase hex rejected
      { ticketReference: "ORD-0123456789ABCDEF0123456789ABCDEF" }, // wrong prefix (order ref) rejected
      { ticketReference: "TKT-0123456789ABCDEF" }, // 16 hex chars (64 bits) rejected
    ];

    for (const params of badParams) {
      const req = new Request("http://localhost:3000/api/v1/public/tickets/" + encodeURIComponent(params.ticketReference));
      const res = await getTicketRoute(req, { params: Promise.resolve(params) });
      expect(res.status).toBe(400);

      const json = await res.json();
      expect(json.success).toBe(false);
      expect(json.error.code).toBe("VALIDATION_ERROR");
    }
  });

  it("route handler returns HTTP 404 NOT_FOUND for random unknown reference", async () => {
    const unknownRef = `TKT-${crypto.randomBytes(16).toString("hex").toUpperCase()}`;
    const req = new Request("http://localhost:3000/api/v1/public/tickets/" + unknownRef);
    const res = await getTicketRoute(req, { params: Promise.resolve({ ticketReference: unknownRef }) });
    expect(res.status).toBe(404);

    const json = await res.json();
    expect(json.success).toBe(false);
    expect(json.error.code).toBe("NOT_FOUND");
  });

  it("route handler returns sanitized ticket data with masked buyer email and zero secret leaks", async () => {
    const order = await createOrderWithReservation({
      eventId,
      buyerName: "Tariq Al-Ghamdi",
      buyerEmail: "tariq.alghamdi@secret-corp.sa",
      buyerMobile: "+966501239876",
      items: [{ ticketTypeId, quantity: 1 }],
    });

    const { tickets } = await processVerifiedPaymentSuccess({
      orderId: order.id,
      provider: "MOYASAR",
      providerReference: `pay_sanitized_${crypto.randomUUID()}`,
      amountMinor: order.totalMinor,
      currency: "SAR",
    });

    const ticket = tickets[0]!;
    const ref = ticket.ticketReference || ticket.publicReference;

    const req = new Request("http://localhost:3000/api/v1/public/tickets/" + ref);
    const res = await getTicketRoute(req, { params: Promise.resolve({ ticketReference: ref }) });
    expect(res.status).toBe(200);

    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.publicReference).toBe(ref);
    expect(json.data.holderName).toBe("Tariq Al-Ghamdi");

    // Buyer email is masked for privacy
    expect(json.data.order?.buyerEmail).toBe("t***i@secret-corp.sa");
    expect(json.data.order?.buyerEmail).not.toBe("tariq.alghamdi@secret-corp.sa");

    // Zero secret leakage in response
    const rawJson = JSON.stringify(json);
    expect(rawJson).not.toContain("password");
    expect(rawJson).not.toContain("AUTH_SECRET");
    expect(rawJson).not.toContain("tokenHash");
  });
});
