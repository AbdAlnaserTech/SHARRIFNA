import { describe, it, expect } from "vitest";
import {
  requirePlatformAdmin,
  hasRequiredPlatformRole,
  AuthorizationError,
  PLATFORM_ROLE_HIERARCHY,
} from "@sharrifna/auth";

describe("Phase 8: Platform Admin RBAC & Privilege Separation Gate", () => {
  it("strictly enforces PLATFORM_ROLE_HIERARCHY order (SUPER_ADMIN > ADMIN > SUPPORT > ANALYST)", () => {
    expect(PLATFORM_ROLE_HIERARCHY.SUPER_ADMIN).toBeGreaterThan(PLATFORM_ROLE_HIERARCHY.ADMIN);
    expect(PLATFORM_ROLE_HIERARCHY.ADMIN).toBeGreaterThan(PLATFORM_ROLE_HIERARCHY.SUPPORT);
    expect(PLATFORM_ROLE_HIERARCHY.SUPPORT).toBeGreaterThan(PLATFORM_ROLE_HIERARCHY.ANALYST);
  });

  it("permits SUPER_ADMIN for all platform roles", () => {
    expect(hasRequiredPlatformRole("SUPER_ADMIN", "ANALYST")).toBe(true);
    expect(hasRequiredPlatformRole("SUPER_ADMIN", "SUPPORT")).toBe(true);
    expect(hasRequiredPlatformRole("SUPER_ADMIN", "ADMIN")).toBe(true);
    expect(hasRequiredPlatformRole("SUPER_ADMIN", "SUPER_ADMIN")).toBe(true);
  });

  it("permits ADMIN for SUPPORT and ANALYST, but denies SUPER_ADMIN operations", () => {
    expect(hasRequiredPlatformRole("ADMIN", "ANALYST")).toBe(true);
    expect(hasRequiredPlatformRole("ADMIN", "SUPPORT")).toBe(true);
    expect(hasRequiredPlatformRole("ADMIN", "ADMIN")).toBe(true);
    expect(hasRequiredPlatformRole("ADMIN", "SUPER_ADMIN")).toBe(false);
  });

  it("permits SUPPORT for ANALYST and SUPPORT, but denies ADMIN and SUPER_ADMIN operations", () => {
    expect(hasRequiredPlatformRole("SUPPORT", "ANALYST")).toBe(true);
    expect(hasRequiredPlatformRole("SUPPORT", "SUPPORT")).toBe(true);
    expect(hasRequiredPlatformRole("SUPPORT", "ADMIN")).toBe(false);
    expect(hasRequiredPlatformRole("SUPPORT", "SUPER_ADMIN")).toBe(false);
  });

  it("permits ANALYST only for ANALYST operations", () => {
    expect(hasRequiredPlatformRole("ANALYST", "ANALYST")).toBe(true);
    expect(hasRequiredPlatformRole("ANALYST", "SUPPORT")).toBe(false);
    expect(hasRequiredPlatformRole("ANALYST", "ADMIN")).toBe(false);
    expect(hasRequiredPlatformRole("ANALYST", "SUPER_ADMIN")).toBe(false);
  });

  it("STRICT SEPARATION: organization roles (OWNER, ORGANIZER, STAFF) never grant platform admin access", () => {
    const ownerSession = {
      user: { id: "u_owner", email: "owner@org.com", fullName: "Org Owner", isVerified: true },
      organizationId: "org_1",
      role: "OWNER" as const,
      platformRole: null,
    };

    const organizerSession = {
      user: { id: "u_org", email: "organizer@org.com", fullName: "Organizer", isVerified: true },
      organizationId: "org_1",
      role: "ORGANIZER" as const,
      platformRole: undefined,
    };

    const staffSession = {
      user: { id: "u_staff", email: "staff@org.com", fullName: "Staff", isVerified: true },
      organizationId: "org_1",
      role: "STAFF" as const,
      platformRole: null,
    };

    expect(() => requirePlatformAdmin(ownerSession, "ANALYST")).toThrow(AuthorizationError);
    expect(() => requirePlatformAdmin(ownerSession, "ADMIN")).toThrow(AuthorizationError);

    expect(() => requirePlatformAdmin(organizerSession, "ANALYST")).toThrow(AuthorizationError);
    expect(() => requirePlatformAdmin(staffSession, "ANALYST")).toThrow(AuthorizationError);
  });

  it("succeeds when user explicitly holds the required platform role", () => {
    const adminSession = {
      user: {
        id: "u_admin",
        email: "admin@sharrifna.com",
        fullName: "System Admin",
        isVerified: true,
        platformRole: "ADMIN" as const,
      },
      platformRole: "ADMIN" as const,
    };

    const validatedUser = requirePlatformAdmin(adminSession, "ADMIN");
    expect(validatedUser.id).toBe("u_admin");
    expect(validatedUser.platformRole).toBe("ADMIN");
  });

  it("SUPPORT & ANALYST PERMISSION MATRIX: Support & Analyst cannot perform Admin/SuperAdmin mutations", () => {
    const supportSession = {
      user: { id: "u_support", email: "support@sharrifna.com", fullName: "Support Agent", isVerified: true, platformRole: "SUPPORT" as const },
      platformRole: "SUPPORT" as const,
    };

    const analystSession = {
      user: { id: "u_analyst", email: "analyst@sharrifna.com", fullName: "BI Analyst", isVerified: true, platformRole: "ANALYST" as const },
      platformRole: "ANALYST" as const,
    };

    // SUPPORT can view support diagnostics, but CANNOT mutate plans, adjust credits, or assign roles
    expect(() => requirePlatformAdmin(supportSession, "SUPPORT")).not.toThrow();
    expect(() => requirePlatformAdmin(supportSession, "ADMIN")).toThrow(AuthorizationError);
    expect(() => requirePlatformAdmin(supportSession, "SUPER_ADMIN")).toThrow(AuthorizationError);

    // ANALYST can view reports, but CANNOT view support data, suspend orgs, edit plans, adjust credits, or change settings
    expect(() => requirePlatformAdmin(analystSession, "ANALYST")).not.toThrow();
    expect(() => requirePlatformAdmin(analystSession, "SUPPORT")).toThrow(AuthorizationError);
    expect(() => requirePlatformAdmin(analystSession, "ADMIN")).toThrow(AuthorizationError);
    expect(() => requirePlatformAdmin(analystSession, "SUPER_ADMIN")).toThrow(AuthorizationError);
  });

  it("PRIVILEGE ESCALATION REJECTION: Non-SuperAdmin cannot promote users to SUPER_ADMIN or ADMIN", () => {
    const adminSession = {
      user: { id: "u_admin_2", email: "admin2@sharrifna.com", fullName: "Admin User", isVerified: true, platformRole: "ADMIN" as const },
      platformRole: "ADMIN" as const,
    };

    // ADMIN cannot perform SUPER_ADMIN actions (such as promoting users to SUPER_ADMIN)
    expect(() => requirePlatformAdmin(adminSession, "SUPER_ADMIN")).toThrow(AuthorizationError);
  });
});
