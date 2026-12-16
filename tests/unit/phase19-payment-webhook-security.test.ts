import { describe, it, expect, beforeAll, afterAll } from "vitest";
import crypto from "node:crypto";
import { prisma, createEventDraft, disablePhaseCTestMemoryMock } from "@sharrifna/database";
import { MoyasarPaymentProvider } from "@sharrifna/shared";
import { POST as webhookPost } from "../../apps/web/src/app/api/v1/webhooks/payments/[provider]/route";
import { POST as sandboxPaymentPost } from "../../apps/web/src/app/api/v1/orders/[orderReference]/payment/route";

describe("Phase 19: Emergency P0 Payment Webhook Security & Payment-to-Entitlement Invariants", () => {
  let testUserId: string;
  let testOrgId: string;
  let testEventId: string;
  let testTicketTypeId: string;
  let pendingOrderRef: string;
  let pendingOrderId: string;
  let heldSeatId: string;
  const holdToken = `hold_token_${Date.now()}`;

  beforeAll(async () => {
    process.env.USE_REAL_DB = "true";
    disablePhaseCTestMemoryMock();

    // 1. Setup isolated test user and organization
    const user = await prisma.user.create({
      data: {
        email: `auditor-${Date.now()}@invailix.test`,
        passwordHash: "dummyhash_sec",
        fullName: "Auditor Sec",
        isVerified: true,
      },
    });
    testUserId = user.id;

    const org = await prisma.organization.create({
      data: {
        name: `Security Audit Webhook Org ${Date.now()}`,
        slug: `sec-webhook-org-${Date.now()}`,
      },
    });
    testOrgId = org.id;

    await prisma.organizationMember.create({
      data: {
        organizationId: testOrgId,
        userId: testUserId,
        role: "OWNER",
      },
    });

    const event = await createEventDraft({
      organizationId: testOrgId,
      createdById: testUserId,
      name: "Security Audit Summit 2026",
      slug: `sec-summit-${Date.now()}`,
      eventType: "CONFERENCE",
      accessModel: "PAID_TICKETS",
    });
    testEventId = event.id;

    await prisma.event.update({
      where: { id: testEventId },
      data: {
        status: "PUBLISHED",
        venueName: "Security Audit Center",
      },
    });

    const ticketType = await prisma.ticketType.create({
      data: {
        eventId: testEventId,
        name: "VIP Security Pass",
        priceMinor: 25000, // 250.00 SAR
        currency: "SAR",
        capacity: 100,
        soldCount: 0,
        reservedCount: 1,
      },
    });
    testTicketTypeId = ticketType.id;

    // Create a venue section and a held seat
    const venueMap = await prisma.venueMap.create({
      data: {
        eventId: testEventId,
        organizationId: testOrgId,
        name: "Audit Map",
        layoutType: "NUMBERED_SEATS",
      },
    });

    const section = await prisma.venueSection.create({
      data: {
        venueMapId: venueMap.id,
        eventId: testEventId,
        organizationId: testOrgId,
        nameAr: "المنطقة الأمنية",
        nameEn: "Security Zone",
        category: "VIP_LOUNGE",
        capacity: 10,
      },
    });

    const seat = await prisma.venueSeat.create({
      data: {
        sectionId: section.id,
        eventId: testEventId,
        organizationId: testOrgId,
        rowLabel: "S",
        seatIndex: 1,
        seatNumber: "S-1",
        category: "VIP",
        status: "HELD",
        currentHoldToken: holdToken,
        holdExpiresAt: new Date(Date.now() + 600000),
      },
    });
    heldSeatId = seat.id;

    // Create a pending order
    pendingOrderRef = `ORD-AUDIT-${Date.now()}`;
    const order = await prisma.order.create({
      data: {
        eventId: testEventId,
        organizationId: testOrgId,
        publicReference: pendingOrderRef,
        status: "PENDING",
        buyerName: "أحمد المراجع الأمني",
        buyerEmail: "auditor@invailix.test",
        buyerMobile: "+966500000000",
        currency: "SAR",
        subtotalMinor: 25000,
        totalMinor: 25000,
        expiresAt: new Date(Date.now() + 600000),
      },
    });
    pendingOrderId = order.id;

    await prisma.orderItem.create({
      data: {
        orderId: pendingOrderId,
        ticketTypeId: testTicketTypeId,
        ticketNameSnapshot: "VIP Security Pass",
        quantity: 1,
        unitPriceMinor: 25000,
        lineTotalMinor: 25000,
      },
    });

    // Tag seat holderIdentifier with order public reference
    await prisma.venueSeat.update({
      where: { id: heldSeatId },
      data: { holderIdentifier: pendingOrderRef },
    });
  });

  afterAll(async () => {
    // Cleanup audit records
    await prisma.venueSeat.deleteMany({ where: { eventId: testEventId } }).catch(() => {});
    await prisma.admissionCredential.deleteMany({ where: { eventId: testEventId } }).catch(() => {});
    await prisma.ticket.deleteMany({ where: { eventId: testEventId } }).catch(() => {});
    await prisma.orderItem.deleteMany({ where: { order: { eventId: testEventId } } }).catch(() => {});
    await prisma.order.deleteMany({ where: { eventId: testEventId } }).catch(() => {});
    await prisma.ticketType.deleteMany({ where: { eventId: testEventId } }).catch(() => {});
    await prisma.venueSection.deleteMany({ where: { eventId: testEventId } }).catch(() => {});
    await prisma.venueMap.deleteMany({ where: { eventId: testEventId } }).catch(() => {});
    await prisma.event.deleteMany({ where: { id: testEventId } }).catch(() => {});
    await prisma.organization.deleteMany({ where: { id: testOrgId } }).catch(() => {});
  });

  // ---------------------------------------------------------------------------
  // 1. FAIL-CLOSED WEBHOOK PROVIDER REJECTION
  // ---------------------------------------------------------------------------
  describe("1. Public Webhook Provider Rejection", () => {
    const testCases = [
      { provider: "mock", expectedCode: 403, reason: "lowercase mock" },
      { provider: "MOCK", expectedCode: 403, reason: "uppercase MOCK" },
      { provider: "Mock", expectedCode: 403, reason: "mixed-case Mock" },
      { provider: "simulated", expectedCode: 403, reason: "lowercase simulated" },
      { provider: "SIMULATED", expectedCode: 403, reason: "uppercase SIMULATED" },
      { provider: "sandbox", expectedCode: 403, reason: "sandbox identifier" },
      { provider: "TEST", expectedCode: 403, reason: "test identifier" },
      { provider: "fake", expectedCode: 403, reason: "fake identifier" },
      { provider: "mock_gateway", expectedCode: 403, reason: "mock suffix alias" },
      { provider: "PAYPAL", expectedCode: 400, reason: "unknown unapproved provider" },
      { provider: "UNKNOWN_PROVIDER", expectedCode: 400, reason: "arbitrary provider" },
      { provider: "stripe_mock", expectedCode: 403, reason: "embedded mock keyword" },
    ];

    for (const tc of testCases) {
      it(`strictly rejects provider '${tc.provider}' with HTTP ${tc.expectedCode} (${tc.reason})`, async () => {
        const payload = JSON.stringify({
          orderId: pendingOrderRef,
          status: "SUCCEEDED",
          amount: 25000,
        });

        const req = new Request(`http://localhost:3000/api/v1/webhooks/payments/${tc.provider}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Host": "api.invailix.com",
            "X-Forwarded-Host": "api.invailix.com",
          },
          body: payload,
        });

        const res = await webhookPost(req, { params: Promise.resolve({ provider: tc.provider }) });
        expect(res.status).toBe(tc.expectedCode);

        const json = await res.json();
        expect(json.error).toBeDefined();
        if (tc.expectedCode === 403) {
          expect(json.code).toBe("TEST_PROVIDER_FORBIDDEN");
        } else {
          expect(json.code).toBe("UNSUPPORTED_PROVIDER");
        }
      });
    }

    it("cannot be bypassed by spoofing Host or X-Forwarded-Host headers", async () => {
      const payload = JSON.stringify({
        orderId: pendingOrderRef,
        status: "SUCCEEDED",
      });

      const req = new Request("http://localhost:3000/api/v1/webhooks/payments/MOCK", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Host": "localhost:3000",
          "X-Forwarded-Host": "127.0.0.1",
        },
        body: payload,
      });

      const res = await webhookPost(req, { params: Promise.resolve({ provider: "MOCK" }) });
      expect(res.status).toBe(403);
      const json = await res.json();
      expect(json.code).toBe("TEST_PROVIDER_FORBIDDEN");
    });
  });

  // ---------------------------------------------------------------------------
  // 2. BUSINESS STATE INTEGRITY: REJECTED WEBHOOKS LEAVE ZERO PAID ENTITLEMENTS
  // ---------------------------------------------------------------------------
  describe("2. Payment-to-Entitlement Invariants on Rejected Webhooks", () => {
    it("ensures order state does NOT become PAID after rejected mock webhook", async () => {
      const order = await prisma.order.findUnique({ where: { id: pendingOrderId } });
      expect(order?.status).toBe("PENDING");
      expect(order?.paidAt).toBeNull();
    });

    it("ensures NO tickets are issued from rejected mock webhook", async () => {
      const tickets = await prisma.ticket.findMany({ where: { orderId: pendingOrderId } });
      expect(tickets.length).toBe(0);
    });

    it("ensures NO admission credentials are created from rejected mock webhook", async () => {
      const creds = await prisma.admissionCredential.findMany({ where: { eventId: testEventId } });
      expect(creds.length).toBe(0);
    });

    it("ensures held seat is NOT finalized as BOOKED from rejected mock webhook", async () => {
      const seat = await prisma.venueSeat.findUnique({ where: { id: heldSeatId } });
      expect(seat?.status).toBe("HELD");
      expect(seat?.ticketId).toBeNull();
    });
  });

  // Helper to create isolated fresh orders for tests to prevent cross-test pollution
  async function createFreshAuditOrder(amountMinor = 25000, currency = "SAR") {
    const ref = `ORD-AUDIT-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const order = await prisma.order.create({
      data: {
        eventId: testEventId,
        organizationId: testOrgId,
        publicReference: ref,
        status: "PENDING",
        buyerName: "أحمد المراجع الأمني",
        buyerEmail: "auditor@invailix.test",
        buyerMobile: "+966500000000",
        currency,
        subtotalMinor: amountMinor,
        totalMinor: amountMinor,
        expiresAt: new Date(Date.now() + 600000),
      },
    });

    await prisma.orderItem.create({
      data: {
        orderId: order.id,
        ticketTypeId: testTicketTypeId,
        ticketNameSnapshot: "VIP Security Pass",
        quantity: 1,
        unitPriceMinor: amountMinor,
        lineTotalMinor: amountMinor,
      },
    });

    return order;
  }

  // ---------------------------------------------------------------------------
  // 3. MOYASAR OFFICIAL CONTRACT, EVENT STATE MACHINE & AUTHORITATIVE VERIFICATION
  // ---------------------------------------------------------------------------
  describe("3. Moyasar Official Contract, State Machine & Authoritative Verification", () => {
    const configuredSecret = "test_webhook_secret_key_12345";

    it("rejects Moyasar webhook when secret_token is missing from envelope with HTTP 401", async () => {
      const order = await createFreshAuditOrder();
      const moyasarPayload = JSON.stringify({
        id: `evt_missing_token_${Date.now()}`,
        type: "payment_paid",
        created_at: new Date().toISOString(),
        live: false,
        data: {
          id: `pay_${Date.now()}`,
          status: "paid",
          amount: 25000,
          currency: "SAR",
          metadata: { orderId: order.publicReference },
        },
      });

      const req = new Request("http://localhost:3000/api/v1/webhooks/payments/MOYASAR", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: moyasarPayload,
      });

      const origSecret = process.env.MOYASAR_WEBHOOK_SECRET;
      process.env.MOYASAR_WEBHOOK_SECRET = configuredSecret;

      try {
        const res = await webhookPost(req, { params: Promise.resolve({ provider: "MOYASAR" }) });
        expect(res.status).toBe(401);
        const json = await res.json();
        expect(json.code).toBe("INVALID_SECRET_TOKEN");
      } finally {
        process.env.MOYASAR_WEBHOOK_SECRET = origSecret;
      }
    });

    it("rejects Moyasar webhook when secret_token is invalid with HTTP 401", async () => {
      const order = await createFreshAuditOrder();
      const moyasarPayload = JSON.stringify({
        id: `evt_wrong_token_${Date.now()}`,
        type: "payment_paid",
        created_at: new Date().toISOString(),
        secret_token: "tampered_or_invalid_secret_token",
        live: false,
        data: {
          id: `pay_${Date.now()}`,
          status: "paid",
          amount: 25000,
          currency: "SAR",
          metadata: { orderId: order.publicReference },
        },
      });

      const req = new Request("http://localhost:3000/api/v1/webhooks/payments/MOYASAR", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: moyasarPayload,
      });

      const origSecret = process.env.MOYASAR_WEBHOOK_SECRET;
      process.env.MOYASAR_WEBHOOK_SECRET = configuredSecret;

      try {
        const res = await webhookPost(req, { params: Promise.resolve({ provider: "MOYASAR" }) });
        expect(res.status).toBe(401);
        const json = await res.json();
        expect(json.code).toBe("INVALID_SECRET_TOKEN");
      } finally {
        process.env.MOYASAR_WEBHOOK_SECRET = origSecret;
      }
    });

    it("handles payment_authorized event: acknowledges with HTTP 200 and issues ZERO tickets", async () => {
      const order = await createFreshAuditOrder();
      const paymentId = `pay_auth_only_${Date.now()}`;

      const payloadObj = {
        id: `evt_auth_${Date.now()}`,
        type: "payment_authorized",
        created_at: new Date().toISOString(),
        secret_token: configuredSecret,
        account_name: "INVAILIX",
        live: false,
        data: {
          id: paymentId,
          status: "authorized",
          amount: 25000,
          currency: "SAR",
          metadata: { orderId: order.publicReference },
        },
      };

      const req = new Request("http://localhost:3000/api/v1/webhooks/payments/MOYASAR", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadObj),
      });

      const origSecret = process.env.MOYASAR_WEBHOOK_SECRET;
      process.env.MOYASAR_WEBHOOK_SECRET = configuredSecret;

      try {
        const res = await webhookPost(req, { params: Promise.resolve({ provider: "MOYASAR" }) });
        expect(res.status).toBe(200);
        const json = await res.json();
        expect(json.status).toBe("AUTHORIZED");
        expect(json.ticketsIssued).toBe(0);

        // Verify invariant: Order remains PENDING, NO tickets created
        const freshOrder = await prisma.order.findUnique({
          where: { id: order.id },
          include: { tickets: true },
        });
        expect(freshOrder?.status).toBe("PENDING");
        expect(freshOrder?.tickets).toHaveLength(0);
      } finally {
        process.env.MOYASAR_WEBHOOK_SECRET = origSecret;
      }
    });

    it("verifies payment_paid event via authoritative fetch and fulfills order with 1 ticket", async () => {
      const order = await createFreshAuditOrder();
      const paymentId = `pay_authoritative_ok_${Date.now()}`;

      MoyasarPaymentProvider.setMockAuthoritativePayment(paymentId, {
        id: paymentId,
        status: "paid",
        amount: order.totalMinor,
        currency: "SAR",
        orderId: order.publicReference,
        live: false,
      });

      const payloadObj = {
        id: `evt_paid_ok_${Date.now()}`,
        type: "payment_paid",
        created_at: new Date().toISOString(),
        secret_token: configuredSecret,
        account_name: "INVAILIX",
        live: false,
        data: {
          id: paymentId,
          status: "paid",
          amount: order.totalMinor,
          currency: "SAR",
          metadata: { orderId: order.publicReference },
        },
      };

      const req = new Request("http://localhost:3000/api/v1/webhooks/payments/MOYASAR", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadObj),
      });

      const origSecret = process.env.MOYASAR_WEBHOOK_SECRET;
      process.env.MOYASAR_WEBHOOK_SECRET = configuredSecret;

      try {
        const res = await webhookPost(req, { params: Promise.resolve({ provider: "MOYASAR" }) });
        expect(res.status).toBe(200);
        const json = await res.json();
        expect(json.status).toBe("PAID");
        expect(json.tickets).toHaveLength(1);

        // Verify database persistence
        const freshOrder = await prisma.order.findUnique({
          where: { id: order.id },
          include: { tickets: true },
        });
        expect(freshOrder?.status).toBe("PAID");
        expect(freshOrder?.tickets).toHaveLength(1);
      } finally {
        process.env.MOYASAR_WEBHOOK_SECRET = origSecret;
      }
    });

    it("rejects Moyasar webhook when authoritative amount does not match order total", async () => {
      const order = await createFreshAuditOrder(25000);
      const paymentId = `pay_underpay_${Date.now()}`;

      MoyasarPaymentProvider.setMockAuthoritativePayment(paymentId, {
        id: paymentId,
        status: "paid",
        amount: 5000, // 50.00 SAR instead of 250.00 SAR
        currency: "SAR",
        orderId: order.publicReference,
        live: false,
      });

      const payloadObj = {
        id: `evt_under_${Date.now()}`,
        type: "payment_paid",
        created_at: new Date().toISOString(),
        secret_token: configuredSecret,
        account_name: "INVAILIX",
        live: false,
        data: {
          id: paymentId,
          status: "paid",
          amount: 5000,
          currency: "SAR",
          metadata: { orderId: order.publicReference },
        },
      };

      const req = new Request("http://localhost:3000/api/v1/webhooks/payments/MOYASAR", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadObj),
      });

      const origSecret = process.env.MOYASAR_WEBHOOK_SECRET;
      process.env.MOYASAR_WEBHOOK_SECRET = configuredSecret;

      try {
        const res = await webhookPost(req, { params: Promise.resolve({ provider: "MOYASAR" }) });
        expect(res.status).toBe(400);
        const json = await res.json();
        expect(json.code).toBe("AMOUNT_MISMATCH");

        const freshOrder = await prisma.order.findUnique({ where: { id: order.id } });
        expect(freshOrder?.status).toBe("PENDING");
      } finally {
        process.env.MOYASAR_WEBHOOK_SECRET = origSecret;
      }
    });

    it("rejects Moyasar webhook when authoritative currency does not match order currency", async () => {
      const order = await createFreshAuditOrder(25000, "SAR");
      const paymentId = `pay_currmismatch_${Date.now()}`;

      MoyasarPaymentProvider.setMockAuthoritativePayment(paymentId, {
        id: paymentId,
        status: "paid",
        amount: 25000,
        currency: "USD", // Mismatched currency
        orderId: order.publicReference,
        live: false,
      });

      const payloadObj = {
        id: `evt_curr_${Date.now()}`,
        type: "payment_paid",
        created_at: new Date().toISOString(),
        secret_token: configuredSecret,
        account_name: "INVAILIX",
        live: false,
        data: {
          id: paymentId,
          status: "paid",
          amount: 25000,
          currency: "USD",
          metadata: { orderId: order.publicReference },
        },
      };

      const req = new Request("http://localhost:3000/api/v1/webhooks/payments/MOYASAR", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadObj),
      });

      const origSecret = process.env.MOYASAR_WEBHOOK_SECRET;
      process.env.MOYASAR_WEBHOOK_SECRET = configuredSecret;

      try {
        const res = await webhookPost(req, { params: Promise.resolve({ provider: "MOYASAR" }) });
        expect(res.status).toBe(400);
        const json = await res.json();
        expect(json.code).toBe("CURRENCY_MISMATCH");
      } finally {
        process.env.MOYASAR_WEBHOOK_SECRET = origSecret;
      }
    });

    it("rejects Moyasar webhook when authoritative payment order metadata does not match", async () => {
      const order = await createFreshAuditOrder(25000, "SAR");
      const paymentId = `pay_ordermismatch_${Date.now()}`;

      MoyasarPaymentProvider.setMockAuthoritativePayment(paymentId, {
        id: paymentId,
        status: "paid",
        amount: 25000,
        currency: "SAR",
        orderId: "ORD-DIFFERENT-ORDER-REF", // Mismatched order reference
        live: false,
      });

      const payloadObj = {
        id: `evt_ordermismatch_${Date.now()}`,
        type: "payment_paid",
        created_at: new Date().toISOString(),
        secret_token: configuredSecret,
        account_name: "INVAILIX",
        live: false,
        data: {
          id: paymentId,
          status: "paid",
          amount: 25000,
          currency: "SAR",
          metadata: { orderId: order.publicReference },
        },
      };

      const req = new Request("http://localhost:3000/api/v1/webhooks/payments/MOYASAR", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadObj),
      });

      const origSecret = process.env.MOYASAR_WEBHOOK_SECRET;
      process.env.MOYASAR_WEBHOOK_SECRET = configuredSecret;

      try {
        const res = await webhookPost(req, { params: Promise.resolve({ provider: "MOYASAR" }) });
        expect(res.status).toBe(400);
        const json = await res.json();
        expect(json.code).toBe("ORDER_MISMATCH");
      } finally {
        process.env.MOYASAR_WEBHOOK_SECRET = origSecret;
      }
    });

    it("rejects Moyasar webhook with HTTP 409 when provider payment ID was already used for another order", async () => {
      const orderA = await createFreshAuditOrder();
      const orderB = await createFreshAuditOrder();
      const sharedPaymentId = `pay_reused_${Date.now()}`;

      // Simulate orderA already paid with sharedPaymentId in database
      await prisma.payment.create({
        data: {
          orderId: orderA.id,
          provider: "MOYASAR",
          providerReference: sharedPaymentId,
          amountMinor: orderA.totalMinor,
          currency: "SAR",
          status: "SUCCEEDED",
          paidAt: new Date(),
        },
      });

      MoyasarPaymentProvider.setMockAuthoritativePayment(sharedPaymentId, {
        id: sharedPaymentId,
        status: "paid",
        amount: orderB.totalMinor,
        currency: "SAR",
        orderId: orderB.publicReference,
        live: false,
      });

      const payloadObj = {
        id: `evt_replay_${Date.now()}`,
        type: "payment_paid",
        created_at: new Date().toISOString(),
        secret_token: configuredSecret,
        account_name: "INVAILIX",
        live: false,
        data: {
          id: sharedPaymentId,
          status: "paid",
          amount: orderB.totalMinor,
          currency: "SAR",
          metadata: { orderId: orderB.publicReference },
        },
      };

      const req = new Request("http://localhost:3000/api/v1/webhooks/payments/MOYASAR", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadObj),
      });

      const origSecret = process.env.MOYASAR_WEBHOOK_SECRET;
      process.env.MOYASAR_WEBHOOK_SECRET = configuredSecret;

      try {
        const res = await webhookPost(req, { params: Promise.resolve({ provider: "MOYASAR" }) });
        expect(res.status).toBe(409);
        const json = await res.json();
        expect(json.code).toBe("PAYMENT_ID_ALREADY_USED");

        // Verify orderB remains PENDING
        const freshOrderB = await prisma.order.findUnique({ where: { id: orderB.id } });
        expect(freshOrderB?.status).toBe("PENDING");
      } finally {
        process.env.MOYASAR_WEBHOOK_SECRET = origSecret;
      }
    });

    it("proves unofficial HMAC headers are NOT falsely required (authenticates purely via envelope secret_token)", async () => {
      const order = await createFreshAuditOrder();
      const paymentId = `pay_no_hmac_${Date.now()}`;

      MoyasarPaymentProvider.setMockAuthoritativePayment(paymentId, {
        id: paymentId,
        status: "paid",
        amount: order.totalMinor,
        currency: "SAR",
        orderId: order.publicReference,
        live: false,
      });

      const payloadObj = {
        id: `evt_no_hmac_${Date.now()}`,
        type: "payment_paid",
        created_at: new Date().toISOString(),
        secret_token: configuredSecret,
        account_name: "INVAILIX",
        live: false,
        data: {
          id: paymentId,
          status: "paid",
          amount: order.totalMinor,
          currency: "SAR",
          metadata: { orderId: order.publicReference },
        },
      };

      // Notice: Absolutely NO x-moyasar-signature or x-moyasar-secret header
      const req = new Request("http://localhost:3000/api/v1/webhooks/payments/MOYASAR", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadObj),
      });

      const origSecret = process.env.MOYASAR_WEBHOOK_SECRET;
      process.env.MOYASAR_WEBHOOK_SECRET = configuredSecret;

      try {
        const res = await webhookPost(req, { params: Promise.resolve({ provider: "MOYASAR" }) });
        expect(res.status).toBe(200);
        const json = await res.json();
        expect(json.status).toBe("PAID");
        expect(json.tickets).toHaveLength(1);
      } finally {
        process.env.MOYASAR_WEBHOOK_SECRET = origSecret;
      }
    });

    it("rejects Moyasar webhook if provider payment fetch fails with network error (HTTP 502 GATEWAY_UNAVAILABLE) and creates ZERO tickets", async () => {
      const order = await createFreshAuditOrder();
      const paymentId = `pay_fetch_fail_${Date.now()}`;

      // Simulate network / gateway timeout during authoritative fetch
      MoyasarPaymentProvider.setMockAuthoritativeError(paymentId, new Error("Gateway connection timed out"));

      const payloadObj = {
        id: `evt_fetch_err_${Date.now()}`,
        type: "payment_paid",
        created_at: new Date().toISOString(),
        secret_token: configuredSecret,
        account_name: "INVAILIX",
        live: false,
        data: {
          id: paymentId,
          status: "paid",
          amount: order.totalMinor,
          currency: "SAR",
          metadata: { orderId: order.publicReference },
        },
      };

      const req = new Request("http://localhost:3000/api/v1/webhooks/payments/MOYASAR", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadObj),
      });

      const origSecret = process.env.MOYASAR_WEBHOOK_SECRET;
      process.env.MOYASAR_WEBHOOK_SECRET = configuredSecret;

      try {
        const res = await webhookPost(req, { params: Promise.resolve({ provider: "MOYASAR" }) });
        expect(res.status).toBe(502);
        const json = await res.json();
        expect(json.code).toBe("GATEWAY_UNAVAILABLE");

        // Verify invariant: Order remains PENDING, 0 tickets issued
        const freshOrder = await prisma.order.findUnique({
          where: { id: order.id },
          include: { tickets: true },
        });
        expect(freshOrder?.status).toBe("PENDING");
        expect(freshOrder?.tickets).toHaveLength(0);
      } finally {
        process.env.MOYASAR_WEBHOOK_SECRET = origSecret;
        MoyasarPaymentProvider.clearMockAuthoritativePayments();
      }
    });

    it("rejects Moyasar webhook when authoritative payment status is NOT paid/captured (HTTP 409 PAYMENT_STATUS_INVALID) and creates ZERO tickets", async () => {
      const order = await createFreshAuditOrder();
      const paymentId = `pay_status_failed_${Date.now()}`;

      // Authoritative API reports payment status as 'failed' (webhook payload may claim paid)
      MoyasarPaymentProvider.setMockAuthoritativePayment(paymentId, {
        id: paymentId,
        status: "failed",
        amount: order.totalMinor,
        currency: "SAR",
        orderId: order.publicReference,
        live: false,
      });

      const payloadObj = {
        id: `evt_status_mismatch_${Date.now()}`,
        type: "payment_paid",
        created_at: new Date().toISOString(),
        secret_token: configuredSecret,
        account_name: "INVAILIX",
        live: false,
        data: {
          id: paymentId,
          status: "paid", // Webhook claims paid
          amount: order.totalMinor,
          currency: "SAR",
          metadata: { orderId: order.publicReference },
        },
      };

      const req = new Request("http://localhost:3000/api/v1/webhooks/payments/MOYASAR", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadObj),
      });

      const origSecret = process.env.MOYASAR_WEBHOOK_SECRET;
      process.env.MOYASAR_WEBHOOK_SECRET = configuredSecret;

      try {
        const res = await webhookPost(req, { params: Promise.resolve({ provider: "MOYASAR" }) });
        expect(res.status).toBe(409);
        const json = await res.json();
        expect(json.code).toBe("PAYMENT_STATUS_INVALID");

        // Verify invariant: Order remains PENDING, 0 tickets issued
        const freshOrder = await prisma.order.findUnique({
          where: { id: order.id },
          include: { tickets: true },
        });
        expect(freshOrder?.status).toBe("PENDING");
        expect(freshOrder?.tickets).toHaveLength(0);
      } finally {
        process.env.MOYASAR_WEBHOOK_SECRET = origSecret;
        MoyasarPaymentProvider.clearMockAuthoritativePayments();
      }
    });

    it("rejects Moyasar webhook if payment event has malformed data object (missing id)", async () => {
      const order = await createFreshAuditOrder();

      const payloadObj = {
        id: `evt_malformed_${Date.now()}`,
        type: "payment_paid",
        created_at: new Date().toISOString(),
        secret_token: configuredSecret,
        account_name: "INVAILIX",
        live: false,
        data: {
          // Missing id!
          status: "paid",
          amount: order.totalMinor,
          currency: "SAR",
        },
      };

      const req = new Request("http://localhost:3000/api/v1/webhooks/payments/MOYASAR", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadObj),
      });

      const origSecret = process.env.MOYASAR_WEBHOOK_SECRET;
      process.env.MOYASAR_WEBHOOK_SECRET = configuredSecret;

      try {
        const res = await webhookPost(req, { params: Promise.resolve({ provider: "MOYASAR" }) });
        expect(res.status).toBe(401); // Verification failed due to malformed payment data
      } finally {
        process.env.MOYASAR_WEBHOOK_SECRET = origSecret;
      }
    });

    it("rejects Moyasar webhook if live flag in envelope conflicts with live flag in data", async () => {
      const order = await createFreshAuditOrder();
      const paymentId = `pay_conflict_live_${Date.now()}`;

      const payloadObj = {
        id: `evt_conflict_live_${Date.now()}`,
        type: "payment_paid",
        created_at: new Date().toISOString(),
        secret_token: configuredSecret,
        account_name: "INVAILIX",
        live: true, // Envelope claims live: true
        data: {
          id: paymentId,
          live: false, // Data claims live: false (conflict!)
          status: "paid",
          amount: order.totalMinor,
          currency: "SAR",
          metadata: { orderId: order.publicReference },
        },
      };

      const req = new Request("http://localhost:3000/api/v1/webhooks/payments/MOYASAR", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadObj),
      });

      const origSecret = process.env.MOYASAR_WEBHOOK_SECRET;
      process.env.MOYASAR_WEBHOOK_SECRET = configuredSecret;

      try {
        const res = await webhookPost(req, { params: Promise.resolve({ provider: "MOYASAR" }) });
        expect(res.status).toBe(401);
      } finally {
        process.env.MOYASAR_WEBHOOK_SECRET = origSecret;
      }
    });

    it("handles concurrent identical Moyasar webhook callbacks safely without duplicate tickets", async () => {
      const order = await createFreshAuditOrder();
      const paymentId = `pay_concurrent_${Date.now()}`;

      MoyasarPaymentProvider.setMockAuthoritativePayment(paymentId, {
        id: paymentId,
        status: "paid",
        amount: order.totalMinor,
        currency: "SAR",
        orderId: order.publicReference,
        live: false,
      });

      const eventId = `evt_concurrent_${Date.now()}`;
      const payloadObj = {
        id: eventId,
        type: "payment_paid",
        created_at: new Date().toISOString(),
        secret_token: configuredSecret,
        account_name: "INVAILIX",
        live: false,
        data: {
          id: paymentId,
          status: "paid",
          amount: order.totalMinor,
          currency: "SAR",
          metadata: { orderId: order.publicReference },
        },
      };

      const createReq = () =>
        new Request("http://localhost:3000/api/v1/webhooks/payments/MOYASAR", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payloadObj),
        });

      const origSecret = process.env.MOYASAR_WEBHOOK_SECRET;
      process.env.MOYASAR_WEBHOOK_SECRET = configuredSecret;

      try {
        // Fire 3 concurrent callbacks simultaneously
        const [res1, res2, res3] = await Promise.all([
          webhookPost(createReq(), { params: Promise.resolve({ provider: "MOYASAR" }) }),
          webhookPost(createReq(), { params: Promise.resolve({ provider: "MOYASAR" }) }),
          webhookPost(createReq(), { params: Promise.resolve({ provider: "MOYASAR" }) }),
        ]);

        // All 3 should return HTTP 200 (either fulfilled or idempotent duplicate acknowledgment)
        expect([res1.status, res2.status, res3.status]).toEqual([200, 200, 200]);

        // Invariant: Exactly 1 order status PAID and strictly 1 ticket created in PostgreSQL
        const freshOrder = await prisma.order.findUnique({
          where: { id: order.id },
          include: { tickets: true },
        });
        expect(freshOrder?.status).toBe("PAID");
        expect(freshOrder?.tickets).toHaveLength(1);
      } finally {
        process.env.MOYASAR_WEBHOOK_SECRET = origSecret;
        MoyasarPaymentProvider.clearMockAuthoritativePayments();
      }
    });

    it("ensures a delayed payment_failed event CANNOT invalidate an already PAID order", async () => {
      const order = await createFreshAuditOrder();
      const paymentId = `pay_first_ok_${Date.now()}`;

      // 1. First: Fulfill order legitimately as PAID
      MoyasarPaymentProvider.setMockAuthoritativePayment(paymentId, {
        id: paymentId,
        status: "paid",
        amount: order.totalMinor,
        currency: "SAR",
        orderId: order.publicReference,
        live: false,
      });

      const paidReq = new Request("http://localhost:3000/api/v1/webhooks/payments/MOYASAR", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: `evt_paid_${Date.now()}`,
          type: "payment_paid",
          created_at: new Date().toISOString(),
          secret_token: configuredSecret,
          account_name: "INVAILIX",
          live: false,
          data: {
            id: paymentId,
            status: "paid",
            amount: order.totalMinor,
            currency: "SAR",
            metadata: { orderId: order.publicReference },
          },
        }),
      });

      const origSecret = process.env.MOYASAR_WEBHOOK_SECRET;
      process.env.MOYASAR_WEBHOOK_SECRET = configuredSecret;

      try {
        const paidRes = await webhookPost(paidReq, { params: Promise.resolve({ provider: "MOYASAR" }) });
        expect(paidRes.status).toBe(200);

        const orderAfterPaid = await prisma.order.findUnique({
          where: { id: order.id },
          include: { tickets: true },
        });
        expect(orderAfterPaid?.status).toBe("PAID");
        expect(orderAfterPaid?.tickets).toHaveLength(1);

        // 2. Now: A delayed out-of-order payment_failed arrives for the same order
        const failedReq = new Request("http://localhost:3000/api/v1/webhooks/payments/MOYASAR", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: `evt_delayed_fail_${Date.now()}`,
            type: "payment_failed",
            created_at: new Date().toISOString(),
            secret_token: configuredSecret,
            account_name: "INVAILIX",
            live: false,
            data: {
              id: `pay_delayed_fail_${Date.now()}`,
              status: "failed",
              amount: order.totalMinor,
              currency: "SAR",
              metadata: { orderId: order.publicReference },
            },
          }),
        });

        const failedRes = await webhookPost(failedReq, { params: Promise.resolve({ provider: "MOYASAR" }) });
        expect(failedRes.status).toBe(200);

        // 3. Invariant: Order MUST remain PAID, ticket MUST remain VALID
        const orderAfterDelayedFail = await prisma.order.findUnique({
          where: { id: order.id },
          include: { tickets: true },
        });
        expect(orderAfterDelayedFail?.status).toBe("PAID");
        expect(orderAfterDelayedFail?.tickets[0]?.status).toBe("VALID");
      } finally {
        process.env.MOYASAR_WEBHOOK_SECRET = origSecret;
        MoyasarPaymentProvider.clearMockAuthoritativePayments();
      }
    });

    it("handles partial refunds safely without revoking order tickets", async () => {
      const order = await createFreshAuditOrder(25000); // 250 SAR
      const paymentId = `pay_for_partial_ref_${Date.now()}`;

      // 1. Fulfill order legitimately
      MoyasarPaymentProvider.setMockAuthoritativePayment(paymentId, {
        id: paymentId,
        status: "paid",
        amount: order.totalMinor,
        currency: "SAR",
        orderId: order.publicReference,
        live: false,
      });

      const paidReq = new Request("http://localhost:3000/api/v1/webhooks/payments/MOYASAR", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: `evt_paid_for_partial_${Date.now()}`,
          type: "payment_paid",
          created_at: new Date().toISOString(),
          secret_token: configuredSecret,
          account_name: "INVAILIX",
          live: false,
          data: {
            id: paymentId,
            status: "paid",
            amount: 25000,
            currency: "SAR",
            metadata: { orderId: order.publicReference },
          },
        }),
      });

      const origSecret = process.env.MOYASAR_WEBHOOK_SECRET;
      process.env.MOYASAR_WEBHOOK_SECRET = configuredSecret;

      try {
        const paidRes = await webhookPost(paidReq, { params: Promise.resolve({ provider: "MOYASAR" }) });
        expect(paidRes.status).toBe(200);

        // 2. Partial refund webhook arrives (e.g. 50 SAR out of 250 SAR)
        const partialRefundReq = new Request("http://localhost:3000/api/v1/webhooks/payments/MOYASAR", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: `evt_partial_ref_${Date.now()}`,
            type: "payment_refunded",
            created_at: new Date().toISOString(),
            secret_token: configuredSecret,
            account_name: "INVAILIX",
            live: false,
            data: {
              id: paymentId,
              status: "refunded",
              amount: 5000, // 50 SAR partial refund
              currency: "SAR",
              metadata: { orderId: order.publicReference },
            },
          }),
        });

        const refundRes = await webhookPost(partialRefundReq, { params: Promise.resolve({ provider: "MOYASAR" }) });
        expect(refundRes.status).toBe(200);
        const json = await refundRes.json();
        expect(json.status).toBe("PARTIALLY_REFUNDED");
        expect(json.isPartial).toBe(true);

        // 3. Invariant: Tickets remain VALID (not revoked)
        const orderAfterPartial = await prisma.order.findUnique({
          where: { id: order.id },
          include: { tickets: true },
        });
        expect(orderAfterPartial?.tickets[0]?.status).toBe("VALID");
      } finally {
        process.env.MOYASAR_WEBHOOK_SECRET = origSecret;
        MoyasarPaymentProvider.clearMockAuthoritativePayments();
      }
    });
  });

  // ---------------------------------------------------------------------------
  // 4. SAFE LOCAL DEMO SANDBOX PRESERVATION & NETWORK BOUNDARY HARDENING
  // ---------------------------------------------------------------------------
  describe("4. Safe Local Demo Sandbox Checkout Preservation & Network Boundary Hardening", () => {
    it("permits local sandbox checkout on loopback when explicitly enabled in local demo", async () => {
      const origAllow = process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT;
      const origAppEnv = process.env.APP_ENV;
      process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT = "true";
      process.env.APP_ENV = "development";

      try {
        const req = new Request(`http://localhost:3000/api/v1/orders/${pendingOrderRef}/payment`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Host": "localhost:3000",
          },
          body: JSON.stringify({
            holdToken,
            seatIds: [heldSeatId],
          }),
        });

        const res = await sandboxPaymentPost(req, { params: Promise.resolve({ orderReference: pendingOrderRef }) });
        expect(res.status).toBe(200);

        const json = await res.json();
        expect(json.data?.isSimulation).toBe(true);
        expect(json.data?.tickets?.length).toBe(1);

        // Verify server-side atomic transition in PostgreSQL
        const updatedOrder = await prisma.order.findUnique({ where: { id: pendingOrderId } });
        expect(updatedOrder?.status).toBe("PAID");

        // Verify seat is BOOKED and bound to ticket
        const seat = await prisma.venueSeat.findUnique({ where: { id: heldSeatId } });
        expect(seat?.status).toBe("BOOKED");
        expect(seat?.ticketId).toBeDefined();

        // Verify issued ticket has active admission credential
        const ticket = await prisma.ticket.findFirst({ where: { orderId: pendingOrderId } });
        expect(ticket?.status).toBe("VALID");
        const cred = await prisma.admissionCredential.findFirst({ where: { ticketId: ticket?.id } });
        expect(cred?.status).toBe("ACTIVE");
      } finally {
        process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT = origAllow;
        process.env.APP_ENV = origAppEnv;
      }
    });

    it("supports local sandbox refund simulation safely", async () => {
      const origAllow = process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT;
      const origAppEnv = process.env.APP_ENV;
      process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT = "true";
      process.env.APP_ENV = "development";

      try {
        const req = new Request(`http://localhost:3000/api/v1/orders/${pendingOrderRef}/payment`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Host": "localhost:3000",
          },
          body: JSON.stringify({
            action: "REFUND",
          }),
        });

        const res = await sandboxPaymentPost(req, { params: Promise.resolve({ orderReference: pendingOrderRef }) });
        expect(res.status).toBe(200);

        const json = await res.json();
        expect(json.data?.status).toBe("REFUNDED");

        // Verify order is REFUNDED
        const order = await prisma.order.findUnique({ where: { id: pendingOrderId } });
        expect(order?.status).toBe("REFUNDED");

        // Verify seat is released back to AVAILABLE
        const seat = await prisma.venueSeat.findUnique({ where: { id: heldSeatId } });
        expect(seat?.status).toBe("AVAILABLE");
        expect(seat?.ticketId).toBeNull();

        // Verify admission credential for this refunded order is REVOKED
        const ticket = await prisma.ticket.findFirst({ where: { orderId: pendingOrderId } });
        const cred = await prisma.admissionCredential.findFirst({ where: { ticketId: ticket?.id } });
        expect(cred?.status).toBe("REVOKED");
      } finally {
        process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT = origAllow;
        process.env.APP_ENV = origAppEnv;
      }
    });

    it("strictly rejects sandbox checkout when called with external Host header", async () => {
      const externalOrder = await createFreshAuditOrder();

      const req = new Request(`http://localhost:3000/api/v1/orders/${externalOrder.publicReference}/payment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Host": "api.invailix.com",
          "X-Forwarded-Host": "api.invailix.com",
        },
        body: JSON.stringify({}),
      });

      const res = await sandboxPaymentPost(req, { params: Promise.resolve({ orderReference: externalOrder.publicReference }) });
      expect(res.status).toBe(403);
      const json = await res.json();
      expect(json.error?.code).toBe("FORBIDDEN");
    });

    it("strictly rejects sandbox checkout in production environment even when called with loopback Host header", async () => {
      const prodOrder = await createFreshAuditOrder();
      const origAppEnv = process.env.APP_ENV;
      const origAllow = process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT;

      process.env.APP_ENV = "production";
      process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT = "true"; // Attacker attempts to enable flag in production

      try {
        const req = new Request(`http://localhost:3000/api/v1/orders/${prodOrder.publicReference}/payment`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Host": "localhost:3000",
          },
          body: JSON.stringify({}),
        });

        const res = await sandboxPaymentPost(req, { params: Promise.resolve({ orderReference: prodOrder.publicReference }) });
        expect(res.status).toBe(403);
        const json = await res.json();
        expect(json.error?.code).toBe("FORBIDDEN");
        expect(json.error?.message).toContain("production");
      } finally {
        process.env.APP_ENV = origAppEnv;
        process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT = origAllow;
      }
    });

    it("strictly rejects sandbox checkout when ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT is disabled", async () => {
      const order = await createFreshAuditOrder();
      const origAllow = process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT;
      const origLegacy = process.env.ALLOW_SANDBOX_CHECKOUT;

      process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT = "false";
      process.env.ALLOW_SANDBOX_CHECKOUT = "false";

      try {
        const req = new Request(`http://localhost:3000/api/v1/orders/${order.publicReference}/payment`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Host": "localhost:3000",
          },
          body: JSON.stringify({}),
        });

        const res = await sandboxPaymentPost(req, { params: Promise.resolve({ orderReference: order.publicReference }) });
        expect(res.status).toBe(403);
        const json = await res.json();
        expect(json.error?.code).toBe("FORBIDDEN");
      } finally {
        process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT = origAllow;
        process.env.ALLOW_SANDBOX_CHECKOUT = origLegacy;
      }
    });

    it("strictly rejects sandbox checkout if client connects with remote IP in X-Forwarded-For even if Host is localhost", async () => {
      const order = await createFreshAuditOrder();
      const origAllow = process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT;
      const origAppEnv = process.env.APP_ENV;

      process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT = "true";
      process.env.APP_ENV = "development";

      try {
        const req = new Request(`http://localhost:3000/api/v1/orders/${order.publicReference}/payment`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Host": "localhost:3000",
            "X-Forwarded-For": "203.0.113.195", // Public internet IP
          },
          body: JSON.stringify({}),
        });

        const res = await sandboxPaymentPost(req, { params: Promise.resolve({ orderReference: order.publicReference }) });
        expect(res.status).toBe(403);
        const json = await res.json();
        expect(json.error?.code).toBe("FORBIDDEN");
        expect(json.error?.message).toContain("X-Forwarded-For");
      } finally {
        process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT = origAllow;
        process.env.APP_ENV = origAppEnv;
      }
    });

    it("strictly rejects sandbox checkout if client connects with remote IP in X-Real-IP even if Host is localhost", async () => {
      const order = await createFreshAuditOrder();
      const origAllow = process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT;
      const origAppEnv = process.env.APP_ENV;

      process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT = "true";
      process.env.APP_ENV = "development";

      try {
        const req = new Request(`http://localhost:3000/api/v1/orders/${order.publicReference}/payment`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Host": "localhost:3000",
            "X-Real-IP": "198.51.100.42", // Public internet IP
          },
          body: JSON.stringify({}),
        });

        const res = await sandboxPaymentPost(req, { params: Promise.resolve({ orderReference: order.publicReference }) });
        expect(res.status).toBe(403);
        const json = await res.json();
        expect(json.error?.code).toBe("FORBIDDEN");
        expect(json.error?.message).toContain("X-Real-IP");
      } finally {
        process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT = origAllow;
        process.env.APP_ENV = origAppEnv;
      }
    });

    it("strictly rejects sandbox checkout if external proxy header (cf-connecting-ip) is present", async () => {
      const order = await createFreshAuditOrder();
      const origAllow = process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT;
      const origAppEnv = process.env.APP_ENV;

      process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT = "true";
      process.env.APP_ENV = "development";

      try {
        const req = new Request(`http://localhost:3000/api/v1/orders/${order.publicReference}/payment`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Host": "localhost:3000",
            "cf-connecting-ip": "198.51.100.99", // Cloudflare proxy header
          },
          body: JSON.stringify({}),
        });

        const res = await sandboxPaymentPost(req, { params: Promise.resolve({ orderReference: order.publicReference }) });
        expect(res.status).toBe(403);
        const json = await res.json();
        expect(json.error?.code).toBe("FORBIDDEN");
        expect(json.error?.message).toContain("cf-connecting-ip");
      } finally {
        process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT = origAllow;
        process.env.APP_ENV = origAppEnv;
      }
    });

    it("strictly rejects sandbox checkout when APP_ENV is unset and NODE_ENV=production (fails closed on unconfigured servers)", async () => {
      const order = await createFreshAuditOrder();
      const origAllow = process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT;
      const origAppEnv = process.env.APP_ENV;
      const origNodeEnv = process.env.NODE_ENV;

      process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT = "true";
      delete process.env.APP_ENV; // Unset APP_ENV
      process.env.NODE_ENV = "production";

      try {
        const req = new Request(`http://localhost:3000/api/v1/orders/${order.publicReference}/payment`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Host": "localhost:3000",
          },
          body: JSON.stringify({}),
        });

        const res = await sandboxPaymentPost(req, { params: Promise.resolve({ orderReference: order.publicReference }) });
        expect(res.status).toBe(403);
        const json = await res.json();
        expect(json.error?.code).toBe("FORBIDDEN");
      } finally {
        process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT = origAllow;
        process.env.APP_ENV = origAppEnv;
        process.env.NODE_ENV = origNodeEnv;
      }
    });

    it("strictly rejects sandbox checkout when NEXT_PUBLIC_APP_URL is set to a public domain", async () => {
      const order = await createFreshAuditOrder();
      const origAllow = process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT;
      const origAppEnv = process.env.APP_ENV;
      const origAppUrl = process.env.NEXT_PUBLIC_APP_URL;

      process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT = "true";
      process.env.APP_ENV = "development";
      process.env.NEXT_PUBLIC_APP_URL = "https://invailix.com"; // Public domain configured

      try {
        const req = new Request(`http://localhost:3000/api/v1/orders/${order.publicReference}/payment`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Host": "localhost:3000",
          },
          body: JSON.stringify({}),
        });

        const res = await sandboxPaymentPost(req, { params: Promise.resolve({ orderReference: order.publicReference }) });
        expect(res.status).toBe(403);
        const json = await res.json();
        expect(json.error?.code).toBe("FORBIDDEN");
        expect(json.error?.message).toContain("Public application URL");
      } finally {
        process.env.ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT = origAllow;
        process.env.APP_ENV = origAppEnv;
        process.env.NEXT_PUBLIC_APP_URL = origAppUrl;
      }
    });
  });
});
