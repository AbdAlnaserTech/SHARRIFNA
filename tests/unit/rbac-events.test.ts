import { describe, it, expect } from "vitest";
import {
  requireUser,
  requireOrganization,
  requireOrganizationRole,
  requireEventAccess,
  generateUniqueSlug,
  AuthenticationError,
  AuthorizationError,
  SessionContext,
} from "@sharrifna/auth";

describe("Phase 2 Authorization & Multi-Tenant Primitives", () => {
  const validOwnerSession: SessionContext = {
    user: {
      id: "usr_1",
      email: "owner@sharrifna.com",
      fullName: "Nasser Hassoun",
      isVerified: true,
    },
    organizationId: "org_alpha",
    role: "OWNER",
  };

  const validStaffSession: SessionContext = {
    user: {
      id: "usr_2",
      email: "staff@sharrifna.com",
      fullName: "Staff Member",
      isVerified: true,
    },
    organizationId: "org_alpha",
    role: "STAFF",
  };

  it("authenticates and validates current session user", () => {
    expect(requireUser(validOwnerSession)).toEqual(validOwnerSession.user);
    expect(() => requireUser(null)).toThrow(AuthenticationError);
  });

  it("validates organization presence and blocks missing org contexts", () => {
    expect(requireOrganization(validOwnerSession)).toBe("org_alpha");
    const noOrgSession: SessionContext = {
      user: validOwnerSession.user,
    };
    expect(() => requireOrganization(noOrgSession)).toThrow(AuthorizationError);
  });

  it("enforces role hierarchy (OWNER > ORGANIZER > STAFF)", () => {
    // Owner can access actions requiring ORGANIZER or STAFF
    expect(() => requireOrganizationRole(validOwnerSession, "ORGANIZER")).not.toThrow();
    expect(() => requireOrganizationRole(validOwnerSession, "STAFF")).not.toThrow();

    // Staff cannot perform actions requiring ORGANIZER or OWNER
    expect(() => requireOrganizationRole(validStaffSession, "ORGANIZER")).toThrow(AuthorizationError);
    expect(() => requireOrganizationRole(validStaffSession, "OWNER")).toThrow(AuthorizationError);
  });

  it("enforces strict event ownership and prevents cross-organization access", () => {
    // Event belongs to org_alpha -> Allowed
    expect(() => requireEventAccess(validOwnerSession, "org_alpha")).not.toThrow();

    // Event belongs to org_beta -> Forbidden!
    expect(() => requireEventAccess(validOwnerSession, "org_beta")).toThrow(AuthorizationError);
  });

  it("generates URL-safe unique slugs supporting Arabic and English", () => {
    const slugAr = generateUniqueSlug("حفل زفاف راقٍ");
    expect(slugAr).toMatch(/^[\p{L}\p{N}-]+-[a-f0-9]{6}$/u);

    const slugEn = generateUniqueSlug("AI Tech Conference 2026");
    expect(slugEn).toMatch(/^ai-tech-conference-2026-[a-f0-9]{6}$/);
  });
});
