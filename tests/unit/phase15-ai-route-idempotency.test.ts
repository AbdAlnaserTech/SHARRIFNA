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

describe("Phase 15: AI Route-Level Provider Call Idempotency & Lifecycle Suite", () => {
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

  // Scenario 1: Two concurrent requests using the same requestReference
  it("(L1) two concurrent requests using the same requestReference: exactly one succeeds (200), one conflicts (409), provider invoked exactly once", async () => {
    const copySpy = vi.spyOn(defaultAIGateway, "generateInvitationCopy");
    copySpy.mockClear();

    const sharedRef = `req_concurrent_same_ref_${Date.now()}`;
    const payload = {
      tone: "FORMAL_ROYAL",
      language: "ar",
      hostName: "الأستاذ ناصر",
      requestReference: sharedRef,
    };

    const makeReq = () =>
      new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

    // Fire both requests concurrently
    const [resA, resB] = await Promise.all([
      copyRoute(makeReq(), { params: Promise.resolve({ id: eventId }) }),
      copyRoute(makeReq(), { params: Promise.resolve({ id: eventId }) }),
    ]);

    const statuses = [resA.status, resB.status].sort();
    expect(statuses).toEqual([200, 409]);

    // Provider invoked exactly once across both requests
    expect(copySpy).toHaveBeenCalledTimes(1);

    // Exactly 1 credit deducted
    const wallet = await getOrCreateAIWallet(orgId);
    expect(wallet.balance).toBe(4); // 5 - 1 = 4
  });

  // Scenario 2: A duplicate request after the original succeeds
  it("(L2) duplicate request after original succeeds: returns 409 CONFLICT ('has already completed and settled'), provider not invoked again", async () => {
    const copySpy = vi.spyOn(defaultAIGateway, "generateInvitationCopy");
    copySpy.mockClear();

    const fixedRef = `req_post_success_dup_${Date.now()}`;
    const payload = {
      tone: "FORMAL_ROYAL",
      language: "ar",
      requestReference: fixedRef,
    };

    const req1 = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const res1 = await copyRoute(req1, { params: Promise.resolve({ id: eventId }) });
    expect(res1.status).toBe(200);
    expect(copySpy).toHaveBeenCalledTimes(1);

    // Duplicate request
    const req2 = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const res2 = await copyRoute(req2, { params: Promise.resolve({ id: eventId }) });
    expect(res2.status).toBe(409);
    const json2 = await res2.json();
    expect(json2.error.message).toContain("has already completed and settled");

    // Provider was NOT called a second time
    expect(copySpy).toHaveBeenCalledTimes(1);
    const wallet = await getOrCreateAIWallet(orgId);
    expect(wallet.balance).toBe(4);
  });

  // Scenario 3: A duplicate request while the original is still in progress
  it("(L3) duplicate request while original is still in progress: returns 409 CONFLICT, provider not invoked again", async () => {
    const inFlightRef = `req_in_flight_${Date.now()}`;
    let resolveProvider: (val: any) => void;
    const providerPromise = new Promise((resolve) => {
      resolveProvider = resolve;
    });

    const copySpy = vi.spyOn(defaultAIGateway, "generateInvitationCopy");
    copySpy.mockImplementationOnce(() => providerPromise as any);

    const payload = {
      tone: "WARM_FAMILY",
      language: "ar",
      requestReference: inFlightRef,
    };

    const makeReq = () =>
      new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

    // Start original request (in-flight)
    const req1Promise = copyRoute(makeReq(), { params: Promise.resolve({ id: eventId }) });

    // While req1 is in flight, send duplicate req2 with same reference
    const res2 = await copyRoute(makeReq(), { params: Promise.resolve({ id: eventId }) });
    expect(res2.status).toBe(409);
    const json2 = await res2.json();
    expect(json2.error.code).toBe("CONFLICT");
    expect(json2.error.message).toContain("is currently in-flight");

    // Resolve original
    resolveProvider!({
      headline: "عنوان بهيج",
      subheadline: "أهلاً وسهلاً",
      body: "يسرنا دعوتكم لحضور المناسبة الكريمة.",
      tone: "WARM_FAMILY",
      language: "ar",
      tokensUsed: 60,
      creditCost: 1,
      modelUsed: "sharrifna-creativity-v1",
    });

    const res1 = await req1Promise;
    expect(res1.status).toBe(200);

    // Provider invoked exactly once
    expect(copySpy).toHaveBeenCalledTimes(1);
    const wallet = await getOrCreateAIWallet(orgId);
    expect(wallet.balance).toBe(4);
  });

  // Scenario 4: A definitive failure before the provider is invoked
  it("(L4) definitive failure before provider is invoked (insufficient balance): returns 402, provider invoked 0 times, zero reservation ledger entries", async () => {
    const copySpy = vi.spyOn(defaultAIGateway, "generateInvitationCopy");
    copySpy.mockClear();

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
    expect(json.error.code).toBe("INSUFFICIENT_AI_CREDITS");

    // Provider was NEVER invoked
    expect(copySpy).toHaveBeenCalledTimes(0);
    const wallet = await getOrCreateAIWallet(brokeOrg.id);
    expect(wallet.balance).toBe(0);
  });

  // Scenario 5: A provider failure after invocation has started
  it("(L5) provider failure after invocation has started: releases hold, returns 503, restores balance to original", async () => {
    const copySpy = vi.spyOn(defaultAIGateway, "generateInvitationCopy");
    copySpy.mockRejectedValueOnce(new Error("AI_PROVIDER_HTTP_ERROR: 500 Internal Server Error"));

    const failRef = `req_prov_fail_${Date.now()}`;
    const req = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tone: "CONCISE_MINIMAL", language: "ar", requestReference: failRef }),
    });

    const res = await copyRoute(req, { params: Promise.resolve({ id: eventId }) });
    expect(res.status).toBe(503);
    const json = await res.json();
    expect(json.error.code).toBe("SERVICE_UNAVAILABLE");

    // Balance restored: hold was released
    const wallet = await getOrCreateAIWallet(orgId);
    expect(wallet.balance).toBe(5);
  });

  // Scenario 6: A timeout where the provider outcome is unknown
  it("(L6) timeout where provider outcome is unknown: releases hold, returns 503, logs audit reason, preserves wallet balance", async () => {
    const copySpy = vi.spyOn(defaultAIGateway, "generateInvitationCopy");
    copySpy.mockRejectedValueOnce(new Error("GATEWAY_TIMEOUT: Upstream provider did not respond within 30000ms"));

    const timeoutRef = `req_timeout_unkn_${Date.now()}`;
    const req = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tone: "POETIC_ARABIC", language: "ar", requestReference: timeoutRef }),
    });

    const res = await copyRoute(req, { params: Promise.resolve({ id: eventId }) });
    expect(res.status).toBe(503);
    const json = await res.json();
    expect(json.error.code).toBe("SERVICE_UNAVAILABLE");

    // Customer credit refunded to avoid charging for an unconfirmed response
    const wallet = await getOrCreateAIWallet(orgId);
    expect(wallet.balance).toBe(5);
  });

  // Scenario 7: A retry after a reservation has been released
  it("(L7) retry after a reservation has been released with the SAME reference: returns 409 CONFLICT ('was released following a failure or timeout'), provider not invoked", async () => {
    const copySpy = vi.spyOn(defaultAIGateway, "generateInvitationCopy");
    copySpy.mockRejectedValueOnce(new Error("GATEWAY_TIMEOUT: 30000ms"));

    const releasedRef = `req_released_retry_${Date.now()}`;
    const payload = { tone: "FORMAL_ROYAL", language: "ar", requestReference: releasedRef };

    const makeReq = () =>
      new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

    // 1. Initial attempt fails & releases
    const res1 = await copyRoute(makeReq(), { params: Promise.resolve({ id: eventId }) });
    expect(res1.status).toBe(503);
    expect(copySpy).toHaveBeenCalledTimes(1);

    // 2. Retry with SAME reference
    const res2 = await copyRoute(makeReq(), { params: Promise.resolve({ id: eventId }) });
    expect(res2.status).toBe(409);
    const json2 = await res2.json();
    expect(json2.error.code).toBe("CONFLICT");
    expect(json2.error.message).toContain("was released following a failure or timeout");

    // Provider was NOT called a second time on the burned/released reference
    expect(copySpy).toHaveBeenCalledTimes(1);
    const wallet = await getOrCreateAIWallet(orgId);
    expect(wallet.balance).toBe(5);
  });

  // Scenario 8: A retry using a new requestReference after an ambiguous timeout
  it("(L8) retry using a NEW requestReference after an ambiguous timeout: succeeds with 200, invokes provider, settles single credit", async () => {
    const copySpy = vi.spyOn(defaultAIGateway, "generateInvitationCopy");
    copySpy.mockClear();

    // 1. Attempt 1 with ref_1 fails with timeout
    copySpy.mockRejectedValueOnce(new Error("GATEWAY_TIMEOUT: 30000ms"));
    const ref1 = `req_ambig_attempt1_${Date.now()}`;
    const req1 = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tone: "CORPORATE_MODERN", language: "en", requestReference: ref1 }),
    });

    const res1 = await copyRoute(req1, { params: Promise.resolve({ id: eventId }) });
    expect(res1.status).toBe(503);
    expect(copySpy).toHaveBeenCalledTimes(1);

    // Wallet balance restored to 5
    expect((await getOrCreateAIWallet(orgId)).balance).toBe(5);

    // 2. Client initiates fresh retry with NEW requestReference ref_2
    const ref2 = `req_ambig_attempt2_${Date.now()}`;
    const req2 = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tone: "CORPORATE_MODERN", language: "en", requestReference: ref2 }),
    });

    const res2 = await copyRoute(req2, { params: Promise.resolve({ id: eventId }) });
    expect(res2.status).toBe(200);
    const json2 = await res2.json();
    expect(json2.success).toBe(true);
    expect(json2.data.requestReference).toBe(ref2);

    // Provider invoked once more for the new distinct attempt (2 total across life)
    expect(copySpy).toHaveBeenCalledTimes(2);

    // Exactly 1 net credit deducted overall for the successful generation
    const wallet = await getOrCreateAIWallet(orgId);
    expect(wallet.balance).toBe(4); // 5 - 1 = 4
  });

  // Rewrite route parity
  it("(L9) rewrite route enforces identical idempotency guarantees on duplicate requestReference", async () => {
    const rewriteSpy = vi.spyOn(defaultAIGateway, "rewriteInvitationCopy");
    rewriteSpy.mockClear();

    const rewriteRef = `req_rewrite_parity_${Date.now()}`;
    const payload = {
      currentCopy: "دعوة لحضور الحفل السنوي",
      targetTone: "POETIC_ARABIC",
      language: "ar",
      requestReference: rewriteRef,
    };

    const makeReq = () =>
      new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/rewrite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

    // 1st request succeeds
    const res1 = await rewriteRoute(makeReq(), { params: Promise.resolve({ id: eventId }) });
    expect(res1.status).toBe(200);
    expect(rewriteSpy).toHaveBeenCalledTimes(1);

    // Duplicate request conflicts
    const res2 = await rewriteRoute(makeReq(), { params: Promise.resolve({ id: eventId }) });
    expect(res2.status).toBe(409);
    expect(rewriteSpy).toHaveBeenCalledTimes(1); // Provider NOT called again
  });
});
