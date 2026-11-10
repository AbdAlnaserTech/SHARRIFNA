import bcrypt from "bcryptjs";
import crypto from "crypto";
import { Role, PlatformRole, getSession } from "@sharrifna/database";

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  isVerified: boolean;
  platformRole?: PlatformRole | null;
}

export interface SessionContext {
  user: SessionUser;
  organizationId?: string;
  role?: Role;
  platformRole?: PlatformRole | null;
}

// Password Hashing Conventions
export async function hashPassword(plainText: string): Promise<string> {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(plainText, salt);
}

export async function verifyPassword(plainText: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plainText, hash);
}

// Cryptographic Token Primitives (QR Tokens, Sessions, Nonces, Password Reset Tokens)
export function generateSecureToken(byteLength = 32): string {
  return crypto.randomBytes(byteLength).toString("hex");
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function signHmacSha256(payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

export function verifyHmacSha256(payload: string, signature: string, secret: string): boolean {
  const expected = signHmacSha256(payload, secret);
  return crypto.timingSafeEqual(Buffer.from(signature, "hex"), Buffer.from(expected, "hex"));
}

export function verifyTokenFormat(token: string): boolean {
  return typeof token === "string" && token.length >= 32 && /^[a-zA-Z0-9_\-]+$/.test(token);
}

// Slug Generator for Events and Organizations
export function generateUniqueSlug(name: string): string {
  const baseSlug = name
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "") // Keeps Arabic letters, Latin letters, numbers
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .substring(0, 50);

  const randomSuffix = crypto.randomBytes(3).toString("hex");
  return baseSlug ? `${baseSlug}-${randomSuffix}` : `event-${randomSuffix}`;
}

// Role Hierarchy & Authorization Primitives (MVP: OWNER, ORGANIZER, STAFF)
export const ROLE_HIERARCHY: Record<Role, number> = {
  OWNER: 3,
  ORGANIZER: 2,
  STAFF: 1,
};

export function hasRequiredRole(currentRole: Role, requiredRole: Role): boolean {
  return ROLE_HIERARCHY[currentRole] >= ROLE_HIERARCHY[requiredRole];
}

// Platform Admin Privilege Boundary (SUPER_ADMIN > ADMIN > SUPPORT > ANALYST)
// CORE PRINCIPLE: Organization roles (OWNER/ORGANIZER/STAFF) NEVER grant Platform Admin access.
export const PLATFORM_ROLE_HIERARCHY: Record<PlatformRole, number> = {
  SUPER_ADMIN: 4,
  ADMIN: 3,
  SUPPORT: 2,
  ANALYST: 1,
};

export function hasRequiredPlatformRole(
  currentPlatformRole: PlatformRole | null | undefined,
  requiredPlatformRole: PlatformRole
): boolean {
  if (!currentPlatformRole) return false;
  return (PLATFORM_ROLE_HIERARCHY[currentPlatformRole] ?? 0) >= (PLATFORM_ROLE_HIERARCHY[requiredPlatformRole] ?? 0);
}

export class AuthorizationError extends Error {
  constructor(message = "Unauthorized access") {
    super(message);
    this.name = "AuthorizationError";
  }
}

export class AuthenticationError extends Error {
  constructor(message = "Authentication required") {
    super(message);
    this.name = "AuthenticationError";
  }
}

export function requireUser(session?: SessionContext | null): SessionUser {
  if (!session || !session.user) {
    throw new AuthenticationError("User is not authenticated");
  }
  return session.user;
}

export function requireOrganization(session?: SessionContext | null): string {
  requireUser(session);
  if (!session?.organizationId) {
    throw new AuthorizationError("No organization context selected");
  }
  return session.organizationId;
}

export function requireOrganizationRole(session: SessionContext | null | undefined, minimumRole: Role): void {
  requireOrganization(session);
  if (!session?.role || !hasRequiredRole(session.role, minimumRole)) {
    throw new AuthorizationError(`Insufficient permissions. Required role: ${minimumRole}`);
  }
}

export function requireEventAccess(
  session: SessionContext | null | undefined,
  eventOrganizationId: string,
  minimumRole: Role = "STAFF"
): void {
  const currentOrgId = requireOrganization(session);
  if (currentOrgId !== eventOrganizationId) {
    throw new AuthorizationError("Cross-organization access forbidden: You do not own this event");
  }
  requireOrganizationRole(session, minimumRole);
}

// Reception RBAC Primitives & Scoped Gate Access
export type ReceptionRole = "RECEPTION_SCANNER" | "RECEPTION_OPERATOR" | "RECEPTION_MANAGER";

export const RECEPTION_ROLE_HIERARCHY: Record<ReceptionRole, number> = {
  RECEPTION_MANAGER: 3,
  RECEPTION_OPERATOR: 2,
  RECEPTION_SCANNER: 1,
};

export function hasRequiredReceptionRole(
  currentRole: ReceptionRole,
  requiredRole: ReceptionRole
): boolean {
  return (RECEPTION_ROLE_HIERARCHY[currentRole] ?? 0) >= (RECEPTION_ROLE_HIERARCHY[requiredRole] ?? 0);
}

export function requireReceptionAccess(
  session: SessionContext | null | undefined,
  eventOrganizationId: string,
  receptionAssignment?: { role: ReceptionRole; gateId?: string | null; isActive: boolean } | null,
  minimumRole: ReceptionRole = "RECEPTION_SCANNER"
): void {
  const user = requireUser(session);

  // If user is organization OWNER or ORGANIZER, they have full managerial reception access
  if (session?.organizationId === eventOrganizationId && session.role && hasRequiredRole(session.role, "ORGANIZER")) {
    return;
  }

  // Otherwise, user must have an active event-scoped reception assignment
  if (!receptionAssignment || !receptionAssignment.isActive) {
    throw new AuthorizationError("Access denied: No active reception staff assignment for this event");
  }

  if (!hasRequiredReceptionRole(receptionAssignment.role, minimumRole)) {
    throw new AuthorizationError(`Insufficient reception permissions. Required role: ${minimumRole}`);
  }
}

export function requirePlatformAdmin(
  session: SessionContext | null | undefined,
  minimumPlatformRole: PlatformRole = "ANALYST"
): SessionUser {
  const user = requireUser(session);
  const platformRole = user.platformRole || session?.platformRole;

  if (!platformRole || !hasRequiredPlatformRole(platformRole, minimumPlatformRole)) {
    throw new AuthorizationError(
      `Access denied: Platform Admin privilege (${minimumPlatformRole}) is required. Organization roles do not grant platform admin rights.`
    );
  }
  return user;
}

/**
 * Validates whether an incoming HTTP request is authorized to receive detailed
 * infrastructure diagnostics from /api/health and /api/health/ready.
 */
export function isAuthorizedHealthOperator(req: Request): boolean {
  // 1. Check Bearer Token (AUTH_SECRET or INTERNAL_HEALTH_TOKEN)
  const authHeader = req.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    const secrets = [
      process.env.INTERNAL_HEALTH_TOKEN,
      process.env.AUTH_SECRET,
    ].filter(Boolean) as string[];

    for (const secret of secrets) {
      if (token.length === secret.length) {
        try {
          if (crypto.timingSafeEqual(Buffer.from(token), Buffer.from(secret))) {
            return true;
          }
        } catch {
          // Continue to next check
        }
      }
    }
  }

  // 2. Check Platform Admin Session Cookie
  try {
    const cookieHeader = req.headers.get("cookie") || "";
    const sessionMatch = cookieHeader.match(/(?:^|;\s*)sharrifna_session=([^;]+)/);
    if (sessionMatch && sessionMatch[1]) {
      const sessionToken = decodeURIComponent(sessionMatch[1]);
      const session = getSession(sessionToken);
      if (session && session.platformRole) {
        if (hasRequiredPlatformRole(session.platformRole as PlatformRole, "ANALYST")) {
          return true;
        }
      }
    }
  } catch {
    // Fail closed
  }

  return false;
}

// Re-export AES-256-GCM admission credential encryption primitives
export {
  encryptAdmissionToken,
  decryptAdmissionToken,
  getAdmissionEncryptionKey,
  type EncryptedAdmissionCredential,
} from "@sharrifna/database";
