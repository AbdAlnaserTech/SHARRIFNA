import { describe, it, expect } from "vitest";
import {
  createOrganization,
  adjustAICredits,
  getAICreditAdjustments,
} from "@sharrifna/database";

describe("Phase 8: AI Credits Admin Adjustments & Negative-Balance Prevention Tests", () => {
  it("executes positive credit adjustment and writes ledger record", async () => {
    const org = await createOrganization({
      name: `Org Credits Test ${Date.now()}`,
      userId: "usr_org_admin",
    });

    const adjustment = await adjustAICredits({
      organizationId: org.id,
      adminUserId: "usr_super_admin",
      amount: 100,
      reason: "Manual top-up for enterprise trial onboarding",
      reference: "TICKET-7890",
    });

    expect(adjustment.amount).toBe(100);
    expect(adjustment.balanceBefore).toBe(0);
    expect(adjustment.balanceAfter).toBe(100);
    expect(adjustment.reason).toBe("Manual top-up for enterprise trial onboarding");

    // Verify ledger
    const ledger = await getAICreditAdjustments(org.id);
    expect(ledger.length).toBeGreaterThanOrEqual(1);
    expect(ledger[0].amount).toBe(100);
  });

  it("executes negative credit deduction safely when balance is sufficient", async () => {
    const org = await createOrganization({
      name: `Org Deduct Test ${Date.now()}`,
      userId: "usr_org_admin_2",
    });

    // Add 50
    await adjustAICredits({
      organizationId: org.id,
      adminUserId: "usr_admin",
      amount: 50,
      reason: "Initial bonus",
    });

    // Deduct 20
    const deduction = await adjustAICredits({
      organizationId: org.id,
      adminUserId: "usr_admin",
      amount: -20,
      reason: "Correction of over-allocated credits",
    });

    expect(deduction.balanceBefore).toBe(50);
    expect(deduction.balanceAfter).toBe(30);
  });

  it("CRITICAL SAFETY: blocks negative credit adjustments that would result in balance below 0", async () => {
    const org = await createOrganization({
      name: `Org Safety Test ${Date.now()}`,
      userId: "usr_org_admin_3",
    });

    // Current balance is 0. Attempting to deduct 10 should fail immediately
    await expect(
      adjustAICredits({
        organizationId: org.id,
        adminUserId: "usr_admin",
        amount: -10,
        reason: "Unauthorized negative adjustment",
      })
    ).rejects.toThrow("INSUFFICIENT_CREDITS");
  });

  it("rejects adjustments with empty reason or zero amount", async () => {
    const org = await createOrganization({
      name: `Org Validation Test ${Date.now()}`,
      userId: "usr_org_admin_4",
    });

    await expect(
      adjustAICredits({
        organizationId: org.id,
        adminUserId: "usr_admin",
        amount: 0,
        reason: "Zero test",
      })
    ).rejects.toThrow("INVALID_AMOUNT");

    await expect(
      adjustAICredits({
        organizationId: org.id,
        adminUserId: "usr_admin",
        amount: 10,
        reason: "   ",
      })
    ).rejects.toThrow("REASON_REQUIRED");
  });

  it("MANDATORY CONCURRENCY RACE TEST: Balance=100, two concurrent deductions of 80 -> exactly one succeeds, final=20, never -60", async () => {
    const org = await createOrganization({
      name: `Org Race Test ${Date.now()}`,
      userId: "usr_race_owner",
    });

    // 1. Initial credit balance set to 100
    await adjustAICredits({
      organizationId: org.id,
      adminUserId: "usr_admin",
      amount: 100,
      reason: "Initial allocation for race test",
    });

    // 2. Concurrently attempt two deductions of 80
    const [result1, result2] = await Promise.allSettled([
      adjustAICredits({
        organizationId: org.id,
        adminUserId: "usr_admin_1",
        amount: -80,
        reason: "Concurrent Deduction A",
      }),
      adjustAICredits({
        organizationId: org.id,
        adminUserId: "usr_admin_2",
        amount: -80,
        reason: "Concurrent Deduction B",
      }),
    ]);

    // Exactly one should succeed, exactly one should fail with INSUFFICIENT_CREDITS
    const successCount = [result1, result2].filter((r) => r.status === "fulfilled").length;
    const failureCount = [result1, result2].filter((r) => r.status === "rejected").length;

    expect(successCount).toBe(1);
    expect(failureCount).toBe(1);

    // Verify failure error message
    const failedResult = [result1, result2].find((r) => r.status === "rejected") as PromiseRejectedResult;
    expect(failedResult.reason.message).toContain("INSUFFICIENT_CREDITS");

    // 3. Verify final balance is 20 (100 - 80), NEVER negative
    const { getAdminOrganizationsList } = await import("@sharrifna/database");
    const orgList = await getAdminOrganizationsList({ search: org.name });
    const finalOrg = orgList.organizations[0];
    expect(finalOrg.aiCreditBalance).toBe(20);

    // 4. Verify immutable ledger records
    const ledger = await getAICreditAdjustments(org.id);
    expect(ledger.length).toBe(2); // 1 grant (+100) + 1 deduction (-80)
    expect(ledger[0].amount).toBe(-80);
    expect(ledger[0].balanceBefore).toBe(100);
    expect(ledger[0].balanceAfter).toBe(20);
  });
});
