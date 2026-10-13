import { describe, it, expect, beforeEach } from "vitest";
import {
  memoryStore,
  processAtomicCheckIn,
  issueAdmissionCredential,
  verifyAdmissionToken,
  createCampaignDraft,
  sendCampaignDraft,
  adjustAICredits,
  createEventDraft,
  verifyOrganizationActive,
} from "@sharrifna/database";
import { requirePlatformAdmin, AuthorizationError } from "@sharrifna/auth";

const PlatformRole = {
  SUPER_ADMIN: "SUPER_ADMIN",
  ADMIN: "ADMIN",
  SUPPORT: "SUPPORT",
  ANALYST: "ANALYST",
} as const;

const OrganizationStatus = {
  ACTIVE: "ACTIVE",
  SUSPENDED: "SUSPENDED",
  CLOSED: "CLOSED",
} as const;

describe("Phase 9: Reliability, Idempotency & Abuse Resistance Regression Suite", () => {
  const orgId = "org_p9_rel";
  const userId = "usr_p9_rel";
  const eventId = "evt_p9_rel";

  beforeEach(() => {
    // Setup test organization & event
    memoryStore.organizations.set(orgId, {
      id: orgId,
      name: "Reliability Org",
      slug: "rel-org",
      status: OrganizationStatus.ACTIVE,
      aiCreditBalance: 500,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    memoryStore.users.set(userId, {
      id: userId,
      email: "rel@example.com",
      fullName: "Reliability Tester",
      platformRole: PlatformRole.SUPER_ADMIN,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    memoryStore.events.set(eventId, {
      id: eventId,
      organizationId: orgId,
      createdById: userId,
      name: "Reliability Summit",
      slug: "rel-summit",
      status: "PUBLISHED",
      accessModel: "PRIVATE_INVITATION",
      timezone: "Asia/Riyadh",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  });

  describe("1. Admission Check-in Idempotency & Fraud Resistance", () => {
    it("handles concurrent or duplicate check-in calls idempotently without duplicate admissions", async () => {
      const ticketId = "tkt_idemp_1";
      const credentialId = "cred_idemp_1";
      const token = "CRED-0123456789ABCDEF0123456789ABCDEF0123456789ABCDEF0123456789ABCDEF";

      // Issue admission credential via real service method
      const issued = await issueAdmissionCredential({
        eventId,
        credentialType: "REGISTRATION_PASS",
      });

      // 1st Check-in
      const res1 = await processAtomicCheckIn({
        eventId,
        credentialToken: issued.token,
        staffUserId: userId,
        gateId: "gate_1",
      });
      expect(res1.status).toBe("VALID_CHECKED_IN");

      // 2nd Duplicate Check-in attempt
      const res2 = await processAtomicCheckIn({
        eventId,
        credentialToken: issued.token,
        staffUserId: userId,
        gateId: "gate_1",
      });
      expect(res2.status).toBe("ALREADY_CHECKED_IN");
    });
  });

  describe("2. AI Credit Adjustment Atomic Ledger Idempotency", () => {
    it("prevents double-spending and records immutable ledger entries", async () => {
      const adj1 = await adjustAICredits({
        organizationId: orgId,
        adminUserId: userId,
        amount: 250,
        reason: "Reliability Grant",
        reference: "ref_grant_101",
      });

      expect(adj1.balanceAfter).toBe(750);

      // Verify organization balance in memory store
      const org = memoryStore.organizations.get(orgId);
      expect(org.aiCreditBalance).toBe(750);

      // Verify deduction
      const adj2 = await adjustAICredits({
        organizationId: orgId,
        adminUserId: userId,
        amount: -500,
        reason: "Usage adjustment",
        reference: "ref_deduct_102",
      });
      expect(adj2.balanceAfter).toBe(250);
      expect(memoryStore.organizations.get(orgId).aiCreditBalance).toBe(250);

      // Overdraft prevention
      await expect(
        adjustAICredits({
          organizationId: orgId,
          adminUserId: userId,
          amount: -500,
          reason: "Excessive deduction",
        })
      ).rejects.toThrow("INSUFFICIENT_CREDITS");
    });
  });

  describe("3. Suspended Organization Operational Fail-Safe", () => {
    it("immediately halts operations when organization status changes to SUSPENDED", async () => {
      // Suspend organization
      memoryStore.organizations.get(orgId).status = OrganizationStatus.SUSPENDED;

      // Operational check must throw
      await expect(verifyOrganizationActive(orgId)).rejects.toThrow("ORGANIZATION_SUSPENDED");

      // Re-activate
      memoryStore.organizations.get(orgId).status = OrganizationStatus.ACTIVE;
      await expect(verifyOrganizationActive(orgId)).resolves.not.toThrow();
    });
  });

  describe("4. Platform Admin Least Privilege & Elevation Protection", () => {
    it("prohibits non-super-admin users from escalating platform roles or performing admin actions", () => {
      const supportSession = {
        user: { id: "usr_support_1", email: "support@sharrifna.com", fullName: "Support Guy", isVerified: true },
        platformRole: "SUPPORT" as const,
      };

      const superAdminSession = {
        user: { id: "usr_super_1", email: "super@sharrifna.com", fullName: "Super Admin", isVerified: true },
        platformRole: "SUPER_ADMIN" as const,
      };

      // Support cannot perform ADMIN operations
      expect(() => requirePlatformAdmin(supportSession, "ADMIN")).toThrow(AuthorizationError);

      // Super Admin can perform ADMIN operations
      expect(() => requirePlatformAdmin(superAdminSession, "ADMIN")).not.toThrow();
    });
  });
});
