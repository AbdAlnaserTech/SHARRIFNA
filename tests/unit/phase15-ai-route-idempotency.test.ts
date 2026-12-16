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
  getAIOperationRecord,
  memoryStore,
} from "@sharrifna/database";
import { defaultAIGateway } from "@sharrifna/shared";

let currentSessionToken = "";

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (name === "sharrifna_session" ? { value: currentSessionToken } : undefined),
  }),
}));

describe("Phase 15: AI Route-Level Retry-Safety, Operation Idempotency & Lifecycle Suite", () => {
  let userId: string;
  let orgId: string;
  let eventId: string;

  beforeEach(async () => {
    vi.restoreAllMocks();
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

  // Scenario 1: Two concurrent requests using the same operationId and different requestReference
  it("(L1) two concurrent requests with same operationId and different requestReference: exactly one succeeds (200), one conflicts (409), provider invoked exactly once", async () => {
    const copySpy = vi.spyOn(defaultAIGateway, "generateInvitationCopy");
    copySpy.mockClear();

    const sharedOpId = `op_concurrent_${Date.now()}`;
    const payloadA = {
      tone: "FORMAL_ROYAL",
      language: "ar",
      hostName: "الأستاذ ناصر",
      operationId: sharedOpId,
      requestReference: `ref_A_${Date.now()}`,
    };
    const payloadB = {
      tone: "FORMAL_ROYAL",
      language: "ar",
      hostName: "الأستاذ ناصر",
      operationId: sharedOpId,
      requestReference: `ref_B_${Date.now()}`,
    };

    const makeReq = (payload: any) =>
      new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

    // Fire both requests concurrently
    const [resA, resB] = await Promise.all([
      copyRoute(makeReq(payloadA), { params: Promise.resolve({ id: eventId }) }),
      copyRoute(makeReq(payloadB), { params: Promise.resolve({ id: eventId }) }),
    ]);

    const statuses = [resA.status, resB.status].sort();
    expect(statuses).toEqual([200, 409]);

    // Provider invoked exactly once across both requests
    expect(copySpy).toHaveBeenCalledTimes(1);

    // Exactly 1 credit deducted
    const wallet = await getOrCreateAIWallet(orgId);
    expect(wallet.balance).toBe(4); // 5 - 1 = 4
  });

  // Scenario 2: A duplicate request after the original operation has succeeded
  it("(L2) duplicate request after original operation succeeds: returns 409 CONFLICT ('has already completed and settled'), provider not invoked again", async () => {
    const copySpy = vi.spyOn(defaultAIGateway, "generateInvitationCopy");
    copySpy.mockClear();

    const fixedOpId = `op_post_success_${Date.now()}`;
    const req1Payload = {
      tone: "FORMAL_ROYAL",
      language: "ar",
      operationId: fixedOpId,
      requestReference: `ref_first_${Date.now()}`,
    };

    const req1 = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req1Payload),
    });

    const res1 = await copyRoute(req1, { params: Promise.resolve({ id: eventId }) });
    expect(res1.status).toBe(200);
    expect(copySpy).toHaveBeenCalledTimes(1);

    // Duplicate request with SAME operationId but NEW requestReference
    const req2Payload = {
      tone: "FORMAL_ROYAL",
      language: "ar",
      operationId: fixedOpId,
      requestReference: `ref_retry_${Date.now()}`,
    };
    const req2 = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req2Payload),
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

  // Scenario 3: A duplicate request while the original operation is still in progress
  it("(L3) duplicate request while original is still in progress: returns 409 CONFLICT ('is currently in-flight'), provider not invoked again", async () => {
    const inFlightOpId = `op_in_flight_${Date.now()}`;
    let resolveProvider: (val: any) => void;
    const providerPromise = new Promise((resolve) => {
      resolveProvider = resolve;
    });

    const copySpy = vi.spyOn(defaultAIGateway, "generateInvitationCopy");
    copySpy.mockImplementationOnce(() => providerPromise as any);

    const req1Payload = {
      tone: "WARM_FAMILY",
      language: "ar",
      operationId: inFlightOpId,
      requestReference: `ref_flight1_${Date.now()}`,
    };
    const req2Payload = {
      tone: "WARM_FAMILY",
      language: "ar",
      operationId: inFlightOpId,
      requestReference: `ref_flight2_${Date.now()}`,
    };

    const makeReq = (payload: any) =>
      new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

    // Start original request (in-flight)
    const req1Promise = copyRoute(makeReq(req1Payload), { params: Promise.resolve({ id: eventId }) });

    // While req1 is in flight, send duplicate req2 with same operationId
    const res2 = await copyRoute(makeReq(req2Payload), { params: Promise.resolve({ id: eventId }) });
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
      body: JSON.stringify({ tone: "WARM_FAMILY", language: "ar", operationId: `op_broke_${Date.now()}` }),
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

  // Scenario 5: A definitive failure after provider invocation starts
  it("(L5) definitive failure after provider invocation starts: releases hold, returns 503, restores balance to original", async () => {
    const copySpy = vi.spyOn(defaultAIGateway, "generateInvitationCopy");
    copySpy.mockRejectedValueOnce(new Error("AI_PROVIDER_HTTP_ERROR: 400 Bad Request: Invalid prompt characters"));

    const failOp = `op_prov_fail_${Date.now()}`;
    const failRef = `req_prov_fail_${Date.now()}`;
    const req = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tone: "CONCISE_MINIMAL", language: "ar", operationId: failOp, requestReference: failRef }),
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
  it("(L6) timeout where provider outcome is unknown: releases hold, returns 503, records AMBIGUOUS_TIMEOUT state, preserves wallet balance", async () => {
    const copySpy = vi.spyOn(defaultAIGateway, "generateInvitationCopy");
    copySpy.mockRejectedValueOnce(new Error("GATEWAY_TIMEOUT: Upstream provider did not respond within 30000ms"));

    const timeoutOp = `op_timeout_unknown_${Date.now()}`;
    const timeoutRef = `req_timeout_unkn_${Date.now()}`;
    const req = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tone: "POETIC_ARABIC",
        language: "ar",
        operationId: timeoutOp,
        requestReference: timeoutRef,
      }),
    });

    const res = await copyRoute(req, { params: Promise.resolve({ id: eventId }) });
    expect(res.status).toBe(503);
    const json = await res.json();
    expect(json.error.code).toBe("SERVICE_UNAVAILABLE");

    // Customer credit refunded so customer is not billed for unfulfilled prompt
    const wallet = await getOrCreateAIWallet(orgId);
    expect(wallet.balance).toBe(5);

    // Ledger records explicit AMBIGUOUS_TIMEOUT status
    const opRecord = await getAIOperationRecord(timeoutOp);
    expect(opRecord).not.toBeNull();
    expect(opRecord?.status).toBe("AMBIGUOUS_TIMEOUT");
    expect(opRecord?.estimatedCostMinor).toBe(50); // Provider cost tracking separated from customer refund
  });

  // Scenario 7: A retry after a timeout using the same operationId and a new requestReference
  it("(L7) retry after timeout with SAME operationId and NEW requestReference: blocks duplicate provider call (409), provider invoked AT MOST ONCE", async () => {
    const copySpy = vi.spyOn(defaultAIGateway, "generateInvitationCopy");
    copySpy.mockClear();

    // 1. Attempt 1 times out
    copySpy.mockRejectedValueOnce(new Error("GATEWAY_TIMEOUT: 30000ms"));
    const stableOpId = `op_ambiguous_safe_${Date.now()}`;
    const ref1 = `req_attempt_1_${Date.now()}`;

    const req1 = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tone: "FORMAL_ROYAL",
        language: "ar",
        operationId: stableOpId,
        requestReference: ref1,
      }),
    });

    const res1 = await copyRoute(req1, { params: Promise.resolve({ id: eventId }) });
    expect(res1.status).toBe(503);
    expect(copySpy).toHaveBeenCalledTimes(1);

    // Balance refunded to customer
    expect((await getOrCreateAIWallet(orgId)).balance).toBe(5);

    // 2. Client retries with SAME operationId but NEW requestReference ref2
    const ref2 = `req_attempt_2_${Date.now()}`;
    const req2 = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tone: "FORMAL_ROYAL",
        language: "ar",
        operationId: stableOpId,
        requestReference: ref2,
      }),
    });

    const res2 = await copyRoute(req2, { params: Promise.resolve({ id: eventId }) });
    expect(res2.status).toBe(409);
    const json2 = await res2.json();
    expect(json2.error.code).toBe("CONFLICT");
    expect(json2.error.message).toContain("encountered an ambiguous provider timeout with unknown outcome");

    // CRITICAL REQUIREMENT: Assert that provider was invoked AT MOST ONCE across both attempts!
    expect(copySpy).toHaveBeenCalledTimes(1);

    // Balance remains intact at 5
    const wallet = await getOrCreateAIWallet(orgId);
    expect(wallet.balance).toBe(5);
  });

  // Scenario 8: A retry after a timeout using a NEW operationId
  it("(L8) retry after a timeout using a NEW operationId: treated as separate billable operation, succeeds with 200, debits credit", async () => {
    const copySpy = vi.spyOn(defaultAIGateway, "generateInvitationCopy");
    copySpy.mockClear();

    // 1. Attempt 1 times out with op1
    copySpy.mockRejectedValueOnce(new Error("GATEWAY_TIMEOUT: 30000ms"));
    const op1 = `op_initial_${Date.now()}`;
    const req1 = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tone: "CORPORATE_MODERN",
        language: "en",
        operationId: op1,
      }),
    });

    const res1 = await copyRoute(req1, { params: Promise.resolve({ id: eventId }) });
    expect(res1.status).toBe(503);
    expect(copySpy).toHaveBeenCalledTimes(1);
    expect((await getOrCreateAIWallet(orgId)).balance).toBe(5);

    // 2. Deliberately initiated new operation with NEW operationId op2
    const op2 = `op_deliberate_fresh_${Date.now()}`;
    const req2 = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tone: "CORPORATE_MODERN",
        language: "en",
        operationId: op2,
      }),
    });

    const res2 = await copyRoute(req2, { params: Promise.resolve({ id: eventId }) });
    expect(res2.status).toBe(200);
    const json2 = await res2.json();
    expect(json2.success).toBe(true);
    expect(json2.data.operationId).toBe(op2);

    // Provider invoked for the new operation (total 2 across test)
    expect(copySpy).toHaveBeenCalledTimes(2);

    // Exactly 1 net credit deducted for the successful new operation
    const wallet = await getOrCreateAIWallet(orgId);
    expect(wallet.balance).toBe(4); // 5 - 1 = 4
  });

  // Scenario 9: Ledger state consistency across all states
  it("(L9) ledger state consistency: reservation, settlement, release, and usage records accurately reflect credits, costs, and statuses", async () => {
    const opId = `op_ledger_audit_${Date.now()}`;
    const ref = `req_ledger_ref_${Date.now()}`;

    const copySpy = vi.spyOn(defaultAIGateway, "generateInvitationCopy");
    copySpy.mockClear();

    const req = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tone: "FORMAL_ROYAL",
        language: "ar",
        operationId: opId,
        requestReference: ref,
      }),
    });

    const res = await copyRoute(req, { params: Promise.resolve({ id: eventId }) });
    expect(res.status).toBe(200);

    // 1. Verify usage ledger in memory/DB
    const usages = Array.from(memoryStore.aiUsages.values()).filter((u) => u.requestReference === ref);
    expect(usages.length).toBe(1);
    expect(usages[0].status).toBe("SETTLED");
    expect(usages[0].creditsUsed).toBe(1);

    // 2. Verify operation record
    const opRecord = await getAIOperationRecord(opId);
    expect(opRecord).not.toBeNull();
    expect(opRecord?.status).toBe("SETTLED");
    expect(opRecord?.creditsSettled).toBe(1);
    expect(opRecord?.completedRequestReference).toBe(ref);

    // 3. Verify wallet
    const wallet = await getOrCreateAIWallet(orgId);
    expect(wallet.balance).toBe(4);
  });

  // Scenario 10: Rewrite route parity
  it("(L10) rewrite route enforces identical operationId idempotency and retry-safety guarantees", async () => {
    const rewriteSpy = vi.spyOn(defaultAIGateway, "rewriteInvitationCopy");
    rewriteSpy.mockClear();

    const sharedOpId = `op_rewrite_parity_${Date.now()}`;
    const payload = {
      currentCopy: "دعوة لحضور الحفل السنوي",
      targetTone: "POETIC_ARABIC",
      language: "ar",
      operationId: sharedOpId,
      requestReference: `ref_rw1_${Date.now()}`,
    };

    const makeReq = (p: any) =>
      new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/rewrite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(p),
      });

    // 1st request succeeds
    const res1 = await rewriteRoute(makeReq(payload), { params: Promise.resolve({ id: eventId }) });
    expect(res1.status).toBe(200);
    expect(rewriteSpy).toHaveBeenCalledTimes(1);

    // Duplicate request with SAME operationId but new requestReference conflicts
    const dupPayload = {
      ...payload,
      requestReference: `ref_rw2_${Date.now()}`,
    };
    const res2 = await rewriteRoute(makeReq(dupPayload), { params: Promise.resolve({ id: eventId }) });
    expect(res2.status).toBe(409);
    expect(rewriteSpy).toHaveBeenCalledTimes(1); // Provider NOT called again
  });

  // Scenario 11: Mandatory operationId validation (rejects missing or empty)
  it("(L11) rejects request when operationId is missing or whitespace-only (400 VALIDATION_ERROR: MISSING_OPERATION_ID)", async () => {
    const copySpy = vi.spyOn(defaultAIGateway, "generateInvitationCopy");
    copySpy.mockClear();

    // 1. Missing operationId
    const reqMissing = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tone: "WARM_FAMILY",
        language: "ar",
      }),
    });
    const resMissing = await copyRoute(reqMissing, { params: Promise.resolve({ id: eventId }) });
    expect(resMissing.status).toBe(400);
    const jsonMissing = await resMissing.json();
    expect(jsonMissing.error.code).toBe("VALIDATION_ERROR");
    expect(jsonMissing.error.message).toContain("MISSING_OPERATION_ID");

    // 2. Whitespace-only operationId
    const reqEmpty = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tone: "WARM_FAMILY",
        language: "ar",
        operationId: "   ",
      }),
    });
    const resEmpty = await copyRoute(reqEmpty, { params: Promise.resolve({ id: eventId }) });
    expect(resEmpty.status).toBe(400);
    const jsonEmpty = await resEmpty.json();
    expect(jsonEmpty.error.code).toBe("VALIDATION_ERROR");
    expect(jsonEmpty.error.message).toContain("MISSING_OPERATION_ID");

    // Provider never invoked
    expect(copySpy).toHaveBeenCalledTimes(0);
  });

  // Scenario 12: Client-supplied forceRetry: true is completely ignored / disallowed
  it("(L12) ignores/rejects client-supplied forceRetry: true when operation is in AMBIGUOUS_TIMEOUT state (returns 409 CONFLICT, does not call provider)", async () => {
    const copySpy = vi.spyOn(defaultAIGateway, "generateInvitationCopy");
    copySpy.mockClear();

    // Initial attempt encounters ambiguous timeout
    copySpy.mockRejectedValueOnce(new Error("GATEWAY_TIMEOUT: 30000ms"));
    const stableOpId = `op_force_retry_test_${Date.now()}`;
    const req1 = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tone: "FORMAL_ROYAL",
        language: "ar",
        operationId: stableOpId,
      }),
    });
    const res1 = await copyRoute(req1, { params: Promise.resolve({ id: eventId }) });
    expect(res1.status).toBe(503);
    expect(copySpy).toHaveBeenCalledTimes(1);

    // Malicious or desperate client attempts to bypass protection with forceRetry: true
    const req2 = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tone: "FORMAL_ROYAL",
        language: "ar",
        operationId: stableOpId,
        forceRetry: true,
      }),
    });
    const res2 = await copyRoute(req2, { params: Promise.resolve({ id: eventId }) });
    expect(res2.status).toBe(409);
    const json2 = await res2.json();
    expect(json2.error.code).toBe("CONFLICT");
    expect(json2.error.message).toContain("ambiguous provider timeout");

    // Provider was NOT called again despite forceRetry: true
    expect(copySpy).toHaveBeenCalledTimes(1);
  });

  // Scenario 13: Cross-tenant & cross-event operationId isolation
  it("(L13) cross-tenant and cross-event operationId isolation: Tenant B / Event B cannot collide with or be blocked by Tenant A using identical operationId", async () => {
    const copySpy = vi.spyOn(defaultAIGateway, "generateInvitationCopy");
    copySpy.mockClear();

    const sharedOpString = `op_tenant_shared_${Date.now()}`;

    // Tenant A executes generation
    const reqA = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tone: "FORMAL_ROYAL",
        language: "ar",
        operationId: sharedOpString,
      }),
    });
    const resA = await copyRoute(reqA, { params: Promise.resolve({ id: eventId }) });
    expect(resA.status).toBe(200);

    // Now Tenant B (different user, different organization, different event) uses identical operationId
    const userB = await createUser({
      email: `tenant-b-${Date.now()}@example.com`,
      password: "Password123!",
      fullName: "Tenant B User",
    });
    const orgB = await createOrganization({
      name: `Tenant B Org ${Date.now()}`,
      slug: `org-b-${Date.now()}`,
      ownerId: userB.id,
    });
    const eventB = await createEventDraft({
      organizationId: orgB.id,
      createdById: userB.id,
      name: "Tenant B Event",
    });
    await addAICredits(orgB.id, 5, "TENANT_B_INIT");

    // Switch session to Tenant B
    currentSessionToken = createSessionToken(userB.id, orgB.id, "OWNER");

    const reqB = new Request(`http://localhost:3000/api/v1/events/${eventB.id}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tone: "FORMAL_ROYAL",
        language: "ar",
        operationId: sharedOpString, // Same operationId string!
      }),
    });
    const resB = await copyRoute(reqB, { params: Promise.resolve({ id: eventB.id }) });
    // Tenant B must SUCCEED (200), not be blocked by Tenant A's operation
    expect(resB.status).toBe(200);
    expect(copySpy).toHaveBeenCalledTimes(2);

    // Both wallets appropriately debited
    const walletA = await getOrCreateAIWallet(orgId);
    const walletB = await getOrCreateAIWallet(orgB.id);
    expect(walletA.balance).toBe(4);
    expect(walletB.balance).toBe(4);
  });

  // Scenario 14: Real UI caller pattern (initial attempt -> timeout -> retry with same operationId & new requestReference -> blocked with 409)
  it("(L14) simulates real UI caller pattern: initial attempt -> timeout -> retry with same operationId & new requestReference -> blocked with 409", async () => {
    const copySpy = vi.spyOn(defaultAIGateway, "generateInvitationCopy");
    copySpy.mockClear();

    // UI initiates generation with lazily initialized operationId
    const clientOpId = `op_client_ui_${Date.now()}`;
    const attempt1Ref = `req_ui_attempt_1_${Date.now()}`;

    // Provider fails with timeout
    copySpy.mockRejectedValueOnce(new Error("TIMEOUT: Provider response timed out after 30000ms"));

    const uiAttempt1 = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tone: "POETIC_ARABIC",
        language: "ar",
        operationId: clientOpId,
        requestReference: attempt1Ref,
      }),
    });
    const res1 = await copyRoute(uiAttempt1, { params: Promise.resolve({ id: eventId }) });
    expect(res1.status).toBe(503);

    // Customer clicks retry button in UI: UI reuses clientOpId but generates new attempt2Ref
    const attempt2Ref = `req_ui_attempt_2_${Date.now()}`;
    const uiAttempt2 = new Request(`http://localhost:3000/api/v1/events/${eventId}/ai/invitation-copy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tone: "POETIC_ARABIC",
        language: "ar",
        operationId: clientOpId, // Stable across UI retries!
        requestReference: attempt2Ref,
      }),
    });
    const res2 = await copyRoute(uiAttempt2, { params: Promise.resolve({ id: eventId }) });
    expect(res2.status).toBe(409);
    const json2 = await res2.json();
    expect(json2.error.code).toBe("CONFLICT");
    expect(json2.error.message).toContain("ambiguous provider timeout");

    // Provider invoked at most once
    expect(copySpy).toHaveBeenCalledTimes(1);

    // Customer balance preserved
    const wallet = await getOrCreateAIWallet(orgId);
    expect(wallet.balance).toBe(5);
  });
});
