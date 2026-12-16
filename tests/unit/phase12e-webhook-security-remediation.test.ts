import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";
import crypto from "node:crypto";
import { POST as paymentWebhookRoute } from "../../apps/web/src/app/api/v1/webhooks/payments/[provider]/route";
import { POST as sandboxPaymentRoute } from "../../apps/web/src/app/api/v1/orders/[orderReference]/payment/route";
import { MoyasarPaymentProvider } from "@sharrifna/shared";
import {
  createUser,
  createOrganization,
  createEventDraft,
  publishEvent,
  createTicketType,
  createOrderWithReservation,
  getOrderById,
} from "@sharrifna/database";

describe("Phase 12E: Payment Webhook Security & Invariant Remediation Suite", () => {
  const TEST_WEBHOOK_SECRET = "sec_test_moyasar_wh_987654321";
  let testUser: any;
  let testOrg: any;
  let testEvent: any;
  let testTier: any;

  beforeEach(async () => {
    process.env.MOYASAR_WEBHOOK_SECRET = TEST_WEBHOOK_SECRET;

    const unique = `${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    testUser = await createUser({
      email: `organizer_${unique}@sharrifna.com`,
      fullName: "منظم الفعالية الأمنية",
      password: "StrongPassword123!",
    });

    testOrg = await createOrganization({
      name: `مؤسسة الأمان التجاري ${unique}`,
      userId: testUser.id,
    });

    const draft = await createEventDraft({
      organizationId: testOrg.id,
      name: "مؤتمر المدفوعات الآمنة 2026",
      slug: `secure-payments-conf-${unique}`,
      eventType: "CONFERENCE",
      accessModel: "TICKETED",
      startDateTime: new Date("2026-12-15T09:00:00Z"),
      endDateTime: new Date("2026-12-15T17:00:00Z"),
      capacity: 100,
    });

    testEvent = await publishEvent(draft.id);

    testTier = await createTicketType({
      eventId: testEvent.id,
      name: "تذكرة الحضور العامة (General Admission)",
      priceMinor: 25000, // 250.00 SAR
      currency: "SAR",
      capacity: 50,
      maxPerOrder: 5,
    });
  });

  afterEach(() => {
    delete process.env.MOYASAR_WEBHOOK_SECRET;
  });

  const createWebhookReq = (provider: string, body: any, headers: Record<string, string> = {}) => {
    const rawBody = typeof body === "string" ? body : JSON.stringify(body);
    const reqHeaders: Record<string, string> = {
      "content-type": "application/json",
      ...headers,
    };
    return {
      request: new NextRequest(`http://localhost:3000/api/v1/webhooks/payments/${provider}`, {
        method: "POST",
        headers: reqHeaders,
        body: rawBody,
      }),
      params: Promise.resolve({ provider }),
    };
  };

  // =========================================================================
  // 1. FAIL-CLOSED REJECTION OF SIMULATED/MOCK PROVIDERS (P0 REMEDIATION)
  // =========================================================================
  describe("Fail-Closed Rejection of Prohibited Test Providers", () => {
    it("rejects lowercase 'mock' provider with HTTP 403 Forbidden", async () => {
      const order = await createOrderWithReservation({
        eventId: testEvent.id,
        customerName: "المهاجم الافتراضي",
        customerEmail: "attacker@example.com",
        items: [{ ticketTypeId: testTier.id, quantity: 1 }],
      });

      const { request, params } = createWebhookReq("mock", {
        orderId: order.publicReference,
        status: "SUCCEEDED",
      });

      const res = await paymentWebhookRoute(request, { params });
      expect(res.status).toBe(403);
      const json = await res.json();
      expect(json.code).toBe("TEST_PROVIDER_FORBIDDEN");
      expect(json.error).toContain("TEST_WEBHOOK_PROHIBITED");

      // Verify invariant: Order remains PENDING, 0 tickets issued
      const freshOrder = await getOrderById(order.id);
      expect(freshOrder?.status).toBe("PENDING");
      expect(freshOrder?.tickets).toHaveLength(0);
    });

    it("rejects uppercase 'MOCK' and case-variants (mOcK, Mock)", async () => {
      for (const variant of ["MOCK", "Mock", "mOcK"]) {
        const { request, params } = createWebhookReq(variant, {
          orderId: "ord_fake_attempt",
          status: "SUCCEEDED",
        });

        const res = await paymentWebhookRoute(request, { params });
        expect(res.status).toBe(403);
        const json = await res.json();
        expect(json.code).toBe("TEST_PROVIDER_FORBIDDEN");
      }
    });

    it("rejects simulated test aliases (sandbox, simulated, test, dev, fake)", async () => {
      const aliases = ["sandbox", "simulated", "test", "dev", "fake", "testing", "local"];
      for (const alias of aliases) {
        const { request, params } = createWebhookReq(alias, {
          orderId: "ord_fake_attempt",
          status: "SUCCEEDED",
        });

        const res = await paymentWebhookRoute(request, { params });
        expect(res.status).toBe(403);
        const json = await res.json();
        expect(json.code).toBe("TEST_PROVIDER_FORBIDDEN");
      }
    });

    it("rejects unknown/unsupported commercial providers with HTTP 400 Bad Request", async () => {
      const unsupported = ["stripe", "paypal", "hyperpay", "adyen", "unknown_gateway"];
      for (const prov of unsupported) {
        const { request, params } = createWebhookReq(prov, {
          orderId: "ord_fake_attempt",
          status: "SUCCEEDED",
        });

        const res = await paymentWebhookRoute(request, { params });
        expect(res.status).toBe(400);
        const json = await res.json();
        expect(json.code).toBe("UNSUPPORTED_PROVIDER");
      }
    });
  });

  // =========================================================================
  // 2. AUTHENTIC MOYASAR WEBHOOK VERIFICATION & INVARIANTS
  // =========================================================================
  describe("Authentic Moyasar Webhook Verification & Cryptographic Invariants", () => {
    it("rejects Moyasar webhook when secret token is missing or incorrect with HTTP 401", async () => {
      const order = await createOrderWithReservation({
        eventId: testEvent.id,
        customerName: "سعود القحطاني",
        customerEmail: "saud@example.com",
        items: [{ ticketTypeId: testTier.id, quantity: 1 }],
      });

      // Missing secret_token in envelope
      const req1 = createWebhookReq("moyasar", {
        id: `evt_unauth_${Date.now()}`,
        type: "payment_paid",
        created_at: new Date().toISOString(),
        live: false,
        data: {
          id: `pay_${Date.now()}`,
          status: "paid",
          amount: order.totalMinor,
          currency: "SAR",
          metadata: { orderId: order.publicReference },
        },
      });

      const res1 = await paymentWebhookRoute(req1.request, { params: req1.params });
      expect(res1.status).toBe(401);
      const json1 = await res1.json();
      expect(json1.code).toBe("INVALID_SECRET_TOKEN");

      // Wrong secret_token in envelope
      const req2 = createWebhookReq("moyasar", {
        id: `evt_unauth_${Date.now()}`,
        type: "payment_paid",
        secret_token: "wrong_secret_token",
        created_at: new Date().toISOString(),
        live: false,
        data: {
          id: `pay_${Date.now()}`,
          status: "paid",
          amount: order.totalMinor,
          currency: "SAR",
          metadata: { orderId: order.publicReference },
        },
      });

      const res2 = await paymentWebhookRoute(req2.request, { params: req2.params });
      expect(res2.status).toBe(401);
      const json2 = await res2.json();
      expect(json2.code).toBe("INVALID_SECRET_TOKEN");

      // Verify invariant: Order remains PENDING, 0 tickets issued
      const freshOrder = await getOrderById(order.id);
      expect(freshOrder?.status).toBe("PENDING");
      expect(freshOrder?.tickets).toHaveLength(0);
    });

    it("verifies Moyasar webhook successfully with valid secret_token in payload envelope", async () => {
      const order = await createOrderWithReservation({
        eventId: testEvent.id,
        customerName: "د. ريم التميمي",
        customerEmail: "reem@example.com",
        items: [{ ticketTypeId: testTier.id, quantity: 1 }],
      });

      const paymentId = `pay_auth_${Date.now()}`;
      MoyasarPaymentProvider.setMockAuthoritativePayment(paymentId, {
        amount: order.totalMinor,
        currency: "SAR",
        status: "paid",
        orderId: order.publicReference,
        live: false,
      });

      const payload = {
        id: `evt_paid_${Date.now()}`,
        type: "payment_paid",
        created_at: new Date().toISOString(),
        secret_token: TEST_WEBHOOK_SECRET,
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

      const req = createWebhookReq("moyasar", payload);

      const res = await paymentWebhookRoute(req.request, { params: req.params });
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.status).toBe("PAID");
      expect(json.tickets).toHaveLength(1);

      // Verify DB persistence
      const freshOrder = await getOrderById(order.id);
      expect(freshOrder?.status).toBe("PAID");
      expect(freshOrder?.tickets).toHaveLength(1);
    });

    it("rejects Moyasar webhook if amount does not match order total (underpayment prevention)", async () => {
      const order = await createOrderWithReservation({
        eventId: testEvent.id,
        customerName: "خالد الحربي",
        customerEmail: "khaled@example.com",
        items: [{ ticketTypeId: testTier.id, quantity: 2 }], // 2 * 250 SAR + fees
      });

      const paymentId = `pay_under_${Date.now()}`;
      MoyasarPaymentProvider.setMockAuthoritativePayment(paymentId, {
        amount: 100, // 1 SAR
        currency: "SAR",
        status: "paid",
        orderId: order.publicReference,
        live: false,
      });

      // Attacker attempts to pay only 100 Halalas (1 SAR) instead of full totalMinor
      const req = createWebhookReq("moyasar", {
        id: `evt_underpay_${Date.now()}`,
        type: "payment_paid",
        created_at: new Date().toISOString(),
        secret_token: TEST_WEBHOOK_SECRET,
        account_name: "INVAILIX",
        live: false,
        data: {
          id: paymentId,
          status: "paid",
          amount: 100, // 1 SAR
          currency: "SAR",
          metadata: { orderId: order.publicReference },
        },
      });

      const res = await paymentWebhookRoute(req.request, { params: req.params });
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.code).toBe("AMOUNT_MISMATCH");

      // Verify invariant: Order remains PENDING
      const freshOrder = await getOrderById(order.id);
      expect(freshOrder?.status).toBe("PENDING");
      expect(freshOrder?.tickets).toHaveLength(0);
    });

    it("rejects Moyasar webhook if currency does not match order currency", async () => {
      const order = await createOrderWithReservation({
        eventId: testEvent.id,
        customerName: "فاطمة النعيمي",
        customerEmail: "fatima@example.com",
        items: [{ ticketTypeId: testTier.id, quantity: 1 }],
      });

      const paymentId = `pay_curr_${Date.now()}`;
      MoyasarPaymentProvider.setMockAuthoritativePayment(paymentId, {
        amount: order.totalMinor,
        currency: "USD",
        status: "paid",
        orderId: order.publicReference,
        live: false,
      });

      const req = createWebhookReq("moyasar", {
        id: `evt_curr_${Date.now()}`,
        type: "payment_paid",
        created_at: new Date().toISOString(),
        secret_token: TEST_WEBHOOK_SECRET,
        account_name: "INVAILIX",
        live: false,
        data: {
          id: paymentId,
          status: "paid",
          amount: order.totalMinor,
          currency: "USD", // Mismatched currency
          metadata: { orderId: order.publicReference },
        },
      });

      const res = await paymentWebhookRoute(req.request, { params: req.params });
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.code).toBe("CURRENCY_MISMATCH");
    });

    it("handles Moyasar duplicate webhook deliveries idempotently without duplicate tickets", async () => {
      const order = await createOrderWithReservation({
        eventId: testEvent.id,
        customerName: "نورة الدوسري",
        customerEmail: "noura@example.com",
        items: [{ ticketTypeId: testTier.id, quantity: 1 }],
      });

      const paymentId = `pay_dedupe_${Date.now()}`;
      MoyasarPaymentProvider.setMockAuthoritativePayment(paymentId, {
        amount: order.totalMinor,
        currency: "SAR",
        status: "paid",
        orderId: order.publicReference,
        live: false,
      });

      const eventId = `evt_dedupe_${Date.now()}`;
      const payload = {
        id: eventId,
        type: "payment_paid",
        created_at: new Date().toISOString(),
        secret_token: TEST_WEBHOOK_SECRET,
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

      // 1st delivery
      const req1 = createWebhookReq("moyasar", payload);
      const res1 = await paymentWebhookRoute(req1.request, { params: req1.params });
      expect(res1.status).toBe(200);
      const json1 = await res1.json();
      expect(json1.status).toBe("PAID");

      const freshOrderAfterFirst = await getOrderById(order.id);
      expect(freshOrderAfterFirst?.tickets).toHaveLength(1);

      // 2nd delivery (duplicate webhook replay)
      const req2 = createWebhookReq("moyasar", payload);
      const res2 = await paymentWebhookRoute(req2.request, { params: req2.params });
      expect(res2.status).toBe(200);
      const json2 = await res2.json();
      expect(json2.duplicate).toBe(true);

      // Confirm strictly 1 ticket in database (no duplicates)
      const freshOrderAfterSecond = await getOrderById(order.id);
      expect(freshOrderAfterSecond?.tickets).toHaveLength(1);
    });
  });

  // =========================================================================
  // 3. PRESERVE LOCAL OWNER DEMO SANDBOX CHECKOUT ISOLATION
  // =========================================================================
  describe("Preserve Local Owner Demo Sandbox Checkout Isolation", () => {
    it("allows simulated checkout via loopback sandbox endpoint for local owner demo", async () => {
      process.env.ALLOW_SANDBOX_CHECKOUT = "true";

      const order = await createOrderWithReservation({
        eventId: testEvent.id,
        customerName: "مالك النظام (تجربة محلية)",
        customerEmail: "owner.demo@sharrifna.local",
        items: [{ ticketTypeId: testTier.id, quantity: 1 }],
      });

      const sandboxReq = new NextRequest(
        `http://localhost:3000/api/v1/orders/${order.publicReference}/payment`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            host: "localhost:3000",
          },
          body: JSON.stringify({}),
        }
      );

      const res = await sandboxPaymentRoute(sandboxReq, {
        params: Promise.resolve({ orderReference: order.publicReference }),
      });

      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(json.data.isSimulation).toBe(true);
      expect(json.data.order.status).toBe("PAID");
      expect(json.data.tickets).toHaveLength(1);
    });
  });
});
