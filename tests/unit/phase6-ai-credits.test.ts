import { describe, it, expect } from "vitest";
import {
  getOrCreateAIWallet,
  addAICredits,
  deductAICreditsAtomically,
  refundAICredits,
  getAIUsageLedger,
} from "@sharrifna/database";

describe("Phase 6 AI Wallet & Credits Atomic Ledger Tests", () => {
  const testOrgId = `org_ai_test_${Date.now()}`;
  const testUserId = `usr_ai_test_${Date.now()}`;

  it("creates a wallet with 0 initial balance", async () => {
    const wallet = await getOrCreateAIWallet(testOrgId);
    expect(wallet.organizationId).toBe(testOrgId);
    expect(wallet.balance).toBe(0);
  });

  it("adds AI credits safely to wallet", async () => {
    const updated = await addAICredits(testOrgId, 10);
    expect(updated.balance).toBe(10);
  });

  it("deducts credits atomically and creates immutable usage entry", async () => {
    const ref = `req_test_deduct_${Date.now()}`;
    const result = await deductAICreditsAtomically({
      organizationId: testOrgId,
      userId: testUserId,
      feature: "INVITATION_COPY_GENERATION",
      creditsRequired: 2,
      requestReference: ref,
    });

    expect(result.success).toBe(true);
    expect(result.alreadyProcessed).toBe(false);
    expect(result.remainingBalance).toBe(8);
    expect(result.usage.creditsUsed).toBe(2);
    expect(result.usage.requestReference).toBe(ref);
  });

  it("prevents double-deduction on identical requestReference (idempotency)", async () => {
    const ref = `req_idempotent_${Date.now()}`;

    // First call
    const first = await deductAICreditsAtomically({
      organizationId: testOrgId,
      userId: testUserId,
      feature: "INVITATION_COPY_GENERATION",
      creditsRequired: 1,
      requestReference: ref,
    });
    expect(first.alreadyProcessed).toBe(false);
    expect(first.remainingBalance).toBe(7);

    // Duplicate call with same requestReference
    const second = await deductAICreditsAtomically({
      organizationId: testOrgId,
      userId: testUserId,
      feature: "INVITATION_COPY_GENERATION",
      creditsRequired: 1,
      requestReference: ref,
    });
    expect(second.alreadyProcessed).toBe(true);
    expect(second.remainingBalance).toBe(7); // Must NOT decrement again
  });

  it("strictly throws INSUFFICIENT_AI_CREDITS and never drops below zero", async () => {
    await expect(
      deductAICreditsAtomically({
        organizationId: testOrgId,
        userId: testUserId,
        feature: "INVITATION_COPY_GENERATION",
        creditsRequired: 999, // Exceeds balance (7)
        requestReference: `req_fail_${Date.now()}`,
      })
    ).rejects.toThrow("INSUFFICIENT_AI_CREDITS");

    const wallet = await getOrCreateAIWallet(testOrgId);
    expect(wallet.balance).toBe(7); // Unchanged
  });

  it("refunds credits on gateway execution failure", async () => {
    const ref = `req_refund_${Date.now()}`;
    await deductAICreditsAtomically({
      organizationId: testOrgId,
      userId: testUserId,
      feature: "INVITATION_COPY_GENERATION",
      creditsRequired: 2,
      requestReference: ref,
    });

    const beforeRefundWallet = await getOrCreateAIWallet(testOrgId);
    expect(beforeRefundWallet.balance).toBe(5);

    const refundRes = await refundAICredits(ref, "Model timed out");
    expect(refundRes?.refunded).toBe(true);
    expect(refundRes?.balance).toBe(7); // Restored
  });

  it("retrieves the audit usage ledger for the organization", async () => {
    const ledger = await getAIUsageLedger(testOrgId);
    expect(ledger.length).toBeGreaterThanOrEqual(3);
  });

  it("handles high concurrency without overdrawing wallet balance", async () => {
    const concOrg = `org_ai_conc_${Date.now()}`;
    await addAICredits(concOrg, 5); // Exactly 5 credits

    // 10 concurrent requests each attempting to spend 1 credit
    const tasks = Array.from({ length: 10 }).map((_, idx) =>
      deductAICreditsAtomically({
        organizationId: concOrg,
        userId: testUserId,
        feature: "CONCURRENT_AI_TEST",
        creditsRequired: 1,
        requestReference: `req_conc_${concOrg}_${idx}`,
      })
        .then(() => "SUCCESS")
        .catch((err) => err.message)
    );

    const outcomes = await Promise.all(tasks);
    const successes = outcomes.filter((o) => o === "SUCCESS").length;
    const failures = outcomes.filter((o) => o.includes("INSUFFICIENT_AI_CREDITS")).length;

    expect(successes).toBe(5);
    expect(failures).toBe(5);

    const finalWallet = await getOrCreateAIWallet(concOrg);
    expect(finalWallet.balance).toBe(0); // Exactly drained, never negative!
  });
});