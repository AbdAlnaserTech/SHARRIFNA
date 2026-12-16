import { describe, it, expect } from "vitest";
import {
  requireReceptionAccess,
  hasRequiredReceptionRole,
  RECEPTION_ROLE_HIERARCHY,
  AuthorizationError,
  AuthenticationError,
  SessionContext,
} from "@sharrifna/auth";

describe("Phase 5 Reception RBAC & Scoped Gate Security", () => {
  const orgA = "org_alpha_123";
  const orgB = "org_beta_456";

  const ownerSession: SessionContext = {
    user: { id: "usr_owner", email: "owner@sharrifna.com", fullName: "المالك", isVerified: true },
    organizationId: orgA,
    role: "OWNER",
  };

  const staffScannerSession: SessionContext = {
    user: { id: "usr_scanner", email: "scanner@sharrifna.com", fullName: "موظف المسح", isVerified: true },
    organizationId: orgA,
    role: "STAFF",
  };

  const externalUserSession: SessionContext = {
    user: { id: "usr_hacker", email: "intruder@external.com", fullName: "متسلل", isVerified: true },
    organizationId: orgB,
    role: "STAFF",
  };

  it("1. Role hierarchy is strictly ordered (MANAGER > OPERATOR > SCANNER)", () => {
    expect(RECEPTION_ROLE_HIERARCHY.RECEPTION_MANAGER).toBeGreaterThan(RECEPTION_ROLE_HIERARCHY.RECEPTION_OPERATOR);
    expect(RECEPTION_ROLE_HIERARCHY.RECEPTION_OPERATOR).toBeGreaterThan(RECEPTION_ROLE_HIERARCHY.RECEPTION_SCANNER);

    expect(hasRequiredReceptionRole("RECEPTION_MANAGER", "RECEPTION_SCANNER")).toBe(true);
    expect(hasRequiredReceptionRole("RECEPTION_OPERATOR", "RECEPTION_SCANNER")).toBe(true);
    expect(hasRequiredReceptionRole("RECEPTION_SCANNER", "RECEPTION_SCANNER")).toBe(true);

    expect(hasRequiredReceptionRole("RECEPTION_SCANNER", "RECEPTION_OPERATOR")).toBe(false);
    expect(hasRequiredReceptionRole("RECEPTION_SCANNER", "RECEPTION_MANAGER")).toBe(false);
    expect(hasRequiredReceptionRole("RECEPTION_OPERATOR", "RECEPTION_MANAGER")).toBe(false);
  });

  it("2. Organization Owner/Organizer inherently has full managerial reception access", () => {
    expect(() => {
      requireReceptionAccess(ownerSession, orgA, null, "RECEPTION_MANAGER");
    }).not.toThrow();

    expect(() => {
      requireReceptionAccess(ownerSession, orgA, null, "RECEPTION_SCANNER");
    }).not.toThrow();
  });

  it("3. Reception staff with active assignment can access matching or lower role scope", () => {
    const operatorAssignment = {
      role: "RECEPTION_OPERATOR" as const,
      gateId: "gate_vip",
      isActive: true,
    };

    // Operator can scan
    expect(() => {
      requireReceptionAccess(staffScannerSession, orgA, operatorAssignment, "RECEPTION_SCANNER");
    }).not.toThrow();

    // Operator can operate (manual lookup)
    expect(() => {
      requireReceptionAccess(staffScannerSession, orgA, operatorAssignment, "RECEPTION_OPERATOR");
    }).not.toThrow();

    // Operator CANNOT manage gates
    expect(() => {
      requireReceptionAccess(staffScannerSession, orgA, operatorAssignment, "RECEPTION_MANAGER");
    }).toThrow(AuthorizationError);
  });

  it("4. Inactive or revoked reception assignment is rejected immediately", () => {
    const revokedAssignment = {
      role: "RECEPTION_OPERATOR" as const,
      gateId: "gate_vip",
      isActive: false, // Revoked
    };

    expect(() => {
      requireReceptionAccess(staffScannerSession, orgA, revokedAssignment, "RECEPTION_SCANNER");
    }).toThrow(/No active reception staff assignment/);
  });

  it("5. Cross-organization access is rejected even if user is staff elsewhere", () => {
    expect(() => {
      requireReceptionAccess(externalUserSession, orgA, null, "RECEPTION_SCANNER");
    }).toThrow(AuthorizationError);
  });

  it("6. Unauthenticated session throws AuthenticationError", () => {
    expect(() => {
      requireReceptionAccess(null, orgA, null, "RECEPTION_SCANNER");
    }).toThrow(AuthenticationError);
  });
});
