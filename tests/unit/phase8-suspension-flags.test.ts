import { describe, it, expect } from "vitest";
import {
  createOrganization,
  setOrganizationStatus,
  verifyOrganizationActive,
  createEventDraft,
  getPlatformSetting,
  setPlatformSetting,
  assignOrganizationPlan,
  getPlanByCode,
} from "@sharrifna/database";

describe("Phase 8: Organization Suspension Lifecycle & Non-destructive Downgrade Tests", () => {
  it("suspends organization and blocks subsequent operational actions", async () => {
    const org = await createOrganization({
      name: `Org Suspend Test ${Date.now()}`,
      userId: "usr_creator",
    });

    // Initially active
    await expect(verifyOrganizationActive(org.id)).resolves.not.toThrow();

    // Suspend organization
    await setOrganizationStatus({
      organizationId: org.id,
      status: "SUSPENDED",
      adminUserId: "usr_admin",
      reason: "Payment dispute investigation",
    });

    // Verification should now fail
    await expect(verifyOrganizationActive(org.id)).rejects.toThrow("ORGANIZATION_SUSPENDED");

    // Creating an event must be blocked
    await expect(
      createEventDraft({
        organizationId: org.id,
        createdById: "usr_creator",
        name: "Blocked Event Creation",
      })
    ).rejects.toThrow("ORGANIZATION_SUSPENDED");

    // Reactivate organization
    await setOrganizationStatus({
      organizationId: org.id,
      status: "ACTIVE",
      adminUserId: "usr_admin",
      reason: "Dispute resolved and verified",
    });

    await expect(verifyOrganizationActive(org.id)).resolves.not.toThrow();

    // Event creation now succeeds
    const event = await createEventDraft({
      organizationId: org.id,
      createdById: "usr_creator",
      name: "Permitted Event After Reactivation",
    });
    expect(event).toBeDefined();
    expect(event.name).toBe("Permitted Event After Reactivation");
  });

  it("NON-DESTRUCTIVE DOWNGRADE: lower plan limits block new creations without deleting existing records", async () => {
    const org = await createOrganization({
      name: `Org Downgrade Test ${Date.now()}`,
      userId: "usr_downgrade",
    });

    const enterprisePlan = await getPlanByCode("B2B_ENTERPRISE"); // allows multiple events
    const economyPlan = await getPlanByCode("B2C_ECONOMY"); // allows 1 event

    // 1. Assign Enterprise plan
    await assignOrganizationPlan({
      organizationId: org.id,
      planId: enterprisePlan!.id,
      adminUserId: "usr_admin",
    });

    // 2. Create 2 events under Enterprise plan (allowed)
    const e1 = await createEventDraft({
      organizationId: org.id,
      createdById: "usr_downgrade",
      name: "Enterprise Event 1",
    });
    const e2 = await createEventDraft({
      organizationId: org.id,
      createdById: "usr_downgrade",
      name: "Enterprise Event 2",
    });
    expect(e1).toBeDefined();
    expect(e2).toBeDefined();

    // 3. Organization is downgraded to Economy plan (limit 1 event)
    await assignOrganizationPlan({
      organizationId: org.id,
      planId: economyPlan!.id,
      adminUserId: "usr_admin",
    });

    // 4. Verify existing records are NOT purged or destroyed
    const { getEventsByOrganization } = await import("@sharrifna/database");
    const existingEvents = await getEventsByOrganization(org.id);
    expect(existingEvents.length).toBe(2);

    // 5. Creating a 3rd event is now strictly blocked because existing (2) >= limit (1)
    await expect(
      createEventDraft({
        organizationId: org.id,
        createdById: "usr_downgrade",
        name: "Event 3 Blocked Under Downgraded Plan",
      })
    ).rejects.toThrow("ENTITLEMENT_LIMIT_REACHED");
  });

  it("sets and retrieves platform settings & emergency flags", async () => {
    await setPlatformSetting({
      key: "EMERGENCY_MESSAGING_FREEZE",
      value: "true",
      description: "Halt all bulk messaging operations",
      adminUserId: "usr_super_admin",
    });

    const val = await getPlatformSetting("EMERGENCY_MESSAGING_FREEZE");
    expect(val).toBe("true");
  });
});
