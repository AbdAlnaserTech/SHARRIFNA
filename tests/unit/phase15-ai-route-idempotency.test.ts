import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST as copyRoute } from "../../apps/web/src/app/api/v1/events/[id]/ai/invitation-copy/route";
import { POST as rewriteRoute } from "../../apps/web/src/app/api/v1/events/[id]/ai/rewrite/route";
import {
  createUser,
  createOrganization,
  createEventDraft,
  createSessionToken,
  addAICredits,
  getOrCreateAIWallet,
} from "@sharrifna/database";
import { defaultAIGateway } from "@sharrifna/shared";

let currentSessionToken = "";

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (name === "sharrifna_session" ? { value: currentSessionToken } : undefined),
  }),
}));

describe("Phase 15: AI Route-Level Provider Call Idempotency Suite", () => {
  let userId: string;
  let orgId: string;
  let eventId: string;

  beforeEach(async () => {
    const user = await createUser({
      email: `route-ai-${Date.now()}-${Math.random().toString(36).substring(2, 6)}@example.com`,
      password: "Password123!",
      fullName: "Route AI Test User",
    });
    userId = user.id;

    const org = await createOrganization({
      name: `Route AI Org ${Date.now()}`,
      slug: `route-ai-org-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId: userId,
    });
    orgId = org.id;

    const event = await createEventDraft({
      organizationId: orgId,
      createdById: userId,
      name: "Idempotency Test Gala",
      slug: `idem-gala-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      eventType: "PRIVATE_WEDDING",
      accessModel: "PRIVATE_INVITATION",
      startDateTime: new Date(Date.now() + 86400000),
      endDateTime: new Date(Date.now() + 172800000),
    });
    eventId = event.id;

    currentSessionToken = createSessionToken(userId, orgId, "OWNER");
    await addAICredits(orgId, 5, "ROUTE_TEST_INIT_5");
  });

  it("prevents duplicate AI provider call when the same requestReference is submitted to invitation-copy route", async () => {
    const copySpy = vi.spyOn(defaultAIGateway, "generateInvitationCopy");
    copySpy.mockClear();

    const fixedRef = `req_fixed_copy_${Date.now()}`;
    const payload = {
      tone: "FORMAL_ROYAL",
      language: "ar",
      hostName: "الأستاذ ناصر",
      requestReference: fixedRef,
    };

    // First request: Must succeed and invoke provider exactly once
    const req1 = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const res1 = await copyRoute(req1, { params: Promise.resolve({ id: eventId }) });
    expect(res1.status).toBe(200);
    const json1 = await res1.json();
    expect(json1.success).toBe(true);
    expect(json1.data.requestReference).toBe(fixedRef);
    expect(copySpy).toHaveBeenCalledTimes(1);

    const walletAfterFirst = await getOrCreateAIWallet(orgId);
    expect(walletAfterFirst.balance).toBe(4); // 5 - 1 = 4

    // Second request with IDENTICAL requestReference: Must be blocked at route idempotency gate
    const req2 = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const res2 = await copyRoute(req2, { params: Promise.resolve({ id: eventId }) });
    expect(res2.status).toBe(409);
    const json2 = await res2.json();
    expect(json2.success).toBe(false);
    expect(json2.error.code).toBe("CONFLICT");

    // CRITICAL: Paid provider was NOT called a second time!
    expect(copySpy).toHaveBeenCalledTimes(1);

    // CRITICAL: Customer credits were NOT deducted twice!
    const walletAfterSecond = await getOrCreateAIWallet(orgId);
    expect(walletAfterSecond.balance).toBe(4);
  });

  it("prevents duplicate AI provider call when the same requestReference is submitted to rewrite route", async () => {
    const rewriteSpy = vi.spyOn(defaultAIGateway, "rewriteInvitationCopy");
    rewriteSpy.mockClear();

    const fixedRef = `req_fixed_rewrite_${Date.now()}`;
    const payload = {
      currentCopy: "دعوة لحضور الحفل السنوي",
      targetTone: "POETIC_ARABIC",
      language: "ar",
      requestReference: fixedRef,
    };

    // First request: Must succeed and invoke provider
    const req1 = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/rewrite`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const res1 = await rewriteRoute(req1, { params: Promise.resolve({ id: eventId }) });
    expect(res1.status).toBe(200);
    const json1 = await res1.json();
    expect(json1.success).toBe(true);
    expect(rewriteSpy).toHaveBeenCalledTimes(1);

    const walletAfterFirst = await getOrCreateAIWallet(orgId);
    expect(walletAfterFirst.balance).toBe(4);

    // Second request with IDENTICAL requestReference: Must be rejected with 409 Conflict
    const req2 = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/rewrite`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const res2 = await rewriteRoute(req2, { params: Promise.resolve({ id: eventId }) });
    expect(res2.status).toBe(409);
    const json2 = await res2.json();
    expect(json2.success).toBe(false);
    expect(json2.error.code).toBe("CONFLICT");

    // Paid provider was NOT called a second time
    expect(rewriteSpy).toHaveBeenCalledTimes(1);

    // Customer balance untouched
    const walletAfterSecond = await getOrCreateAIWallet(orgId);
    expect(walletAfterSecond.balance).toBe(4);
  });

  it("handles provider timeout / failure gracefully: releases hold without customer debit, logs reason, and blocks unbudgeted retry", async () => {
    const copySpy = vi.spyOn(defaultAIGateway, "generateInvitationCopy");
    copySpy.mockRejectedValueOnce(new Error("GATEWAY_TIMEOUT: 30000ms upstream exceeded"));

    const timeoutRef = `req_timeout_route_${Date.now()}`;
    const payload = {
      tone: "CORPORATE_MODERN",
      language: "en",
      requestReference: timeoutRef,
    };

    const req1 = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const res1 = await copyRoute(req1, { params: Promise.resolve({ id: eventId }) });
    expect(res1.status).toBe(503);
    const json1 = await res1.json();
    expect(json1.success).toBe(false);
    expect(json1.error.code).toBe("SERVICE_UNAVAILABLE");

    // Balance restored: hold was released
    const walletAfterFailure = await getOrCreateAIWallet(orgId);
    expect(walletAfterFailure.balance).toBe(5);

    // If a repeated call arrives with the same reference after release,
    // the system recognizes the reference as already processed/reserved and rejects with 409
    const req2 = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const res2 = await copyRoute(req2, { params: Promise.resolve({ id: eventId }) });
    expect(res2.status).toBe(409);
    expect(copySpy).toHaveBeenCalledTimes(1); // Provider NOT called again on duplicate reference
  });

  it("blocks provider invocation when wallet balance is insufficient (0 credits)", async () => {
    const copySpy = vi.spyOn(defaultAIGateway, "generateInvitationCopy");
    copySpy.mockClear();

    // Create broke org with 0 credits
    const brokeOrg = await createOrganization({
      name: `Broke Org ${Date.now()}`,
      slug: `broke-org-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId: userId,
    });
    const brokeToken = createSessionToken(userId, brokeOrg.id, "OWNER");
    currentSessionToken = brokeToken;

    const brokeEvent = await createEventDraft({
      organizationId: brokeOrg.id,
      createdById: userId,
      name: "Broke Gala",
    });

    const req = new Request(`http://localhost:3000/api/v1/events/${brokeEvent.id}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tone: "WARM_FAMILY", language: "ar" }),
    });

    const res = await copyRoute(req, { params: Promise.resolve({ id: brokeEvent.id }) });
    expect(res.status).toBe(402);
    const json = await res.json();
    expect(json.success).toBe(false);
    expect(json.error.code).toBe("INSUFFICIENT_AI_CREDITS");

    // Provider was NEVER invoked
    expect(copySpy).toHaveBeenCalledTimes(0);
  });
});
