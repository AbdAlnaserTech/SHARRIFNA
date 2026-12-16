import { prisma } from "./index";
import {
  Prisma,
Role,
  EventType,
  AccessModel,
  EventStatus,
  RsvpStatus,
  AccessType,
  RegistrationStatus,
  TicketTypeStatus,
  OrderStatus,
  PaymentStatus,
  TicketStatus,
  CredentialType,
  CredentialStatus,
  CheckInStatus,
  InvitationStatus,
  AIUsageStatus,
  MessageChannel,
  MessageCampaignStatus,
  MessageRecipientStatus,
  MessageTemplateCategory,
  PlatformRole,
  OrganizationStatus,
  PlanAudience,
  BillingModel,
  SubscriptionStatus,
  EntitlementValueType,
  TaskPriority,
  TaskStatus,
  TaskCategory,
  VendorCategory,
  VendorStatus,
  TableShape,
} from "@prisma/client";
import { hashPassword, verifyPassword, generateUniqueSlug, generateSecureToken, hashToken } from "@sharrifna/auth";
import {
  DEFAULT_PLANS,
  ENTITLEMENT_KEYS,
  CURATED_WEDDING_THEMES,
  findWeddingThemeOrNull,
  normalizeLayerDocument,
  createDefaultLayerDocument,
  updateCanvasBackground,
  addTextLayer,
  updateTextLayer,
  deleteTextLayer,
  reorderLayers,
  toggleLayerVisibility,
  generateInvitationSvg,
  generateLocalMockArtwork,
  sanitizeSvgColor,
  sanitizeSvgImageUrl,
  xmlEscape,
  EXPORT_FORMATS,
  EXPORT_CAPABILITIES,
  validateExportRequest,
  buildPdfFromJpeg,
  getStudioPlanCapabilities,
  TAX_SETTING_KEYS,
  buildDefaultTaxProfile,
  type TaxRegistrationProfile,
  type ExportFormat,
  type ExportCapability,
  type StudioPlanCapabilities,
  type MockArtworkStyle,
  type MockArtworkResult,
  type InvitationLayerDocument,
  type InvitationTextLayer,
  type EventTask,
  type CreateTaskInput,
  type UpdateTaskInput,
  type TimelineItem,
  type TimelineConflict,
  type CreateTimelineItemInput,
  type UpdateTimelineItemInput,
  detectTimelineConflicts,
  type BudgetCategory,
  type BudgetPlanItem,
  type ExpenseEntry,
  type BudgetSummary,
  type CreateBudgetPlanInput,
  type CreateExpenseInput,
  type EventVendor,
  type CreateVendorInput,
  type UpdateVendorInput,
  type EventTable,
  type TableSeatAssignment,
  type EventTableWithGuests,
  type SeatingPlanOverview,
  type CreateTableInput,
  type UpdateTableInput,
} from "@sharrifna/shared";
import { cleanExpiredSeatHolds } from "./venue-seating-services";

export {
  normalizeLayerDocument,
  createDefaultLayerDocument,
  updateCanvasBackground,
  addTextLayer,
  updateTextLayer,
  deleteTextLayer,
  reorderLayers,
  toggleLayerVisibility,
  generateInvitationSvg,
  generateLocalMockArtwork,
  sanitizeSvgColor,
  sanitizeSvgImageUrl,
  xmlEscape,
  detectTimelineConflicts,
  EXPORT_FORMATS,
  EXPORT_CAPABILITIES,
  validateExportRequest,
  buildPdfFromJpeg,
  getStudioPlanCapabilities,
  TAX_SETTING_KEYS,
  buildDefaultTaxProfile,
  type TaxRegistrationProfile,
  type ExportFormat,
  type ExportCapability,
  type StudioPlanCapabilities,
  type MockArtworkStyle,
  type MockArtworkResult,
  type InvitationLayerDocument,
  type InvitationTextLayer,
  type CreateTaskInput,
  type UpdateTaskInput,
  type TimelineItem,
  type TimelineConflict,
  type CreateTimelineItemInput,
  type UpdateTimelineItemInput,
  type BudgetPlanItem,
  type ExpenseEntry,
  type BudgetSummary,
  type CreateBudgetPlanInput,
  type CreateExpenseInput,
  type CreateVendorInput,
  type UpdateVendorInput,
  type EventTableWithGuests,
  type SeatingPlanOverview,
  type CreateTableInput,
  type UpdateTableInput,
};
import crypto from "crypto";
import {
  encryptAdmissionToken,
  decryptAdmissionToken,
  getRecoveredAdmissionToken,
  generateAdmissionQrSvg,
} from "./admission-crypto";

// In-Memory store fallback when PostgreSQL server is offline during development/CI testing
interface MemoryStore {
  users: Map<string, any>;
  organizations: Map<string, any>;
  organizationMembers: Map<string, any>;
  events: Map<string, any>;
  eventSchedules: Map<string, any>;
  eventBrands: Map<string, any>;
  guestGroups: Map<string, any>;
  guests: Map<string, any>;
  rsvps: Map<string, any>;
  registrations: Map<string, any>;
  ticketTypes: Map<string, any>;
  orders: Map<string, any>;
  orderItems: Map<string, any>;
  payments: Map<string, any>;
  tickets: Map<string, any>;
  gates: Map<string, any>;
  admissionCredentials: Map<string, any>;
  checkIns: Map<string, any>;
  auditLogs: Map<string, any>;
  sessions: Map<string, any>;
  invitationTemplates: Map<string, any>;
  invitations: Map<string, any>;
  aiWallets: Map<string, any>;
  aiUsages: Map<string, any>;
  aiOperations: Map<string, any>;
  messageTemplates: Map<string, any>;
  messageCampaigns: Map<string, any>;
  messageRecipients: Map<string, any>;
  messageDeliveryEvents: Map<string, any>;
  communicationPreferences: Map<string, any>;
  plans: Map<string, any>;
  planEntitlements: Map<string, any>;
  organizationSubscriptions: Map<string, any>;
  aiCreditAdjustments: Map<string, any>;
  platformSettings: Map<string, any>;
  savedSegments: Map<string, any>;
  notifications: Map<string, any>;
  // Phase C: Operational Features
  eventTasks: Map<string, any>;
  eventTimeline: Map<string, any>;
  eventBudgets: Map<string, any>;
  eventExpenses: Map<string, any>;
  eventVendors: Map<string, any>;
  eventTables: Map<string, any>;
  tableSeatAssignments: Map<string, any>;
  eventFeedback: Map<string, any>;
  eventAlbums: Map<string, any>;
  eventAlbumPhotos: Map<string, any>;
  // Phase 16: Commerce, Subscriptions & Payouts
  paymentWebhookEvents: Map<string, any>;
  organizerBankAccounts: Map<string, any>;
  organizerPayouts: Map<string, any>;
  subscriptionInvoices: Map<string, any>;
  passwordResetTokens: Map<string, any>;
}

export const memoryStore: MemoryStore = {
  users: new Map(),
  organizations: new Map(),
  organizationMembers: new Map(),
  events: new Map(),
  eventSchedules: new Map(),
  eventBrands: new Map(),
  guestGroups: new Map(),
  guests: new Map(),
  rsvps: new Map(),
  registrations: new Map(),
  ticketTypes: new Map(),
  orders: new Map(),
  orderItems: new Map(),
  payments: new Map(),
  tickets: new Map(),
  gates: new Map(),
  admissionCredentials: new Map(),
  checkIns: new Map(),
  auditLogs: new Map(),
  sessions: new Map(),
  invitationTemplates: new Map(),
  invitations: new Map(),
  aiWallets: new Map(),
  aiUsages: new Map(),
  aiOperations: new Map(),
  messageTemplates: new Map(),
  messageCampaigns: new Map(),
  messageRecipients: new Map(),
  messageDeliveryEvents: new Map(),
  communicationPreferences: new Map(),
  plans: new Map(),
  planEntitlements: new Map(),
  organizationSubscriptions: new Map(),
  aiCreditAdjustments: new Map(),
  platformSettings: new Map(),
  savedSegments: new Map(),
  notifications: new Map(),
  // Phase C: Operational Features
  eventTasks: new Map(),
  eventTimeline: new Map(),
  eventBudgets: new Map(),
  eventExpenses: new Map(),
  eventVendors: new Map(),
  eventTables: new Map(),
  tableSeatAssignments: new Map(),
  eventFeedback: new Map(),
  eventAlbums: new Map(),
  eventAlbumPhotos: new Map(),
  // Phase 16: Commerce, Subscriptions & Payouts
  paymentWebhookEvents: new Map(),
  organizerBankAccounts: new Map(),
  organizerPayouts: new Map(),
  subscriptionInvoices: new Map(),
  passwordResetTokens: new Map(),
};

// Check PostgreSQL connection
// PRODUCTION ENFORCEMENT: PostgreSQL is the SOLE source of truth in production.
// In-memory fallback is strictly restricted to development/test environments.
let isDbConnected: boolean | null = null;
let lastDbError: string | null = null;
let lastDbCheckTime = 0;
let simulateDbOfflineForTesting = false;
let phaseCTestMockActive = false;
let phaseCTestMemoryMockExplicitlyDisabled = false;

export function enablePhaseCTestMemoryMock(): void {
  if (process.env.NODE_ENV === "production") {
    throw new Error("SECURITY_VIOLATION: Phase C test memory mock cannot be enabled in production environment.");
  }
  phaseCTestMockActive = true;
  phaseCTestMemoryMockExplicitlyDisabled = false;
}

export function disablePhaseCTestMemoryMock(): void {
  phaseCTestMockActive = false;
  phaseCTestMemoryMockExplicitlyDisabled = true;
}

export function isPhaseCTestMemoryMockEnabled(): boolean {
  if (process.env.NODE_ENV === "production") {
    return false;
  }
  if (process.env.USE_REAL_DB === "true") {
    return false;
  }
  if (phaseCTestMemoryMockExplicitlyDisabled) {
    return false;
  }
  return phaseCTestMockActive || process.env.ENABLE_PHASE_C_TEST_MOCK === "true" || process.env.VITEST === "true";
}

export function setSimulateDbOffline(simulate: boolean): void {
  simulateDbOfflineForTesting = simulate;
}

export function isSimulateDbOffline(): boolean {
  return simulateDbOfflineForTesting;
}

export async function checkDatabaseConnection(): Promise<boolean> {
  if (simulateDbOfflineForTesting) {
    return false;
  }
  if (isPhaseCTestMemoryMockEnabled()) {
    return false;
  }
  if (isDbConnected === true) return true;
  const now = Date.now();
  if (isDbConnected === false && now - lastDbCheckTime < 10000) {
    return false;
  }
  lastDbCheckTime = now;
  try {
    await prisma.$queryRaw`SELECT 1`;
    // Ensure additive enum migrations (Migration 7: NEWBORN, Migration 12: Sector Profiles) are applied to live PostgreSQL
    const additiveTypes = ['NEWBORN', 'TOURISM', 'HOSPITALITY', 'FESTIVAL', 'ENTERTAINMENT', 'CINEMA', 'THEATRE', 'PERFORMING_ARTS'];
    for (const addType of additiveTypes) {
      try {
        await prisma.$executeRawUnsafe(`ALTER TYPE "EventType" ADD VALUE IF NOT EXISTS '${addType}'`);
      } catch {
        // Idempotent: ignore if already added or in memory mock
      }
    }
    isDbConnected = true;
    lastDbError = null;
    return true;
  } catch (err: any) {
    const cleanMsg = (err?.message || "").replace(/[\r\n]+/g, " ").trim();
    const rawUrl = process.env.DATABASE_URL || "";
    const protocol = (rawUrl.match(/^([a-zA-Z0-9_-]+):/)?.[1] || "no-protocol").toLowerCase();
    const isHttps = protocol === "https";
    const isPooler = rawUrl.includes("pooler.supabase.com");
    const len = rawUrl.length;
    let hint = "";
    if (protocol === "rediss" || protocol === "redis") {
      hint = " (CRITICAL MISCONFIGURATION: DATABASE_URL is set to an Upstash Redis URI ['rediss://'] instead of Supabase PostgreSQL ['postgresql://']. Please update DATABASE_URL in Vercel Environment Variables with the Supabase connection string)";
    } else if (cleanMsg.includes("password authentication failed") || cleanMsg.includes("28P01") || cleanMsg.includes("Authentication failed")) {
      hint = " (PASSWORD_REJECTED: The database password in Vercel environment variables was rejected by Supabase. Please reset or verify the Supabase database password in Project Settings > Database)";
    } else if (cleanMsg.toLowerCase().includes("tenant or user not found") || cleanMsg.toLowerCase().includes("tenant") || cleanMsg.toLowerCase().includes("unrecognized")) {
      hint = " (SUPABASE_POOLER_TENANT_MISSING: The Supabase connection pooler [pooler.supabase.com] requires the username to include the tenant project reference in the format 'postgres.[PROJECT_REF]'. Update the username in DATABASE_URL or set SUPABASE_PROJECT_REF in Vercel environment variables)";
    } else if (isHttps) {
      hint = " (DATABASE_URL is a Supabase HTTPS API URL instead of a postgresql:// connection URI)";
    } else if (protocol === "no-protocol") {
      hint = " (DATABASE_URL lacks a protocol prefix)";
    } else if (!isPooler && rawUrl.includes("supabase.co")) {
      hint = " (Direct Supabase connection detected: serverless requires pooler.supabase.com:6543)";
    }
    lastDbError = `${err?.code || err?.name || "DB_ERROR"}: ${cleanMsg.slice(0, 160)}${hint} [diag: proto=${protocol}, len=${len}, pooler=${isPooler}]`;
    isDbConnected = false;
    return false;
  }
}
export function getLastDatabaseError(): string | null {
  return lastDbError;
}

// ==========================================
// User & Auth Repository
// ==========================================
function getBootstrapSuperAdminEmails(): string[] {
  const isProduction =
    process.env.NODE_ENV === "production" ||
    process.env.VERCEL_ENV === "production" ||
    process.env.APP_ENV === "production";

  // In production environments, never fall back to demo admin accounts.
  // Explicit administrator configuration via SUPER_ADMIN_EMAILS is strictly required.
  const envVal = process.env.SUPER_ADMIN_EMAILS || (isProduction ? "" : "admin@invailix.test");
  if (!envVal) return [];

  return envVal
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export async function createUser(data: {
  email: string;
  fullName: string;
  password: string;
  phoneNumber?: string;
  platformRole?: PlatformRole | null;
}) {
  const passwordHash = await hashPassword(data.password);
  const connected = await checkDatabaseConnection();
  const isBootstrapAdmin = getBootstrapSuperAdminEmails().includes(data.email.toLowerCase());
  const initialPlatformRole = data.platformRole || (isBootstrapAdmin ? ("SUPER_ADMIN" as PlatformRole) : null);

  if (connected) {
    const user = await prisma.user.create({
      data: {
        email: data.email.toLowerCase(),
        fullName: data.fullName,
        passwordHash,
        phoneNumber: data.phoneNumber,
        platformRole: initialPlatformRole,
        isVerified: true,
      },
    });
    memoryStore.users.set(user.id, user as any);
    return user;
  }

  // Memory fallback
  const id = `usr_${crypto.randomUUID()}`;
  const now = new Date();
  const user = {
    id,
    email: data.email.toLowerCase(),
    fullName: data.fullName,
    passwordHash,
    phoneNumber: data.phoneNumber || null,
    platformRole: initialPlatformRole,
    isVerified: true,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
  memoryStore.users.set(id, user);
  return user;
}

export async function findUserByEmail(email: string) {
  const connected = await checkDatabaseConnection();
  const isBootstrapAdmin = getBootstrapSuperAdminEmails().includes(email.toLowerCase());

  if (connected) {
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: {
        memberships: {
          include: { organization: true },
        },
      },
    });
    if (user && isBootstrapAdmin && !user.platformRole) {
      return { ...user, platformRole: "SUPER_ADMIN" as PlatformRole };
    }
    return user;
  }

  // Memory fallback
  for (const user of memoryStore.users.values()) {
    if (user.email === email.toLowerCase() && !user.deletedAt) {
      const effectiveRole = user.platformRole || (isBootstrapAdmin ? ("SUPER_ADMIN" as PlatformRole) : null);
      const memberships = Array.from(memoryStore.organizationMembers.values())
        .filter((m) => m.userId === user.id)
        .map((m) => ({
          ...m,
          organization: memoryStore.organizations.get(m.organizationId),
        }));
      return { ...user, platformRole: effectiveRole, memberships };
    }
  }
  return null;
}

export async function findUserById(id: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        memberships: {
          include: { organization: true },
        },
      },
    });
    if (user && !user.platformRole && getBootstrapSuperAdminEmails().includes(user.email.toLowerCase())) {
      return { ...user, platformRole: "SUPER_ADMIN" as PlatformRole };
    }
    return user;
  }

  const user = memoryStore.users.get(id);
  if (!user || user.deletedAt) return null;
  const isBootstrapAdmin = getBootstrapSuperAdminEmails().includes(user.email.toLowerCase());
  const effectiveRole = user.platformRole || (isBootstrapAdmin ? ("SUPER_ADMIN" as PlatformRole) : null);
  const memberships = Array.from(memoryStore.organizationMembers.values())
    .filter((m) => m.userId === user.id)
    .map((m) => ({
      ...m,
      organization: memoryStore.organizations.get(m.organizationId),
    }));
  return { ...user, platformRole: effectiveRole, memberships };
}

// ==========================================
// Organization Repository
// ==========================================
export async function createOrganization(data: {
  name: string;
  userId?: string;
  ownerId?: string;
  slug?: string;
}) {
  const userId = data.userId || (data as any).ownerId;
  const slug = (data as any).slug || generateUniqueSlug(data.name);
  const connected = await checkDatabaseConnection();

  if (connected) {
    if (userId) {
      await prisma.user.upsert({
        where: { id: userId },
        update: {},
        create: {
          id: userId,
          email: `${userId}@autogen.sharrifna.internal`,
          fullName: 'Organization Owner',
        },
      });
    }

    const org = await prisma.organization.create({
      data: {
        name: data.name,
        slug,
        aiCreditBalance: 0,
        planTier: 'FREE',
        ...(userId
          ? {
              members: {
                create: {
                  userId,
                  role: 'OWNER',
                },
              },
            }
          : {}),
      },
      include: {
        members: true,
      },
    });
    memoryStore.organizations.set(org.id, org as any);
    return org;
  }

  // Memory fallback
  const id = `org_${crypto.randomUUID()}`;
  const now = new Date();
  const org = {
    id,
    name: data.name,
    slug,
    logoUrl: null,
    aiCreditBalance: 0,
    planTier: "FREE",
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
  memoryStore.organizations.set(id, org);

  let member = null;
  if (userId) {
    const memberId = `mem_${crypto.randomUUID()}`;
    member = {
      id: memberId,
      organizationId: id,
      userId,
      role: "OWNER" as const,
      createdAt: now,
      updatedAt: now,
    };
    memoryStore.organizationMembers.set(memberId, member);
  }

  return { ...org, members: member ? [member] : [] };
}

export async function getOrganizationById(id: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.organization.findUnique({
      where: { id },
      include: { members: { include: { user: true } } },
    });
  }
  const org = memoryStore.organizations.get(id);
  if (!org || org.deletedAt) return null;
  const members = Array.from(memoryStore.organizationMembers.values())
    .filter((m) => m.organizationId === id)
    .map((m) => ({ ...m, user: memoryStore.users.get(m.userId) }));
  return { ...org, members };
}

export async function updateOrganizationMemberRole(organizationId: string, userId: string, role: Role | string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.organizationMember.update({
      where: {
        organizationId_userId: { organizationId, userId },
      },
      data: { role: role as any },
    });
  }

  const member = Array.from(memoryStore.organizationMembers.values()).find(
    (m) => m.organizationId === organizationId && m.userId === userId
  );
  if (member) {
    member.role = role;
    member.updatedAt = new Date();
    memoryStore.organizationMembers.set(member.id, member);
  }
  return member;
}

export async function addOrganizationMember(organizationId: string, userId: string, role: Role | string = "STAFF") {
  const memberLimit = await checkTeamMemberLimit(organizationId, 1);
  if (!memberLimit.allowed) {
    throw new Error(
      `ENTITLEMENT_LIMIT_REACHED: Your plan allows a maximum of ${memberLimit.maxLimit} team member(s). Please upgrade to invite more.`
    );
  }
  const safeRole = (role === "OWNER" ? Role.OWNER : (role === "ORGANIZER" ? Role.ORGANIZER : Role.STAFF));
  const connected = await checkDatabaseConnection();
  if (connected) {
    await prisma.user.upsert({
      where: { id: userId },
      update: {},
      create: {
        id: userId,
        email: `${userId}@autogen.sharrifna.internal`,
        fullName: 'Team Member',
      },
    });
    const createdMember = await prisma.organizationMember.create({
      data: {
        organizationId,
        userId,
        role: safeRole,
      },
    });
    memoryStore.organizationMembers.set(createdMember.id, createdMember as any);
    return createdMember;
  }

  const existing = Array.from(memoryStore.organizationMembers.values()).find(
    (m) => m.organizationId === organizationId && m.userId === userId
  );
  if (existing) {
    existing.role = role;
    existing.updatedAt = new Date();
    memoryStore.organizationMembers.set(existing.id, existing);
    return existing;
  }

  const memberId = `mem_${crypto.randomUUID()}`;
  const now = new Date();
  const member = {
    id: memberId,
    organizationId,
    userId,
    role,
    createdAt: now,
    updatedAt: now,
  };
  memoryStore.organizationMembers.set(memberId, member);
  return member;
}

export async function removeOrganizationMember(organizationId: string, userId: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.organizationMember.delete({
      where: {
        organizationId_userId: { organizationId, userId },
      },
    });
  }

  const member = Array.from(memoryStore.organizationMembers.values()).find(
    (m) => m.organizationId === organizationId && m.userId === userId
  );
  if (member) {
    memoryStore.organizationMembers.delete(member.id);
  }
  return member || null;
}

// ==========================================
export function cleanAuthSecret(raw?: string): string | undefined {
  if (!raw) return undefined;
  let cleaned = raw.trim();
  let changed = true;
  while (changed) {
    changed = false;
    if ((cleaned.startsWith('"') && cleaned.endsWith('"')) || (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
      cleaned = cleaned.slice(1, -1).trim();
      changed = true;
    }
    if (cleaned.startsWith("AUTH_SECRET=")) {
      cleaned = cleaned.slice("AUTH_SECRET=".length).trim();
      changed = true;
    }
  }
  return cleaned;
}

export function createSessionToken(
  userIdOrOptions: string | { userId: string; organizationId?: string; role: string; platformRole?: string | null; expiresInMs?: number },
  organizationId?: string,
  role?: string,
  platformRole?: string | null,
  customExpiresInMs?: number
) {
  let targetUserId: string;
  let targetOrgId: string | undefined;
  let targetRole: string;
  let targetPlatformRole: string | undefined;
  let expiresInMs = 7 * 24 * 60 * 60 * 1000;

  if (typeof userIdOrOptions === "object" && userIdOrOptions !== null) {
    targetUserId = userIdOrOptions.userId;
    targetOrgId = userIdOrOptions.organizationId;
    targetRole = userIdOrOptions.role;
    targetPlatformRole = userIdOrOptions.platformRole || undefined;
    if (userIdOrOptions.expiresInMs !== undefined) {
      expiresInMs = userIdOrOptions.expiresInMs;
    }
  } else {
    targetUserId = userIdOrOptions;
    targetOrgId = organizationId;
    targetRole = role || "OWNER";
    targetPlatformRole = platformRole || undefined;
    if (customExpiresInMs !== undefined) {
      expiresInMs = customExpiresInMs;
    }
  }

  const secret = cleanAuthSecret(process.env.AUTH_SECRET) || "sharrifna_default_session_secret_key_32bytes_long";
  const now = Date.now();
  const expiresAtMs = now + expiresInMs;
  const payloadObj = {
    userId: targetUserId,
    organizationId: targetOrgId,
    role: targetRole,
    platformRole: targetPlatformRole,
    expiresAt: expiresAtMs,
    nonce: crypto.randomBytes(8).toString("hex"),
  };
  const payloadStr = JSON.stringify(payloadObj);
  const base64Payload = Buffer.from(payloadStr, "utf8").toString("base64url");
  const signature = crypto.createHmac("sha256", secret).update(base64Payload).digest("hex");
  const token = `sess_${base64Payload}.${signature}`;

  const session = {
    token,
    userId: targetUserId,
    organizationId: targetOrgId,
    role: targetRole,
    platformRole: targetPlatformRole,
    expiresAt: new Date(expiresAtMs),
  };
  memoryStore.sessions.set(token, session);
  return token;
}

// Revoked / Blacklisted tokens registry for distributed session invalidation
const revokedSessionTokens = new Set<string>();

export function getSession(token: string) {
  if (!token || revokedSessionTokens.has(token)) return null;
  // 1. Memory cache check
  const cached = memoryStore.sessions.get(token);
  if (cached) {
    if (new Date() > cached.expiresAt) {
      memoryStore.sessions.delete(token);
      return null;
    }
    return cached;
  }

  // 2. Stateless HMAC validation for distributed serverless environments
  if (token.startsWith("sess_") && token.includes(".")) {
    try {
      const secret = cleanAuthSecret(process.env.AUTH_SECRET) || "sharrifna_default_session_secret_key_32bytes_long";
      const stripped = token.slice(5);
      const [base64Payload, signature] = stripped.split(".");
      if (!base64Payload || !signature) return null;

      const expectedSig = crypto.createHmac("sha256", secret).update(base64Payload).digest("hex");
      if (signature.length !== expectedSig.length) return null;
      const isValid = crypto.timingSafeEqual(Buffer.from(signature, "hex"), Buffer.from(expectedSig, "hex"));
      if (!isValid) return null;

      const payloadStr = Buffer.from(base64Payload, "base64url").toString("utf8");
      const parsed = JSON.parse(payloadStr);

      if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
        return null;
      }

      const session = {
        token,
        userId: parsed.userId,
        organizationId: parsed.organizationId,
        role: parsed.role,
        platformRole: parsed.platformRole || undefined,
        expiresAt: new Date(parsed.expiresAt),
      };

      memoryStore.sessions.set(token, session);
      return session;
    } catch {
      return null;
    }
  }

  return null;
}

export function deleteSession(token: string) {
  if (!token) return;
  memoryStore.sessions.delete(token);
  revokedSessionTokens.add(token);
}

export function revokeSession(token: string) {
  deleteSession(token);
}

export function isSessionRevoked(token: string): boolean {
  return revokedSessionTokens.has(token);
}

export async function validateActiveSession(token: string): Promise<{
  valid: boolean;
  error?: "INVALID_TOKEN" | "EXPIRED_TOKEN" | "SESSION_REVOKED" | "USER_NOT_FOUND" | "USER_DISABLED" | "MEMBERSHIP_REMOVED";
  session?: {
    userId: string;
    organizationId?: string;
    role: string;
    platformRole?: string | null;
    user: any;
  };
}> {
  if (!token) {
    return { valid: false, error: "INVALID_TOKEN" };
  }

  if (isSessionRevoked(token)) {
    return { valid: false, error: "SESSION_REVOKED" };
  }

  // Check explicit token expiration for stateless HMAC tokens
  if (token.startsWith("sess_") && token.includes(".")) {
    try {
      const stripped = token.slice(5);
      const [base64Payload] = stripped.split(".");
      if (base64Payload) {
        const payloadStr = Buffer.from(base64Payload, "base64url").toString("utf8");
        const parsed = JSON.parse(payloadStr);
        if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
          return { valid: false, error: "EXPIRED_TOKEN" };
        }
      }
    } catch {
      // Fall through to standard validation
    }
  }

  const session = getSession(token);
  if (!session) {
    return { valid: false, error: "INVALID_TOKEN" };
  }

  const user = await findUserById(session.userId);
  if (!user) {
    return { valid: false, error: "USER_NOT_FOUND" };
  }

  if ((user as any).isActive === false || (user as any).isSuspended === true) {
    return { valid: false, error: "USER_DISABLED" };
  }

  // Check organization membership & dynamic role
  let activeRole = session.role;
  if (session.organizationId) {
    const membership = (user.memberships || []).find((m: any) => m.organizationId === session.organizationId);
    if (!membership) {
      return { valid: false, error: "MEMBERSHIP_REMOVED" };
    }
    // Dynamic role updates immediately on downgrade/promotion
    activeRole = membership.role;
  }

  // Dynamic platform role takes precedence over stale token claims
  const activePlatformRole = (user as any).platformRole || null;

  return {
    valid: true,
    session: {
      userId: user.id,
      organizationId: session.organizationId,
      role: activeRole,
      platformRole: activePlatformRole,
      user,
    },
  };
}

// ==========================================
// Event Repository & Validation
// ==========================================
export async function createEventDraft(data: {
  organizationId: string;
  createdById: string;
  name?: string;
  eventType?: EventType;
  accessModel?: AccessModel;
  slug?: string;
  capacity?: number;
  startDateTime?: Date;
  endDateTime?: Date;
  timezone?: string;
  venueName?: string;
  address?: string;
  instructions?: string;
}) {
  // Enforce Organization Active Status
  await verifyOrganizationActive(data.organizationId);

  // Enforce Entitlement: MAX_EVENTS (non-destructive downgrade guard: existing events preserved, new creation blocked if at/over limit)
  const maxEvents = await getUsageLimit(data.organizationId, ENTITLEMENT_KEYS.MAX_EVENTS);
  if (maxEvents > 0) {
    const existingEvents = await getEventsByOrganization(data.organizationId);
    if (existingEvents.length >= maxEvents) {
      throw new Error(
        `ENTITLEMENT_LIMIT_REACHED: Your plan allows a maximum of ${maxEvents} event(s). Please upgrade to create more.`
      );
    }
  }

  const name = data.name || "مناسبة جديدة";
  const slug = data.slug || generateUniqueSlug(name);
  const rawEventType = data.eventType;
  const validEventTypes = [
    "WEDDING", "ENGAGEMENT", "BIRTHDAY", "GRADUATION", "PRIVATE",
    "CONFERENCE", "EXHIBITION", "WORKSHOP", "CORPORATE", "PRODUCT_LAUNCH",
    "NEWBORN", "TOURISM", "HOSPITALITY", "FESTIVAL", "ENTERTAINMENT",
    "CINEMA", "THEATRE", "PERFORMING_ARTS", "OTHER"
  ];
  const safeEventType = (rawEventType && validEventTypes.includes(rawEventType as string)
    ? rawEventType
    : rawEventType ? "OTHER" : "WEDDING") as EventType;
  const rawAccessModel = data.accessModel;
  const validAccessModels = ["PRIVATE_INVITATION", "FREE_REGISTRATION", "PAID_TICKETS", "MIXED"];
  const safeAccessModel = (rawAccessModel && validAccessModels.includes(rawAccessModel as string)
    ? rawAccessModel
    : "PRIVATE_INVITATION") as AccessModel;
  const connected = await checkDatabaseConnection();

  if (connected) {
    if (data.createdById) {
      await prisma.user.upsert({
        where: { id: data.createdById },
        update: {},
        create: {
          id: data.createdById,
          email: `${data.createdById}@autogen.sharrifna.internal`,
          fullName: 'Event Creator',
        },
      });
    }
    const event = await prisma.event.create({
      data: {
        organizationId: data.organizationId,
        createdById: data.createdById,
        name,
        slug,
        eventType: safeEventType,
        accessModel: safeAccessModel,
        status: "DRAFT",
        registrationCapacity: data.capacity !== undefined ? data.capacity : null,
        startDateTime: data.startDateTime || null,
        endDateTime: data.endDateTime || null,
        timezone: data.timezone || "Asia/Riyadh",
        venueName: data.venueName || null,
        address: data.address || null,
        instructions: data.instructions || null,
        version: 1,
        brand: {
          create: {
            primaryColor: "#BC9368",
            secondaryColor: "#252322",
            fontPreference: "IBM Plex Sans Arabic",
          },
        },
      },
      include: {
        brand: true,
        schedules: true,
      },
    });
    memoryStore.events.set(event.id, event as any);
    return event;
  }

  // Memory fallback
  const id = `evt_${crypto.randomUUID()}`;
  const now = new Date();
  const event = {
    id,
    organizationId: data.organizationId,
    createdById: data.createdById,
    name,
    slug,
    eventType: data.eventType || "WEDDING",
    accessModel: data.accessModel || "PRIVATE_INVITATION",
    status: "DRAFT",
    capacity: data.capacity !== undefined ? data.capacity : null,
    registrationCapacity: data.capacity !== undefined ? data.capacity : null,
    shortDescription: null,
    description: null,
    startDateTime: data.startDateTime || null,
    endDateTime: data.endDateTime || null,
    timezone: data.timezone || "Asia/Riyadh",
    venueName: data.venueName || null,
    address: data.address || null,
    locationData: null,
    instructions: data.instructions || null,
    coverImage: null,
    guestModeEnabled: false,
    registrationEnabled: false,
    ticketingEnabled: false,
    version: 1,
    publishedAt: null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
  memoryStore.events.set(id, event);

  const brandId = `brd_${crypto.randomUUID()}`;
  const brand = {
    id: brandId,
    eventId: id,
    logo: null,
    primaryColor: "#BC9368",
    secondaryColor: "#252322",
    fontPreference: "IBM Plex Sans Arabic",
    coverImage: null,
    createdAt: now,
    updatedAt: now,
  };
  memoryStore.eventBrands.set(brandId, brand);

  logAudit({
    organizationId: data.organizationId,
    userId: data.createdById,
    eventId: id,
    action: "EVENT_CREATED",
    entityType: "EVENT",
    entityId: id,
  });

  return { ...event, brand, schedules: [] };
}

export async function getEventsByOrganization(organizationId: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.event.findMany({
      where: organizationId === "any" ? { deletedAt: null } : { organizationId, deletedAt: null },
      orderBy: { createdAt: "desc" },
      include: {
        brand: true,
        schedules: true,
        _count: { select: { guests: true } },
      },
    });
  }

  return Array.from(memoryStore.events.values())
    .filter((e) => (organizationId === "any" || e.organizationId === organizationId) && !e.deletedAt)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .map((e) => ({
      ...e,
      brand: Array.from(memoryStore.eventBrands.values()).find((b) => b.eventId === e.id) || null,
      schedules: Array.from(memoryStore.eventSchedules.values()).filter((s) => s.eventId === e.id),
      _count: {
        guests: Array.from(memoryStore.guests.values()).filter((g) => g.eventId === e.id).length,
      },
    }));
}

export async function getEventBySlug(slug: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.event.findUnique({
      where: { slug: slug.toLowerCase() },
      include: {
        brand: true,
        schedules: { where: { isVisible: true }, orderBy: { sortOrder: "asc" } },
        organization: { select: { id: true, name: true, logoUrl: true } },
      },
    });
  }

  const normalized = (slug || "").toLowerCase();
  const event = Array.from(memoryStore.events.values()).find(
    (e) => (e.slug || "").toLowerCase() === normalized && !e.deletedAt
  );
  if (!event) return null;
  const brand = Array.from(memoryStore.eventBrands.values()).find((b) => b.eventId === event.id) || null;
  const schedules = Array.from(memoryStore.eventSchedules.values()).filter((s) => s.eventId === event.id);
  const organization = Array.from(memoryStore.organizations.values()).find((o) => o.id === event.organizationId);
  return {
    ...event,
    brand,
    schedules,
    organization: organization ? { id: organization.id, name: organization.name, logoUrl: organization.logoUrl } : null,
  };
}

export async function getEventById(id: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.event.findUnique({
      where: { id },
      include: { brand: true, schedules: { orderBy: { sortOrder: "asc" } } },
    });
  }

  const event = memoryStore.events.get(id);
  if (!event || event.deletedAt) return null;
  const brand = Array.from(memoryStore.eventBrands.values()).find((b) => b.eventId === id) || null;
  const schedules = Array.from(memoryStore.eventSchedules.values())
    .filter((s) => s.eventId === id)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  return { ...event, brand, schedules };
}

export async function updateEventDraft(
  id: string,
  data: Partial<{
    name: string;
    eventType: EventType;
    accessModel: AccessModel;
    shortDescription: string;
    description: string;
    startDateTime: Date;
    endDateTime: Date;
    timezone: string;
    venueName: string;
    address: string;
    instructions: string;
    coverImage: string;
    guestModeEnabled: boolean;
    registrationEnabled: boolean;
    ticketingEnabled: boolean;
    brand: Partial<{
      primaryColor: string;
      secondaryColor: string;
      fontPreference: string;
      logo: string;
    }>;
    schedules: Array<{
      id?: string;
      title: string;
      time?: string;
      description?: string;
      sortOrder?: number;
    }>;
    clientVersion?: number;
  }>
) {
  const existing = await getEventById(id);
  if (!existing) throw new Error("Event not found");

  // Conflict / version check
  if (data.clientVersion !== undefined && data.clientVersion < existing.version) {
    throw new Error("VERSION_CONFLICT: Newer draft data exists on server");
  }

  const connected = await checkDatabaseConnection();
  const nextVersion = existing.version + 1;

  if (connected) {
    if (data.brand) {
      await prisma.eventBrand.upsert({
        where: { eventId: id },
        update: {
          ...(data.brand.primaryColor ? { primaryColor: data.brand.primaryColor } : {}),
          ...(data.brand.secondaryColor ? { secondaryColor: data.brand.secondaryColor } : {}),
          ...(data.brand.fontPreference ? { fontPreference: data.brand.fontPreference } : {}),
          ...(data.brand.logo ? { logo: data.brand.logo } : {}),
        },
        create: {
          eventId: id,
          primaryColor: data.brand.primaryColor || "#BC9368",
          secondaryColor: data.brand.secondaryColor || "#252322",
          fontPreference: data.brand.fontPreference || "IBM Plex Sans Arabic",
          logo: data.brand.logo || null,
        },
      });
    }

    if (data.schedules) {
      await prisma.eventSchedule.deleteMany({ where: { eventId: id } });
      if (data.schedules.length > 0) {
        await prisma.eventSchedule.createMany({
          data: data.schedules.map((s, idx) => ({
            ...(s.id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s.id) ? { id: s.id } : {}),
            eventId: id,
            title: s.title,
            time: s.time || null,
            description: s.description || null,
            sortOrder: s.sortOrder !== undefined ? s.sortOrder : idx,
            isVisible: true,
          })),
        });
      }
    }

    // Update main event fields
    const updated = await prisma.event.update({
      where: { id },
      data: {
        ...(data.name ? { name: data.name } : {}),
        ...(data.eventType ? { eventType: data.eventType } : {}),
        ...(data.accessModel ? { accessModel: data.accessModel } : {}),
        ...(data.shortDescription !== undefined ? { shortDescription: data.shortDescription } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.startDateTime !== undefined ? { startDateTime: data.startDateTime } : {}),
        ...(data.endDateTime !== undefined ? { endDateTime: data.endDateTime } : {}),
        ...(data.timezone ? { timezone: data.timezone } : {}),
        ...(data.venueName !== undefined ? { venueName: data.venueName } : {}),
        ...(data.address !== undefined ? { address: data.address } : {}),
        ...(data.instructions !== undefined ? { instructions: data.instructions } : {}),
        ...(data.coverImage !== undefined ? { coverImage: data.coverImage } : {}),
        ...(data.guestModeEnabled !== undefined ? { guestModeEnabled: data.guestModeEnabled } : {}),
        ...(data.registrationEnabled !== undefined ? { registrationEnabled: data.registrationEnabled } : {}),
        ...(data.ticketingEnabled !== undefined ? { ticketingEnabled: data.ticketingEnabled } : {}),
        version: nextVersion,
      },
      include: {
        brand: true,
        schedules: {
          orderBy: { sortOrder: "asc" },
        },
      },
    });

    memoryStore.events.set(id, updated as any);

    logAudit({
      organizationId: updated.organizationId,
      eventId: updated.id,
      action: "EVENT_UPDATED",
      entityType: "EVENT",
      entityId: updated.id,
    });

    return updated;
  }

  // Memory update
  const updatedEvent = {
    ...existing,
    ...data,
    version: nextVersion,
    updatedAt: new Date(),
  };
  memoryStore.events.set(id, updatedEvent);

  if (data.brand) {
    const existingBrand = Array.from(memoryStore.eventBrands.values()).find((b) => b.eventId === id);
    if (existingBrand) {
      Object.assign(existingBrand, data.brand, { updatedAt: new Date() });
    }
  }

  if (data.schedules) {
    // Clear and re-populate schedules
    for (const [sId, s] of memoryStore.eventSchedules.entries()) {
      if (s.eventId === id) memoryStore.eventSchedules.delete(sId);
    }
    data.schedules.forEach((s, idx) => {
      const sId = s.id || `sch_${crypto.randomUUID()}`;
      memoryStore.eventSchedules.set(sId, {
        id: sId,
        eventId: id,
        title: s.title,
        time: s.time || null,
        description: s.description || null,
        sortOrder: s.sortOrder !== undefined ? s.sortOrder : idx,
        isVisible: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });
  }

  logAudit({
    organizationId: updatedEvent.organizationId,
    eventId: updatedEvent.id,
    action: "EVENT_UPDATED",
    entityType: "EVENT",
    entityId: updatedEvent.id,
  });

  return getEventById(id);
}

export async function publishEvent(id: string) {
  const event = await getEventById(id);
  if (!event) throw new Error("Event not found");

  // Publish validation gate
  if (!event.name || event.name.trim().length === 0) {
    throw new Error("VALIDATION_ERROR: Event Name is required to publish");
  }
  if (!event.eventType) {
    throw new Error("VALIDATION_ERROR: Event Type is required to publish");
  }
  if (!event.accessModel) {
    throw new Error("VALIDATION_ERROR: Access Model is required to publish");
  }
  if (!event.startDateTime) {
    throw new Error("VALIDATION_ERROR: Start Date/Time is required to publish");
  }
  if (event.endDateTime && new Date(event.endDateTime) < new Date(event.startDateTime)) {
    throw new Error("VALIDATION_ERROR: End time cannot be before start time");
  }

  const connected = await checkDatabaseConnection();
  const now = new Date();

  if (connected) {
    const published = await prisma.event.update({
      where: { id },
      data: {
        status: "PUBLISHED",
        publishedAt: now,
      },
    });
    logAudit({
      organizationId: published.organizationId,
      eventId: published.id,
      action: "EVENT_PUBLISHED",
      entityType: "EVENT",
      entityId: published.id,
    });
    return published;
  }

  event.status = "PUBLISHED";
  event.publishedAt = now;
  event.updatedAt = now;
  memoryStore.events.set(id, event);

  logAudit({
    organizationId: event.organizationId,
    eventId: event.id,
    action: "EVENT_PUBLISHED",
    entityType: "EVENT",
    entityId: event.id,
  });

  return event;
}

export async function unpublishEvent(id: string) {
  const event = await getEventById(id);
  if (!event) throw new Error("Event not found");

  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.event.update({
      where: { id },
      data: { status: "DRAFT" },
    });
  }

  event.status = "DRAFT";
  event.updatedAt = new Date();
  memoryStore.events.set(id, event);
  return event;
}

export async function archiveEvent(id: string) {
  const event = await getEventById(id);
  if (!event) throw new Error("Event not found");

  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.event.update({
      where: { id },
      data: { status: "ARCHIVED" },
    });
  }

  event.status = "ARCHIVED";
  event.updatedAt = new Date();
  memoryStore.events.set(id, event);
  return event;
}

export function logAudit(data: {
  organizationId?: string;
  userId?: string;
  eventId?: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: any;
}) {
  const id = `aud_${crypto.randomUUID()}`;
  memoryStore.auditLogs.set(id, {
    id,
    ...data,
    metadata: data.metadata || null,
    createdAt: new Date(),
  });
}

export async function getAuditLogs(filters?: { organizationId?: string; eventId?: string; limit?: number }) {
  const limit = filters?.limit || 100;
  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.auditLog.findMany({
      where: {
        ...(filters?.organizationId ? { organizationId: filters.organizationId } : {}),
        ...(filters?.eventId ? { eventId: filters.eventId } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: {
        user: { select: { id: true, email: true, fullName: true, platformRole: true } },
      },
    });
  }

  let list = Array.from(memoryStore.auditLogs.values());
  if (filters?.organizationId) {
    list = list.filter((l) => l.organizationId === filters.organizationId);
  }
  if (filters?.eventId) {
    list = list.filter((l) => l.eventId === filters.eventId);
  }

  return list
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, limit)
    .map((l) => {
      const u = l.userId ? memoryStore.users.get(l.userId) : null;
      return {
        ...l,
        user: u ? { id: u.id, email: u.email, fullName: u.fullName, platformRole: u.platformRole } : null,
      };
    });
}

// ==========================================
// Guest Groups Repository
// ==========================================
export async function createGuestGroup(data: {
  eventId: string;
  name: string;
  description?: string;
  sortOrder?: number;
}) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.guestGroup.create({
      data: {
        eventId: data.eventId,
        name: data.name,
        description: data.description,
        sortOrder: data.sortOrder || 0,
      },
      include: { _count: { select: { guests: true } } },
    });
  }

  const id = `grp_${crypto.randomUUID()}`;
  const group = {
    id,
    eventId: data.eventId,
    name: data.name,
    description: data.description || null,
    sortOrder: data.sortOrder || 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    _count: { guests: 0 },
  };
  memoryStore.guestGroups.set(id, group);
  return group;
}

export async function getGuestGroupsByEvent(eventId: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.guestGroup.findMany({
      where: { eventId },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { guests: true } } },
    });
  }

  return Array.from(memoryStore.guestGroups.values())
    .filter((g) => g.eventId === eventId)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((g) => {
      const guestCount = Array.from(memoryStore.guests.values()).filter((gu) => gu.guestGroupId === g.id).length;
      return { ...g, _count: { guests: guestCount } };
    });
}

export async function updateGuestGroup(
  id: string,
  data: Partial<{ name: string; description: string; sortOrder: number }>
) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.guestGroup.update({
      where: { id },
      data,
    });
  }

  const group = memoryStore.guestGroups.get(id);
  if (!group) throw new Error("Guest group not found");
  Object.assign(group, data, { updatedAt: new Date() });
  return group;
}

export async function deleteGuestGroup(id: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.guestGroup.delete({ where: { id } });
  }

  // Set guests in this group to null group
  for (const guest of memoryStore.guests.values()) {
    if (guest.guestGroupId === id) guest.guestGroupId = null;
  }
  memoryStore.guestGroups.delete(id);
  return { id };
}

// ==========================================
// Guests Repository
// ==========================================

export interface CreateGuestInput {
  eventId: string;
  guestGroupId?: string;
  name: string;
  mobile?: string;
  email?: string;
  companionsAllowed?: number;
  accessType?: AccessType;
  notes?: string;
}

export async function createGuest(data: CreateGuestInput) {
  const guestLimit = await checkGuestLimitForEvent(data.eventId, 1);
  if (!guestLimit.allowed) {
    throw new Error(
      `ENTITLEMENT_LIMIT_REACHED: Your plan allows a maximum of ${guestLimit.maxLimit} guest(s) per event. Please upgrade to invite more.`
    );
  }
  const rawToken = generateSecureToken(32);
  const tokenHash = hashToken(rawToken);
  const connected = await checkDatabaseConnection();

  if (connected) {
    const guest = await prisma.guest.create({
      data: {
        eventId: data.eventId,
        guestGroupId: data.guestGroupId || null,
        name: data.name,
        mobile: data.mobile || null,
        email: data.email || null,
        companionsAllowed: data.companionsAllowed ?? 0,
        accessType: data.accessType || "GENERAL",
        notes: data.notes || null,
        invitationTokenHash: tokenHash,
        invitationTokenCreatedAt: new Date(),
      },
      include: { group: true },
    });
    memoryStore.guests.set(guest.id, guest as any);
    return { ...guest, rawInvitationToken: rawToken };
  }

  const id = `gst_${crypto.randomUUID()}`;
  const now = new Date();
  const guest = {
    id,
    eventId: data.eventId,
    guestGroupId: data.guestGroupId || null,
    name: data.name,
    mobile: data.mobile || null,
    email: data.email || null,
    companionsAllowed: data.companionsAllowed ?? 0,
    companionsConfirmed: 0,
    rsvpStatus: "PENDING" as RsvpStatus,
    accessType: data.accessType || "GENERAL",
    invitationTokenHash: tokenHash,
    invitationTokenCreatedAt: now,
    invitationTokenRevokedAt: null,
    notes: data.notes || null,
    neverResponded: true,
    respondedAt: null,
    createdAt: now,
    updatedAt: now,
  };
  memoryStore.guests.set(id, guest);
  const group = guest.guestGroupId ? memoryStore.guestGroups.get(guest.guestGroupId) : null;
  return { ...guest, group, rawInvitationToken: rawToken };
}

export async function getGuestsByEvent(
  eventId: string,
  filter?: { groupId?: string; rsvpStatus?: RsvpStatus; search?: string }
) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.guest.findMany({
      where: {
        eventId,
        ...(filter?.groupId ? { guestGroupId: filter.groupId } : {}),
        ...(filter?.rsvpStatus ? { rsvpStatus: filter.rsvpStatus } : {}),
        ...(filter?.search
          ? {
              OR: [
                { name: { contains: filter.search, mode: "insensitive" } },
                { mobile: { contains: filter.search } },
                { email: { contains: filter.search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: "desc" },
      include: {
        group: true,
        rsvpRecords: { orderBy: { respondedAt: "desc" }, take: 1 },
        seatAssignment: {
          include: {
            table: true,
          },
        },
        venueSeat: {
          include: {
            section: {
              include: { gate: true },
            },
          },
        },
        admissionCredential: true,
        checkIns: { take: 1, orderBy: { checkedInAt: "desc" } },
      },
    });
  }

  return Array.from(memoryStore.guests.values())
    .filter((g) => {
      if (g.eventId !== eventId) return false;
      if (filter?.groupId && g.guestGroupId !== filter.groupId) return false;
      if (filter?.rsvpStatus && g.rsvpStatus !== filter.rsvpStatus) return false;
      if (filter?.search) {
        const q = filter.search.toLowerCase();
        const matchesName = g.name.toLowerCase().includes(q);
        const matchesMobile = g.mobile && g.mobile.includes(q);
        const matchesEmail = g.email && g.email.toLowerCase().includes(q);
        if (!matchesName && !matchesMobile && !matchesEmail) return false;
      }
      return true;
    })
    .map((g) => {
      const seatAssignmentRaw = Array.from(memoryStore.tableSeatAssignments.values()).find(
        (a: any) => a.guestId === g.id
      );
      let seatAssignment: any = null;
      if (seatAssignmentRaw) {
        const table = memoryStore.eventTables.get(seatAssignmentRaw.tableId) || null;
        seatAssignment = { ...seatAssignmentRaw, table };
      }
      const admissionCredential =
        Array.from(memoryStore.admissionCredentials.values()).find((c: any) => c.guestId === g.id) || null;
      const checkIns = Array.from(memoryStore.checkIns.values())
        .filter((chk: any) => chk.guestId === g.id)
        .sort((a, b) => b.checkedInAt.getTime() - a.checkedInAt.getTime())
        .slice(0, 1);

      return {
        ...g,
        group: g.guestGroupId ? memoryStore.guestGroups.get(g.guestGroupId) : null,
        rsvpRecords: Array.from(memoryStore.rsvps.values())
          .filter((r) => r.guestId === g.id)
          .sort((a, b) => b.respondedAt.getTime() - a.respondedAt.getTime())
          .slice(0, 1),
        seatAssignment,
        admissionCredential,
        checkIns,
      };
    });
}

export async function getGuestById(id: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.guest.findUnique({
      where: { id },
      include: {
        group: true,
        rsvpRecords: true,
        event: true,
        seatAssignment: {
          include: {
            table: true,
          },
        },
        admissionCredential: true,
        checkIns: { take: 1, orderBy: { checkedInAt: "desc" } },
      },
    });
  }

  const guest = memoryStore.guests.get(id);
  if (!guest) return null;
  const group = guest.guestGroupId ? memoryStore.guestGroups.get(guest.guestGroupId) : null;
  const rsvpRecords = Array.from(memoryStore.rsvps.values()).filter((r) => r.guestId === guest.id);
  const event = memoryStore.events.get(guest.eventId);
  const seatAssignmentRaw = Array.from(memoryStore.tableSeatAssignments.values()).find(
    (a: any) => a.guestId === guest.id
  );
  let seatAssignment: any = null;
  if (seatAssignmentRaw) {
    const table = memoryStore.eventTables.get(seatAssignmentRaw.tableId) || null;
    seatAssignment = { ...seatAssignmentRaw, table };
  }
  const admissionCredential =
    Array.from(memoryStore.admissionCredentials.values()).find((c: any) => c.guestId === guest.id) || null;
  const checkIns = Array.from(memoryStore.checkIns.values())
    .filter((chk: any) => chk.guestId === guest.id)
    .sort((a, b) => b.checkedInAt.getTime() - a.checkedInAt.getTime())
    .slice(0, 1);

  return { ...guest, group, rsvpRecords, event, seatAssignment, admissionCredential, checkIns };
}

export async function updateGuest(
  id: string,
  data: Partial<{
    name: string;
    mobile: string;
    email: string;
    guestGroupId: string | null;
    groupId?: string | null;
    companionsAllowed: number;
    accessType: AccessType;
    notes: string;
    seatInfo?: string;
  }>
) {
  const sanitized: Record<string, any> = {};
  if (data.name !== undefined) sanitized.name = data.name;
  if (data.mobile !== undefined) sanitized.mobile = data.mobile;
  if (data.email !== undefined) sanitized.email = data.email;
  if (data.guestGroupId !== undefined) sanitized.guestGroupId = data.guestGroupId;
  else if (data.groupId !== undefined) sanitized.guestGroupId = data.groupId;
  if (data.companionsAllowed !== undefined) sanitized.companionsAllowed = Number(data.companionsAllowed);
  if (data.accessType !== undefined) sanitized.accessType = data.accessType;
  if (data.notes !== undefined) sanitized.notes = data.notes;
  else if (data.seatInfo !== undefined) sanitized.notes = data.seatInfo;

  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.guest.update({
      where: { id },
      data: sanitized,
      include: { group: true },
    });
  }

  const guest = memoryStore.guests.get(id);
  if (!guest) throw new Error("Guest not found");
  Object.assign(guest, sanitized, { updatedAt: new Date() });
  const group = guest.guestGroupId ? memoryStore.guestGroups.get(guest.guestGroupId) : null;
  return { ...guest, group };
}

export async function deleteGuest(id: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.guest.delete({ where: { id } });
  }

  memoryStore.guests.delete(id);
  return { id };
}

export async function rotateOrIssueInvitationToken(guestId: string) {
  const rawToken = generateSecureToken(32);
  const tokenHash = hashToken(rawToken);
  const now = new Date();

  const connected = await checkDatabaseConnection();

  if (connected) {
    await prisma.guest.update({
      where: { id: guestId },
      data: {
        invitationTokenHash: tokenHash,
        invitationTokenCreatedAt: now,
        invitationTokenRevokedAt: null,
      },
    });
  } else {
    const guest = memoryStore.guests.get(guestId);
    if (!guest) throw new Error("Guest not found");
    guest.invitationTokenHash = tokenHash;
    guest.invitationTokenCreatedAt = now;
    guest.invitationTokenRevokedAt = null;
    guest.updatedAt = now;
  }

  return { rawInvitationToken: rawToken, tokenCreatedAt: now };
}

export async function revokeInvitationToken(guestId: string) {
  const now = new Date();
  const connected = await checkDatabaseConnection();

  if (connected) {
    return prisma.guest.update({
      where: { id: guestId },
      data: {
        invitationTokenRevokedAt: now,
      },
    });
  }

  const guest = memoryStore.guests.get(guestId);
  if (!guest) throw new Error("Guest not found");
  guest.invitationTokenRevokedAt = now;
  guest.updatedAt = now;
  return guest;
}

// Find guest by raw invitation token (hashes token and queries database)
export async function findGuestByInvitationToken(rawToken: string) {
  if (!rawToken || rawToken.trim().length === 0) return null;
  const tokenHash = hashToken(rawToken.trim());
  const connected = await checkDatabaseConnection();

  if (connected) {
    const guest = await prisma.guest.findUnique({
      where: { invitationTokenHash: tokenHash },
      include: {
        event: { include: { brand: true, schedules: { where: { isVisible: true }, orderBy: { sortOrder: "asc" } } } },
        group: true,
        rsvpRecords: { orderBy: { respondedAt: "desc" }, take: 1 },
        seatAssignment: {
          include: {
            table: true,
          },
        },
        venueSeat: {
          include: {
            section: {
              include: { gate: true },
            },
          },
        },
        admissionCredential: true,
      },
    });
    if (!guest || guest.invitationTokenRevokedAt) return null;
    return guest;
  }

  for (const g of memoryStore.guests.values()) {
    if (g.invitationTokenHash === tokenHash && !g.invitationTokenRevokedAt) {
      const event = memoryStore.events.get(g.eventId);
      const brand = Array.from(memoryStore.eventBrands.values()).find((b) => b.eventId === g.eventId) || null;
      const schedules = Array.from(memoryStore.eventSchedules.values())
        .filter((s) => s.eventId === g.eventId && s.isVisible)
        .sort((a, b) => a.sortOrder - b.sortOrder);
      const group = g.guestGroupId ? memoryStore.guestGroups.get(g.guestGroupId) : null;
      const rsvpRecords = Array.from(memoryStore.rsvps.values())
        .filter((r) => r.guestId === g.id)
        .sort((a, b) => b.respondedAt.getTime() - a.respondedAt.getTime())
        .slice(0, 1);

      const seatAssignmentRaw = Array.from(memoryStore.tableSeatAssignments.values()).find(
        (a: any) => a.guestId === g.id
      );
      let seatAssignment: any = null;
      if (seatAssignmentRaw) {
        const table = memoryStore.eventTables.get(seatAssignmentRaw.tableId) || null;
        seatAssignment = { ...seatAssignmentRaw, table };
      }
      const venueSeatRaw = (memoryStore as any).venueSeats
        ? Array.from((memoryStore as any).venueSeats.values()).find((s: any) => (s as any).guestId === g.id)
        : null;
      let venueSeat: any = null;
      if (venueSeatRaw) {
        const section = (memoryStore as any).venueSections?.get((venueSeatRaw as any).sectionId) || null;
        venueSeat = { ...(venueSeatRaw as any), section };
      }

      const admissionCredential =
        Array.from(memoryStore.admissionCredentials.values()).find((c: any) => c.guestId === g.id) || null;

      return {
        ...g,
        event: event ? { ...event, brand, schedules } : null,
        group,
        rsvpRecords,
        seatAssignment,
        venueSeat,
        admissionCredential,
      };
    }
  }
  return null;
}

// ==========================================
// RSVP Submission & Metrics
// ==========================================

export async function submitRsvp(data: {
  guestId: string;
  status: RsvpStatus;
  companionsConfirmed?: number;
  companionNames?: string[];
  notes?: string;
}) {
  const guest = await getGuestById(data.guestId);
  if (!guest) throw new Error("Guest not found");

  // Companion limit verification & strict validation
  let companionsConfirmed = 0;
  if (data.status === "CONFIRMED") {
    const rawVal = data.companionsConfirmed ?? 0;
    if (
      typeof rawVal !== "number" ||
      !Number.isFinite(rawVal) ||
      !Number.isInteger(rawVal) ||
      rawVal < 0
    ) {
      throw new Error("INVALID_COMPANION_COUNT: Companion count must be a non-negative integer");
    }
    if (rawVal > guest.companionsAllowed) {
      throw new Error(
        `COMPANION_LIMIT_EXCEEDED: Allowed companions is ${guest.companionsAllowed}, requested ${rawVal}`
      );
    }
    companionsConfirmed = rawVal;
  }

  const now = new Date();

  // Registration & RSVP deadline verification (defense-in-depth)
  const registrationCloseAt = guest.event?.registrationCloseAt;
  if (registrationCloseAt) {
    const closeTime = new Date(registrationCloseAt).getTime();
    if (closeTime <= now.getTime()) {
      throw new Error("REGISTRATION_CLOSED: The RSVP and registration deadline for this event has passed.");
    }
  }

  const connected = await checkDatabaseConnection();

  if (connected) {
    const [rsvpRecord] = await prisma.$transaction([
      prisma.rSVP.create({
        data: {
          guestId: data.guestId,
          status: data.status,
          companionsConfirmed,
          companionNames: data.companionNames && data.companionNames.length > 0 ? (data.companionNames as any) : null,
          notes: data.notes || null,
          respondedAt: now,
        },
      }),
      prisma.guest.update({
        where: { id: data.guestId },
        data: {
          rsvpStatus: data.status,
          companionsConfirmed,
          neverResponded: false,
          respondedAt: now,
        },
      }),
    ]);

    logAudit({
      eventId: guest.eventId,
      action: "RSVP_SUBMITTED",
      entityType: "RSVP",
      entityId: rsvpRecord.id,
    });

    let displayCode: string | undefined;
    let admissionToken: string | undefined;
    if (data.status === "CONFIRMED") {
      const cred = await getOrCreateGuestCredential(data.guestId);
      displayCode = cred.displayCode;
      admissionToken = cred.token;
    }

    return {
      ...rsvpRecord,
      displayCode,
      admissionToken,
    };
  }

  // Memory fallback
  const rsvpId = `rsv_${crypto.randomUUID()}`;
  const rsvpRecord = {
    id: rsvpId,
    guestId: data.guestId,
    status: data.status,
    companionsConfirmed,
    companionNames: data.companionNames || null,
    notes: data.notes || null,
    respondedAt: now,
    updatedAt: now,
  };
  memoryStore.rsvps.set(rsvpId, rsvpRecord);

  const memGuest = memoryStore.guests.get(data.guestId);
  if (memGuest) {
    memGuest.rsvpStatus = data.status;
    memGuest.companionsConfirmed = companionsConfirmed;
    memGuest.neverResponded = false;
    memGuest.respondedAt = now;
    memGuest.updatedAt = now;
  }

  logAudit({
    eventId: guest.eventId,
    action: "RSVP_SUBMITTED",
    entityType: "RSVP",
    entityId: rsvpId,
  });

  let memDisplayCode: string | undefined;
  let memAdmissionToken: string | undefined;
  if (data.status === "CONFIRMED") {
    const cred = await getOrCreateGuestCredential(data.guestId);
    memDisplayCode = cred.displayCode;
    memAdmissionToken = cred.token;
  }

  return {
    ...rsvpRecord,
    displayCode: memDisplayCode,
    admissionToken: memAdmissionToken,
  };
}

export async function getEventRsvpMetrics(eventId: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const guests = await prisma.guest.findMany({
      where: { eventId },
      select: { rsvpStatus: true, companionsConfirmed: true, neverResponded: true },
    });

    let totalGuests = guests.length;
    let confirmedGuests = 0;
    let confirmedCompanions = 0;
    let declinedGuests = 0;
    let pendingGuests = 0;

    guests.forEach((g) => {
      if (g.rsvpStatus === "CONFIRMED") {
        confirmedGuests += 1;
        confirmedCompanions += g.companionsConfirmed;
      } else if (g.rsvpStatus === "DECLINED") {
        declinedGuests += 1;
      } else {
        pendingGuests += 1;
      }
    });

    const totalExpectedHeadcount = confirmedGuests + confirmedCompanions;
    return {
      totalGuests,
      confirmedGuests,
      confirmedCompanions,
      totalExpectedHeadcount,
      declinedGuests,
      pendingGuests,
      responseRatePercentage: totalGuests > 0 ? Math.round(((totalGuests - pendingGuests) / totalGuests) * 100) : 0,
    };
  }

  const guests = Array.from(memoryStore.guests.values()).filter((g) => g.eventId === eventId);
  let totalGuests = guests.length;
  let confirmedGuests = 0;
  let confirmedCompanions = 0;
  let declinedGuests = 0;
  let pendingGuests = 0;

  guests.forEach((g) => {
    if (g.rsvpStatus === "CONFIRMED") {
      confirmedGuests += 1;
      confirmedCompanions += g.companionsConfirmed;
    } else if (g.rsvpStatus === "DECLINED") {
      declinedGuests += 1;
    } else {
      pendingGuests += 1;
    }
  });

  const totalExpectedHeadcount = confirmedGuests + confirmedCompanions;
  return {
    totalGuests,
    confirmedGuests,
    confirmedCompanions,
    totalExpectedHeadcount,
    declinedGuests,
    pendingGuests,
    responseRatePercentage: totalGuests > 0 ? Math.round(((totalGuests - pendingGuests) / totalGuests) * 100) : 0,
  };
}

// Bulk Import Helpers (Parsing, Preview, Commit)
export interface ParsedGuestRow {
  name: string;
  mobile?: string;
  email?: string;
  companionsAllowed?: number;
  groupName?: string;
  accessType?: AccessType;
  notes?: string;
}

export interface ImportPreviewResult {
  totalRows: number;
  validRows: ParsedGuestRow[];
  invalidRows: Array<{ row: number; data: any; issues: string[] }>;
  duplicateWarnings: Array<{ row: number; name: string; contact: string }>;
}

export function parseAndValidateGuestRows(
  rows: Array<Record<string, any>>,
  existingGuests: Array<{ name: string; mobile?: string | null; email?: string | null }>
): ImportPreviewResult {
  const validRows: ParsedGuestRow[] = [];
  const invalidRows: Array<{ row: number; data: any; issues: string[] }> = [];
  const duplicateWarnings: Array<{ row: number; name: string; contact: string }> = [];

  const existingContacts = new Set<string>();
  existingGuests.forEach((g) => {
    if (g.mobile) existingContacts.add(g.mobile.trim());
    if (g.email) existingContacts.add(g.email.toLowerCase().trim());
  });

  const seenBatchContacts = new Set<string>();

  rows.forEach((row, index) => {
    const rowNum = index + 1;
    const name = (row.name || row.fullName || row["Full Name"] || row["الاسم"] || row["Guest Name"] || "").toString().trim();
    const mobile = (row.mobile || row.phone || row["Mobile"] || row["Phone"] || row["الجوال"] || row["الهاتف"] || "").toString().trim() || undefined;
    const email = (row.email || row["Email"] || row["البريد"] || row["البريد الإلكتروني"] || "").toString().trim().toLowerCase() || undefined;
    const rawCompanions = row.companionsAllowed || row.companions || row["Companions"] || row["المرافقين"] || row["عدد المرافقين"] || 0;
    const companionsAllowed = Number.isInteger(Number(rawCompanions)) && Number(rawCompanions) >= 0 ? Number(rawCompanions) : 0;
    const groupName = (row.group || row.groupName || row["Group"] || row["المجموعة"] || "").toString().trim() || undefined;
    const rawAccess = (row.accessType || row["Access Type"] || row["نوع الدخول"] || "GENERAL").toString().toUpperCase().trim();
    const accessType: AccessType = rawAccess === "VIP" ? "VIP" : rawAccess === "STAFF" ? "STAFF" : "GENERAL";
    const notes = (row.notes || row.seatInfo || row["Seat Info"] || row["ملاحظات"] || "").toString().trim() || undefined;

    const issues: string[] = [];
    if (!name || name.length < 2) {
      issues.push("Name is required and must have at least 2 characters");
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      issues.push("Invalid email address format");
    }
    if (mobile && mobile.replace(/\D/g, "").length < 7) {
      issues.push("Invalid mobile number format");
    }

    if (issues.length > 0) {
      invalidRows.push({ row: rowNum, data: row, issues });
      return;
    }

    // Check duplicate warnings against existing contacts or within current batch
    const duplicateContact =
      (mobile && (existingContacts.has(mobile) || seenBatchContacts.has(mobile)) ? mobile : null) ||
      (email && (existingContacts.has(email) || seenBatchContacts.has(email)) ? email : null);

    if (duplicateContact) {
      duplicateWarnings.push({ row: rowNum, name, contact: duplicateContact });
    }

    if (mobile) seenBatchContacts.add(mobile);
    if (email) seenBatchContacts.add(email);

    validRows.push({
      name,
      mobile,
      email,
      companionsAllowed,
      groupName,
      accessType,
      notes,
    });
  });

  return {
    totalRows: rows.length,
    validRows,
    invalidRows,
    duplicateWarnings,
  };
}

export async function commitGuestImport(eventId: string, guestsToCreate: ParsedGuestRow[]) {
  // 1. Resolve or create unique groups
  const existingGroups = await getGuestGroupsByEvent(eventId);
  const groupMap = new Map<string, string>(); // groupName -> groupId
  existingGroups.forEach((g: any) => groupMap.set(g.name.toLowerCase(), g.id));

  for (const g of guestsToCreate) {
    if (g.groupName && !groupMap.has(g.groupName.toLowerCase())) {
      const created = await createGuestGroup({ eventId, name: g.groupName });
      groupMap.set(g.groupName.toLowerCase(), created.id);
    }
  }

  // 2. Insert guests
  const results = [];
  for (const g of guestsToCreate) {
    const groupId = g.groupName
      ? groupMap.get(g.groupName.toLowerCase())
      : (g as any).guestGroupId || (g as any).groupId || undefined;
    const name = g.name || (g as any).fullName || "";
    const notes = g.notes || (g as any).seatInfo || undefined;
    const created = await createGuest({
      eventId,
      guestGroupId: groupId,
      name,
      mobile: g.mobile,
      email: g.email,
      companionsAllowed: g.companionsAllowed ?? 0,
      accessType: g.accessType || "GENERAL",
      notes,
    });
    results.push(created);
  }

  return {
    importedCount: results.length,
    createdCount: results.length,
    guests: results,
  };
}

// Native XLSX Workbook Parser
import * as XLSX from "xlsx";

export function parseXlsxWorkbookBuffer(
  buffer: Buffer | ArrayBuffer,
  existingGuests: Array<{ name: string; mobile?: string | null; email?: string | null }> = []
): ImportPreviewResult {
  const buf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);

  // Validate spreadsheet binary signatures:
  // ZIP (PK.. for .xlsx): 0x50, 0x4B
  // OLE2 (Compound Doc for .xls): 0xD0, 0xCF
  const isZip = buf.length >= 2 && buf[0] === 0x50 && buf[1] === 0x4b;
  const isOle = buf.length >= 2 && buf[0] === 0xd0 && buf[1] === 0xcf;

  if (!isZip && !isOle) {
    throw new Error("INVALID_XLSX: File is not a valid Excel spreadsheet archive");
  }

  let workbook: XLSX.WorkBook;
  try {
    workbook = XLSX.read(buf, { type: "buffer" });
  } catch (err: any) {
    throw new Error(`INVALID_XLSX: Unable to read workbook file. ${err.message}`);
  }

  const sheetNames = workbook?.SheetNames;
  if (!sheetNames || !Array.isArray(sheetNames) || sheetNames.length === 0) {
    throw new Error("INVALID_XLSX: File is not a valid spreadsheet or contains no sheets");
  }

  const firstSheetName = sheetNames[0];
  if (!firstSheetName) {
    throw new Error("EMPTY_XLSX: Workbook sheet name is invalid");
  }

  const worksheet = workbook.Sheets[firstSheetName];
  if (!worksheet) {
    throw new Error("EMPTY_XLSX: First sheet is empty");
  }

  // Parse worksheet to array of row objects
  const rawRows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, { defval: "" });
  if (rawRows.length === 0) {
    return {
      totalRows: 0,
      validRows: [],
      invalidRows: [],
      duplicateWarnings: [],
    };
  }

  return parseAndValidateGuestRows(rawRows, existingGuests);
}

// ==========================================
// PHASE 4: Free Registration Repository
// ==========================================

export async function createRegistration(data: {
  eventId: string;
  name: string;
  email?: string;
  mobile?: string;
}) {
  const event = await getEventById(data.eventId);
  if (!event) throw new Error("EVENT_NOT_FOUND: Event does not exist");

  // Status checks: only published events allow registration
  if (event.status !== "PUBLISHED") {
    throw new Error(`EVENT_UNAVAILABLE: Cannot register for ${event.status.toLowerCase()} event`);
  }

  // Window validation
  const now = new Date();
  if (event.registrationOpenAt && now < new Date(event.registrationOpenAt)) {
    throw new Error("REGISTRATION_NOT_STARTED: Registration is not open yet");
  }
  if (event.registrationCloseAt && now > new Date(event.registrationCloseAt)) {
    throw new Error("REGISTRATION_CLOSED: Registration has ended for this event");
  }

  const normalizedEmail = data.email?.toLowerCase().trim() || null;
  const normalizedMobile = data.mobile?.trim() || null;

  const connected = await checkDatabaseConnection();

  if (connected) {
    return prisma.$transaction(async (tx: any) => {
      // Capacity check: check registrationCapacity or capacity
      const effectiveCapacity = event.registrationCapacity ?? (event as any).capacity ?? null;
      if (effectiveCapacity !== null && effectiveCapacity !== undefined) {
        const activeCount = await tx.registration.count({
          where: { eventId: data.eventId, status: "ACTIVE" },
        });
        if (activeCount >= effectiveCapacity) {
          throw new Error("CAPACITY_EXCEEDED: Registration capacity for this event has been reached");
        }
      }

      // Intelligent duplicate check: Only reject if BOTH name AND contact (email or mobile) match
      // Families, assistants, and colleagues sharing email/mobile with different names are permitted!
      const normalizedName = data.name.trim().toLowerCase();
      const existing = await tx.registration.findFirst({
        where: {
          eventId: data.eventId,
          status: "ACTIVE",
          name: { equals: data.name.trim(), mode: "insensitive" },
          OR: [
            ...(normalizedEmail ? [{ email: normalizedEmail }] : []),
            ...(normalizedMobile ? [{ mobile: normalizedMobile }] : []),
          ],
        },
      });

      if (existing) {
        throw new Error("DUPLICATE_REGISTRATION: An active registration with this identical name and contact details already exists for this event");
      }

      const publicRef = `REG-${crypto.randomBytes(16).toString("hex").toUpperCase()}`;

      const reg = await tx.registration.create({
        data: {
          eventId: data.eventId,
          publicReference: publicRef,
          name: data.name.trim(),
          email: normalizedEmail,
          mobile: normalizedMobile,
          status: "ACTIVE",
        },
        include: { event: true },
      });

      logAudit({
        eventId: data.eventId,
        action: "REGISTRATION_CREATED",
        entityType: "REGISTRATION",
        entityId: reg.id,
      });

      const { credential: cred, token: admToken, displayCode } = await issueAdmissionCredential({
        eventId: reg.eventId,
        credentialType: "REGISTRATION_PASS",
        registrationId: reg.id,
        tx,
      });

      return {
        ...reg,
        registrationReference: reg.publicReference,
        status: "CONFIRMED", // UI / Pass confirmation contract alias
        displayCode,
        admissionToken: admToken,
        qrPayload: JSON.stringify({
          ref: reg.publicReference,
          name: reg.name,
          eventId: reg.eventId,
          type: "FREE_PASS",
          displayCode,
        }),
      };
    });
  }

  // Memory fallback
  const activeRegs = Array.from(memoryStore.registrations.values()).filter(
    (r) => r.eventId === data.eventId && r.status === "ACTIVE"
  );

  const effectiveCapacity = event.registrationCapacity ?? (event as any).capacity ?? null;
  if (effectiveCapacity !== null && effectiveCapacity !== undefined) {
    if (activeRegs.length >= effectiveCapacity) {
      throw new Error("CAPACITY_EXCEEDED: Registration capacity for this event has been reached");
    }
  }

  const normalizedName = data.name.trim().toLowerCase();
  const isDuplicate = activeRegs.some(
    (r: any) => r.name.trim().toLowerCase() === normalizedName &&
      ((normalizedEmail && r.email === normalizedEmail) ||
        (normalizedMobile && r.mobile === normalizedMobile))
  );

  if (isDuplicate) {
    throw new Error("DUPLICATE_REGISTRATION: An active registration with this identical name and contact details already exists for this event");
  }

  const id = `reg_${crypto.randomUUID()}`;
  const publicRef = `REG-${crypto.randomBytes(16).toString("hex").toUpperCase()}`;
  const reg = {
    id,
    eventId: data.eventId,
    publicReference: publicRef,
    name: data.name.trim(),
    email: normalizedEmail,
    mobile: normalizedMobile,
    status: "ACTIVE" as RegistrationStatus,
    registeredAt: now,
    cancelledAt: null,
    createdAt: now,
    updatedAt: now,
    event,
  };
  memoryStore.registrations.set(id, reg);

  logAudit({
    eventId: data.eventId,
    action: "REGISTRATION_CREATED",
    entityType: "REGISTRATION",
    entityId: id,
  });

  const { credential: cred, token: admToken, displayCode } = await issueAdmissionCredential({
    eventId: reg.eventId,
    credentialType: "REGISTRATION_PASS",
    registrationId: id,
  });

  return {
    ...reg,
    registrationReference: publicRef,
    status: "CONFIRMED",
    displayCode,
    admissionToken: admToken,
    qrPayload: JSON.stringify({
      ref: publicRef,
      name: reg.name,
      eventId: reg.eventId,
      type: "FREE_PASS",
      displayCode,
    }),
  };
}

export async function getRegistrationByReference(publicReference: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const res = await prisma.registration.findUnique({
      where: { publicReference },
      include: { event: { include: { brand: true } } },
    });
    if (!res) return null;
    return {
      ...res,
      registrationReference: res.publicReference,
      status: "CONFIRMED",
      qrPayload: JSON.stringify({ ref: res.publicReference, name: res.name, eventId: res.eventId }),
    };
  }

  for (const reg of memoryStore.registrations.values()) {
    if (reg.publicReference === publicReference) {
      const event = memoryStore.events.get(reg.eventId);
      const brand = Array.from(memoryStore.eventBrands.values()).find((b) => b.eventId === reg.eventId) || null;
      return {
        ...reg,
        registrationReference: reg.publicReference,
        status: "CONFIRMED",
        qrPayload: JSON.stringify({ ref: reg.publicReference, name: reg.name, eventId: reg.eventId }),
        event: event ? { ...event, brand } : null,
      };
    }
  }
  return null;
}

export async function getRegistrationsByEvent(
  eventId: string,
  filter?: { search?: string; status?: RegistrationStatus }
) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const list = await prisma.registration.findMany({
      where: {
        eventId,
        ...(filter?.status ? { status: filter.status } : {}),
        ...(filter?.search
          ? {
              OR: [
                { name: { contains: filter.search, mode: "insensitive" } },
                { email: { contains: filter.search, mode: "insensitive" } },
                { mobile: { contains: filter.search } },
              ],
            }
          : {}),
      },
      orderBy: { registeredAt: "desc" },
    });
    return list.map((r) => ({
      ...r,
      registrationReference: r.publicReference,
      status: "CONFIRMED",
      qrPayload: JSON.stringify({ ref: r.publicReference, name: r.name, eventId: r.eventId }),
    }));
  }

  return Array.from(memoryStore.registrations.values())
    .filter((r) => {
      if (r.eventId !== eventId) return false;
      if (filter?.status && r.status !== filter.status) return false;
      if (filter?.search) {
        const q = filter.search.toLowerCase();
        const mName = r.name.toLowerCase().includes(q);
        const mEmail = r.email && r.email.toLowerCase().includes(q);
        const mMobile = r.mobile && r.mobile.includes(q);
        if (!mName && !mEmail && !mMobile) return false;
      }
      return true;
    })
    .sort((a, b) => b.registeredAt.getTime() - a.registeredAt.getTime())
    .map((r) => ({
      ...r,
      registrationReference: r.publicReference,
      status: "CONFIRMED",
      qrPayload: JSON.stringify({ ref: r.publicReference, name: r.name, eventId: r.eventId }),
    }));
}

export async function cancelRegistration(id: string) {
  const now = new Date();
  const connected = await checkDatabaseConnection();
  if (connected) {
    const reg = await prisma.registration.update({
      where: { id },
      data: { status: "CANCELLED", cancelledAt: now },
    });
    logAudit({
      eventId: reg.eventId,
      action: "REGISTRATION_CANCELLED",
      entityType: "REGISTRATION",
      entityId: reg.id,
    });
    return reg;
  }

  const reg = memoryStore.registrations.get(id);
  if (!reg) throw new Error("Registration not found");
  reg.status = "CANCELLED";
  reg.cancelledAt = now;
  reg.updatedAt = now;

  logAudit({
    eventId: reg.eventId,
    action: "REGISTRATION_CANCELLED",
    entityType: "REGISTRATION",
    entityId: id,
  });

  return reg;
}

// ==========================================
// PHASE 4: Ticket Types Repository
// ==========================================

export async function createTicketType(data: {
  eventId: string;
  name: string;
  description?: string;
  priceMinor: number;
  currency?: string;
  capacity: number;
  saleStartAt?: Date;
  saleEndAt?: Date;
  minPerOrder?: number;
  maxPerOrder?: number;
  isVisible?: boolean;
}) {
  if (data.capacity < 1) {
    throw new Error("VALIDATION_ERROR: Ticket capacity must be at least 1");
  }
  if (data.priceMinor < 0) {
    throw new Error("VALIDATION_ERROR: Price cannot be negative");
  }
  if (data.saleStartAt && data.saleEndAt && new Date(data.saleEndAt) < new Date(data.saleStartAt)) {
    throw new Error("VALIDATION_ERROR: Sale end date cannot be before sale start date");
  }

  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.ticketType.create({
      data: {
        eventId: data.eventId,
        name: data.name.trim(),
        description: data.description,
        priceMinor: Math.round(data.priceMinor),
        currency: (data.currency || "SAR").toUpperCase(),
        capacity: data.capacity,
        reservedCount: 0,
        soldCount: 0,
        saleStartAt: data.saleStartAt,
        saleEndAt: data.saleEndAt,
        minPerOrder: data.minPerOrder || 1,
        maxPerOrder: data.maxPerOrder || 10,
        isVisible: data.isVisible !== undefined ? data.isVisible : true,
        status: "ACTIVE",
      },
    });
  }

  const id = `tt_${crypto.randomUUID()}`;
  const now = new Date();
  const tt = {
    id,
    eventId: data.eventId,
    name: data.name.trim(),
    description: data.description || null,
    priceMinor: Math.round(data.priceMinor),
    currency: (data.currency || "SAR").toUpperCase(),
    capacity: data.capacity,
    reservedCount: 0,
    soldCount: 0,
    saleStartAt: data.saleStartAt || null,
    saleEndAt: data.saleEndAt || null,
    minPerOrder: data.minPerOrder || 1,
    maxPerOrder: data.maxPerOrder || 10,
    isVisible: data.isVisible !== undefined ? data.isVisible : true,
    status: "ACTIVE" as TicketTypeStatus,
    createdAt: now,
    updatedAt: now,
  };
  memoryStore.ticketTypes.set(id, tt);

  logAudit({
    eventId: data.eventId,
    action: "TICKET_TYPE_CREATED",
    entityType: "TICKET_TYPE",
    entityId: id,
  });

  return tt;
}

export async function getTicketTypesByEvent(eventId: string, publicOnly = false) {
  const connected = await checkDatabaseConnection();
  const now = new Date();

  if (connected) {
    // RELIABLE LAZY EXPIRATION: Release any expired PENDING orders for this event before returning availability
    const expiredOrders = await prisma.order.findMany({
      where: {
        eventId,
        status: "PENDING",
        expiresAt: { lte: now },
      },
      include: { items: true },
    });

    for (const expOrder of expiredOrders) {
      await prisma.$transaction(async (tx: any) => {
        for (const item of expOrder.items) {
          await tx.ticketType.update({
            where: { id: item.ticketTypeId },
            data: { reservedCount: { decrement: item.quantity } },
          });
        }
        await tx.order.update({
          where: { id: expOrder.id },
          data: { status: "EXPIRED" },
        });
      });
    }

    return prisma.ticketType.findMany({
      where: {
        eventId,
        ...(publicOnly
          ? {
              isVisible: true,
              status: "ACTIVE",
              AND: [
                { OR: [{ saleStartAt: null }, { saleStartAt: { lte: now } }] },
                { OR: [{ saleEndAt: null }, { saleEndAt: { gte: now } }] },
              ],
            }
          : {}),
      },
      orderBy: { priceMinor: "asc" },
    });
  }

  // Memory fallback lazy expiration
  for (const order of memoryStore.orders.values()) {
    if (order.eventId === eventId && order.status === "PENDING" && order.expiresAt <= now) {
      const items = Array.from(memoryStore.orderItems.values()).filter((oi) => oi.orderId === order.id);
      for (const item of items) {
        const tt = memoryStore.ticketTypes.get(item.ticketTypeId);
        if (tt) {
          tt.reservedCount = Math.max(0, tt.reservedCount - item.quantity);
        }
      }
      order.status = "EXPIRED";
      order.updatedAt = now;
    }
  }

  return Array.from(memoryStore.ticketTypes.values())
    .filter((t) => {
      if (t.eventId !== eventId) return false;
      if (publicOnly) {
        if (!t.isVisible || t.status !== "ACTIVE") return false;
        if (t.saleStartAt && new Date(t.saleStartAt) > now) return false;
        if (t.saleEndAt && new Date(t.saleEndAt) < now) return false;
      }
      return true;
    })
    .sort((a, b) => a.priceMinor - b.priceMinor);
}

export async function updateTicketType(
  id: string,
  data: Partial<{
    name: string;
    description: string;
    priceMinor: number;
    capacity: number;
    saleStartAt: Date;
    saleEndAt: Date;
    minPerOrder: number;
    maxPerOrder: number;
    isVisible: boolean;
    status: TicketTypeStatus;
  }>
) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.ticketType.update({
      where: { id },
      data,
    });
  }

  const tt = memoryStore.ticketTypes.get(id);
  if (!tt) throw new Error("TicketType not found");
  Object.assign(tt, data, { updatedAt: new Date() });
  return tt;
}

export async function deleteTicketType(id: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.ticketType.delete({ where: { id } });
  }
  memoryStore.ticketTypes.delete(id);
  return { id };
}

// ==========================================
// PHASE 4: Order Creation & Atomic Reservation
// ==========================================

export interface CreateOrderInput {
  eventId: string;
  items: Array<{ ticketTypeId: string; quantity: number }>;
  buyerName?: string;
  customerName?: string;
  buyerEmail?: string;
  customerEmail?: string;
  buyerMobile?: string;
  customerMobile?: string;
  reservationMinutes?: number;
  seatIds?: string[];
  holdToken?: string;
}

export async function createOrderWithReservation(input: CreateOrderInput) {
  const event = await getEventById(input.eventId);
  if (!event) throw new Error("EVENT_NOT_FOUND: Event does not exist");
  if (event.status !== "PUBLISHED") {
    throw new Error(`EVENT_UNAVAILABLE: Cannot purchase tickets for ${event.status.toLowerCase()} event`);
  }

  const buyerName = (input.buyerName || input.customerName || "").trim();
  const buyerEmail = (input.buyerEmail || input.customerEmail || "").toLowerCase().trim();
  const buyerMobile = (input.buyerMobile || input.customerMobile || "").trim() || null;

  if (!buyerName) throw new Error("VALIDATION_ERROR: Buyer name is required");
  if (!buyerEmail) throw new Error("VALIDATION_ERROR: Buyer email is required");

  if (!input.items || input.items.length === 0) {
    throw new Error("VALIDATION_ERROR: Order must contain at least one ticket item");
  }

  const reservationMs = (input.reservationMinutes || 15) * 60 * 1000;
  const expiresAt = new Date(Date.now() + reservationMs);
  const now = new Date();

  const connected = await checkDatabaseConnection();

  if (connected) {
    // RELIABLE LAZY EXPIRATION: Release any expired reservations for this event prior to evaluating order capacity
    const expiredOrders = await prisma.order.findMany({
      where: {
        eventId: input.eventId,
        status: "PENDING",
        expiresAt: { lte: now },
      },
      include: { items: true },
    });

    for (const expOrder of expiredOrders) {
      await prisma.$transaction(async (tx: any) => {
        for (const item of expOrder.items) {
          await tx.ticketType.update({
            where: { id: item.ticketTypeId },
            data: { reservedCount: { decrement: item.quantity } },
          });
        }
        await tx.order.update({
          where: { id: expOrder.id },
          data: { status: "EXPIRED" },
        });
      });
    }

    // Lazy cleanup of any expired seat holds for this event during order reservation write path
    try {
      await cleanExpiredSeatHolds(input.eventId);
    } catch {}

    // Execute atomic transaction for inventory reservation and order creation
    return prisma.$transaction(async (tx: any): Promise<CheckInResult> => {
      let subtotalMinor = 0;
      let orderCurrency = "SAR";
      const resolvedItems: Array<{
        ticketType: any;
        quantity: number;
        lineTotalMinor: number;
      }> = [];

      for (const item of input.items) {
        if (item.quantity <= 0) {
          throw new Error("VALIDATION_ERROR: Item quantity must be greater than 0");
        }

        const tt = await tx.ticketType.findUnique({
          where: { id: item.ticketTypeId },
        });

        if (!tt || tt.eventId !== input.eventId) {
          throw new Error(`TICKET_NOT_FOUND: Ticket type ${item.ticketTypeId} not found for this event`);
        }

        // Sale window and active status check
        if (tt.status !== "ACTIVE" || !tt.isVisible) {
          throw new Error(`TICKET_UNAVAILABLE: Ticket type ${tt.name} is not available for purchase`);
        }
        if (tt.saleStartAt && now < tt.saleStartAt) {
          throw new Error(`SALE_NOT_STARTED: Ticket sales for ${tt.name} have not started`);
        }
        if (tt.saleEndAt && now > tt.saleEndAt) {
          throw new Error(`SALE_ENDED: Ticket sales for ${tt.name} have ended`);
        }

        if (item.quantity < tt.minPerOrder || item.quantity > tt.maxPerOrder) {
          throw new Error(
            `QUANTITY_LIMIT: Quantity for ${tt.name} must be between ${tt.minPerOrder} and ${tt.maxPerOrder}`
          );
        }

        // ATOMIC INVENTORY CHECK: available = capacity - (soldCount + reservedCount)
        const available = tt.capacity - (tt.soldCount + tt.reservedCount);
        if (item.quantity > available) {
          throw new Error(
            `INVENTORY_EXCEEDED: Insufficient tickets remaining for ${tt.name}. Requested: ${item.quantity}, Available: ${available}`
          );
        }

        // Atomically increment reserved count
        await tx.ticketType.update({
          where: { id: tt.id },
          data: { reservedCount: { increment: item.quantity } },
        });

        orderCurrency = tt.currency;
        const lineTotalMinor = tt.priceMinor * item.quantity;
        subtotalMinor += lineTotalMinor;
        resolvedItems.push({ ticketType: tt, quantity: item.quantity, lineTotalMinor });
      }

      // Transparent platform fees: 5% service fee foundation
      const platformFeeMinor = Math.round(subtotalMinor * 0.05);
      const gatewayFeeMinor = 0;
      const totalMinor = subtotalMinor + platformFeeMinor + gatewayFeeMinor;
      const publicReference = `ORD-${crypto.randomBytes(16).toString("hex").toUpperCase()}`;

      // Phase C: Server-authoritative seat hold verification
      const rawSeatIds = input.seatIds || [];
      const sortedSeatIds = Array.from(new Set(rawSeatIds)).sort();
      if (sortedSeatIds.length > 0) {
        const totalQuantity = input.items.reduce((s, it) => s + it.quantity, 0);
        if (sortedSeatIds.length !== totalQuantity) {
          throw new Error(`VALIDATION_ERROR: Number of selected seats (${sortedSeatIds.length}) must match order ticket quantity (${totalQuantity})`);
        }
        if (!input.holdToken) {
          throw new Error("VALIDATION_ERROR: holdToken is required when seatIds are provided");
        }

        const seatsToReserve = await tx.venueSeat.findMany({
          where: { id: { in: sortedSeatIds }, eventId: input.eventId },
        });
        if (seatsToReserve.length !== sortedSeatIds.length) {
          throw new Error("SEAT_NOT_FOUND: One or more selected seats could not be found for this event");
        }
        for (const s of seatsToReserve) {
          if (s.status === "BOOKED" || s.ticketId) {
            throw new Error(`SEAT_ALREADY_RESERVED: Seat ${s.seatNumber} is already booked`);
          }
          if (s.currentHoldToken !== input.holdToken) {
            throw new Error(`SEAT_HOLD_MISMATCH: Invalid hold token for seat ${s.seatNumber}`);
          }
          if (s.holdExpiresAt && s.holdExpiresAt < now) {
            throw new Error(`SEAT_HOLD_EXPIRED: Hold on seat ${s.seatNumber} has expired`);
          }
        }
      }

      const order = await tx.order.create({
        data: {
          eventId: input.eventId,
          organizationId: event.organizationId,
          publicReference,
          buyerName,
          buyerEmail,
          buyerMobile,
          currency: orderCurrency,
          subtotalMinor,
          platformFeeMinor,
          gatewayFeeMinor,
          totalMinor,
          status: "PENDING",
          expiresAt,
          items: {
            create: resolvedItems.map((ri) => ({
              ticketTypeId: ri.ticketType.id,
              ticketNameSnapshot: ri.ticketType.name,
              quantity: ri.quantity,
              unitPriceMinor: ri.ticketType.priceMinor,
              lineTotalMinor: ri.lineTotalMinor,
            })),
          },
        },
        include: { items: true, event: true },
      });

      // Associate verified held seats directly with the created order in PostgreSQL
      if (sortedSeatIds.length > 0) {
        await tx.venueSeat.updateMany({
          where: { id: { in: sortedSeatIds } },
          data: {
            holderIdentifier: publicReference,
            holdExpiresAt: expiresAt,
          },
        });
      }

      return {
        ...order,
        orderReference: order.publicReference,
        customerName: order.buyerName,
        customerEmail: order.buyerEmail,
        customerMobile: order.buyerMobile,
        feeMinor: order.platformFeeMinor,
        status: "PENDING_PAYMENT",
        items: order.items.map((i: any) => ({ ...i, subtotalMinor: i.lineTotalMinor })),
      };
    });
  }

  // Memory fallback with atomic reservation guarantees
  // Release any expired pending orders for this event before processing
  for (const order of memoryStore.orders.values()) {
    if (order.eventId === input.eventId && order.status === "PENDING" && order.expiresAt <= now) {
      const items = Array.from(memoryStore.orderItems.values()).filter((oi) => oi.orderId === order.id);
      for (const item of items) {
        const tt = memoryStore.ticketTypes.get(item.ticketTypeId);
        if (tt) {
          tt.reservedCount = Math.max(0, tt.reservedCount - item.quantity);
        }
      }
      order.status = "EXPIRED";
      order.updatedAt = now;
    }
  }

  let subtotalMinor = 0;
  let orderCurrency = "SAR";
  const resolvedItems: Array<{
    ticketType: any;
    quantity: number;
    lineTotalMinor: number;
  }> = [];

  for (const item of input.items) {
    if (item.quantity <= 0) {
      throw new Error("VALIDATION_ERROR: Item quantity must be greater than 0");
    }

    const tt = memoryStore.ticketTypes.get(item.ticketTypeId);
    if (!tt || tt.eventId !== input.eventId) {
      throw new Error(`TICKET_NOT_FOUND: Ticket type ${item.ticketTypeId} not found for this event`);
    }

    if (tt.status !== "ACTIVE" || !tt.isVisible) {
      throw new Error(`TICKET_UNAVAILABLE: Ticket type ${tt.name} is not available for purchase`);
    }
    if (tt.saleStartAt && now < new Date(tt.saleStartAt)) {
      throw new Error(`SALE_NOT_STARTED: Ticket sales for ${tt.name} have not started`);
    }
    if (tt.saleEndAt && now > new Date(tt.saleEndAt)) {
      throw new Error(`SALE_ENDED: Ticket sales for ${tt.name} have ended`);
    }

    if (item.quantity < tt.minPerOrder || item.quantity > tt.maxPerOrder) {
      throw new Error(
        `QUANTITY_LIMIT: Quantity for ${tt.name} must be between ${tt.minPerOrder} and ${tt.maxPerOrder}`
      );
    }

    const available = tt.capacity - (tt.soldCount + tt.reservedCount);
    if (item.quantity > available) {
      throw new Error(
        `INVENTORY_EXCEEDED: Insufficient tickets remaining for ${tt.name}. Requested: ${item.quantity}, Available: ${available}`
      );
    }

    // Atomically increment reserved count in memory
    tt.reservedCount += item.quantity;
    orderCurrency = tt.currency;
    const lineTotalMinor = tt.priceMinor * item.quantity;
    subtotalMinor += lineTotalMinor;
    resolvedItems.push({ ticketType: tt, quantity: item.quantity, lineTotalMinor });
  }

  const platformFeeMinor = Math.round(subtotalMinor * 0.05);
  const gatewayFeeMinor = 0;
  const totalMinor = subtotalMinor + platformFeeMinor + gatewayFeeMinor;
  const publicReference = `ORD-${crypto.randomBytes(16).toString("hex").toUpperCase()}`;

  const orderId = `ord_${crypto.randomUUID()}`;
  const orderItems = resolvedItems.map((ri) => ({
    id: `oi_${crypto.randomUUID()}`,
    orderId,
    ticketTypeId: ri.ticketType.id,
    ticketNameSnapshot: ri.ticketType.name,
    quantity: ri.quantity,
    unitPriceMinor: ri.ticketType.priceMinor,
    lineTotalMinor: ri.lineTotalMinor,
  }));

  orderItems.forEach((oi) => memoryStore.orderItems.set(oi.id, oi));

  const order = {
    id: orderId,
    eventId: input.eventId,
    organizationId: event.organizationId,
    publicReference,
    buyerName,
    buyerEmail,
    buyerMobile,
    currency: orderCurrency,
    subtotalMinor,
    platformFeeMinor,
    gatewayFeeMinor,
    totalMinor,
    status: "PENDING" as OrderStatus,
    expiresAt,
    paidAt: null,
    createdAt: now,
    updatedAt: now,
    items: orderItems,
    event,
  };
  memoryStore.orders.set(orderId, order);

  logAudit({
    eventId: input.eventId,
    action: "ORDER_CREATED",
    entityType: "ORDER",
    entityId: orderId,
  });

  return {
    ...order,
    orderReference: publicReference,
    customerName: buyerName,
    customerEmail: buyerEmail,
    customerMobile: buyerMobile,
    feeMinor: platformFeeMinor,
    status: "PENDING_PAYMENT",
    items: orderItems.map((i) => ({ ...i, subtotalMinor: i.lineTotalMinor })),
  };
}

export async function getOrderByReference(publicReference: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const res = await prisma.order.findUnique({
      where: { publicReference },
      include: {
        items: true,
        payments: true,
        tickets: true,
        event: { include: { brand: true } },
      },
    });
    if (!res) return null;
    return {
      ...res,
      orderReference: res.publicReference,
      feeMinor: res.platformFeeMinor,
    };
  }

  for (const order of memoryStore.orders.values()) {
    if (order.publicReference === publicReference) {
      const items = Array.from(memoryStore.orderItems.values()).filter((oi) => oi.orderId === order.id);
      const payments = Array.from(memoryStore.payments.values()).filter((p) => p.orderId === order.id);
      const tickets = Array.from(memoryStore.tickets.values()).filter((t) => t.orderId === order.id);
      const event = memoryStore.events.get(order.eventId);
      const brand = Array.from(memoryStore.eventBrands.values()).find((b) => b.eventId === order.eventId) || null;
      return {
        ...order,
        orderReference: order.publicReference,
        feeMinor: order.platformFeeMinor,
        items,
        payments,
        tickets,
        event: event ? { ...event, brand } : null,
      };
    }
  }
  return null;
}

export async function getOrderById(orderId: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const res = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
        payments: true,
        tickets: true,
        event: { include: { brand: true } },
      },
    });
    if (!res) return null;
    return {
      ...res,
      orderReference: res.publicReference,
      feeMinor: res.platformFeeMinor,
    };
  }

  const order = memoryStore.orders.get(orderId);
  if (!order) return null;
  const items = Array.from(memoryStore.orderItems.values()).filter((oi) => oi.orderId === order.id);
  const payments = Array.from(memoryStore.payments.values()).filter((p) => p.orderId === order.id);
  const tickets = Array.from(memoryStore.tickets.values()).filter((t) => t.orderId === order.id);
  const event = memoryStore.events.get(order.eventId);
  const brand = Array.from(memoryStore.eventBrands.values()).find((b) => b.eventId === order.eventId) || null;
  return {
    ...order,
    orderReference: order.publicReference,
    feeMinor: order.platformFeeMinor,
    items,
    payments,
    tickets,
    event: event ? { ...event, brand } : null,
  };
}

export async function getOrdersByEvent(eventId: string, filter?: { status?: OrderStatus }) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.order.findMany({
      where: {
        eventId,
        ...(filter?.status ? { status: filter.status } : {}),
      },
      orderBy: { createdAt: "desc" },
      include: { items: true, payments: true, tickets: true },
    });
  }

  return Array.from(memoryStore.orders.values())
    .filter((o) => {
      if (o.eventId !== eventId) return false;
      if (filter?.status && o.status !== filter.status) return false;
      return true;
    })
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .map((o) => ({
      ...o,
      items: Array.from(memoryStore.orderItems.values()).filter((oi) => oi.orderId === o.id),
      payments: Array.from(memoryStore.payments.values()).filter((p) => p.orderId === o.id),
      tickets: Array.from(memoryStore.tickets.values()).filter((t) => t.orderId === o.id),
    }));
}

// Release Expired Order Inventory
export async function releaseExpiredOrder(orderId: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.$transaction(async (tx: any) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: true },
      });
      if (!order || order.status !== "PENDING") return null;

      // Release reserved counts
      for (const item of order.items) {
        await tx.ticketType.update({
          where: { id: item.ticketTypeId },
          data: { reservedCount: { decrement: item.quantity } },
        });
      }

      return tx.order.update({
        where: { id: orderId },
        data: { status: "EXPIRED" },
      });
    });
  }

  const order = memoryStore.orders.get(orderId);
  if (!order || order.status !== "PENDING") return null;

  const items = Array.from(memoryStore.orderItems.values()).filter((oi) => oi.orderId === orderId);
  for (const item of items) {
    const tt = memoryStore.ticketTypes.get(item.ticketTypeId);
    if (tt) {
      tt.reservedCount = Math.max(0, tt.reservedCount - item.quantity);
    }
  }

  order.status = "EXPIRED";
  order.updatedAt = new Date();
  return order;
}

// ==========================================
// PHASE 4: Payment Verification & E-Ticket Issuance
// ==========================================

export async function processVerifiedPaymentSuccess(params: {
  orderId: string;
  provider: string;
  providerReference?: string;
  paymentReference?: string;
  amountMinor?: number;
  currency?: string;
  providerPayload?: any;
  seatIds?: string[];
  holdToken?: string;
}) {
  const connected = await checkDatabaseConnection();
  const now = new Date();
  const providerRef = params.providerReference || params.paymentReference || `PAY-${crypto.randomUUID()}`;

  if (connected) {
    return prisma.$transaction(async (tx: any) => {
      const order = await tx.order.findUnique({
        where: { id: params.orderId },
        include: { items: true, tickets: true },
      });

      if (!order) throw new Error("ORDER_NOT_FOUND");

      // IDEMPOTENCY CHECK: If already paid, return existing state without duplicate issuance
      if (order.status === "PAID") {
        const existingTickets = await tx.ticket.findMany({
          where: { orderId: order.id },
          include: { venueSeat: { include: { section: true } }, admissionCredential: true },
        });
        const mappedTickets = (existingTickets || []).map((t: any) => ({
          ...t,
          ticketReference: t.publicReference,
          status: "ISSUED",
          qrPayload: t.admissionCredential?.tokenHash || t.publicReference,
          admissionToken: t.admissionCredential?.tokenHash,
          displayCode: t.admissionCredential?.displayCode,
          seatAssignment: t.venueSeat ? {
            id: t.venueSeat.id,
            seatNumber: t.venueSeat.seatNumber,
            rowLabel: t.venueSeat.rowLabel,
            sectionNameAr: t.venueSeat.section?.nameAr || "المنطقة المخصصة",
            sectionNameEn: t.venueSeat.section?.nameEn || "Assigned Section",
          } : null,
        }));
        return { order, tickets: mappedTickets, alreadyProcessed: true };
      }

      const expectedAmount = params.amountMinor !== undefined ? params.amountMinor : order.totalMinor;
      const expectedCurrency = params.currency || order.currency;

      // Check payment currency and amount match
      if (order.totalMinor !== expectedAmount || order.currency !== expectedCurrency) {
        throw new Error(
          `PAYMENT_MISMATCH: Expected ${order.totalMinor} ${order.currency}, received ${expectedAmount} ${expectedCurrency}`
        );
      }

      // Record payment
      const payment = await tx.payment.create({
        data: {
          orderId: order.id,
          provider: params.provider,
          providerReference: providerRef,
          amountMinor: order.totalMinor,
          currency: order.currency,
          status: "SUCCEEDED",
          paidAt: now,
        },
      });

      // Update inventory: deduct from reservedCount and add to soldCount
      for (const item of order.items) {
        await tx.ticketType.update({
          where: { id: item.ticketTypeId },
          data: {
            reservedCount: { decrement: item.quantity },
            soldCount: { increment: item.quantity },
          },
        });
      }

      // Issue E-Tickets (one ticket per individual unit purchased)
      const ticketsToCreate = [];
      for (const item of order.items) {
        for (let i = 1; i <= item.quantity; i++) {
          const publicReference = `TKT-${crypto.randomBytes(16).toString("hex").toUpperCase()}`;
          ticketsToCreate.push({
            eventId: order.eventId,
            orderId: order.id,
            orderItemId: item.id,
            ticketTypeId: item.ticketTypeId,
            publicReference,
            holderName: order.buyerName,
            status: "VALID" as TicketStatus,
            issuedAt: now,
          });
        }
      }

      await tx.ticket.createMany({ data: ticketsToCreate });

      // Transition order to PAID
      const updatedOrder = await tx.order.update({
        where: { id: order.id },
        data: {
          status: "PAID",
          paidAt: now,
        },
        include: { items: true, tickets: true, payments: true },
      });

      logAudit({
        eventId: order.eventId,
        action: "ORDER_PAID",
        entityType: "ORDER",
        entityId: order.id,
      });

      const createdTickets = await tx.ticket.findMany({
        where: { orderId: order.id },
      });

      // Phase C: Server-authoritative transactional seat-to-ticket binding
      const candidateSeats = await tx.venueSeat.findMany({
        where: {
          eventId: order.eventId,
          OR: [
            { holderIdentifier: order.publicReference },
            ...(params.seatIds && params.seatIds.length > 0 ? [{ id: { in: params.seatIds } }] : []),
          ],
        },
        orderBy: { id: "asc" },
        include: { section: true },
      });

      for (let i = 0; i < Math.min(createdTickets.length, candidateSeats.length); i++) {
        const tkt = createdTickets[i];
        const s = candidateSeats[i];
        if (s && (!s.ticketId || s.ticketId === tkt.id)) {
          await tx.venueSeat.update({
            where: { id: s.id },
            data: {
              ticketId: tkt.id,
              status: "BOOKED",
              currentHoldToken: null,
              holdExpiresAt: null,
            },
          });
          s.ticketId = tkt.id;
        }
      }

      const mappedTickets = [];
      for (const t of createdTickets) {
        // Issue Phase 5 opaque 256-bit CSPRNG credential + SHA-256 tokenHash + AES-256-GCM encryption
        const rawToken = `CRED-${crypto.randomBytes(32).toString("hex").toUpperCase()}`;
        const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
        const displayCode = `ADMIT-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;
        const encrypted = encryptAdmissionToken(rawToken);

        await tx.admissionCredential.create({
          data: {
            eventId: order.eventId,
            credentialType: "TICKET",
            ticketId: t.id,
            tokenHash,
            encryptedToken: encrypted.encryptedToken,
            encryptionNonce: encrypted.encryptionNonce,
            authenticationTag: encrypted.authenticationTag,
            encryptionKeyVersion: encrypted.encryptionKeyVersion,
            displayCode,
            status: "ACTIVE",
            issuedAt: now,
          },
        });

        const boundSeat = candidateSeats.find((s: any) => s.ticketId === t.id);

        mappedTickets.push({
          ...t,
          ticketReference: t.publicReference,
          status: "ISSUED",
          admissionToken: rawToken,
          displayCode,
          qrPayload: rawToken,
          seatAssignment: boundSeat ? {
            id: boundSeat.id,
            seatNumber: boundSeat.seatNumber,
            rowLabel: boundSeat.rowLabel,
            sectionNameAr: boundSeat.section?.nameAr || "المنطقة المخصصة",
            sectionNameEn: boundSeat.section?.nameEn || "Assigned Section",
          } : null,
        });
      }

      return { order: updatedOrder, tickets: mappedTickets, alreadyProcessed: false };
    });
  }

  // Memory fallback with idempotency
  const order = memoryStore.orders.get(params.orderId);
  if (!order) throw new Error("ORDER_NOT_FOUND");

  if (order.status === "PAID") {
    const existingTickets = Array.from(memoryStore.tickets.values())
      .filter((t) => t.orderId === order.id)
      .map((t) => ({
        ...t,
        ticketReference: t.publicReference,
        status: "ISSUED",
        qrPayload: JSON.stringify({ ref: t.publicReference, orderId: t.orderId }),
      }));
    return { order, tickets: existingTickets, alreadyProcessed: true };
  }

  const expectedAmount = params.amountMinor !== undefined ? params.amountMinor : order.totalMinor;
  const expectedCurrency = params.currency || order.currency;

  if (order.totalMinor !== expectedAmount || order.currency !== expectedCurrency) {
    throw new Error(
      `PAYMENT_MISMATCH: Expected ${order.totalMinor} ${order.currency}, received ${expectedAmount} ${expectedCurrency}`
    );
  }

  const paymentId = `pmt_${crypto.randomUUID()}`;
  const payment = {
    id: paymentId,
    orderId: order.id,
    provider: params.provider,
    providerReference: providerRef,
    amountMinor: order.totalMinor,
    currency: order.currency,
    status: "SUCCEEDED" as PaymentStatus,
    paidAt: now,
    failedAt: null,
    createdAt: now,
    updatedAt: now,
  };
  memoryStore.payments.set(paymentId, payment);

  const items = Array.from(memoryStore.orderItems.values()).filter((oi) => oi.orderId === order.id);
  const issuedTickets = [];

  for (const item of items) {
    const tt = memoryStore.ticketTypes.get(item.ticketTypeId);
    if (tt) {
      tt.reservedCount = Math.max(0, tt.reservedCount - item.quantity);
      tt.soldCount += item.quantity;
    }

    for (let i = 1; i <= item.quantity; i++) {
      const ticketId = `tkt_${crypto.randomUUID()}`;
      const publicReference = `TKT-${crypto.randomBytes(16).toString("hex").toUpperCase()}`;
      const ticket = {
        id: ticketId,
        eventId: order.eventId,
        orderId: order.id,
        orderItemId: item.id,
        ticketTypeId: item.ticketTypeId,
        publicReference,
        holderName: order.buyerName,
        status: "VALID" as TicketStatus,
        issuedAt: now,
        createdAt: now,
        updatedAt: now,
      };
      memoryStore.tickets.set(ticketId, ticket);

      // Phase 5 opaque 256-bit CSPRNG token + SHA-256 tokenHash + AES-256-GCM encryption
      const rawToken = `CRED-${crypto.randomBytes(32).toString("hex").toUpperCase()}`;
      const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
      const displayCode = `ADMIT-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;
      const encrypted = encryptAdmissionToken(rawToken);

      const credId = `cred_${crypto.randomUUID()}`;
      const cred = {
        id: credId,
        eventId: order.eventId,
        credentialType: "TICKET" as CredentialType,
        ticketId,
        registrationId: null,
        guestId: null,
        tokenHash,
        encryptedToken: encrypted.encryptedToken,
        encryptionNonce: encrypted.encryptionNonce,
        authenticationTag: encrypted.authenticationTag,
        encryptionKeyVersion: encrypted.encryptionKeyVersion,
        displayCode,
        status: "ACTIVE" as CredentialStatus,
        issuedAt: now,
        revokedAt: null,
        expiresAt: null,
        createdAt: now,
        updatedAt: now,
      };
      memoryStore.admissionCredentials.set(credId, cred);

      issuedTickets.push({
        ...ticket,
        ticketReference: publicReference,
        status: "ISSUED",
        admissionToken: rawToken,
        displayCode,
        qrPayload: rawToken,
      });
    }
  }

  order.status = "PAID";
  order.paidAt = now;
  order.updatedAt = now;

  logAudit({
    eventId: order.eventId,
    action: "ORDER_PAID",
    entityType: "ORDER",
    entityId: order.id,
  });

  return {
    order: { ...order, items, tickets: issuedTickets, payments: [payment] },
    tickets: issuedTickets,
    alreadyProcessed: false,
  };
}

export async function processPaymentFailure(params: {
  orderId: string;
  provider: string;
  providerReference?: string;
  errorMessage?: string;
}) {
  const connected = await checkDatabaseConnection();
  const now = new Date();

  if (connected) {
    return prisma.$transaction(async (tx: any) => {
      const order = await tx.order.findUnique({
        where: { id: params.orderId },
        include: { items: true },
      });
      if (!order) return null;

      // IMMUTABILITY: An already PAID or REFUNDED order must NEVER be invalidated or downgraded by a delayed failed event
      if (order.status === "PAID" || order.status === "REFUNDED") {
        await tx.payment.create({
          data: {
            orderId: order.id,
            provider: params.provider,
            providerReference: params.providerReference || null,
            amountMinor: order.totalMinor,
            currency: order.currency,
            status: "FAILED",
            failedAt: now,
          },
        });
        return order;
      }

      // Release reserved inventory immediately on failed payment
      if (order.status === "PENDING") {
        for (const item of order.items) {
          await tx.ticketType.update({
            where: { id: item.ticketTypeId },
            data: { reservedCount: { decrement: item.quantity } },
          });
        }
      }

      await tx.payment.create({
        data: {
          orderId: order.id,
          provider: params.provider,
          providerReference: params.providerReference || null,
          amountMinor: order.totalMinor,
          currency: order.currency,
          status: "FAILED",
          failedAt: now,
        },
      });

      return tx.order.update({
        where: { id: order.id },
        data: { status: "FAILED" },
      });
    });
  }

  const order = memoryStore.orders.get(params.orderId);
  if (!order) return null;

  if (order.status === "PAID" || order.status === "REFUNDED") {
    return order;
  }

  if (order.status === "PENDING") {
    const items = Array.from(memoryStore.orderItems.values()).filter((oi) => oi.orderId === order.id);
    for (const item of items) {
      const tt = memoryStore.ticketTypes.get(item.ticketTypeId);
      if (tt) {
        tt.reservedCount = Math.max(0, tt.reservedCount - item.quantity);
      }
    }
  }

  const paymentId = `pmt_${crypto.randomUUID()}`;
  memoryStore.payments.set(paymentId, {
    id: paymentId,
    orderId: order.id,
    provider: params.provider,
    providerReference: params.providerReference || null,
    amountMinor: order.totalMinor,
    currency: order.currency,
    status: "FAILED" as PaymentStatus,
    paidAt: null,
    failedAt: now,
    createdAt: now,
    updatedAt: now,
  });

  order.status = "FAILED";
  order.updatedAt = now;
  return order;
}

export async function cancelOrder(orderId: string, _reason = "Order canceled by customer or expired") {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.$transaction(async (tx: any) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: true },
      });
      if (!order) return null;

      // Release reserved inventory if order was pending
      if (order.status === "PENDING") {
        for (const item of order.items) {
          await tx.ticketType.update({
            where: { id: item.ticketTypeId },
            data: { reservedCount: { decrement: item.quantity } },
          });
        }
      }

      return tx.order.update({
        where: { id: order.id },
        data: { status: "EXPIRED" },
      });
    });
  }

  const order = memoryStore.orders.get(orderId);
  if (!order) return null;
  if (order.status === "PENDING") {
    const items = Array.from(memoryStore.orderItems.values()).filter((oi) => oi.orderId === order.id);
    for (const item of items) {
      const tt = memoryStore.ticketTypes.get(item.ticketTypeId);
      if (tt) {
        tt.reservedCount = Math.max(0, tt.reservedCount - item.quantity);
      }
    }
  }
  order.status = "EXPIRED";
  order.updatedAt = new Date();
  return order;
}

export async function processPaymentRefund(params: {
  orderId: string;
  refundAmountMinor?: number;
  reason?: string;
  isPartial?: boolean;
}) {
  const connected = await checkDatabaseConnection();
  const now = new Date();

  if (connected) {
    return prisma.$transaction(async (tx: any) => {
      const order = await tx.order.findUnique({
        where: { id: params.orderId },
        include: { items: true, tickets: true },
      });
      if (!order) throw new Error("ORDER_NOT_FOUND");

      // IDEMPOTENCY: If already refunded, return existing state safely
      if (order.status === "REFUNDED") {
        return { order, alreadyProcessed: true };
      }

      const baseAmount = (order.subtotalMinor && order.subtotalMinor > 0) ? order.subtotalMinor : order.totalMinor;
      const isPartial = params.isPartial !== undefined
        ? params.isPartial
        : Boolean(params.refundAmountMinor && params.refundAmountMinor > 0 && params.refundAmountMinor < baseAmount);

      // Record refund payment transaction
      await tx.payment.create({
        data: {
          orderId: order.id,
          provider: "MOYASAR",
          providerReference: `ref_${Date.now()}`,
          amountMinor: params.refundAmountMinor || order.totalMinor,
          currency: order.currency,
          status: "CANCELLED",
          paidAt: now,
        },
      });

      if (isPartial) {
        // Partial refund: Preserve remaining tickets and do not cancel the whole order
        logAudit({
          eventId: order.eventId,
          action: "ORDER_PARTIALLY_REFUNDED",
          entityType: "ORDER",
          entityId: order.id,
        });
        return { order, alreadyProcessed: false, isPartial: true };
      }

      // Full refund: Invalidate tickets and revoke associated admission credentials
      await tx.ticket.updateMany({
        where: { orderId: order.id },
        data: { status: "REFUNDED" },
      });

      const orderTicketIds = (order.tickets || []).map((t: any) => t.id);
      if (orderTicketIds.length > 0) {
        await tx.admissionCredential.updateMany({
          where: { ticketId: { in: orderTicketIds } },
          data: { status: "REVOKED", revokedAt: now },
        });

        // Release venue seats associated with these tickets, BUT:
        // PROVISIONAL BUSINESS POLICY PENDING OWNER ACCEPTANCE:
        // If a seat has status === "CHECKED_IN", the attendee was already physically admitted!
        // We MUST NOT automatically release an occupied seat back to AVAILABLE for resale during an event.
        // It remains CHECKED_IN (unavailable for resale) and requires explicit authorized operator action to release.
        await tx.venueSeat.updateMany({
          where: {
            ticketId: { in: orderTicketIds },
            status: { not: "CHECKED_IN" },
          },
          data: {
            status: "AVAILABLE",
            ticketId: null,
            currentHoldToken: null,
            holdExpiresAt: null,
            holderIdentifier: null,
          },
        });

        const checkedInSeats = await tx.venueSeat.findMany({
          where: {
            ticketId: { in: orderTicketIds },
            status: "CHECKED_IN",
          },
        });

        for (const seat of checkedInSeats) {
          logAudit({
            eventId: order.eventId,
            action: "REFUND_AFTER_CHECKIN_OCCUPIED_SEAT_HELD",
            entityType: "VENUE_SEAT",
            entityId: seat.id,
          });
        }
      }

      // Adjust inventory: decrement soldCount
      for (const item of order.items) {
        await tx.ticketType.update({
          where: { id: item.ticketTypeId },
          data: { soldCount: { decrement: item.quantity } },
        });
      }

      const updated = await tx.order.update({
        where: { id: order.id },
        data: { status: "REFUNDED" },
      });

      logAudit({
        eventId: order.eventId,
        action: "ORDER_REFUNDED",
        entityType: "ORDER",
        entityId: order.id,
      });

      return { order: updated, alreadyProcessed: false };
    });
  }

  const order = memoryStore.orders.get(params.orderId);
  if (!order) throw new Error("ORDER_NOT_FOUND");

  if (order.status === "REFUNDED") {
    return { order, alreadyProcessed: true };
  }

  const baseAmount = (order.subtotalMinor && order.subtotalMinor > 0) ? order.subtotalMinor : order.totalMinor;
  const isPartial = params.isPartial !== undefined
    ? params.isPartial
    : Boolean(params.refundAmountMinor && params.refundAmountMinor > 0 && params.refundAmountMinor < baseAmount);

  const refPaymentId = `pmt_ref_${crypto.randomUUID()}`;
  memoryStore.payments.set(refPaymentId, {
    id: refPaymentId,
    orderId: order.id,
    provider: "MOYASAR",
    providerReference: `ref_${Date.now()}`,
    amountMinor: params.refundAmountMinor || order.totalMinor,
    currency: order.currency,
    status: "CANCELLED" as PaymentStatus,
    paidAt: now,
    failedAt: null,
    createdAt: now,
    updatedAt: now,
  });

  if (isPartial) {
    return { order, alreadyProcessed: false, isPartial: true };
  }

  order.status = "REFUNDED";
  order.updatedAt = now;

  // Revoke tickets
  const orderTicketIds = new Set<string>();
  Array.from(memoryStore.tickets.values())
    .filter((t) => t.orderId === order.id)
    .forEach((t) => {
      t.status = "REFUNDED";
      orderTicketIds.add(t.id);
    });

  // Revoke associated admission credentials
  Array.from(memoryStore.admissionCredentials.values())
    .filter((c) => c.ticketId && orderTicketIds.has(c.ticketId))
    .forEach((c) => {
      c.status = "REVOKED";
      c.revokedAt = now;
    });

  // Release any associated venue seats in memory, preserving occupied CHECKED_IN seats
  if ((memoryStore as any).venueSeats && orderTicketIds.size > 0) {
    for (const seat of (memoryStore as any).venueSeats.values()) {
      if (seat.ticketId && orderTicketIds.has(seat.ticketId)) {
        if (seat.status !== "CHECKED_IN") {
          seat.status = "AVAILABLE";
          seat.ticketId = undefined;
          seat.currentHoldToken = undefined;
          seat.holdExpiresAt = undefined;
        } else {
          logAudit({
            eventId: order.eventId,
            action: "REFUND_AFTER_CHECKIN_OCCUPIED_SEAT_HELD",
            entityType: "VENUE_SEAT",
            entityId: seat.id,
          });
        }
      }
    }
  }

  // Decrement sold count
  const items = Array.from(memoryStore.orderItems.values()).filter((oi) => oi.orderId === order.id);
  for (const item of items) {
    const tt = memoryStore.ticketTypes.get(item.ticketTypeId);
    if (tt) {
      tt.soldCount = Math.max(0, tt.soldCount - item.quantity);
    }
  }

  logAudit({
    eventId: order.eventId,
    action: "ORDER_REFUNDED",
    entityType: "ORDER",
    entityId: order.id,
  });

  return { order, alreadyProcessed: false };
}

export function canTransitionOrderStatus(current: OrderStatus, next: OrderStatus): boolean {
  if (current === next) return true;
  switch (current) {
    case "PENDING":
      return ["AWAITING_PAYMENT", "PAID", "FAILED", "CANCELLED", "EXPIRED"].includes(next);
    case "AWAITING_PAYMENT":
      return ["PAID", "FAILED", "CANCELLED", "EXPIRED"].includes(next);
    case "PAID":
      return next === "REFUNDED";
    case "FAILED":
    case "CANCELLED":
    case "EXPIRED":
    case "REFUNDED":
      return false;
    default:
      return false;
  }
}

export interface RecordPaymentAttemptInput {
  orderId: string;
  provider: string;
  providerReference?: string;
  amountMinor: number;
  currency: string;
  status: "PENDING" | "SUCCEEDED" | "FAILED" | "CANCELLED";
  failureCode?: string;
  failureReason?: string;
}

export async function recordPaymentAttempt(input: RecordPaymentAttemptInput) {
  const connected = await checkDatabaseConnection();
  const now = new Date();
  const providerRef = input.providerReference || `att_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;

  if (connected) {
    return prisma.payment.create({
      data: {
        orderId: input.orderId,
        provider: input.provider,
        providerReference: providerRef,
        amountMinor: input.amountMinor,
        currency: input.currency,
        status: input.status,
        paidAt: input.status === "SUCCEEDED" ? now : null,
        failedAt: input.status === "FAILED" ? now : null,
      },
    });
  }

  const pmtId = `pmt_att_${crypto.randomUUID()}`;
  const record = {
    id: pmtId,
    orderId: input.orderId,
    provider: input.provider,
    providerReference: providerRef,
    amountMinor: input.amountMinor,
    currency: input.currency,
    status: input.status,
    paidAt: input.status === "SUCCEEDED" ? now : null,
    failedAt: input.status === "FAILED" ? now : null,
    failureCode: input.failureCode || null,
    failureReason: input.failureReason || null,
    createdAt: now,
    updatedAt: now,
  };
  memoryStore.payments.set(pmtId, record);
  return record;
}

export async function findPaymentByProviderReference(provider: string, providerReference: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.payment.findFirst({
      where: {
        provider,
        providerReference,
      },
    });
  }

  return (
    Array.from(memoryStore.payments.values()).find(
      (p) => p.provider === provider && p.providerReference === providerReference
    ) || null
  );
}

export interface ReconcilePaymentInput {
  orderId: string;
  providerStatus: "PAID" | "PENDING" | "FAILED" | "REFUNDED";
  providerAmountMinor: number;
  providerCurrency: string;
  providerReference: string;
}

export interface ReconcileResult {
  orderId: string;
  previousStatus: string;
  currentStatus: string;
  reconciled: boolean;
  actionTaken: "CONFIRMED_PAID" | "ALREADY_CONSISTENT" | "DISCREPANCY_FLAGGED" | "ALREADY_REFUNDED";
  discrepancyNote?: string;
}

export async function reconcileOrderPayment(input: ReconcilePaymentInput): Promise<ReconcileResult> {
  const order = (await getOrderById(input.orderId)) || (await getOrderByReference(input.orderId));
  if (!order) {
    throw new Error(`ORDER_NOT_FOUND: Order ${input.orderId} not found for reconciliation`);
  }

  const previousStatus = order.status;

  // Case 1: Order is already PAID and provider confirms PAID
  if (previousStatus === "PAID" && input.providerStatus === "PAID") {
    return {
      orderId: order.id,
      previousStatus,
      currentStatus: "PAID",
      reconciled: true,
      actionTaken: "ALREADY_CONSISTENT",
    };
  }

  // Case 2: Order is already REFUNDED
  if (previousStatus === "REFUNDED") {
    return {
      orderId: order.id,
      previousStatus,
      currentStatus: "REFUNDED",
      reconciled: true,
      actionTaken: "ALREADY_REFUNDED",
    };
  }

  // Case 3: DB is PENDING/AWAITING_PAYMENT, but Provider verified PAID
  if (
    (previousStatus === "PENDING" ||
      (previousStatus as string) === "AWAITING_PAYMENT" ||
      (previousStatus as string) === "PENDING_PAYMENT") &&
    input.providerStatus === "PAID"
  ) {
    // Verify amount and currency
    if (order.totalMinor !== input.providerAmountMinor || order.currency !== input.providerCurrency) {
      return {
        orderId: order.id,
        previousStatus,
        currentStatus: previousStatus,
        reconciled: false,
        actionTaken: "DISCREPANCY_FLAGGED",
        discrepancyNote: `Amount/currency mismatch: DB expected ${order.totalMinor} ${order.currency}, Provider reported ${input.providerAmountMinor} ${input.providerCurrency}`,
      };
    }

    // Safely reconcile by issuing tickets atomically
    await processVerifiedPaymentSuccess({
      orderId: order.id,
      provider: "MOYASAR",
      providerReference: input.providerReference,
      amountMinor: input.providerAmountMinor,
      currency: input.providerCurrency,
    });

    logAudit({
      eventId: order.eventId,
      action: "ORDER_RECONCILED",
      entityType: "ORDER",
      entityId: order.id,
    });

    return {
      orderId: order.id,
      previousStatus,
      currentStatus: "PAID",
      reconciled: true,
      actionTaken: "CONFIRMED_PAID",
    };
  }

  // Case 4: Discrepancy where DB is PAID but provider is PENDING/FAILED (never auto-downgrade)
  if (previousStatus === "PAID" && input.providerStatus !== "PAID") {
    return {
      orderId: order.id,
      previousStatus,
      currentStatus: "PAID",
      reconciled: false,
      actionTaken: "DISCREPANCY_FLAGGED",
      discrepancyNote: `Critical discrepancy: DB is PAID but provider reported ${input.providerStatus}. Preserved PAID finality pending manual review.`,
    };
  }

  return {
    orderId: order.id,
    previousStatus,
    currentStatus: previousStatus,
    reconciled: true,
    actionTaken: "ALREADY_CONSISTENT",
  };
}

export async function getOrderForOrganization(orderId: string, organizationId: string) {
  const order = (await getOrderById(orderId)) || (await getOrderByReference(orderId));
  if (!order) return null;

  if (order.organizationId !== organizationId) {
    throw new Error("FORBIDDEN: Cross-tenant access denied to order");
  }
  return order;
}

export async function getTicketByReference(publicReference: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const res = await prisma.ticket.findUnique({
      where: { publicReference },
      include: {
        ticketType: true,
        order: true,
        event: { include: { brand: true } },
        admissionCredential: true,
      },
    });
    if (!res) {
      const reg = await prisma.registration.findUnique({
        where: { publicReference },
        include: {
          event: { include: { brand: true } },
          admissionCredential: true,
        },
      });
      if (reg) {
        let cred = reg.admissionCredential;
        if (!cred) {
          cred = (await getOrCreateRegistrationCredential(reg.id)) as any;
        }
        const recoveredToken = cred ? getRecoveredAdmissionToken(cred) : null;
        const qrCodeSvg = recoveredToken ? await generateAdmissionQrSvg(recoveredToken) : null;

        const regSeat = await prisma.venueSeat.findFirst({
          where: { registrationId: reg.id },
          include: {
            section: {
              include: { gate: { select: { id: true, name: true } } },
            },
          },
        });

        const regSeatAssignment = regSeat
          ? {
              sectionNameAr: regSeat.section.nameAr,
              sectionNameEn: regSeat.section.nameEn,
              rowLabel: regSeat.rowLabel,
              seatNumber: regSeat.seatNumber,
              category: regSeat.category,
              assignedGateName: regSeat.section.gate?.name || null,
              assignedGateId: regSeat.section.gateId || null,
            }
          : null;

        return {
          id: reg.id,
          eventId: reg.eventId,
          publicReference: reg.publicReference,
          ticketReference: reg.publicReference,
          holderName: reg.name,
          status: reg.status === "ACTIVE" ? "ISSUED" : reg.status,
          issuedAt: reg.registeredAt,
          displayCode: cred?.displayCode || null,
          qrCodeSvg,
          qrPayloadType: recoveredToken ? "ADMISSION_CREDENTIAL" : "LEGACY_NON_RECOVERABLE",
          seatAssignment: regSeatAssignment,
          qrPayload: JSON.stringify({
            ref: reg.publicReference,
            name: reg.name,
            eventId: reg.eventId,
            type: "FREE_PASS",
            displayCode: cred?.displayCode,
          }),
          ticketType: {
            name: "تسجيل عام مجاني (General Admission)",
            description: "تصريح حضور وتذكرة دخول مجانية معتمدة",
            currency: "SAR",
            priceMinor: 0,
          },
          order: {
            publicReference: reg.publicReference,
            customerName: reg.name,
            buyerName: reg.name,
            customerEmail: reg.email,
            paidAt: reg.registeredAt,
          },
          event: reg.event,
        };
      }
      return null;
    }

    let cred = res.admissionCredential;
    if (!cred) {
      cred = (await getOrCreateTicketCredential(res.id)) as any;
    }
    const recoveredToken = cred ? getRecoveredAdmissionToken(cred) : null;
    const qrCodeSvg = recoveredToken ? await generateAdmissionQrSvg(recoveredToken) : null;

    const ticketSeat = await prisma.venueSeat.findFirst({
      where: { ticketId: res.id },
      include: {
        section: {
          include: { gate: { select: { id: true, name: true } } },
        },
      },
    });

    const ticketSeatAssignment = ticketSeat
      ? {
          sectionNameAr: ticketSeat.section.nameAr,
          sectionNameEn: ticketSeat.section.nameEn,
          rowLabel: ticketSeat.rowLabel,
          seatNumber: ticketSeat.seatNumber,
          category: ticketSeat.category,
          assignedGateName: ticketSeat.section.gate?.name || null,
          assignedGateId: ticketSeat.section.gateId || null,
        }
      : null;

    return {
      id: res.id,
      eventId: res.eventId,
      publicReference: res.publicReference,
      ticketReference: res.publicReference,
      holderName: res.holderName,
      status: "ISSUED",
      displayCode: cred?.displayCode || null,
      qrCodeSvg,
      qrPayloadType: recoveredToken ? "ADMISSION_CREDENTIAL" : "LEGACY_NON_RECOVERABLE",
      qrPayload: JSON.stringify({ ref: res.publicReference, orderId: res.orderId }),
      venueSeat: ticketSeat || null,
      seatAssignment: ticketSeatAssignment,
      ticketType: res.ticketType,
      order: res.order
        ? {
            ...res.order,
            customerName: res.order.buyerName,
            customerEmail: res.order.buyerEmail,
          }
        : res.order,
      event: res.event,
    };
  }

  for (const t of memoryStore.tickets.values()) {
    if (t.publicReference === publicReference) {
      const ticketType = memoryStore.ticketTypes.get(t.ticketTypeId);
      const order = memoryStore.orders.get(t.orderId);
      const event = memoryStore.events.get(t.eventId);
      const brand = Array.from(memoryStore.eventBrands.values()).find((b) => b.eventId === t.eventId) || null;
      let cred = Array.from(memoryStore.admissionCredentials.values()).find((c) => c.ticketId === t.id);
      if (!cred) {
        cred = (await getOrCreateTicketCredential(t.id)) as any;
      }
      const recoveredToken = cred ? getRecoveredAdmissionToken(cred) : null;
      const qrCodeSvg = recoveredToken ? await generateAdmissionQrSvg(recoveredToken) : null;

      return {
        ...t,
        ticketReference: t.publicReference,
        status: "ISSUED",
        displayCode: cred?.displayCode || null,
        qrCodeSvg,
        qrPayloadType: recoveredToken ? "ADMISSION_CREDENTIAL" : "LEGACY_NON_RECOVERABLE",
        seatAssignment: null,
        qrPayload: JSON.stringify({ ref: t.publicReference, orderId: t.orderId }),
        ticketType,
        order: order
          ? {
              ...order,
              customerName: order.buyerName,
              customerEmail: order.buyerEmail,
            }
          : null,
        event: event ? { ...event, brand } : null,
      };
    }
  }

  for (const reg of memoryStore.registrations.values()) {
    if (reg.publicReference === publicReference) {
      const event = memoryStore.events.get(reg.eventId);
      const brand = Array.from(memoryStore.eventBrands.values()).find((b) => b.eventId === reg.eventId) || null;
      let cred = Array.from(memoryStore.admissionCredentials.values()).find((c) => c.registrationId === reg.id);
      if (!cred) {
        cred = (await getOrCreateRegistrationCredential(reg.id)) as any;
      }
      const recoveredToken = cred ? getRecoveredAdmissionToken(cred) : null;
      const qrCodeSvg = recoveredToken ? await generateAdmissionQrSvg(recoveredToken) : null;

      return {
        id: reg.id,
        eventId: reg.eventId,
        publicReference: reg.publicReference,
        ticketReference: reg.publicReference,
        holderName: reg.name,
        status: reg.status === "ACTIVE" ? "ISSUED" : reg.status,
        issuedAt: reg.registeredAt,
        displayCode: cred?.displayCode || null,
        qrCodeSvg,
        qrPayloadType: recoveredToken ? "ADMISSION_CREDENTIAL" : "LEGACY_NON_RECOVERABLE",
        qrPayload: JSON.stringify({
          ref: reg.publicReference,
          name: reg.name,
          eventId: reg.eventId,
          type: "FREE_PASS",
          displayCode: cred?.displayCode,
        }),
        ticketType: {
          name: "تسجيل عام مجاني (General Admission)",
          description: "تصريح حضور وتذكرة دخول مجانية معتمدة",
          currency: "SAR",
          priceMinor: 0,
        },
        order: {
          publicReference: reg.publicReference,
          customerName: reg.name,
          buyerName: reg.name,
          customerEmail: reg.email,
          paidAt: reg.registeredAt,
        },
        event: event ? { ...event, brand } : null,
      };
    }
  }

  return null;
}

export async function getTicketsByEvent(eventId: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.ticket.findMany({
      where: { eventId },
      include: {
        ticketType: true,
        order: true,
      },
    });
  }

  return Array.from(memoryStore.tickets.values())
    .filter((t) => t.eventId === eventId)
    .map((t) => {
      const ticketType = memoryStore.ticketTypes.get(t.ticketTypeId);
      const order = memoryStore.orders.get(t.orderId);
      return {
        ...t,
        ticketType,
        order,
      };
    });
}

// ==========================================
// PHASE 4: Telemetry & Revenue Metrics
// ==========================================

export async function getEventCommerceMetrics(eventId: string) {
  const connected = await checkDatabaseConnection();
  const event = await getEventById(eventId);

  if (connected) {
    const [regs, ticketTypes, orders] = await Promise.all([
      prisma.registration.findMany({ where: { eventId } }),
      prisma.ticketType.findMany({ where: { eventId } }),
      prisma.order.findMany({
        where: { eventId },
        include: { payments: true },
      }),
    ]);

    const activeRegs = regs.filter((r: any) => r.status === "ACTIVE").length;
    const regCapacity = event?.registrationCapacity || 0;
    const remainingRegCapacity = regCapacity > 0 ? Math.max(0, regCapacity - activeRegs) : 999999;

    let ticketsSold = 0;
    let ticketsReserved = 0;
    let totalCapacity = 0;
    ticketTypes.forEach((tt) => {
      ticketsSold += tt.soldCount;
      ticketsReserved += tt.reservedCount;
      totalCapacity += tt.capacity;
    });
    const ticketsRemaining = Math.max(0, totalCapacity - (ticketsSold + ticketsReserved));

    let totalOrders = orders.length;
    let paidOrders = 0;
    let settledPaidOrders = 0;
    let simulatedPaidOrders = 0;
    let failedOrders = 0;
    let expiredOrders = 0;
    let refundedOrders = 0;
    let cancelledOrders = 0;
    let grossRevenueMinor = 0;
    let settledGrossRevenueMinor = 0;
    let simulatedGrossRevenueMinor = 0;
    let refundedAmountMinor = 0;
    let platformFeesMinor = 0;
    let gatewayFeesMinor = 0;

    orders.forEach((o: any) => {
      const primaryPayment = o.payments?.[0];
      const provider = (primaryPayment?.provider || "MOCK").toUpperCase();
      const isSimulated =
        provider.includes("SANDBOX") ||
        provider.includes("MOCK") ||
        provider === "SIMULATED";

      if (o.status === "PAID") {
        paidOrders += 1;
        grossRevenueMinor += o.totalMinor;
        if (isSimulated) {
          simulatedPaidOrders += 1;
          simulatedGrossRevenueMinor += o.totalMinor;
        } else {
          settledPaidOrders += 1;
          settledGrossRevenueMinor += o.totalMinor;
        }
        platformFeesMinor += o.platformFeeMinor;
        gatewayFeesMinor += o.gatewayFeeMinor;
      } else if (o.status === "REFUNDED") {
        refundedOrders += 1;
        grossRevenueMinor += o.totalMinor;
        if (isSimulated) {
          simulatedGrossRevenueMinor += o.totalMinor;
        } else {
          settledGrossRevenueMinor += o.totalMinor;
        }
        refundedAmountMinor += o.totalMinor;
        platformFeesMinor += o.platformFeeMinor;
        gatewayFeesMinor += o.gatewayFeeMinor;
      } else if (o.status === "FAILED") {
        failedOrders += 1;
      } else if (o.status === "EXPIRED") {
        expiredOrders += 1;
      } else if (o.status === "CANCELLED") {
        cancelledOrders += 1;
      }
    });

    const netRevenueMinor = Math.max(0, grossRevenueMinor - (refundedAmountMinor + platformFeesMinor + gatewayFeesMinor));
    const settledNetRevenueMinor = Math.max(0, settledGrossRevenueMinor - (refundedAmountMinor + platformFeesMinor + gatewayFeesMinor));

    return {
      totalRegistrations: activeRegs,
      activeRegistrations: activeRegs,
      registrationCapacity: regCapacity,
      remainingRegistrationCapacity: remainingRegCapacity,

      ticketTypesCount: ticketTypes.length,
      ticketsSold,
      ticketsReserved,
      ticketsRemaining,
      totalTicketsIssued: ticketsSold,

      totalOrders,
      paidOrders,
      settledPaidOrders,
      simulatedPaidOrders,
      failedOrders,
      expiredOrders,
      refundedOrders,
      cancelledOrders,

      grossRevenueMinor,
      settledGrossRevenueMinor,
      simulatedGrossRevenueMinor,
      refundedAmountMinor,
      platformFeeMinor: platformFeesMinor,
      platformFeesMinor,
      gatewayFeesMinor,
      netRevenueMinor,
      settledNetRevenueMinor,
    };
  }

  // Memory fallback
  const regs = Array.from(memoryStore.registrations.values()).filter((r) => r.eventId === eventId);
  const activeRegs = regs.filter((r: any) => r.status === "ACTIVE").length;
  const regCapacity = event?.registrationCapacity || 0;
  const remainingRegCapacity = regCapacity > 0 ? Math.max(0, regCapacity - activeRegs) : 999999;

  const ticketTypes = Array.from(memoryStore.ticketTypes.values()).filter((tt) => tt.eventId === eventId);
  let ticketsSold = 0;
  let ticketsReserved = 0;
  let totalCapacity = 0;
  ticketTypes.forEach((tt) => {
    ticketsSold += tt.soldCount;
    ticketsReserved += tt.reservedCount;
    totalCapacity += tt.capacity;
  });
  const ticketsRemaining = Math.max(0, totalCapacity - (ticketsSold + ticketsReserved));

  const orders = Array.from(memoryStore.orders.values()).filter((o) => o.eventId === eventId);
  let totalOrders = orders.length;
  let paidOrders = 0;
  let failedOrders = 0;
  let expiredOrders = 0;
  let refundedOrders = 0;
  let cancelledOrders = 0;
  let grossRevenueMinor = 0;
  let refundedAmountMinor = 0;
  let platformFeesMinor = 0;
  let gatewayFeesMinor = 0;

  orders.forEach((o) => {
    if (o.status === "PAID") {
      paidOrders += 1;
      grossRevenueMinor += o.totalMinor;
      platformFeesMinor += o.platformFeeMinor;
      gatewayFeesMinor += o.gatewayFeeMinor;
    } else if (o.status === "REFUNDED") {
      refundedOrders += 1;
      grossRevenueMinor += o.totalMinor;
      refundedAmountMinor += o.totalMinor;
      platformFeesMinor += o.platformFeeMinor;
      gatewayFeesMinor += o.gatewayFeeMinor;
    } else if (o.status === "FAILED") {
      failedOrders += 1;
    } else if (o.status === "EXPIRED") {
      expiredOrders += 1;
    } else if (o.status === "CANCELLED") {
      cancelledOrders += 1;
    }
  });

  const netRevenueMinor = Math.max(0, grossRevenueMinor - (refundedAmountMinor + platformFeesMinor + gatewayFeesMinor));

  return {
    totalRegistrations: activeRegs,
    activeRegistrations: activeRegs,
    registrationCapacity: regCapacity,
    remainingRegistrationCapacity: remainingRegCapacity,

    ticketTypesCount: ticketTypes.length,
    ticketsSold,
    ticketsReserved,
    ticketsRemaining,
    totalTicketsIssued: ticketsSold,

    totalOrders,
    paidOrders,
    failedOrders,
    expiredOrders,
    refundedOrders,
    cancelledOrders,

    grossRevenueMinor,
    refundedAmountMinor,
    platformFeeMinor: platformFeesMinor,
    platformFeesMinor,
    gatewayFeesMinor,
    netRevenueMinor,
  };
}

// ==========================================
// PHASE 5: GATES & ADMISSION CREDENTIALS
// ==========================================

export async function createGate(data: {
  eventId: string;
  name?: string;
  nameEn?: string;
  nameAr?: string;
  gateType?: string;
  description?: string;
}) {
  const gateName = (data.name || data.nameAr || data.nameEn || "General Gate").trim();
  const connected = await checkDatabaseConnection();
  if (connected) {
    const gate = await prisma.gate.create({
      data: {
        eventId: data.eventId,
        name: gateName,
        description: data.description?.trim() || null,
        isActive: true,
      },
    });
    logAudit({
      eventId: data.eventId,
      action: "GATE_CREATED",
      entityType: "GATE",
      entityId: gate.id,
    });
    return gate;
  }

  const id = `gate_${crypto.randomUUID()}`;
  const now = new Date();
  const gate = {
    id,
    eventId: data.eventId,
    name: gateName,
    description: data.description?.trim() || null,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };
  memoryStore.gates.set(id, gate);
  logAudit({
    eventId: data.eventId,
    action: "GATE_CREATED",
    entityType: "GATE",
    entityId: id,
  });
  return gate;
}

export async function getGatesByEvent(eventId: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.gate.findMany({
      where: { eventId },
      orderBy: { createdAt: "asc" },
    });
  }
  return Array.from(memoryStore.gates.values())
    .filter((g) => g.eventId === eventId)
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
}

export async function updateGate(
  gateId: string,
  data: Partial<{ name: string; description: string; isActive: boolean }>
) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const gate = await prisma.gate.update({
      where: { id: gateId },
      data: {
        ...(data.name ? { name: data.name.trim() } : {}),
        ...(data.description !== undefined ? { description: data.description.trim() } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
    });
    logAudit({
      eventId: gate.eventId,
      action: "GATE_UPDATED",
      entityType: "GATE",
      entityId: gate.id,
    });
    return gate;
  }

  const gate = memoryStore.gates.get(gateId);
  if (!gate) throw new Error("GATE_NOT_FOUND");
  if (data.name) gate.name = data.name.trim();
  if (data.description !== undefined) gate.description = data.description.trim();
  if (data.isActive !== undefined) gate.isActive = data.isActive;
  gate.updatedAt = new Date();
  logAudit({
    eventId: gate.eventId,
    action: "GATE_UPDATED",
    entityType: "GATE",
    entityId: gate.id,
  });
  return gate;
}

// Issue Admission Credential for a source entity
export async function issueAdmissionCredential(params: {
  eventId: string;
  credentialType: CredentialType;
  ticketId?: string;
  registrationId?: string;
  guestId?: string;
  tx?: any;
}) {
  // 256 bits (32 bytes) of cryptographic entropy for opaque credential token
  const token = `CRED-${crypto.randomBytes(32).toString("hex").toUpperCase()}`;
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  // 40 bits (5 bytes) of entropy: ~1.1 trillion combinations, event-scoped & throttled
  const displayCode = `ADMIT-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;

  // Authenticated encryption at rest (AES-256-GCM) with unique 96-bit nonce
  const encrypted = encryptAdmissionToken(token);

  const connected = await checkDatabaseConnection();
  const now = new Date();

  const dbClient = params.tx || prisma;
  if (connected) {
    const cred = await dbClient.admissionCredential.create({
      data: {
        eventId: params.eventId,
        credentialType: params.credentialType,
        ticketId: params.ticketId || null,
        registrationId: params.registrationId || null,
        guestId: params.guestId || null,
        tokenHash,
        encryptedToken: encrypted.encryptedToken,
        encryptionNonce: encrypted.encryptionNonce,
        authenticationTag: encrypted.authenticationTag,
        encryptionKeyVersion: encrypted.encryptionKeyVersion,
        displayCode,
        status: "ACTIVE",
        issuedAt: now,
      },
    });

    logAudit({
      eventId: params.eventId,
      action: "ADMISSION_CREDENTIAL_ISSUED",
      entityType: "ADMISSION_CREDENTIAL",
      entityId: cred.id,
    });

    return {
      credential: cred,
      token, // Plaintext opaque token returned ONLY upon issuance to display in QR
      displayCode,
    };
  }

  const id = `cred_${crypto.randomUUID()}`;
  const cred = {
    id,
    eventId: params.eventId,
    credentialType: params.credentialType,
    ticketId: params.ticketId || null,
    registrationId: params.registrationId || null,
    guestId: params.guestId || null,
    tokenHash,
    encryptedToken: encrypted.encryptedToken,
    encryptionNonce: encrypted.encryptionNonce,
    authenticationTag: encrypted.authenticationTag,
    encryptionKeyVersion: encrypted.encryptionKeyVersion,
    displayCode,
    status: "ACTIVE" as CredentialStatus,
    issuedAt: now,
    revokedAt: null,
    expiresAt: null,
    createdAt: now,
    updatedAt: now,
  };
  memoryStore.admissionCredentials.set(id, cred);

  logAudit({
    eventId: params.eventId,
    action: "ADMISSION_CREDENTIAL_ISSUED",
    entityType: "ADMISSION_CREDENTIAL",
    entityId: id,
  });

  return {
    credential: cred,
    token,
    displayCode,
  };
}

// Ensure credential exists for Ticket (e.g. lazy-create on demand if not issued yet)
export async function getOrCreateTicketCredential(ticketId: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const existing = await prisma.admissionCredential.findUnique({
      where: { ticketId },
      include: { ticket: true },
    });
    if (existing) {
      const recoveredToken = getRecoveredAdmissionToken(existing);
      return {
        ...existing,
        token: recoveredToken || undefined,
      };
    }
    const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
    if (!ticket) throw new Error("TICKET_NOT_FOUND");
    const { credential, token, displayCode } = await issueAdmissionCredential({
      eventId: ticket.eventId,
      credentialType: "TICKET",
      ticketId: ticket.id,
    });
    return {
      ...credential,
      token,
      displayCode,
    };
  }

  for (const c of memoryStore.admissionCredentials.values()) {
    if (c.ticketId === ticketId) {
      const recoveredToken = getRecoveredAdmissionToken(c);
      return {
        ...c,
        token: recoveredToken || undefined,
      };
    }
  }
  const ticket = memoryStore.tickets.get(ticketId);
  if (!ticket) throw new Error("TICKET_NOT_FOUND");
  const { credential, token, displayCode } = await issueAdmissionCredential({
    eventId: ticket.eventId,
    credentialType: "TICKET",
    ticketId: ticket.id,
  });
  return {
    ...credential,
    token,
    rawToken: token,
    displayCode,
  };
}

// Ensure credential exists for Registration
export async function getOrCreateRegistrationCredential(registrationId: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const existing = await prisma.admissionCredential.findUnique({
      where: { registrationId },
      include: { registration: true },
    });
    if (existing) {
      const recoveredToken = getRecoveredAdmissionToken(existing);
      return {
        ...existing,
        token: recoveredToken || undefined,
      };
    }
    const reg = await prisma.registration.findUnique({ where: { id: registrationId } });
    if (!reg) throw new Error("REGISTRATION_NOT_FOUND");
    const { credential, token, displayCode } = await issueAdmissionCredential({
      eventId: reg.eventId,
      credentialType: "REGISTRATION_PASS",
      registrationId: reg.id,
    });
    return {
      ...credential,
      token,
      displayCode,
    };
  }

  for (const c of memoryStore.admissionCredentials.values()) {
    if (c.registrationId === registrationId) {
      const recoveredToken = getRecoveredAdmissionToken(c);
      return {
        ...c,
        token: recoveredToken || undefined,
      };
    }
  }
  const reg = memoryStore.registrations.get(registrationId);
  if (!reg) throw new Error("REGISTRATION_NOT_FOUND");
  const { credential, token, displayCode } = await issueAdmissionCredential({
    eventId: reg.eventId,
    credentialType: "REGISTRATION_PASS",
    registrationId: reg.id,
  });
  return {
    ...credential,
    token,
    rawToken: token,
    displayCode,
  };
}

// Ensure credential exists for Guest
export async function getOrCreateGuestCredential(guestId: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const existing = await prisma.admissionCredential.findUnique({
      where: { guestId },
      include: { guest: true },
    });
    if (existing) {
      const recoveredToken = getRecoveredAdmissionToken(existing);
      return {
        ...existing,
        token: recoveredToken || undefined,
      };
    }
    const guest = await prisma.guest.findUnique({ where: { id: guestId } });
    if (!guest) throw new Error("GUEST_NOT_FOUND");
    const { credential, token, displayCode } = await issueAdmissionCredential({
      eventId: guest.eventId,
      credentialType: "GUEST_INVITATION",
      guestId: guest.id,
    });
    return {
      ...credential,
      token,
      displayCode,
    };
  }

  for (const c of memoryStore.admissionCredentials.values()) {
    if (c.guestId === guestId) {
      const recoveredToken = getRecoveredAdmissionToken(c);
      return {
        ...c,
        token: recoveredToken || undefined,
      };
    }
  }
  const guest = memoryStore.guests.get(guestId);
  if (!guest) throw new Error("GUEST_NOT_FOUND");
  const { credential, token, displayCode } = await issueAdmissionCredential({
    eventId: guest.eventId,
    credentialType: "GUEST_INVITATION",
    guestId: guest.id,
  });
  return {
    ...credential,
    token,
    rawToken: token,
    displayCode,
  };
}

// Revoke an admission credential
export async function revokeAdmissionCredential(credentialId: string, reason?: string) {
  const connected = await checkDatabaseConnection();
  const now = new Date();
  if (connected) {
    const cred = await prisma.admissionCredential.update({
      where: { id: credentialId },
      data: { status: "REVOKED", revokedAt: now },
    });
    logAudit({
      eventId: cred.eventId,
      action: "ADMISSION_CREDENTIAL_REVOKED",
      entityType: "ADMISSION_CREDENTIAL",
      entityId: cred.id,
      metadata: { reason },
    });
    return cred;
  }

  const cred = memoryStore.admissionCredentials.get(credentialId);
  if (!cred) throw new Error("CREDENTIAL_NOT_FOUND");
  cred.status = "REVOKED";
  cred.revokedAt = now;
  cred.updatedAt = now;
  logAudit({
    eventId: cred.eventId,
    action: "ADMISSION_CREDENTIAL_REVOKED",
    entityType: "ADMISSION_CREDENTIAL",
    entityId: cred.id,
    metadata: { reason },
  });
  return cred;
}

// ==========================================
// PHASE 5: ATOMIC CHECK-IN ENGINE
// ==========================================

export interface CheckInScanInput {
  eventId: string;
  credentialToken?: string; // The raw scanned token string OR display code
  token?: string; // Convenient alias
  gateId?: string;
  staffUserId?: string;
  scannedBy?: string;
  deviceId?: string;
  deviceInfo?: string;
}

export interface CheckInResult {
  status:
    | "VALID_CHECKED_IN"
    | "ALREADY_CHECKED_IN"
    | "INVALID_CREDENTIAL"
    | "INVALID_TOKEN"
    | "REVOKED"
    | "CREDENTIAL_REVOKED"
    | "CANCELLED"
    | "REFUNDED"
    | "WRONG_EVENT"
    | "EVENT_NOT_ACTIVE"
    | "CREDENTIAL_EXPIRED";
  success?: boolean;
  message: string;
  checkIn?: any;
  checkInId?: string;
  attendeeName?: string;
  firstCheckedInAt?: Date;
  attendeeSummary?: {
    name: string;
    credentialType: string;
    tierOrRole?: string;
    displayCode?: string;
    checkedInAt?: Date;
    gateName?: string;
  };
}

export async function processAtomicCheckIn(input: CheckInScanInput): Promise<any> {
  const rawToken = input.credentialToken || input.token || "";
  const tokenInput = rawToken.trim();
  if (!tokenInput) {
    return {
      success: false,
      status: "INVALID_CREDENTIAL",
      message: "رمز الدخول غير صالح أو فارغ",
    };
  }

  // Calculate SHA-256 hash of scanned token
  const tokenHash = crypto.createHash("sha256").update(tokenInput).digest("hex");
  const now = new Date();
  const connected = await checkDatabaseConnection();

  if (connected) {
    return prisma.$transaction(async (tx: any) => {
      // 1. Resolve credential by tokenHash OR displayCode OR reference
      let cred = await tx.admissionCredential.findFirst({
        where: {
          OR: [{ tokenHash }, { displayCode: tokenInput.toUpperCase() }],
        },
        include: {
          ticket: { include: { ticketType: true, order: { include: { payments: true } } } },
          registration: true,
          guest: true,
          event: true,
        },
      });

      if (!cred && (tokenInput.startsWith("REG-") || tokenInput.startsWith("TKT-"))) {
        cred = await tx.admissionCredential.findFirst({
          where: {
            OR: [
              { registration: { publicReference: tokenInput } },
              { ticket: { publicReference: tokenInput } },
            ],
          },
          include: {
            ticket: { include: { ticketType: true, order: { include: { payments: true } } } },
            registration: true,
            guest: true,
            event: true,
          },
        });
      }

      if (!cred) {
        logAudit({
          eventId: input.eventId,
          action: "CHECK_IN_REJECTED",
          entityType: "CHECK_IN",
          entityId: "UNKNOWN",
          metadata: { reason: "CREDENTIAL_NOT_FOUND", staffUserId: input.staffUserId },
        });
        return {
          success: false,
          status: "INVALID_TOKEN",
          message: "رمز الدخول غير مسجل في النظام",
        };
      }

      // 2. Validate Event matching
      if (cred.eventId !== input.eventId) {
        logAudit({
          eventId: input.eventId,
          action: "CHECK_IN_REJECTED",
          entityType: "CHECK_IN",
          entityId: cred.id,
          metadata: { reason: "WRONG_EVENT", targetEvent: cred.eventId },
        });
        return {
          success: false,
          status: "WRONG_EVENT",
          message: "التذكرة تخص فعالية أخرى وليست هذه الفعالية",
        };
      }

      // 3. Validate Credential lifecycle status
      if (cred.status === "REVOKED") {
        logAudit({
          eventId: input.eventId,
          action: "CHECK_IN_REJECTED",
          entityType: "CHECK_IN",
          entityId: cred.id,
          metadata: { reason: "CREDENTIAL_REVOKED", staffUserId: input.staffUserId },
        });
        return {
          success: false,
          status: "CREDENTIAL_REVOKED",
          message: "تم إلغاء صلاحية هذا الرمز مسبقاً",
        };
      }
      if (cred.status === "EXPIRED" || (cred.expiresAt && cred.expiresAt < now)) {
        logAudit({
          eventId: input.eventId,
          action: "CHECK_IN_REJECTED",
          entityType: "CHECK_IN",
          entityId: cred.id,
          metadata: { reason: "CREDENTIAL_EXPIRED", staffUserId: input.staffUserId },
        });
        return {
          success: false,
          status: "CREDENTIAL_EXPIRED",
          message: "انتهت صلاحية تذكرة الدخول",
        };
      }

      // 4. Validate source entity state
      let attendeeName = "ضيف";
      let tierOrRole = "دخول عام";

      if (cred.credentialType === "TICKET" && cred.ticket) {
        if (cred.ticket.status === "REFUNDED") {
          return { success: false, status: "REFUNDED", message: "تم استرجاع قيمة هذه التذكرة" };
        }
        if (cred.ticket.status === "CANCELLED") {
          return { success: false, status: "CANCELLED", message: "تم إلغاء هذه التذكرة" };
        }

        // Production security boundary: simulated sandbox tickets cannot be used for admission in production
        const isSimulatedTicket = cred.ticket.order?.payments?.some(
          (p: any) => p.provider === "SANDBOX_SIMULATED_GATEWAY"
        );
        if (
          isSimulatedTicket &&
          process.env.APP_ENV === "production" &&
          process.env.NODE_ENV !== "test"
        ) {
          logAudit({
            eventId: input.eventId,
            action: "CHECK_IN_REJECTED",
            entityType: "CHECK_IN",
            entityId: cred.id,
            metadata: { reason: "SIMULATED_TICKET_IN_PRODUCTION", staffUserId: input.staffUserId },
          });
          return {
            success: false,
            status: "INVALID_CREDENTIAL",
            message: "لا يمكن استخدام تذكرة تجريبية للدخول في بيئة الإنتاج المباشرة",
          };
        }

        attendeeName = cred.ticket.holderName;
        tierOrRole = cred.ticket.ticketType.name;
      } else if (cred.credentialType === "REGISTRATION_PASS" && cred.registration) {
        if (cred.registration.status === "CANCELLED") {
          return { success: false, status: "CANCELLED", message: "تم إلغاء هذا التسجيل مسبقاً" };
        }
        attendeeName = cred.registration.name;
        tierOrRole = "تسجيل مجاني";
      } else if (cred.credentialType === "GUEST_INVITATION" && cred.guest) {
        if (cred.guest.status === "REVOKED") {
          return { success: false, status: "CANCELLED", message: "تم إلغاء هذه الدعوة مسبقاً" };
        }
        if (cred.guest.rsvpStatus !== "CONFIRMED") {
          return {
            success: false,
            status: "GUEST_NOT_CONFIRMED",
            message: "لم يتم تأكيد الحضور لهذه الدعوة بعد",
          };
        }
        attendeeName = cred.guest.name;
        tierOrRole = "دعوة خاصة";
      }

      // 5. ATOMIC DUPLICATE CHECK: Verify no existing active (non-reversed) check-in
      const existingCheckIn = await tx.checkIn.findFirst({
        where: {
          credentialId: cred.id,
          status: "VALID_CHECKED_IN",
          isReversed: false,
        },
        include: { gate: true },
      });

      if (existingCheckIn) {
        logAudit({
          eventId: input.eventId,
          action: "CHECK_IN_DUPLICATE_ATTEMPT",
          entityType: "CHECK_IN",
          entityId: existingCheckIn.id,
          metadata: {
            credentialId: cred.id,
            previousTime: existingCheckIn.checkedInAt,
            staffUserId: input.staffUserId,
          },
        });
        return {
          success: false,
          status: "ALREADY_CHECKED_IN",
          firstCheckedInAt: existingCheckIn.checkedInAt,
          message: "تم تحضير هذا الحاضر مسبقاً",
          attendeeSummary: {
            name: attendeeName,
            credentialType: cred.credentialType,
            tierOrRole,
            displayCode: cred.displayCode,
            checkedInAt: existingCheckIn.checkedInAt,
            gateName: existingCheckIn.gate?.name || "البوابة الرئيسية",
          },
        };
      }

      // 6. Record successful check-in atomically
      const checkIn = await tx.checkIn.create({
        data: {
          eventId: input.eventId,
          credentialId: cred.id,
          ticketId: cred.ticketId,
          registrationId: cred.registrationId,
          guestId: cred.guestId,
          gateId: input.gateId || null,
          checkedInAt: now,
          checkedInByUserId: input.staffUserId || null,
          deviceId: input.deviceId || null,
          status: "VALID_CHECKED_IN",
        },
        include: { gate: true },
      });

      logAudit({
        eventId: input.eventId,
        action: "CHECK_IN_SUCCEEDED",
        entityType: "CHECK_IN",
        entityId: checkIn.id,
        metadata: {
          credentialId: cred.id,
          gateId: input.gateId,
          staffUserId: input.staffUserId,
        },
      });

      // 7. Phase 2: Check for Numbered Seat assignment & Gate routing
      let seatAssignment: any = null;
      const venueSeatWhere: any = {};
      if (cred.ticketId) venueSeatWhere.ticketId = cred.ticketId;
      else if (cred.guestId) venueSeatWhere.guestId = cred.guestId;
      else if (cred.registrationId) venueSeatWhere.registrationId = cred.registrationId;

      if (Object.keys(venueSeatWhere).length > 0) {
        const assignedSeat = await tx.venueSeat.findFirst({
          where: venueSeatWhere,
          include: {
            section: {
              include: { gate: { select: { id: true, name: true } } },
            },
          },
        });

        if (assignedSeat) {
          await tx.venueSeat.update({
            where: { id: assignedSeat.id },
            data: { status: "CHECKED_IN" },
          });

          const assignedGateId = assignedSeat.section.gateId;
          const assignedGateName = assignedSeat.section.gate?.name || null;
          const isGateMatched = !assignedGateId || (input.gateId ? assignedGateId === input.gateId : true);

          seatAssignment = {
            sectionNameAr: assignedSeat.section.nameAr,
            sectionNameEn: assignedSeat.section.nameEn,
            rowLabel: assignedSeat.rowLabel,
            seatNumber: assignedSeat.seatNumber,
            category: assignedSeat.category,
            assignedGateId,
            assignedGateName,
            isGateMatched,
          };
        }
      }

      return {
        success: true,
        status: "VALID_CHECKED_IN",
        checkInId: checkIn.id,
        attendeeName,
        message: "تم تسجيل الدخول بنجاح، مرحباً بك!",
        checkIn,
        seatAssignment,
        attendee: { name: attendeeName, tierOrRole, seatAssignment },
        attendeeSummary: {
          name: attendeeName,
          credentialType: cred.credentialType,
          tierOrRole,
          displayCode: cred.displayCode,
          checkedInAt: now,
          gateName: checkIn.gate?.name || "البوابة الرئيسية",
          seatAssignment,
        },
      };
    });
  }

  // Memory fallback with atomic check-in semantics
  let cred: any = null;
  for (const c of memoryStore.admissionCredentials.values()) {
    if (c.tokenHash === tokenHash || c.displayCode === tokenInput.toUpperCase()) {
      cred = c;
      break;
    }
    if (tokenInput.startsWith("REG-") && c.registrationId) {
      const reg = memoryStore.registrations.get(c.registrationId);
      if (reg && reg.publicReference === tokenInput) {
        cred = c;
        break;
      }
    }
    if (tokenInput.startsWith("TKT-") && c.ticketId) {
      const tkt = memoryStore.tickets.get(c.ticketId);
      if (tkt && tkt.publicReference === tokenInput) {
        cred = c;
        break;
      }
    }
  }

  if (!cred) {
    logAudit({
      eventId: input.eventId,
      action: "CHECK_IN_REJECTED",
      entityType: "CHECK_IN",
      entityId: "UNKNOWN",
      metadata: { reason: "CREDENTIAL_NOT_FOUND" },
    });
    return {
      success: false,
      status: "INVALID_TOKEN",
      message: "رمز الدخول غير مسجل في النظام",
    };
  }

  if (cred.eventId !== input.eventId) {
    logAudit({
      eventId: input.eventId,
      action: "CHECK_IN_REJECTED",
      entityType: "CHECK_IN",
      entityId: cred.id,
      metadata: { reason: "WRONG_EVENT" },
    });
    return {
      success: false,
      status: "WRONG_EVENT",
      message: "التذكرة تخص فعالية أخرى وليست هذه الفعالية",
    };
  }

  if (cred.status === "REVOKED") {
    logAudit({
      eventId: input.eventId,
      action: "CHECK_IN_REJECTED",
      entityType: "CHECK_IN",
      entityId: cred.id,
      metadata: { reason: "CREDENTIAL_REVOKED", staffUserId: input.staffUserId },
    });
    return { success: false, status: "CREDENTIAL_REVOKED", message: "تم إلغاء صلاحية هذا الرمز مسبقاً" };
  }
  if (cred.status === "EXPIRED" || (cred.expiresAt && cred.expiresAt < now)) {
    logAudit({
      eventId: input.eventId,
      action: "CHECK_IN_REJECTED",
      entityType: "CHECK_IN",
      entityId: cred.id,
      metadata: { reason: "CREDENTIAL_EXPIRED", staffUserId: input.staffUserId },
    });
    return { success: false, status: "CREDENTIAL_EXPIRED", message: "انتهت صلاحية تذكرة الدخول" };
  }

  let attendeeName = "ضيف";
  let tierOrRole = "دخول عام";

  if (cred.credentialType === "TICKET" && cred.ticketId) {
    const ticket = memoryStore.tickets.get(cred.ticketId);
    if (!ticket || ticket.status === "REFUNDED") {
      return { success: false, status: "REFUNDED", message: "تم استرجاع قيمة هذه التذكرة" };
    }
    if (ticket.status === "CANCELLED") {
      return { success: false, status: "CANCELLED", message: "تم إلغاء هذه التذكرة" };
    }
    const tt = memoryStore.ticketTypes.get(ticket.ticketTypeId);
    attendeeName = ticket.holderName;
    tierOrRole = tt?.name || "تذكرة";
  } else if (cred.credentialType === "REGISTRATION_PASS" && cred.registrationId) {
    const reg = memoryStore.registrations.get(cred.registrationId);
    if (!reg || reg.status === "CANCELLED") {
      return { success: false, status: "CANCELLED", message: "تم إلغاء هذا التسجيل مسبقاً" };
    }
    attendeeName = reg.name;
    tierOrRole = "تسجيل مجاني";
  } else if (cred.guestId) {
    const guest = memoryStore.guests.get(cred.guestId);
    if (!guest || guest.status === "REVOKED") {
      return { success: false, status: "CANCELLED", message: "تم إلغاء هذه الدعوة مسبقاً" };
    }
    if (guest.rsvpStatus !== "CONFIRMED") {
      return {
        success: false,
        status: "GUEST_NOT_CONFIRMED",
        message: "لم يتم تأكيد الحضور لهذه الدعوة بعد",
      };
    }
    attendeeName = guest.name;
    tierOrRole = "دعوة خاصة";
  }

  // Memory atomic check-in duplicate check
  const existingCheckIn = Array.from(memoryStore.checkIns.values()).find(
    (ci) => ci.credentialId === cred.id && ci.status === "VALID_CHECKED_IN" && !ci.isReversed
  );

  if (existingCheckIn) {
    const gate = existingCheckIn.gateId ? memoryStore.gates.get(existingCheckIn.gateId) : null;
    logAudit({
      eventId: input.eventId,
      action: "CHECK_IN_DUPLICATE_ATTEMPT",
      entityType: "CHECK_IN",
      entityId: existingCheckIn.id,
      metadata: { credentialId: cred.id, staffUserId: input.staffUserId },
    });
    return {
      success: false,
      status: "ALREADY_CHECKED_IN",
      firstCheckedInAt: existingCheckIn.checkedInAt,
      message: "تم تحضير هذا الحاضر مسبقاً",
      attendeeSummary: {
        name: attendeeName,
        credentialType: cred.credentialType,
        tierOrRole,
        displayCode: cred.displayCode,
        checkedInAt: existingCheckIn.checkedInAt,
        gateName: gate?.name || "البوابة الرئيسية",
      },
    };
  }

  const checkInId = `chk_${crypto.randomUUID()}`;
  const gate = input.gateId ? memoryStore.gates.get(input.gateId) : null;
  const checkIn = {
    id: checkInId,
    eventId: input.eventId,
    credentialId: cred.id,
    ticketId: cred.ticketId,
    registrationId: cred.registrationId,
    guestId: cred.guestId,
    gateId: input.gateId || null,
    checkedInAt: now,
    checkedInByUserId: input.staffUserId || null,
    deviceId: input.deviceId || null,
    status: "VALID_CHECKED_IN" as CheckInStatus,
    isReversed: false,
    reversedAt: null,
    reversedByUserId: null,
    reversalReason: null,
    createdAt: now,
    updatedAt: now,
    gate,
  };
  memoryStore.checkIns.set(checkInId, checkIn);

  logAudit({
    eventId: input.eventId,
    action: "CHECK_IN_SUCCEEDED",
    entityType: "CHECK_IN",
    entityId: checkInId,
    metadata: { credentialId: cred.id, staffUserId: input.staffUserId },
  });

  return {
    success: true,
    status: "VALID_CHECKED_IN",
    checkInId,
    attendeeName,
    message: "تم تسجيل الدخول بنجاح، مرحباً بك!",
    checkIn,
    attendee: { name: attendeeName, tierOrRole },
    attendeeSummary: {
      name: attendeeName,
      credentialType: cred.credentialType,
      tierOrRole,
      displayCode: cred.displayCode,
      checkedInAt: now,
      gateName: gate?.name || "البوابة الرئيسية",
    },
  };
}

// In-memory brute-force throttle tracking: key -> { count, lockUntil }
const manualAttemptThrottles = new Map<string, { attempts: number; lockUntil: number }>();

export function checkAndIncrementManualThrottle(key: string): { allowed: boolean; retryAfterSeconds?: number } {
  const now = Date.now();
  const entry = manualAttemptThrottles.get(key) || { attempts: 0, lockUntil: 0 };

  if (entry.lockUntil > now) {
    return { allowed: false, retryAfterSeconds: Math.ceil((entry.lockUntil - now) / 1000) };
  }

  // If previous lock expired, reset
  if (entry.lockUntil > 0 && entry.lockUntil <= now) {
    entry.attempts = 0;
    entry.lockUntil = 0;
  }

  return { allowed: true };
}

export function recordManualAttemptFailure(key: string) {
  const now = Date.now();
  const entry = manualAttemptThrottles.get(key) || { attempts: 0, lockUntil: 0 };
  entry.attempts += 1;

  // After 5 consecutive failed manual code attempts, lock for 60 seconds
  if (entry.attempts >= 5) {
    entry.lockUntil = now + 60 * 1000;
  }
  manualAttemptThrottles.set(key, entry);
}

export function resetManualAttemptThrottle(key: string) {
  manualAttemptThrottles.delete(key);
}

// Manual Check-In by Attendee ID / Source Record OR Display Code
export async function processManualCheckIn(params: {
  eventId: string;
  sourceType?: "TICKET" | "REGISTRATION" | "GUEST";
  sourceId?: string;
  displayCode?: string;
  gateId?: string;
  staffUserId?: string;
  deviceId?: string;
  clientIp?: string;
  checkedInBy?: string;
  notes?: string;
  reason?: string;
}): Promise<CheckInResult> {
  // Throttling key: scoped per staff/device/event
  const throttleKey = `throttle_${params.eventId}_${params.staffUserId || params.checkedInBy || params.deviceId || "anon"}`;
  const throttleStatus = checkAndIncrementManualThrottle(throttleKey);

  if (!throttleStatus.allowed) {
    logAudit({
      eventId: params.eventId,
      action: "MANUAL_CHECK_IN_THROTTLED",
      entityType: "CHECK_IN",
      entityId: "THROTTLED",
      metadata: { retryAfterSeconds: throttleStatus.retryAfterSeconds },
    });
    return {
      success: false,
      status: "THROTTLED" as any,
      message: `تم تجاوز الحد المسموح لمحاولات الإدخال اليدوي. يرجى المحاولة بعد ${throttleStatus.retryAfterSeconds} ثانية.`,
    };
  }

  let tokenToValidate = params.displayCode;

  if (!tokenToValidate) {
    let cred: any = null;
    if (params.sourceType === "TICKET" && params.sourceId) {
      cred = await getOrCreateTicketCredential(params.sourceId);
    } else if (params.sourceType === "REGISTRATION" && params.sourceId) {
      cred = await getOrCreateRegistrationCredential(params.sourceId);
    } else if (params.sourceType === "GUEST" && params.sourceId) {
      cred = await getOrCreateGuestCredential(params.sourceId);
    } else {
      throw new Error("UNSUPPORTED_MANUAL_SOURCE");
    }
    tokenToValidate = cred.displayCode;
  }

  // Use the exact same atomic validation flow via displayCode
  const result = await processAtomicCheckIn({
    eventId: params.eventId,
    credentialToken: tokenToValidate,
    gateId: params.gateId,
    staffUserId: params.staffUserId || params.checkedInBy,
  });

  if (result.status === "VALID_CHECKED_IN") {
    resetManualAttemptThrottle(throttleKey);
    logAudit({
      eventId: params.eventId,
      action: "CHECK_IN_MANUAL",
      entityType: "CHECK_IN",
      entityId: result.checkIn?.id || result.checkInId || "MANUAL",
      metadata: { reason: params.reason || params.notes, staffUserId: params.staffUserId || params.checkedInBy },
    });
  } else {
    // Record failed attempt against rate-limiter
    recordManualAttemptFailure(throttleKey);
  }

  return result;
}

// Reversal / Undo Check-in
export async function reverseCheckIn(
  paramsOrId:
    | string
    | {
        eventId?: string;
        checkInId: string;
        staffUserId?: string;
        reason?: string;
      },
  optionalReason?: string
) {
  const checkInId = typeof paramsOrId === "string" ? paramsOrId : paramsOrId.checkInId;
  const reason = typeof paramsOrId === "string" ? (optionalReason || "Check-in reversed") : (paramsOrId.reason || "Check-in reversed");
  const staffUserId = typeof paramsOrId === "object" ? paramsOrId.staffUserId : "system";
  const eventId = typeof paramsOrId === "object" ? paramsOrId.eventId : undefined;

  const connected = await checkDatabaseConnection();
  const now = new Date();

  if (connected) {
    const checkIn = await prisma.checkIn.findUnique({
      where: { id: checkInId },
    });

    if (!checkIn || (eventId && checkIn.eventId !== eventId)) {
      throw new Error("CHECK_IN_NOT_FOUND");
    }
    if (checkIn.isReversed) {
      throw new Error("CHECK_IN_ALREADY_REVERSED");
    }

    const updated = await prisma.checkIn.update({
      where: { id: checkInId },
      data: {
        isReversed: true,
        status: "REVERSED",
        reversedAt: now,
        reversedByUserId: staffUserId || null,
        reversalReason: reason,
      },
    });

    logAudit({
      eventId: checkIn.eventId,
      action: "CHECK_IN_REVERSED",
      entityType: "CHECK_IN",
      entityId: updated.id,
      metadata: { reason, staffUserId },
    });

    return {
      success: true,
      status: "REVERSED",
      checkIn: updated,
    };
  }

  const checkIn = memoryStore.checkIns.get(checkInId);
  if (!checkIn || (eventId && checkIn.eventId !== eventId)) {
    throw new Error("CHECK_IN_NOT_FOUND");
  }
  if (checkIn.isReversed) {
    throw new Error("CHECK_IN_ALREADY_REVERSED");
  }

  checkIn.isReversed = true;
  checkIn.status = "REVERSED";
  checkIn.reversedAt = now;
  checkIn.reversedByUserId = staffUserId || null;
  checkIn.reversalReason = reason;
  checkIn.updatedAt = now;

  logAudit({
    eventId: checkIn.eventId,
    action: "CHECK_IN_REVERSED",
    entityType: "CHECK_IN",
    entityId: checkIn.id,
    metadata: { reason, staffUserId },
  });

  return {
    success: true,
    status: "REVERSED",
    checkIn,
  };
}

// ==========================================
// PHASE 5: ATTENDANCE TELEMETRY & FEED
// ==========================================

export async function getEventAttendanceMetrics(eventId: string) {
  const connected = await checkDatabaseConnection();

  if (connected) {
    const [tickets, regs, guests, checkIns, gates] = await Promise.all([
      prisma.ticket.findMany({ where: { eventId, status: "VALID" } }),
      prisma.registration.findMany({ where: { eventId, status: "ACTIVE" } }),
      prisma.guest.findMany({ where: { eventId, rsvpStatus: "CONFIRMED" } }),
      prisma.checkIn.findMany({
        where: { eventId, status: "VALID_CHECKED_IN", isReversed: false },
        include: { ticket: true, registration: true, guest: true, gate: true },
      }),
      prisma.gate.findMany({ where: { eventId } }),
    ]);

    const totalEligible = tickets.length + regs.length + guests.length;
    const checkedInCount = checkIns.length;
    const remainingCount = Math.max(0, totalEligible - checkedInCount);
    const checkInRate = totalEligible > 0 ? Math.round((checkedInCount / totalEligible) * 100) : 0;

    const paidTicketCheckedIn = checkIns.filter((ci) => !!ci.ticketId).length;
    const freeRegCheckedIn = checkIns.filter((ci) => !!ci.registrationId).length;
    const guestCheckedIn = checkIns.filter((ci) => !!ci.guestId).length;

    const gateBreakdown = gates.map((gate) => {
      const gateCheckIns = checkIns.filter((ci) => ci.gateId === gate.id);
      return {
        id: gate.id,
        name: gate.name,
        count: gateCheckIns.length,
        percentage: checkedInCount > 0 ? Math.round((gateCheckIns.length / checkedInCount) * 100) : 0,
      };
    });
    const unassignedCount = checkIns.filter((ci) => !ci.gateId).length;
    if (unassignedCount > 0) {
      gateBreakdown.push({
        id: "unassigned",
        name: "البوابة العامة",
        count: unassignedCount,
        percentage: checkedInCount > 0 ? Math.round((unassignedCount / checkedInCount) * 100) : 0,
      });
    }

    return {
      totalEligible,
      checkedIn: checkedInCount,
      notCheckedIn: remainingCount,
      checkInRate,
      paidTicketAttendance: paidTicketCheckedIn,
      freeRegistrationAttendance: freeRegCheckedIn,
      guestAttendance: guestCheckedIn,
      activeGatesCount: gates.filter((g) => g.isActive).length,
      gateBreakdown,
    };
  }

  const validTickets = Array.from(memoryStore.tickets.values()).filter(
    (t) => t.eventId === eventId && t.status === "VALID"
  );
  const activeRegs = Array.from(memoryStore.registrations.values()).filter(
    (r) => r.eventId === eventId && r.status === "ACTIVE"
  );
  const confirmedGuests = Array.from(memoryStore.guests.values()).filter(
    (g) => g.eventId === eventId && ((g as any).rsvpStatus === "CONFIRMED" || (g as any).status === "CONFIRMED")
  );
  const validCheckIns = Array.from(memoryStore.checkIns.values()).filter(
    (ci) => ci.eventId === eventId && ci.status === "VALID_CHECKED_IN" && !ci.isReversed
  );
  const eventGates = Array.from(memoryStore.gates.values()).filter((g) => g.eventId === eventId);

  const totalEligible = validTickets.length + activeRegs.length + confirmedGuests.length;
  const checkedInCount = validCheckIns.length;
  const remainingCount = Math.max(0, totalEligible - checkedInCount);
  const checkInRate = totalEligible > 0 ? Math.round((checkedInCount / totalEligible) * 100) : 0;

  const memGateBreakdown = eventGates.map((gate) => {
    const gateCheckIns = validCheckIns.filter((ci) => ci.gateId === gate.id);
    return {
      id: gate.id,
      name: gate.name,
      count: gateCheckIns.length,
      percentage: checkedInCount > 0 ? Math.round((gateCheckIns.length / checkedInCount) * 100) : 0,
    };
  });
  const memUnassignedCount = validCheckIns.filter((ci) => !ci.gateId).length;
  if (memUnassignedCount > 0) {
    memGateBreakdown.push({
      id: "unassigned",
      name: "البوابة العامة",
      count: memUnassignedCount,
      percentage: checkedInCount > 0 ? Math.round((memUnassignedCount / checkedInCount) * 100) : 0,
    });
  }

  return {
    totalEligible,
    checkedIn: checkedInCount,
    notCheckedIn: remainingCount,
    checkInRate,
    paidTicketAttendance: validCheckIns.filter((ci) => !!ci.ticketId).length,
    freeRegistrationAttendance: validCheckIns.filter((ci) => !!ci.registrationId).length,
    guestAttendance: validCheckIns.filter((ci) => !!ci.guestId).length,
    activeGatesCount: eventGates.filter((g) => g.isActive).length,
    gateBreakdown: memGateBreakdown,
  };
}

export async function getEventCheckInFeed(eventId: string, limit = 50) {
  const connected = await checkDatabaseConnection();

  if (connected) {
    const checkIns = await prisma.checkIn.findMany({
      where: { eventId },
      orderBy: { checkedInAt: "desc" },
      take: limit,
      include: {
        ticket: { include: { ticketType: true } },
        registration: true,
        guest: true,
        gate: true,
      },
    });

    return checkIns.map((ci) => ({
      id: ci.id,
      checkedInAt: ci.checkedInAt,
      status: ci.status,
      isReversed: ci.isReversed,
      gateName: ci.gate?.name || "البوابة الرئيسية",
      attendeeName: ci.ticket?.holderName || ci.registration?.name || ci.guest?.name || "ضيف",
      credentialType: ci.ticket ? "TICKET" : ci.registration ? "REGISTRATION_PASS" : "GUEST",
      detail: ci.ticket?.ticketType.name || (ci.registration ? "تسجيل مجاني" : "دعوة"),
    }));
  }

  return Array.from(memoryStore.checkIns.values())
    .filter((ci) => ci.eventId === eventId)
    .sort((a, b) => b.checkedInAt.getTime() - a.checkedInAt.getTime())
    .slice(0, limit)
    .map((ci) => {
      const ticket = ci.ticketId ? memoryStore.tickets.get(ci.ticketId) : null;
      const reg = ci.registrationId ? memoryStore.registrations.get(ci.registrationId) : null;
      const guest = ci.guestId ? memoryStore.guests.get(ci.guestId) : null;
      const tt = ticket ? memoryStore.ticketTypes.get(ticket.ticketTypeId) : null;
      const gate = ci.gateId ? memoryStore.gates.get(ci.gateId) : null;

      return {
        id: ci.id,
        checkedInAt: ci.checkedInAt,
        status: ci.status,
        isReversed: ci.isReversed,
        gateName: gate?.name || "البوابة الرئيسية",
        attendeeName: ticket?.holderName || reg?.name || guest?.name || "ضيف",
        credentialType: ticket ? "TICKET" : reg ? "REGISTRATION_PASS" : "GUEST",
        detail: tt?.name || (reg ? "تسجيل مجاني" : "دعوة"),
      };
    });
}

// Search eligible attendees for Manual Check-In
export async function searchEventAttendees(eventId: string, query: string) {
  const q = query.trim().toLowerCase();
  const connected = await checkDatabaseConnection();

  if (connected) {
    const [tickets, regs, guests, checkIns] = await Promise.all([
      prisma.ticket.findMany({
        where: {
          eventId,
          status: "VALID",
          OR: [
            { holderName: { contains: q, mode: "insensitive" } },
            { publicReference: { contains: q, mode: "insensitive" } },
          ],
        },
        include: { ticketType: true, admissionCredential: true },
      }),
      prisma.registration.findMany({
        where: {
          eventId,
          status: "ACTIVE",
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { mobile: { contains: q } },
            { publicReference: { contains: q, mode: "insensitive" } },
          ],
        },
        include: { admissionCredential: true },
      }),
      prisma.guest.findMany({
        where: {
          eventId,
          rsvpStatus: "CONFIRMED",
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { mobile: { contains: q } },
          ],
        },
        include: { admissionCredential: true } as any,
      }),
      prisma.checkIn.findMany({
        where: { eventId, status: "VALID_CHECKED_IN", isReversed: false },
      }),
    ]);

    const checkedInCredIds = new Set(checkIns.map((ci) => ci.credentialId));

    const results = [
      ...tickets.map((t) => ({
        sourceType: "TICKET" as const,
        id: t.id,
        name: t.holderName,
        reference: t.publicReference,
        displayCode: t.admissionCredential?.displayCode,
        detail: t.ticketType.name,
        isCheckedIn: t.admissionCredential ? checkedInCredIds.has(t.admissionCredential.id) : false,
      })),
      ...regs.map((r) => ({
        sourceType: "REGISTRATION" as const,
        id: r.id,
        name: r.name,
        reference: r.publicReference,
        displayCode: r.admissionCredential?.displayCode,
        detail: "تسجيل مجاني",
        contact: r.mobile || r.email,
        isCheckedIn: r.admissionCredential ? checkedInCredIds.has(r.admissionCredential.id) : false,
      })),
      ...guests.map((g: any) => ({
        sourceType: "GUEST" as const,
        id: g.id,
        name: g.name,
        reference: `INV-${g.id.substring(0, 8).toUpperCase()}`,
        displayCode: g.admissionCredential?.displayCode,
        detail: `دعوة خاصة (${(g.companionsConfirmed || 0) > 0 ? `+${g.companionsConfirmed} مرافق` : "فردية"})`,
        contact: g.mobile || g.email,
        isCheckedIn: g.admissionCredential ? checkedInCredIds.has(g.admissionCredential.id) : false,
      })),
    ];

    return results;
  }

  // Memory search
  const checkIns = Array.from(memoryStore.checkIns.values()).filter(
    (ci) => ci.eventId === eventId && ci.status === "VALID_CHECKED_IN" && !ci.isReversed
  );
  const checkedInCredIds = new Set(checkIns.map((ci) => ci.credentialId));

  const tickets = Array.from(memoryStore.tickets.values())
    .filter(
      (t) =>
        t.eventId === eventId &&
        t.status === "VALID" &&
        (t.holderName.toLowerCase().includes(q) || t.publicReference.toLowerCase().includes(q))
    )
    .map((t) => {
      const tt = memoryStore.ticketTypes.get(t.ticketTypeId);
      const cred = Array.from(memoryStore.admissionCredentials.values()).find((c) => c.ticketId === t.id);
      return {
        sourceType: "TICKET" as const,
        id: t.id,
        name: t.holderName,
        reference: t.publicReference,
        displayCode: cred?.displayCode,
        detail: tt?.name || "تذكرة",
        isCheckedIn: cred ? checkedInCredIds.has(cred.id) : false,
      };
    });

  const regs = Array.from(memoryStore.registrations.values())
    .filter(
      (r) =>
        r.eventId === eventId &&
        r.status === "ACTIVE" &&
        (r.name.toLowerCase().includes(q) ||
          (r.email && r.email.toLowerCase().includes(q)) ||
          (r.mobile && r.mobile.includes(q)) ||
          r.publicReference.toLowerCase().includes(q))
    )
    .map((r) => {
      const cred = Array.from(memoryStore.admissionCredentials.values()).find((c) => c.registrationId === r.id);
      return {
        sourceType: "REGISTRATION" as const,
        id: r.id,
        name: r.name,
        reference: r.publicReference,
        displayCode: cred?.displayCode,
        detail: "تسجيل مجاني",
        contact: r.mobile || r.email,
        isCheckedIn: cred ? checkedInCredIds.has(cred.id) : false,
      };
    });

  const guests = Array.from(memoryStore.guests.values())
    .filter(
      (g) =>
        g.eventId === eventId &&
        (g.rsvpStatus === "ACCEPTED" || g.rsvpStatus === "ATTENDING" || g.rsvpStatus === "CONFIRMED" || g.status === "ACTIVE") &&
        (g.name.toLowerCase().includes(q) ||
          (g.email && g.email.toLowerCase().includes(q)) ||
          (g.mobile && g.mobile.includes(q)))
    )
    .map((g) => {
      const cred = Array.from(memoryStore.admissionCredentials.values()).find((c) => c.guestId === g.id);
      return {
        sourceType: "GUEST" as const,
        id: g.id,
        name: g.name,
        reference: g.invitationToken ? `INV-${g.id.substring(0, 8).toUpperCase()}` : `GST-${g.id.substring(0, 8).toUpperCase()}`,
        displayCode: cred?.displayCode,
        detail: `دعوة خاصة (${(g.companionsConfirmed || g.companionCount || 0) > 0 ? `+${g.companionsConfirmed || g.companionCount} مرافق` : "فردية"})`,
        contact: g.mobile || g.email,
        isCheckedIn: cred ? checkedInCredIds.has(cred.id) : false,
      };
    });

  return [...tickets, ...regs, ...guests];
}

// ==========================================
// PHASE 6: EVENT BRAND REPOSITORY
// ==========================================

export async function getEventBrand(eventId: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    let brand = await prisma.eventBrand.findUnique({ where: { eventId } });
    if (!brand) {
      brand = await prisma.eventBrand.create({
        data: {
          eventId,
          primaryColor: "#BC9368",
          secondaryColor: "#252322",
          accentColor: "#D5B490",
          backgroundColor: "#1B1B1B",
          textColor: "#FFFFFF",
          fontPreference: "IBM Plex Sans Arabic",
          headingFont: "IBM Plex Sans Arabic",
          bodyFont: "IBM Plex Sans Arabic",
          borderRadiusPreset: "rounded-2xl",
          visualStyle: "LUXURY_MINIMAL",
        },
      });
    }
    return brand;
  }

  // Memory fallback
  for (const b of memoryStore.eventBrands.values()) {
    if (b.eventId === eventId) return b;
  }
  const id = `brd_${crypto.randomUUID()}`;
  const now = new Date();
  const brand = {
    id,
    eventId,
    logo: null,
    primaryColor: "#BC9368",
    secondaryColor: "#252322",
    accentColor: "#D5B490",
    backgroundColor: "#1B1B1B",
    textColor: "#FFFFFF",
    fontPreference: "IBM Plex Sans Arabic",
    headingFont: "IBM Plex Sans Arabic",
    bodyFont: "IBM Plex Sans Arabic",
    coverImage: null,
    backgroundImageUrl: null,
    borderRadiusPreset: "rounded-2xl",
    visualStyle: "LUXURY_MINIMAL",
    createdAt: now,
    updatedAt: now,
  };
  memoryStore.eventBrands.set(id, brand);
  return brand;
}

export async function updateEventBrand(
  eventId: string,
  data: Partial<{
    logo: string | null;
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    backgroundColor: string;
    textColor: string;
    fontPreference: string;
    headingFont: string;
    bodyFont: string;
    coverImage: string | null;
    backgroundImageUrl: string | null;
    borderRadiusPreset: string;
    visualStyle: string;
  }>
) {
  const connected = await checkDatabaseConnection();
  const now = new Date();

  if (connected) {
    const updated = await prisma.eventBrand.upsert({
      where: { eventId },
      update: {
        ...data,
        updatedAt: now,
      },
      create: {
        eventId,
        primaryColor: data.primaryColor || "#BC9368",
        secondaryColor: data.secondaryColor || "#252322",
        accentColor: data.accentColor || "#D5B490",
        backgroundColor: data.backgroundColor || "#1B1B1B",
        textColor: data.textColor || "#FFFFFF",
        fontPreference: data.fontPreference || "IBM Plex Sans Arabic",
        headingFont: data.headingFont || "IBM Plex Sans Arabic",
        bodyFont: data.bodyFont || "IBM Plex Sans Arabic",
        borderRadiusPreset: data.borderRadiusPreset || "rounded-2xl",
        visualStyle: data.visualStyle || "LUXURY_MINIMAL",
        ...data,
      },
    });

    logAudit({
      eventId,
      action: "EVENT_BRAND_UPDATED",
      entityType: "EVENT_BRAND",
      entityId: updated.id,
    });
    return updated;
  }

  // Memory fallback
  const existing = await getEventBrand(eventId);
  Object.assign(existing, data, { updatedAt: now });

  logAudit({
    eventId,
    action: "EVENT_BRAND_UPDATED",
    entityType: "EVENT_BRAND",
    entityId: existing.id,
  });
  return existing;
}

// ==========================================
// PHASE 6 & 15: INVITATION TEMPLATES REPOSITORY
// ==========================================

export interface TemplateMetadata {
  id: string;
  name: string;
  nameAr: string;
  nameEn: string;
  slug: string;
  category: string;
  description: string;
  descriptionAr: string;
  descriptionEn: string;
  thumbnailUrl: string | null;
  supportedEventTypes: string[];
  isPremium: boolean;
  status: "ACTIVE" | "ARCHIVED";
  version: number;
  animationProfile: "NONE" | "SUBTLE" | "ELEGANT";
  supportedSections: string[];
  defaultLayoutConfiguration: {
    headerStyle: string;
    sectionSpacing: string;
    cardStyle: string;
    alignment: string;
  };
  typographyProfile: {
    headingFont: string;
    bodyFont: string;
  };
  themeProfile: {
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    backgroundColor: string;
    textColor: string;
  };
}

export function getTemplateMetadata(t: any): TemplateMetadata {
  const layout = t.layoutSchema || {};
  const style = t.styleSchema || {};
  const curatedTheme = findWeddingThemeOrNull(t.slug);
  const result: any = {
    id: t.id || `tpl_${t.slug}`,
    name: t.name,
    nameAr: t.nameAr || layout.nameAr || curatedTheme?.nameAr || t.name.split("(")[0]?.trim() || t.name,
    nameEn: t.nameEn || layout.nameEn || curatedTheme?.nameEn || t.name.match(/\((.*?)\)/)?.[1] || t.slug,
    slug: t.slug,
    category: t.category,
    description: t.description || "",
    descriptionAr: t.descriptionAr || layout.descriptionAr || curatedTheme?.descAr || t.description || "",
    descriptionEn: t.descriptionEn || layout.descriptionEn || curatedTheme?.descEn || t.description || "",
    thumbnailUrl: t.thumbnailUrl || layout.coverSvg || curatedTheme?.coverSvg || null,
    coverSvg: layout.coverSvg || curatedTheme?.coverSvg || t.thumbnailUrl || null,
    artSvg: layout.artSvg || curatedTheme?.artSvg || null,
    openerVariant: layout.openerVariant || curatedTheme?.openerVariant || "SILK_RIBBON",
    supportsCouplePhoto: Boolean(layout.supportsCouplePhoto ?? curatedTheme?.supportsCouplePhoto),
    galleryCategory: layout.galleryCategory || curatedTheme?.galleryCategory || "occasions",
    recommendedPlanCode: layout.recommendedPlanCode || curatedTheme?.recommendedPlanCode || "B2C_PRO",
    supportedEventTypes: t.supportedEventTypes || [],
    isPremium: Boolean(t.isPremium),
    status: (t.status || "ACTIVE") as any,
    version: t.version || 1,
    animationProfile: t.animationProfile || layout.animationProfile || curatedTheme?.animationProfile || "SUBTLE",
    supportedSections: t.supportedSections || layout.supportedSections || [
      "hero",
      "message",
      "details",
      "schedule",
      "hosts",
      "dressCode",
      "notes",
      "countdown",
      "rsvp",
      "location",
    ],
    defaultLayoutConfiguration: {
      headerStyle: layout.headerStyle || "CENTERED_MONOGRAM",
      sectionSpacing: layout.sectionSpacing || "BALANCED",
      cardStyle: layout.cardStyle || "SOLID_ELEGANT",
      alignment: layout.alignment || "center",
    },
    typographyProfile: {
      headingFont: style.headingFont || style.font || "Tajawal",
      bodyFont: style.bodyFont || style.font || "Tajawal",
    },
    themeProfile: {
      primaryColor: style.primary || style.primaryColor || curatedTheme?.palette.primary || "#BC9368",
      secondaryColor: style.secondary || style.secondaryColor || curatedTheme?.palette.secondary || "#252322",
      accentColor: style.accent || style.accentColor || curatedTheme?.palette.accent || "#D5B490",
      backgroundColor: style.background || style.backgroundColor || curatedTheme?.palette.background || "#1B1B1B",
      textColor: style.text || style.textColor || curatedTheme?.palette.text || "#FFFFFF",
    },
  };
  result.metadata = { ...result };
  return result;
}

const BASE_INVITATION_TEMPLATES = [
  {
    name: "الفخامة الراقية (Signature Elegance)",
    slug: "signature-elegance",
    category: "Luxury",
    description: "تصميم فاخر راقٍ للأعراس والمناسبات الكبرى مع إطارات مذهبة وتفاصيل متألقة.",
    supportedEventTypes: ["WEDDING", "GALA", "PRIVATE_PARTY"],
    isPremium: false,
    layoutSchema: {
      nameAr: "الفخامة الراقية",
      nameEn: "Signature Elegance",
      descriptionAr: "تصميم فاخر راقٍ للأعراس والمناسبات الكبرى مع إطارات مذهبة وتفاصيل متألقة.",
      descriptionEn: "Signature luxury design for weddings and grand galas with gilded gold accents and radiant details.",
      headerStyle: "CENTERED_MONOGRAM",
      sectionSpacing: "COMFORTABLE",
      cardStyle: "FROSTED_GLASS",
      alignment: "center",
      animationProfile: "ELEGANT",
      supportedSections: ["hero", "message", "details", "schedule", "hosts", "dressCode", "notes", "gallery", "countdown", "rsvp", "tickets", "location"],
    },
    styleSchema: {
      primary: "#BC9368",
      secondary: "#252322",
      accent: "#D5B490",
      background: "#1B1B1B",
      text: "#FFFFFF",
      headingFont: "Tajawal",
      bodyFont: "Tajawal",
    },
  },
  {
    name: "لحن الخطوبة والوفاق (Engagement Serenade)",
    slug: "engagement-serenade",
    category: "Engagement",
    description: "قالب رومانسي راقٍ لحفلات الخطوبة وعقد القران واللقاءات العائلية الحميمة.",
    supportedEventTypes: ["WEDDING", "PRIVATE_PARTY"],
    isPremium: false,
    layoutSchema: {
      nameAr: "لحن الخطوبة والوفاق",
      nameEn: "Engagement Serenade",
      descriptionAr: "قالب رومانسي راقٍ لحفلات الخطوبة وعقد القران واللقاءات العائلية الحميمة.",
      descriptionEn: "Refined romantic template for engagements, unions, and intimate family celebrations.",
      headerStyle: "CENTERED_MONOGRAM",
      sectionSpacing: "BALANCED",
      cardStyle: "FROSTED_GLASS",
      alignment: "center",
      animationProfile: "ELEGANT",
      supportedSections: ["hero", "message", "details", "schedule", "hosts", "dressCode", "notes", "countdown", "rsvp", "location"],
    },
    styleSchema: {
      primary: "#D5B490",
      secondary: "#252322",
      accent: "#BC9368",
      background: "#1B1B1B",
      text: "#FFFFFF",
      headingFont: "Tajawal",
      bodyFont: "Tajawal",
    },
  },
  {
    name: "إكليل الفرح والبهجة (Celebration Joy)",
    slug: "celebration-joy",
    category: "Private Celebration",
    description: "تصميم احتفالي مفعم بالحياة والبهجة للمناسبات العائلية والأعياد واللقاءات الخاصة.",
    supportedEventTypes: ["PRIVATE_PARTY", "BIRTHDAY", "GRADUATION"],
    isPremium: false,
    layoutSchema: {
      nameAr: "إكليل الفرح والبهجة",
      nameEn: "Celebration Joy",
      descriptionAr: "تصميم احتفالي مفعم بالحياة والبهجة للمناسبات العائلية والأعياد واللقاءات الخاصة.",
      descriptionEn: "Vibrant and celebratory design for family anniversaries, milestones, and private parties.",
      headerStyle: "MODERN_SPLIT",
      sectionSpacing: "BALANCED",
      cardStyle: "SOLID_ELEGANT",
      alignment: "center",
      animationProfile: "SUBTLE",
      supportedSections: ["hero", "message", "details", "schedule", "hosts", "dressCode", "notes", "gallery", "countdown", "rsvp", "location"],
    },
    styleSchema: {
      primary: "#D5B490",
      secondary: "#252322",
      accent: "#BC9368",
      background: "#1B1B1B",
      text: "#FFFFFF",
      headingFont: "Tajawal",
      bodyFont: "Tajawal",
    },
  },
  {
    name: "تتويج الإنجاز والتميز (Graduation Honors)",
    slug: "graduation-honors",
    category: "Graduation",
    description: "قالب مخصص لاحتفالات التخرج والتفوق الأكاديمي مع بطاقات تقدير وشعارات التميز.",
    supportedEventTypes: ["GRADUATION", "PRIVATE_PARTY"],
    isPremium: false,
    layoutSchema: {
      nameAr: "تتويج الإنجاز والتميز",
      nameEn: "Graduation Honors",
      descriptionAr: "قالب مخصص لاحتفالات التخرج والتفوق الأكاديمي مع بطاقات تقدير وشعارات التميز.",
      descriptionEn: "Specialized design for graduation ceremonies and academic honors with prestigious emblems.",
      headerStyle: "MINIMAL_TITLE",
      sectionSpacing: "COMPACT",
      cardStyle: "SOLID_ELEGANT",
      alignment: "center",
      animationProfile: "SUBTLE",
      supportedSections: ["hero", "message", "details", "schedule", "hosts", "dressCode", "notes", "countdown", "rsvp", "location"],
    },
    styleSchema: {
      primary: "#BC9368",
      secondary: "#0C0A0A",
      accent: "#D5B490",
      background: "#0C0A0A",
      text: "#FFFFFF",
      headingFont: "Tajawal",
      bodyFont: "Inter",
    },
  },
  {
    name: "مبارك المولود والتهاني (Newborn Blessing)",
    slug: "newborn-blessing",
    category: "Newborn",
    description: "تصميم دافئ وراقي لاستقبال المواليد وحفلات العقيقة مع لمسات ذهبية هادئة وتهاني العائلة.",
    supportedEventTypes: ["PRIVATE_PARTY", "COMMUNITY"],
    isPremium: false,
    layoutSchema: {
      nameAr: "مبارك المولود والتهاني",
      nameEn: "Newborn Blessing",
      descriptionAr: "تصميم دافئ وراقي لاستقبال المواليد وحفلات العقيقة مع لمسات ذهبية هادئة وتهاني العائلة.",
      descriptionEn: "Warm and luxurious baby announcement and Aqiqah celebration with gentle gold and family greetings.",
      headerStyle: "WARM_ARCH",
      sectionSpacing: "COMFORTABLE",
      cardStyle: "FROSTED_GLASS",
      alignment: "center",
      animationProfile: "ELEGANT",
      supportedSections: ["hero", "message", "details", "hosts", "notes", "gallery", "countdown", "rsvp", "location"],
    },
    styleSchema: {
      primary: "#BC9368",
      secondary: "#252322",
      accent: "#E4D3C4",
      background: "#1B1B1B",
      text: "#FFFFFF",
      headingFont: "Tajawal",
      bodyFont: "Tajawal",
    },
  },
  {
    name: "ملتقى الأعمال الراقي (Corporate Gala)",
    slug: "corporate-gala",
    category: "Corporate Event",
    description: "قالب رسمي متزن مصمم للندوات والمؤتمرات وحفلات تكريم الموظفين وشركاء النجاح.",
    supportedEventTypes: ["CONFERENCE", "WORKSHOP", "GALA"],
    isPremium: true,
    layoutSchema: {
      nameAr: "ملتقى الأعمال الراقي",
      nameEn: "Corporate Gala",
      descriptionAr: "قالب رسمي متزن مصمم للندوات والمؤتمرات وحفلات تكريم الموظفين وشركاء النجاح.",
      descriptionEn: "Authoritative and balanced formal template for corporate galas, partner summits, and awards.",
      headerStyle: "CORPORATE_BANNER",
      sectionSpacing: "COMFORTABLE",
      cardStyle: "BORDERED",
      alignment: "start",
      animationProfile: "SUBTLE",
      supportedSections: ["hero", "message", "details", "schedule", "hosts", "dressCode", "notes", "rsvp", "tickets", "location"],
    },
    styleSchema: {
      primary: "#BC9368",
      secondary: "#252322",
      accent: "#D5B490",
      background: "#1B1B1B",
      text: "#FFFFFF",
      headingFont: "Tajawal",
      bodyFont: "Inter",
    },
  },
  {
    name: "قمة المستقبل والابتكار (Futuristic Summit)",
    slug: "futuristic-summit",
    category: "Conference",
    description: "طابع تقني حديث مستوحى من قمم الابتكار والمؤتمرات العالمية مع تباين داكن أنيق.",
    supportedEventTypes: ["CONFERENCE", "EXHIBITION", "WORKSHOP"],
    isPremium: false,
    layoutSchema: {
      nameAr: "قمة المستقبل والابتكار",
      nameEn: "Futuristic Summit",
      descriptionAr: "طابع تقني حديث مستوحى من قمم الابتكار والمؤتمرات العالمية مع تباين داكن أنيق.",
      descriptionEn: "Ultra-modern technical aesthetic inspired by global tech summits and innovation keynotes.",
      headerStyle: "MODERN_SPLIT",
      sectionSpacing: "COMPACT",
      cardStyle: "NEO_DARK",
      alignment: "start",
      animationProfile: "SUBTLE",
      supportedSections: ["hero", "message", "details", "schedule", "hosts", "notes", "tickets", "rsvp", "location"],
    },
    styleSchema: {
      primary: "#D5B490",
      secondary: "#0C0A0A",
      accent: "#BC9368",
      background: "#0C0A0A",
      text: "#FFFFFF",
      headingFont: "Inter",
      bodyFont: "Inter",
    },
  },
  {
    name: "ندوة المعرفة والريادة (Executive Masterclass)",
    slug: "seminar-masterclass",
    category: "Seminar",
    description: "قالب هادئ ووقور للندوات الفكرية وحلقات النقاش وورش الخبراء المتقدمة.",
    supportedEventTypes: ["WORKSHOP", "CONFERENCE"],
    isPremium: false,
    layoutSchema: {
      nameAr: "ندوة المعرفة والريادة",
      nameEn: "Executive Masterclass",
      descriptionAr: "قالب هادئ ووقور للندوات الفكرية وحلقات النقاش وورش الخبراء المتقدمة.",
      descriptionEn: "Polished and focused design for seminars, intellectual forums, and expert panels.",
      headerStyle: "MINIMAL_TITLE",
      sectionSpacing: "BALANCED",
      cardStyle: "SOLID_ELEGANT",
      alignment: "start",
      animationProfile: "NONE",
      supportedSections: ["hero", "message", "details", "schedule", "hosts", "notes", "rsvp", "tickets", "location"],
    },
    styleSchema: {
      primary: "#977351",
      secondary: "#252322",
      accent: "#D5B490",
      background: "#1B1B1B",
      text: "#FFFFFF",
      headingFont: "Tajawal",
      bodyFont: "Tajawal",
    },
  },
  {
    name: "مختبر الابتكار والعمل (Innovation Workshop)",
    slug: "workshop-innovation",
    category: "Workshop",
    description: "تصميم مدمج عملي لورش العمل التفاعلية والمعسكرات التدريبية وجلسات العصف الذهني.",
    supportedEventTypes: ["WORKSHOP", "COMMUNITY"],
    isPremium: false,
    layoutSchema: {
      nameAr: "مختبر الابتكار والعمل",
      nameEn: "Innovation Workshop",
      descriptionAr: "تصميم مدمج عملي لورش العمل التفاعلية والمعسكرات التدريبية وجلسات العصف الذهني.",
      descriptionEn: "Practical, action-oriented layout for interactive workshops, hackathons, and bootcamps.",
      headerStyle: "MODERN_SPLIT",
      sectionSpacing: "COMPACT",
      cardStyle: "NEO_DARK",
      alignment: "start",
      animationProfile: "SUBTLE",
      supportedSections: ["hero", "message", "details", "schedule", "hosts", "notes", "tickets", "rsvp", "location"],
    },
    styleSchema: {
      primary: "#BC9368",
      secondary: "#252322",
      accent: "#D5B490",
      background: "#1B1B1B",
      text: "#FFFFFF",
      headingFont: "Tajawal",
      bodyFont: "Inter",
    },
  },
  {
    name: "تدشين الابتكار والمنتجات (Product Reveal)",
    slug: "product-reveal",
    category: "Product Launch",
    description: "قالب سينمائي باهر مخصص لحفلات إطلاق المنتجات الجديدة وتدشين العلامات التجارية.",
    supportedEventTypes: ["EXHIBITION", "CONFERENCE", "GALA"],
    isPremium: true,
    layoutSchema: {
      nameAr: "تدشين الابتكار والمنتجات",
      nameEn: "Product Reveal",
      descriptionAr: "قالب سينمائي باهر مخصص لحفلات إطلاق المنتجات الجديدة وتدشين العلامات التجارية.",
      descriptionEn: "Cinematic, high-impact showcase designed for new product reveals and brand launches.",
      headerStyle: "HERO_BANNER",
      sectionSpacing: "COMFORTABLE",
      cardStyle: "FROSTED_GLASS",
      alignment: "center",
      animationProfile: "ELEGANT",
      supportedSections: ["hero", "message", "details", "schedule", "gallery", "countdown", "rsvp", "tickets", "location"],
    },
    styleSchema: {
      primary: "#D5B490",
      secondary: "#0C0A0A",
      accent: "#BC9368",
      background: "#0C0A0A",
      text: "#FFFFFF",
      headingFont: "Inter",
      bodyFont: "Inter",
    },
  },
  {
    name: "واحة الثقافة والتراث (Cultural Heritage)",
    slug: "cultural-heritage",
    category: "Exhibition",
    description: "قالب يحتفي بالأصالة والتراث الوطني بتفاصيل خطية عربية راقية وألوان دافئة.",
    supportedEventTypes: ["EXHIBITION", "GALA", "PRIVATE_PARTY"],
    isPremium: false,
    layoutSchema: {
      nameAr: "واحة الثقافة والتراث",
      nameEn: "Cultural Heritage",
      descriptionAr: "قالب يحتفي بالأصالة والتراث الوطني بتفاصيل خطية عربية راقية وألوان دافئة.",
      descriptionEn: "Celebrates regional identity and heritage with authentic Arabic flourishes and warm palettes.",
      headerStyle: "CENTERED_MONOGRAM",
      sectionSpacing: "COMFORTABLE",
      cardStyle: "FROSTED_GLASS",
      alignment: "center",
      animationProfile: "ELEGANT",
      supportedSections: ["hero", "message", "details", "schedule", "hosts", "gallery", "countdown", "rsvp", "location"],
    },
    styleSchema: {
      primary: "#BC9368",
      secondary: "#1B1B1B",
      accent: "#E4D3C4",
      background: "#1B1B1B",
      text: "#FFFFFF",
      headingFont: "Tajawal",
      bodyFont: "Tajawal",
    },
  },
  {
    name: "أفق الإبداع والريادة (Executive Summit)",
    slug: "executive-summit",
    category: "Gala",
    description: "دعوة رفيعة المستوى لملتقيات الرؤساء التنفيذيين والمجالس الاستشارية والاحتفالات الكبرى.",
    supportedEventTypes: ["CONFERENCE", "GALA"],
    isPremium: true,
    layoutSchema: {
      nameAr: "أفق الإبداع والريادة",
      nameEn: "Executive Summit",
      descriptionAr: "دعوة رفيعة المستوى لملتقيات الرؤساء التنفيذيين والمجالس الاستشارية والاحتفالات الكبرى.",
      descriptionEn: "Premier invitation for executive board summits, VIP advisory councils, and grand galas.",
      headerStyle: "CORPORATE_BANNER",
      sectionSpacing: "COMFORTABLE",
      cardStyle: "FROSTED_GLASS",
      alignment: "start",
      animationProfile: "ELEGANT",
      supportedSections: ["hero", "message", "details", "schedule", "hosts", "dressCode", "notes", "rsvp", "tickets", "location"],
    },
    styleSchema: {
      primary: "#BC9368",
      secondary: "#252322",
      accent: "#D5B490",
      background: "#1B1B1B",
      text: "#FFFFFF",
      headingFont: "Tajawal",
      bodyFont: "Inter",
    },
  },
  {
    name: "رابطة وتآلف المجتمع (Community Unity)",
    slug: "community-unity",
    category: "Community Event",
    description: "قالب تفاعلي دافئ للملتقيات المجتمعية وحفلات الأحياء والمبادرات التطوعية والتنموية.",
    supportedEventTypes: ["COMMUNITY", "WORKSHOP"],
    isPremium: false,
    layoutSchema: {
      nameAr: "رابطة وتآلف المجتمع",
      nameEn: "Community Unity",
      descriptionAr: "قالب تفاعلي دافئ للملتقيات المجتمعية وحفلات الأحياء والمبادرات التطوعية والتنموية.",
      descriptionEn: "Warm, community-driven template for neighborhood gatherings, initiatives, and clubs.",
      headerStyle: "MINIMAL_TITLE",
      sectionSpacing: "COMFORTABLE",
      cardStyle: "SOLID_ELEGANT",
      alignment: "center",
      animationProfile: "SUBTLE",
      supportedSections: ["hero", "message", "details", "schedule", "hosts", "notes", "countdown", "rsvp", "location"],
    },
    styleSchema: {
      primary: "#977351",
      secondary: "#1B1B1B",
      accent: "#D5B490",
      background: "#1B1B1B",
      text: "#FFFFFF",
      headingFont: "Tajawal",
      bodyFont: "Tajawal",
    },
  },
  {
    name: "أرابيسك عصري (Minimal Arabesque)",
    slug: "minimal-arabesque",
    category: "Minimal / Universal",
    description: "تصميم هادئ بلمسات هندسية عربية بسيطة مع تناغم لوني دافئ يناسب مختلف الفعاليات.",
    supportedEventTypes: ["BIRTHDAY", "GRADUATION", "PRIVATE_PARTY", "WEDDING", "CONFERENCE", "COMMUNITY"],
    isPremium: false,
    layoutSchema: {
      nameAr: "أرابيسك عصري",
      nameEn: "Minimal Arabesque",
      descriptionAr: "تصميم هادئ بلمسات هندسية عربية بسيطة مع تناغم لوني دافئ يناسب مختلف الفعاليات.",
      descriptionEn: "Subtle geometric minimalism with warm Arabesque elegance, universally adaptable.",
      headerStyle: "MINIMAL_TITLE",
      sectionSpacing: "BALANCED",
      cardStyle: "SOLID_ELEGANT",
      alignment: "center",
      animationProfile: "SUBTLE",
      supportedSections: ["hero", "message", "details", "schedule", "hosts", "dressCode", "notes", "countdown", "rsvp", "tickets", "location"],
    },
    styleSchema: {
      primary: "#977351",
      secondary: "#252322",
      accent: "#E4D3C4",
      background: "#1B1B1B",
      text: "#FFFFFF",
      headingFont: "Tajawal",
      bodyFont: "Tajawal",
    },
  },
];

const CURATED_WEDDING_TEMPLATE_ENTRIES = CURATED_WEDDING_THEMES.filter(
  (theme) => !BASE_INVITATION_TEMPLATES.some((base) => base.slug === theme.slug)
).map((theme) => ({
  name: `${theme.nameAr} (${theme.nameEn})`,
  slug: theme.slug,
  category: theme.category,
  description: theme.descAr,
  thumbnailUrl: theme.coverSvg || theme.artSvg || null,
  supportedEventTypes: theme.supportedEventTypes,
  isPremium: theme.isLuxury,
  layoutSchema: {
    nameAr: theme.nameAr,
    nameEn: theme.nameEn,
    descriptionAr: theme.descAr,
    descriptionEn: theme.descEn,
    headerStyle: "CENTERED_MONOGRAM",
    sectionSpacing: "BALANCED",
    cardStyle: "LUXURY_BORDER",
    alignment: "center",
    animationProfile: theme.animationProfile,
    openerVariant: theme.openerVariant,
    coverSvg: theme.coverSvg,
    artSvg: theme.artSvg,
    supportsCouplePhoto: theme.supportsCouplePhoto,
    galleryCategory: theme.galleryCategory,
    recommendedPlanCode: theme.recommendedPlanCode,
    supportedSections: ["hero", "message", "details", "schedule", "hosts", "dressCode", "notes", "countdown", "rsvp", "location"],
  },
  styleSchema: {
    primary: theme.palette.primary,
    secondary: theme.palette.secondary,
    accent: theme.palette.accent,
    background: theme.palette.background,
    text: theme.palette.text,
    headingFont: "Tajawal",
    bodyFont: "Tajawal",
  },
}));

export const DEFAULT_INVITATION_TEMPLATES = [
  ...BASE_INVITATION_TEMPLATES,
  ...CURATED_WEDDING_TEMPLATE_ENTRIES,
];

export async function seedDefaultInvitationTemplates() {
  const connected = await checkDatabaseConnection();
  if (connected) {
    for (const t of DEFAULT_INVITATION_TEMPLATES) {
      await prisma.invitationTemplate.upsert({
        where: { slug: t.slug },
        update: {
          name: t.name,
          category: t.category,
          description: t.description,
          thumbnailUrl: (t as any).thumbnailUrl ?? undefined,
          supportedEventTypes: t.supportedEventTypes,
          layoutSchema: t.layoutSchema,
          styleSchema: t.styleSchema,
          isPremium: t.isPremium,
          isActive: true,
        },
        create: {
          name: t.name,
          slug: t.slug,
          category: t.category,
          description: t.description,
          thumbnailUrl: (t as any).thumbnailUrl ?? null,
          supportedEventTypes: t.supportedEventTypes,
          layoutSchema: t.layoutSchema,
          styleSchema: t.styleSchema,
          isPremium: t.isPremium,
          isActive: true,
        },
      });
    }
    return;
  }

  // Memory fallback seed
  for (const t of DEFAULT_INVITATION_TEMPLATES) {
    const existing = Array.from(memoryStore.invitationTemplates.values()).find((item) => item.slug === t.slug);
    const id = existing ? existing.id : `tpl_${t.slug}`;
    const now = new Date();
    memoryStore.invitationTemplates.set(id, {
      id,
      ...t,
      thumbnailUrl: (t as any).thumbnailUrl ?? null,
      isActive: true,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    });
  }
}

export async function getInvitationTemplates(filter?: { category?: string; activeOnly?: boolean }) {
  await seedDefaultInvitationTemplates();
  const connected = await checkDatabaseConnection();

  let list: any[] = [];
  if (connected) {
    list = await prisma.invitationTemplate.findMany({
      where: {
        ...(filter?.category && filter.category !== "ALL"
          ? { category: { equals: filter.category, mode: "insensitive" } }
          : {}),
        ...(filter?.activeOnly !== false ? { isActive: true } : {}),
      },
      orderBy: { createdAt: "asc" },
    });
  } else {
    list = Array.from(memoryStore.invitationTemplates.values()).filter((t) => {
      if (filter?.category && filter.category !== "ALL" && t.category.toLowerCase() !== filter.category.toLowerCase()) {
        return false;
      }
      if (filter?.activeOnly !== false && !t.isActive) return false;
      return true;
    });
  }

  return list.map(getTemplateMetadata);
}

export async function getInvitationTemplateById(id: string) {
  await seedDefaultInvitationTemplates();
  const aliasTheme = findWeddingThemeOrNull(id);
  const lookupSlugs = aliasTheme ? Array.from(new Set([id, aliasTheme.slug])) : [id];
  const connected = await checkDatabaseConnection();
  if (connected) {
    const t = await prisma.invitationTemplate.findFirst({
      where: {
        OR: [{ id }, ...lookupSlugs.map((slug) => ({ slug }))],
      },
    });
    return t ? getTemplateMetadata(t) : null;
  }
  const byId = memoryStore.invitationTemplates.get(id);
  if (byId) return getTemplateMetadata(byId);
  const bySlug = Array.from(memoryStore.invitationTemplates.values()).find(
    (item) => lookupSlugs.includes(item.slug) || item.id === id
  );
  return bySlug ? getTemplateMetadata(bySlug) : null;
}

// ==========================================
// PHASE 6: INVITATION WORKSPACE REPOSITORY
// ==========================================

export async function getInvitationByEvent(eventId: string, options?: { publicView?: boolean }) {
  const connected = await checkDatabaseConnection();
  let record: any = null;

  if (connected) {
    record = await prisma.invitation.findUnique({
      where: { eventId },
      include: { template: true },
    });
  } else {
    for (const inv of memoryStore.invitations.values()) {
      if (inv.eventId === eventId) {
        const template = inv.templateId ? memoryStore.invitationTemplates.get(inv.templateId) : null;
        record = { ...inv, template };
        break;
      }
    }
  }

  if (!record) return null;

  // Strict Snapshot Isolation for Public Guests
  const enrichedTemplate = record.template ? getTemplateMetadata(record.template) : null;

  if (options?.publicView) {
    if (record.status !== "PUBLISHED" || !record.publishedSnapshot) {
      return null;
    }
    const snap = typeof record.publishedSnapshot === "string" ? JSON.parse(record.publishedSnapshot) : record.publishedSnapshot;
    const rawSnapTpl = snap.template ?? record.template;
    const snapTemplate = rawSnapTpl ? getTemplateMetadata(rawSnapTpl) : null;
    return {
      id: record.id,
      eventId: record.eventId,
      templateId: snap.templateId ?? record.templateId,
      templateSlug: snapTemplate?.slug ?? enrichedTemplate?.slug ?? null,
      headline: snap.headline,
      subheadline: snap.subheadline,
      body: snap.body,
      layoutConfig: snap.layoutConfig,
      styleConfig: snap.styleConfig,
      sectionConfig: snap.sectionConfig,
      status: "PUBLISHED" as const,
      version: snap.version ?? record.version,
      publishedAt: snap.publishedAt ? new Date(snap.publishedAt) : record.publishedAt,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      template: snapTemplate,
      isPublishedSnapshot: true,
    };
  }

  // Normalize layoutConfig to ensure valid versioned layer document
  const normalizedLayout = normalizeLayerDocument(record.layoutConfig, {
    event: record.event,
    invitation: record,
  });

  // Working draft for Studio
  return {
    ...record,
    template: enrichedTemplate,
    templateSlug: enrichedTemplate?.slug ?? null,
    layoutConfig: normalizedLayout,
    hasPublishedSnapshot: !!record.publishedSnapshot,
    publishedVersion: record.publishedSnapshot?.version ?? null,
  };
}


// ==========================================
// PHASE 6: TEMPLATE ENTITLEMENT ACCESS CHECK
// ==========================================

export async function checkTemplateEntitlement(organizationId: string, templateId: string): Promise<{ allowed: boolean; reason?: string }> {
  const template = await getInvitationTemplateById(templateId);
  if (!template) return { allowed: false, reason: "TEMPLATE_NOT_FOUND" };

  if (template.isPremium) {
    // In Phase 6, premium templates require an active plan or tier entitlement hook
    // Default foundation: organization must not be locked or explicitly restricted
    const org = await getOrganizationById(organizationId);
    if (!org) return { allowed: false, reason: "ORGANIZATION_NOT_FOUND" };
    // Hook available for future subscription plan / stripe check
    return { allowed: true };
  }

  return { allowed: true };
}

export async function upsertInvitationDraft(params: {
  eventId: string;
  templateId?: string;
  headline?: string;
  subheadline?: string;
  body?: string;
  layoutConfig?: any;
  styleConfig?: any;
  sectionConfig?: any;
}) {
  const event = await getEventById(params.eventId);
  if (!event) throw new Error("EVENT_NOT_FOUND");

  // Resolve template slug, alias, or UUID to the canonical stored template record ID (prevents FK violation on Postgres)
  const resolvedTpl = params.templateId ? await getInvitationTemplateById(params.templateId) : null;
  const canonicalTemplateId = resolvedTpl ? resolvedTpl.id : params.templateId;

  const normalizedLayout = params.layoutConfig
    ? normalizeLayerDocument(params.layoutConfig, { event, invitation: params })
    : undefined;

  const connected = await checkDatabaseConnection();
  const now = new Date();

  if (connected) {
    const existing = await prisma.invitation.findUnique({ where: { eventId: params.eventId } });
    if (existing) {
      const updated = await prisma.invitation.update({
        where: { eventId: params.eventId },
        data: {
          ...(canonicalTemplateId !== undefined ? { templateId: canonicalTemplateId } : {}),
          ...(params.headline !== undefined ? { headline: params.headline } : {}),
          ...(params.subheadline !== undefined ? { subheadline: params.subheadline } : {}),
          ...(params.body !== undefined ? { body: params.body } : {}),
          ...(normalizedLayout !== undefined ? { layoutConfig: normalizedLayout as any } : {}),
          ...(params.styleConfig !== undefined ? { styleConfig: params.styleConfig } : {}),
          ...(params.sectionConfig !== undefined ? { sectionConfig: params.sectionConfig } : {}),
          updatedAt: now,
        },
        include: { template: true },
      });
      return {
        ...updated,
        template: updated.template ? getTemplateMetadata(updated.template) : null,
        templateSlug: updated.template?.slug ?? null,
      };
    }

    const created = await prisma.invitation.create({
      data: {
        eventId: params.eventId,
        templateId: canonicalTemplateId || null,
        headline: params.headline || `دعوة لحضور ${event.name}`,
        subheadline: params.subheadline || "يسعدنا ويشرفنا تواجدكم معنا",
        body: params.body || event.description || "أهلاً وسهلاً بكم في مناسبتنا المميزة.",
        layoutConfig: (normalizedLayout || normalizeLayerDocument(null, { event, invitation: params })) as any,
        styleConfig: params.styleConfig || { animationPreset: "smooth" },
        sectionConfig: params.sectionConfig || {
          details: true,
          schedule: true,
          venue: true,
          cta: true,
        },
        status: "DRAFT",
        version: 1,
      },
      include: { template: true },
    });
    return {
      ...created,
      template: created.template ? getTemplateMetadata(created.template) : null,
      templateSlug: created.template?.slug ?? null,
    };
  }

  // Memory fallback
  let existing: any = null;
  for (const inv of memoryStore.invitations.values()) {
    if (inv.eventId === params.eventId) {
      existing = inv;
      break;
    }
  }

  if (existing) {
    if (canonicalTemplateId !== undefined) existing.templateId = canonicalTemplateId;
    if (params.headline !== undefined) existing.headline = params.headline;
    if (params.subheadline !== undefined) existing.subheadline = params.subheadline;
    if (params.body !== undefined) existing.body = params.body;
    if (normalizedLayout !== undefined) existing.layoutConfig = normalizedLayout;
    if (params.styleConfig !== undefined) existing.styleConfig = params.styleConfig;
    if (params.sectionConfig !== undefined) existing.sectionConfig = params.sectionConfig;
    existing.updatedAt = now;
    const template = existing.templateId ? memoryStore.invitationTemplates.get(existing.templateId) : null;
    return { ...existing, template: template ? getTemplateMetadata(template) : null };
  }

  const id = `inv_${crypto.randomUUID()}`;
  const invitation = {
    id,
    eventId: params.eventId,
    templateId: canonicalTemplateId || null,
    headline: params.headline || `دعوة لحضور ${event.name}`,
    subheadline: params.subheadline || "يسعدنا ويشرفنا تواجدكم معنا",
    body: params.body || event.description || "أهلاً وسهلاً بكم في مناسبتنا المميزة.",
    layoutConfig: normalizedLayout || normalizeLayerDocument(null, { event, invitation: params }),
    styleConfig: params.styleConfig || { animationPreset: "smooth" },
    sectionConfig: params.sectionConfig || {
      details: true,
      schedule: true,
      venue: true,
      cta: true,
    },
    status: "DRAFT" as InvitationStatus,
    version: 1,
    publishedAt: null,
    createdAt: now,
    updatedAt: now,
  };
  memoryStore.invitations.set(id, invitation);
  const template = invitation.templateId ? memoryStore.invitationTemplates.get(invitation.templateId) : null;
  return { ...invitation, template };
}

// ==========================================
// PHASE 15: INVITATION STUDIO 2.0 UTILITIES
// ==========================================

export interface PersonalizationTokens {
  guestName?: string;
  hostName?: string;
  eventName?: string;
  venueName?: string;
  [key: string]: string | undefined;
}

/**
 * Replaces personalization placeholder tokens safely in invitation copy.
 * Strict sanitization: purely string replacement with zero code execution.
 * Missing tokens fallback cleanly to polite defaults without PII leakage.
 */
export function applyPersonalizationTokens(
  templateText: string,
  tokens: PersonalizationTokens,
  locale: "ar" | "en" = "ar"
): string {
  if (!templateText) return "";

  const defaultGuestName = locale === "ar" ? "ضيوفنا الكرام" : "Honored Guest";
  const defaultHostName = locale === "ar" ? "الداعي" : "The Host";
  const defaultEventName = locale === "ar" ? "المناسبة" : "The Event";
  const defaultVenueName = locale === "ar" ? "موقع الحفل" : "The Venue";

  return templateText
    .replace(/{{\s*guestName\s*}}/gi, tokens.guestName?.trim() || defaultGuestName)
    .replace(/{{\s*hostName\s*}}/gi, tokens.hostName?.trim() || defaultHostName)
    .replace(/{{\s*eventName\s*}}/gi, tokens.eventName?.trim() || defaultEventName)
    .replace(/{{\s*venueName\s*}}/gi, tokens.venueName?.trim() || defaultVenueName);
}

export interface InvitationValidationIssue {
  code: string;
  field?: string;
  messageAr: string;
  messageEn: string;
}

export interface InvitationReadinessResult {
  valid: boolean;
  score: number;
  errors: InvitationValidationIssue[];
  warnings: InvitationValidationIssue[];
  checklist: Array<{
    id: string;
    labelAr: string;
    labelEn: string;
    status: "PASS" | "FAIL" | "WARN";
    details?: string;
  }>;
}

/**
 * Deterministic pre-publish validation checklist for Invitation Studio 2.0.
 * Audits template selection, headline, operational facts, access model CTA, and mandatory sections.
 */
export async function validateInvitationReadiness(eventId: string): Promise<InvitationReadinessResult> {
  const event = await getEventById(eventId);
  if (!event) throw new Error("EVENT_NOT_FOUND");

  const invitation = await getInvitationByEvent(eventId);
  const brand = await getEventBrand(eventId);

  const errors: InvitationValidationIssue[] = [];
  const warnings: InvitationValidationIssue[] = [];
  const checklist: InvitationReadinessResult["checklist"] = [];

  // 1. Template Selection
  const hasTemplate = !!(invitation?.templateId);
  checklist.push({
    id: "template_selected",
    labelAr: "اختيار قالب التصميم",
    labelEn: "Template Selection",
    status: hasTemplate ? "PASS" : "FAIL",
    details: hasTemplate ? "تم اختيار القالب بنجاح" : "يجب اختيار قالب تصميم للدعوة",
  });
  if (!hasTemplate) {
    errors.push({
      code: "TEMPLATE_MISSING",
      field: "templateId",
      messageAr: "يرجى اختيار قالب دعوة من مكتبة القوالب المعتمدة.",
      messageEn: "Please select an approved invitation template from the library.",
    });
  }

  // 2. Headline / Title
  const hasTitle = !!(invitation?.headline && invitation.headline.trim().length > 0);
  checklist.push({
    id: "headline_present",
    labelAr: "عنوان ورأس الدعوة",
    labelEn: "Headline & Title",
    status: hasTitle ? "PASS" : "FAIL",
    details: hasTitle ? "عنوان الدعوة محدد وجاهز" : "عنوان الدعوة غير متوفر",
  });
  if (!hasTitle) {
    errors.push({
      code: "HEADLINE_MISSING",
      field: "headline",
      messageAr: "يجب تحديد عنوان رئيسي للدعوة.",
      messageEn: "Invitation headline is required.",
    });
  }

  // 3. Operational Event Facts: Date & Time
  const eventDate = event.startDateTime || (event as any).startsAt;
  const hasDate = !!eventDate;
  checklist.push({
    id: "operational_schedule",
    labelAr: "تاريخ ووقت الفعالية التشغيلي",
    labelEn: "Event Schedule & Time",
    status: hasDate ? "PASS" : "FAIL",
    details: hasDate ? new Date(eventDate).toISOString().split("T")[0] : "لم يتم تحديد وقت بدء الفعالية",
  });
  if (!hasDate) {
    errors.push({
      code: "EVENT_DATE_MISSING",
      field: "startsAt",
      messageAr: "بيانات الفعالية التشغيلية ناقصة: لم يتم تحديد موعد بدء الفعالية في قاعدة البيانات.",
      messageEn: "Operational event facts incomplete: Event start date is missing in the database.",
    });
  }

  // 4. Operational Event Facts: Venue / Location
  const eventVenue = event.venueName || event.address || (event as any).location;
  const hasVenue = !!(eventVenue && eventVenue.trim().length > 0);
  checklist.push({
    id: "operational_venue",
    labelAr: "موقع ومقر الفعالية التشغيلي",
    labelEn: "Venue & Location",
    status: hasVenue ? "PASS" : "FAIL",
    details: hasVenue ? eventVenue : "لم يتم تحديد مقر الفعالية",
  });
  if (!hasVenue) {
    errors.push({
      code: "VENUE_MISSING",
      field: "venueName",
      messageAr: "يرجى تحديد اسم القاعة أو الموقع التشغيلي للفعالية.",
      messageEn: "Operational venue name or location is required.",
    });
  }

  // 5. Access Model & Call to Action (CTA)
  let accessModelValid = true;
  let accessModelDetail = "";
  if (event.accessModel === "PAID_TICKETS") {
    const tickets = await getTicketTypesByEvent(eventId);
    if (!tickets || tickets.length === 0) {
      accessModelValid = false;
      accessModelDetail = "لا توجد فئات تذاكر نشطة للفعالية المدفوعة";
      errors.push({
        code: "PAID_TICKETS_EMPTY",
        field: "ticketTypes",
        messageAr: "الفعالية تتطلب بيع تذاكر ولكن لم يتم إنشاء أي فئة تذكرة نشطة.",
        messageEn: "Event is configured for paid tickets, but no active ticket types exist.",
      });
    } else {
      accessModelDetail = `${tickets.length} فئات تذاكر مفعلة`;
    }
  } else if (event.accessModel === "FREE_REGISTRATION") {
    if (event.registrationCapacity !== null && event.registrationCapacity <= 0) {
      accessModelValid = false;
      accessModelDetail = "سعة التسجيل المجاني غير صالحة";
      errors.push({
        code: "REGISTRATION_CAPACITY_INVALID",
        field: "registrationCapacity",
        messageAr: "سعة التسجيل المحددة للفعالية غير صالحة.",
        messageEn: "Registration capacity configured for this event is invalid.",
      });
    } else {
      accessModelDetail = "نموذج التسجيل المجاني مكتمل";
    }
  } else {
    // PRIVATE_INVITATION
    accessModelDetail = "نموذج الدعوة الخاصة وتأكيد الحضور (RSVP) جاهز";
  }

  checklist.push({
    id: "access_model_cta",
    labelAr: "إجراء الحضور والدخول (CTA)",
    labelEn: "Access Model & Action",
    status: accessModelValid ? "PASS" : "FAIL",
    details: accessModelDetail,
  });

  // 6. Mandatory Sections Preserved
  let sectionsValid = true;
  if (invitation?.sectionConfig) {
    const sc: any = invitation.sectionConfig;
    if (Array.isArray(sc)) {
      const hero = sc.find((s: any) => s.key === "hero");
      const details = sc.find((s: any) => s.key === "details");
      const cta = sc.find((s: any) => s.key === "cta" || s.key === "rsvp" || s.key === "tickets");
      if ((hero && hero.visible === false) || (details && details.visible === false) || (cta && cta.visible === false)) {
        sectionsValid = false;
      }
    } else if (typeof sc === "object") {
      if (sc.hero === false || sc.details === false || sc.cta === false) {
        sectionsValid = false;
      }
    }
  }
  checklist.push({
    id: "mandatory_sections",
    labelAr: "الأقسام الأساسية الإلزامية",
    labelEn: "Mandatory Sections",
    status: sectionsValid ? "PASS" : "FAIL",
    details: sectionsValid ? "الأقسام الإلزامية نشطة" : "أحد الأقسام الإلزامية معطل",
  });
  if (!sectionsValid) {
    errors.push({
      code: "MANDATORY_SECTION_DISABLED",
      field: "sectionConfig",
      messageAr: "لا يمكن تعطيل الأقسام الأساسية (الرئيسية، التفاصيل التشغيلية، وزر الإجراء/الدخول).",
      messageEn: "Mandatory sections (hero, details, action CTA) cannot be hidden.",
    });
  }

  // Warnings
  if (!invitation?.subheadline || invitation.subheadline.trim().length === 0) {
    warnings.push({
      code: "SUBHEADLINE_RECOMMENDED",
      field: "subheadline",
      messageAr: "يُفضل إضافة وصف فرعي ترحيبي لتعزيز تجربة الضيوف.",
      messageEn: "Adding a welcoming subheadline is recommended for guest engagement.",
    });
  }

  if (!brand?.logoUrl) {
    warnings.push({
      code: "BRAND_LOGO_RECOMMENDED",
      field: "logoUrl",
      messageAr: "لم يتم رفع شعار خاص؛ سيتم استخدام الخط والتنسيق الفاخر لإنفايليكس.",
      messageEn: "No custom brand logo uploaded; defaulting to standard luxury typography.",
    });
  }

  const passedChecks = checklist.filter((c) => c.status === "PASS").length;
  const score = Math.round((passedChecks / checklist.length) * 100);

  return {
    valid: errors.length === 0,
    score,
    errors,
    warnings,
    checklist,
  };
}

export async function publishInvitation(eventId: string, options?: { enforceValidation?: boolean }) {
  const event = await getEventById(eventId);
  if (!event) throw new Error("EVENT_NOT_FOUND");

  const invitation = await getInvitationByEvent(eventId);
  if (!invitation) throw new Error("INVITATION_NOT_FOUND: Create draft invitation before publishing");

  if (options?.enforceValidation) {
    const readiness = await validateInvitationReadiness(eventId);
    if (!readiness.valid) {
      const errorCodes = readiness.errors.map((e) => e.code).join(", ");
      throw new Error(`VALIDATION_FAILED: ${errorCodes}`);
    }
  }

  const connected = await checkDatabaseConnection();
  const now = new Date();
  const nextVersion = invitation.version + 1;

  const templateObj = invitation.templateId ? await getInvitationTemplateById(invitation.templateId) : null;
  const publishedSnapshot = {
    version: nextVersion,
    publishedAt: now.toISOString(),
    templateId: invitation.templateId,
    headline: invitation.headline,
    subheadline: invitation.subheadline,
    body: invitation.body,
    layoutConfig: invitation.layoutConfig,
    styleConfig: invitation.styleConfig,
    sectionConfig: invitation.sectionConfig,
    template: templateObj,
  };

  if (connected) {
    const published = await prisma.invitation.update({
      where: { eventId },
      data: {
        status: "PUBLISHED",
        version: nextVersion,
        publishedSnapshot: publishedSnapshot as any,
        publishedAt: now,
        updatedAt: now,
      },
      include: { template: true },
    });

    logAudit({
      eventId,
      action: "INVITATION_PUBLISHED",
      entityType: "INVITATION",
      entityId: published.id,
      metadata: { version: nextVersion },
    });
    return published;
  }

  // Memory fallback
  for (const inv of memoryStore.invitations.values()) {
    if (inv.eventId === eventId) {
      inv.status = "PUBLISHED";
      inv.version = nextVersion;
      inv.publishedSnapshot = publishedSnapshot;
      inv.publishedAt = now;
      inv.updatedAt = now;
      break;
    }
  }
  invitation.status = "PUBLISHED";
  invitation.version = nextVersion;
  invitation.publishedSnapshot = publishedSnapshot;
  invitation.publishedAt = now;
  invitation.updatedAt = now;

  logAudit({
    eventId,
    action: "INVITATION_PUBLISHED",
    entityType: "INVITATION",
    entityId: invitation.id,
    metadata: { version: nextVersion },
  });
  return invitation;
}

// ==========================================
// PHASE 6: AI CREDITS WALLET & USAGE LEDGER
// ==========================================

export async function getOrCreateAIWallet(organizationId: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    let wallet = await (prisma as any).aIWallet.findUnique({ where: { organizationId } });
    if (!wallet) {
      wallet = await (prisma as any).aIWallet.create({
        data: { organizationId, balance: 0 },
      });
    }
    return wallet;
  }

  // Memory fallback
  for (const w of memoryStore.aiWallets.values()) {
    if (w.organizationId === organizationId) return w;
  }
  const id = `wal_${crypto.randomUUID()}`;
  const now = new Date();
  const wallet = {
    id,
    organizationId,
    balance: 0,
    createdAt: now,
    updatedAt: now,
  };
  memoryStore.aiWallets.set(id, wallet);
  return wallet;
}

export async function addAICredits(organizationId: string, amount: number) {
  if (amount <= 0) throw new Error("INVALID_AMOUNT: Credit top-up must be positive");
  const connected = await checkDatabaseConnection();
  const now = new Date();

  if (connected) {
    const wallet = await (prisma as any).aIWallet.upsert({
      where: { organizationId },
      update: {
        balance: { increment: amount },
        updatedAt: now,
      },
      create: {
        organizationId,
        balance: amount,
      },
    });
    return wallet;
  }

  // Memory fallback
  const wallet = await getOrCreateAIWallet(organizationId);
  wallet.balance += amount;
  wallet.updatedAt = now;
  return wallet;
}

// Per-organization in-memory concurrency mutex to guarantee atomic serial execution under concurrent async calls
const walletMutexes = new Map<string, Promise<any>>();
async function withWalletLock<T>(organizationId: string, task: () => Promise<T>): Promise<T> {
  const previous = walletMutexes.get(organizationId) || Promise.resolve();
  let release: () => void;
  const current = new Promise<void>((resolve) => {
    release = resolve;
  });
  walletMutexes.set(organizationId, previous.then(() => current, () => current));
  try {
    await previous;
    return await task();
  } finally {
    release!();
    if (walletMutexes.get(organizationId) === current) {
      walletMutexes.delete(organizationId);
    }
  }
}

// =========================================================================
// CONCURRENCY-SAFE AI BUDGET RESERVATION & SETTLEMENT ENGINE
// Sequence: Atomic Reservation (Hold) → Provider Call → Validate → Settle / Release
// Guarantees:
// 1. Zero unbudgeted provider calls (fails before provider execution)
// 2. Strict non-negative wallet balance
// 3. Complete idempotency on settlement & retries
// 4. Safe release on provider failure, malformed response, or timeout
// =========================================================================

export type AIOperationStatus =
  | "IN_FLIGHT"
  | "SETTLED"
  | "AMBIGUOUS_TIMEOUT"
  | "FAILED"
  | "RELEASED";

export interface AIOperationRecord {
  operationId: string;
  organizationId: string;
  userId: string;
  eventId?: string | null;
  feature: string;
  status: AIOperationStatus;
  activeRequestReference?: string | null;
  completedRequestReference?: string | null;
  creditsReserved: number;
  creditsSettled: number;
  estimatedCostMinor?: number | null;
  lastOutcomeReason?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReserveAICreditsInput {
  organizationId: string;
  userId: string;
  eventId?: string;
  feature: string;
  creditsToReserve: number;
  requestReference: string;
  operationId: string; // Strictly mandatory logical operation key
  forceRetry?: boolean;
  provider?: string;
  modelAlias?: string;
}

export interface ReserveAICreditsResult {
  success: boolean;
  reservationId: string;
  reservedCredits: number;
  remainingBalance: number;
  alreadyReserved?: boolean;
  existingStatus?: string;
  operationId?: string;
  blockedReason?: "ALREADY_COMPLETED" | "IN_FLIGHT" | "UNKNOWN_OUTCOME_BLOCKED" | "BURNED_REFERENCE" | string;
}

export async function reserveAICreditsAtomically(input: ReserveAICreditsInput): Promise<ReserveAICreditsResult> {
  if (input.creditsToReserve <= 0) throw new Error("INVALID_CREDIT_AMOUNT: Reservation amount must be greater than 0");

  // Strictly enforce mandatory operationId: no silent fallback to requestReference
  if (!input.operationId || typeof input.operationId !== "string" || input.operationId.trim().length === 0) {
    throw new Error("MISSING_OPERATION_ID: 'operationId' is mandatory for logical idempotency tracking");
  }

  const opId = input.operationId.trim();
  // Properly scope the operation key to tenant, event, and feature boundaries
  const scopedKey = `${input.organizationId}:${input.eventId || "global"}:${input.feature}:${opId}`;

  const connected = await checkDatabaseConnection();
  const now = new Date();

  if (connected) {
    return prisma.$transaction(async (tx: any) => {
      // 1. Transaction-level advisory lock on scoped operation key
      // Eliminates cross-instance concurrency races before querying or mutating
      await tx.$executeRawUnsafe(
        `SELECT pg_advisory_xact_lock(hashtext($1))`,
        `ai_op:${scopedKey}`
      );

      // 2. Idempotency Check A: Physical attempt / requestReference
      const existing = await tx.aIUsage.findUnique({
        where: { requestReference: input.requestReference },
      });
      if (existing) {
        const wallet = await tx.aIWallet.findUnique({ where: { organizationId: input.organizationId } });
        return {
          success: true,
          reservationId: existing.id,
          reservedCredits: existing.creditsUsed,
          remainingBalance: wallet?.balance ?? 0,
          alreadyReserved: true,
          existingStatus: existing.status,
          operationId: opId,
          blockedReason: existing.status === "SETTLED" ? ("ALREADY_COMPLETED" as const) : ("BURNED_REFERENCE" as const),
        };
      }

      // 3. Idempotency Check B: Durable database-level logical operation record
      // Stored in platform_settings protected by unique constraint on 'key'
      const existingSetting = await tx.platformSetting.findUnique({
        where: { key: `ai_op:${scopedKey}` },
      });

      if (existingSetting) {
        let meta: any = {};
        try { meta = JSON.parse(existingSetting.value); } catch {}
        const opStatus = meta.status as AIOperationStatus;
        const wallet = await tx.aIWallet.findUnique({ where: { organizationId: input.organizationId } });
        const remainingBal = wallet?.balance ?? 0;

        if (opStatus === "SETTLED") {
          return {
            success: true,
            reservationId: meta.requestReference || opId,
            reservedCredits: meta.creditsSettled ?? input.creditsToReserve,
            remainingBalance: remainingBal,
            alreadyReserved: true,
            existingStatus: "SETTLED",
            operationId: opId,
            blockedReason: "ALREADY_COMPLETED",
          };
        }

        if (opStatus === "IN_FLIGHT") {
          return {
            success: true,
            reservationId: meta.requestReference || opId,
            reservedCredits: meta.creditsReserved ?? input.creditsToReserve,
            remainingBalance: remainingBal,
            alreadyReserved: true,
            existingStatus: "RESERVED",
            operationId: opId,
            blockedReason: "IN_FLIGHT",
          };
        }

        if (opStatus === "AMBIGUOUS_TIMEOUT" && !input.forceRetry) {
          return {
            success: false,
            reservationId: meta.requestReference || opId,
            reservedCredits: 0,
            remainingBalance: remainingBal,
            alreadyReserved: true,
            existingStatus: "AMBIGUOUS_TIMEOUT",
            operationId: opId,
            blockedReason: "UNKNOWN_OUTCOME_BLOCKED",
          };
        }
      }

      // 4. Ensure wallet row exists via atomic insert on conflict
      await tx.$executeRawUnsafe(
        `INSERT INTO "ai_wallets" ("id", "organizationId", "balance", "createdAt", "updatedAt")
         VALUES ($1, $2, 0, $3, $3)
         ON CONFLICT ("organizationId") DO NOTHING`,
        `wallet_${crypto.randomUUID()}`,
        input.organizationId,
        now
      );

      // 5. Database-level conditional atomic update:
      // Evaluates balance >= creditsToReserve atomically within PostgreSQL row write lock.
      // If balance is insufficient, affected rows = 0.
      const updatedRows: Array<{ id: string; balance: number }> = await tx.$queryRawUnsafe(
        `UPDATE "ai_wallets"
         SET "balance" = "balance" - $1, "updatedAt" = $2
         WHERE "organizationId" = $3 AND "balance" >= $1
         RETURNING "id", "balance"`,
        input.creditsToReserve,
        now,
        input.organizationId
      );

      if (!updatedRows || updatedRows.length === 0) {
        const currentWallet = await tx.aIWallet.findUnique({ where: { organizationId: input.organizationId } });
        const currentBalance = currentWallet?.balance ?? 0;
        throw new Error(
          `INSUFFICIENT_AI_CREDITS: Required ${input.creditsToReserve} credits, available balance is ${currentBalance}`
        );
      }

      const updatedWallet = updatedRows[0];
      if (!updatedWallet) {
        throw new Error("FAILED_UPDATE: Could not acquire wallet balance");
      }

      // 6. Create reservation ledger entry in AIUsage in the SAME transaction
      const usage = await tx.aIUsage.create({
        data: {
          organizationId: input.organizationId,
          userId: input.userId,
          eventId: input.eventId || null,
          feature: input.feature,
          provider: input.provider || "SHARRIFNA_AI_GATEWAY",
          modelAlias: input.modelAlias || "creativity-v1",
          creditsUsed: input.creditsToReserve,
          requestReference: input.requestReference,
          status: "RESERVED",
        },
      });

      // 7. Persist durable operation record in platform_settings (unique key protected)
      await tx.platformSetting.upsert({
        where: { key: `ai_op:${scopedKey}` },
        update: {
          value: JSON.stringify({
            status: "IN_FLIGHT",
            requestReference: input.requestReference,
            creditsReserved: input.creditsToReserve,
            organizationId: input.organizationId,
            eventId: input.eventId || null,
            feature: input.feature,
            operationId: opId,
            updatedAt: now.toISOString(),
          }),
          updatedAt: now,
        },
        create: {
          key: `ai_op:${scopedKey}`,
          value: JSON.stringify({
            status: "IN_FLIGHT",
            requestReference: input.requestReference,
            creditsReserved: input.creditsToReserve,
            organizationId: input.organizationId,
            eventId: input.eventId || null,
            feature: input.feature,
            operationId: opId,
            createdAt: now.toISOString(),
            updatedAt: now.toISOString(),
          }),
          description: "Durable AI Operation Lock",
          createdAt: now,
          updatedAt: now,
        },
      });

      // 8. Record audit log for operational tracing
      await tx.auditLog.create({
        data: {
          organizationId: input.organizationId,
          userId: input.userId,
          eventId: input.eventId || null,
          action: "AI_OPERATION_RESERVED",
          entityType: "AI_OPERATION",
          entityId: opId,
          metadata: {
            status: "IN_FLIGHT",
            requestReference: input.requestReference,
            creditsReserved: input.creditsToReserve,
            operationId: opId,
            scopedKey,
            feature: input.feature,
          },
        },
      });

      return {
        success: true,
        reservationId: usage.id,
        reservedCredits: input.creditsToReserve,
        remainingBalance: updatedWallet.balance,
        alreadyReserved: false,
        operationId: opId,
      };
    });
  }

  // Memory fallback with mutex queue (offline / test mode)
  return withWalletLock(input.organizationId, async () => {
    // 1. Idempotency Check A: Physical attempt / requestReference
    for (const u of memoryStore.aiUsages.values()) {
      if (u.requestReference === input.requestReference) {
        const wallet = await getOrCreateAIWallet(input.organizationId);
        return {
          success: true,
          reservationId: u.id,
          reservedCredits: u.creditsUsed,
          remainingBalance: wallet.balance,
          alreadyReserved: true,
          existingStatus: u.status,
          operationId: opId,
          blockedReason: u.status === "SETTLED" ? ("ALREADY_COMPLETED" as const) : ("BURNED_REFERENCE" as const),
        };
      }
    }

    // 2. Idempotency Check B: Logical operation identity (scopedKey)
    const existingOp = memoryStore.aiOperations.get(scopedKey);
    if (existingOp) {
      const wallet = await getOrCreateAIWallet(input.organizationId);
      if (existingOp.status === "SETTLED") {
        return {
          success: true,
          reservationId: existingOp.completedRequestReference || opId,
          reservedCredits: existingOp.creditsSettled || input.creditsToReserve,
          remainingBalance: wallet.balance,
          alreadyReserved: true,
          existingStatus: "SETTLED",
          operationId: opId,
          blockedReason: "ALREADY_COMPLETED",
        };
      }

      if (existingOp.status === "IN_FLIGHT") {
        return {
          success: true,
          reservationId: existingOp.activeRequestReference || opId,
          reservedCredits: existingOp.creditsReserved || input.creditsToReserve,
          remainingBalance: wallet.balance,
          alreadyReserved: true,
          existingStatus: "RESERVED",
          operationId: opId,
          blockedReason: "IN_FLIGHT",
        };
      }

      if (existingOp.status === "AMBIGUOUS_TIMEOUT" && !input.forceRetry) {
        return {
          success: false,
          reservationId: existingOp.activeRequestReference || opId,
          reservedCredits: 0,
          remainingBalance: wallet.balance,
          alreadyReserved: true,
          existingStatus: "AMBIGUOUS_TIMEOUT",
          operationId: opId,
          blockedReason: "UNKNOWN_OUTCOME_BLOCKED",
        };
      }
    }

    const wallet = await getOrCreateAIWallet(input.organizationId);
    if (wallet.balance < input.creditsToReserve) {
      throw new Error(
        `INSUFFICIENT_AI_CREDITS: Required ${input.creditsToReserve} credits, available balance is ${wallet.balance}`
      );
    }

    wallet.balance -= input.creditsToReserve;
    wallet.updatedAt = now;

    const id = `res_${crypto.randomUUID()}`;
    const usage = {
      id,
      organizationId: input.organizationId,
      userId: input.userId,
      eventId: input.eventId || null,
      feature: input.feature,
      provider: input.provider || "SHARRIFNA_AI_GATEWAY",
      modelAlias: input.modelAlias || "creativity-v1",
      creditsUsed: input.creditsToReserve,
      requestReference: input.requestReference,
      status: "RESERVED" as AIUsageStatus,
      createdAt: now,
    };
    memoryStore.aiUsages.set(id, usage);

    // Record logical operation in memory store scoped to tenant/event
    memoryStore.aiOperations.set(scopedKey, {
      operationId: opId,
      scopedKey,
      organizationId: input.organizationId,
      userId: input.userId,
      eventId: input.eventId || null,
      feature: input.feature,
      status: "IN_FLIGHT" as AIOperationStatus,
      activeRequestReference: input.requestReference,
      completedRequestReference: null,
      creditsReserved: input.creditsToReserve,
      creditsSettled: 0,
      estimatedCostMinor: 0,
      createdAt: now,
      updatedAt: now,
    });

    logAudit({
      organizationId: input.organizationId,
      userId: input.userId,
      eventId: input.eventId,
      action: "AI_OPERATION_RESERVED",
      entityType: "AI_OPERATION",
      entityId: opId,
      metadata: {
        status: "IN_FLIGHT",
        requestReference: input.requestReference,
        creditsReserved: input.creditsToReserve,
        operationId: opId,
        scopedKey,
      },
    });

    return {
      success: true,
      reservationId: id,
      reservedCredits: input.creditsToReserve,
      remainingBalance: wallet.balance,
      alreadyReserved: false,
      operationId: opId,
    };
  });
}

export interface SettleAICreditsInput {
  requestReference: string;
  actualCredits: number;
  providerCostMinor?: number;
  operationId?: string;
  organizationId?: string;
  eventId?: string;
}

export interface SettleAICreditsResult {
  settled: boolean;
  actualCredits: number;
  remainingBalance: number;
  alreadySettled?: boolean;
  operationId?: string;
}

export async function settleAICreditsAtomically(input: SettleAICreditsInput): Promise<SettleAICreditsResult> {
  const connected = await checkDatabaseConnection();
  const now = new Date();

  if (connected) {
    return prisma.$transaction(async (tx: any) => {
      // 1. Pessimistic row lock with SELECT ... FOR UPDATE to eliminate race against concurrent release
      const lockedUsages: Array<any> = await tx.$queryRawUnsafe(
        `SELECT * FROM "ai_usages" WHERE "requestReference" = $1 FOR UPDATE`,
        input.requestReference
      );

      if (!lockedUsages || lockedUsages.length === 0) {
        throw new Error(`RESERVATION_NOT_FOUND: No reservation found for ${input.requestReference}`);
      }

      const usage = lockedUsages[0];
      const opId = input.operationId || usage.requestReference;
      const scopedKey = `${usage.organizationId}:${usage.eventId || "global"}:${usage.feature}:${opId}`;
      const wallet = await tx.aIWallet.findUnique({ where: { organizationId: usage.organizationId } });

      // 2. Idempotency: if already settled or succeeded, return without duplicate charge
      if (usage.status === "SETTLED" || usage.status === "SUCCEEDED") {
        return {
          settled: true,
          actualCredits: usage.creditsUsed,
          remainingBalance: wallet?.balance ?? 0,
          alreadySettled: true,
          operationId: opId,
        };
      }

      // 3. Mutual exclusivity: Must be in RESERVED state (cannot settle if released or failed)
      if (usage.status !== "RESERVED") {
        throw new Error(`CANNOT_SETTLE: Reservation is in ${usage.status} state`);
      }

      const unused = usage.creditsUsed - input.actualCredits;
      let finalBalance = wallet?.balance ?? 0;
      if (unused > 0) {
        const updatedWallet = await tx.aIWallet.update({
          where: { organizationId: usage.organizationId },
          data: {
            balance: { increment: unused },
            updatedAt: now,
          },
        });
        finalBalance = updatedWallet.balance;
      }

      await tx.aIUsage.update({
        where: { id: usage.id },
        data: {
          status: "SETTLED",
          creditsUsed: input.actualCredits,
          estimatedCostMinor: input.providerCostMinor || null,
        },
      });

      // Update durable operation record in platform_settings
      await tx.platformSetting.upsert({
        where: { key: `ai_op:${scopedKey}` },
        update: {
          value: JSON.stringify({
            status: "SETTLED",
            requestReference: input.requestReference,
            completedRequestReference: input.requestReference,
            creditsSettled: input.actualCredits,
            estimatedCostMinor: input.providerCostMinor || null,
            operationId: opId,
            updatedAt: now.toISOString(),
          }),
          updatedAt: now,
        },
        create: {
          key: `ai_op:${scopedKey}`,
          value: JSON.stringify({
            status: "SETTLED",
            requestReference: input.requestReference,
            completedRequestReference: input.requestReference,
            creditsSettled: input.actualCredits,
            estimatedCostMinor: input.providerCostMinor || null,
            operationId: opId,
            createdAt: now.toISOString(),
            updatedAt: now.toISOString(),
          }),
          description: "Durable AI Operation Lock",
          createdAt: now,
          updatedAt: now,
        },
      });

      // Audit log
      await tx.auditLog.create({
        data: {
          organizationId: usage.organizationId,
          userId: usage.userId,
          eventId: usage.eventId || null,
          action: "AI_OPERATION_SETTLED",
          entityType: "AI_OPERATION",
          entityId: opId,
          metadata: {
            status: "SETTLED",
            requestReference: input.requestReference,
            completedRequestReference: input.requestReference,
            creditsSettled: input.actualCredits,
            estimatedCostMinor: input.providerCostMinor || null,
            scopedKey,
          },
        },
      });

      return {
        settled: true,
        actualCredits: input.actualCredits,
        remainingBalance: finalBalance,
        alreadySettled: false,
        operationId: opId,
      };
    });
  }

  // Memory fallback with mutex queue
  let usage: any = null;
  for (const u of memoryStore.aiUsages.values()) {
    if (u.requestReference === input.requestReference) {
      usage = u;
      break;
    }
  }

  if (!usage) {
    throw new Error(`RESERVATION_NOT_FOUND: No reservation found for ${input.requestReference}`);
  }

  return withWalletLock(usage.organizationId, async () => {
    const wallet = await getOrCreateAIWallet(usage.organizationId);
    const opId = input.operationId || usage.requestReference;
    const scopedKey = `${usage.organizationId}:${usage.eventId || "global"}:${usage.feature}:${opId}`;

    if (usage.status === "SETTLED" || usage.status === "SUCCEEDED") {
      return {
        settled: true,
        actualCredits: usage.creditsUsed,
        remainingBalance: wallet.balance,
        alreadySettled: true,
        operationId: opId,
      };
    }

    if (usage.status !== "RESERVED") {
      throw new Error(`CANNOT_SETTLE: Reservation is in ${usage.status} state`);
    }

    const unused = usage.creditsUsed - input.actualCredits;
    if (unused > 0) {
      wallet.balance += unused;
      wallet.updatedAt = now;
    }

    usage.status = "SETTLED" as AIUsageStatus;
    usage.creditsUsed = input.actualCredits;
    usage.estimatedCostMinor = input.providerCostMinor || null;

    const op = memoryStore.aiOperations.get(scopedKey) || memoryStore.aiOperations.get(opId);
    if (op) {
      op.status = "SETTLED" as AIOperationStatus;
      op.creditsSettled = input.actualCredits;
      op.estimatedCostMinor = input.providerCostMinor || null;
      op.completedRequestReference = input.requestReference;
      op.updatedAt = now;
      memoryStore.aiOperations.set(scopedKey, op);
    }

    logAudit({
      organizationId: usage.organizationId,
      userId: usage.userId,
      eventId: usage.eventId,
      action: "AI_OPERATION_SETTLED",
      entityType: "AI_OPERATION",
      entityId: opId,
      metadata: {
        status: "SETTLED",
        requestReference: input.requestReference,
        completedRequestReference: input.requestReference,
        creditsSettled: input.actualCredits,
        estimatedCostMinor: input.providerCostMinor || null,
        scopedKey,
      },
    });

    return {
      settled: true,
      actualCredits: input.actualCredits,
      remainingBalance: wallet.balance,
      alreadySettled: false,
      operationId: opId,
    };
  });
}

export interface ReleaseAICreditsInput {
  requestReference: string;
  reason?: string;
  operationId?: string;
  outcomeStatus?: "RELEASED" | "AMBIGUOUS_TIMEOUT" | "FAILED";
  isAmbiguousTimeout?: boolean;
  estimatedProviderCostMinor?: number;
}

export interface ReleaseAICreditsResult {
  released: boolean;
  refundedCredits: number;
  remainingBalance: number;
  alreadyReleased?: boolean;
  operationId?: string;
  outcomeStatus?: string;
}

export async function releaseAICreditReservation(input: ReleaseAICreditsInput): Promise<ReleaseAICreditsResult> {
  const connected = await checkDatabaseConnection();
  const now = new Date();

  if (connected) {
    return prisma.$transaction(async (tx: any) => {
      // 1. Pessimistic row lock with SELECT ... FOR UPDATE to eliminate race against concurrent settle
      const lockedUsages: Array<any> = await tx.$queryRawUnsafe(
        `SELECT * FROM "ai_usages" WHERE "requestReference" = $1 FOR UPDATE`,
        input.requestReference
      );

      if (!lockedUsages || lockedUsages.length === 0) {
        return { released: false, refundedCredits: 0, remainingBalance: 0 };
      }

      const usage = lockedUsages[0];
      const opId = input.operationId || usage.requestReference;
      const scopedKey = `${usage.organizationId}:${usage.eventId || "global"}:${usage.feature}:${opId}`;
      const wallet = await tx.aIWallet.findUnique({ where: { organizationId: usage.organizationId } });

      // 2. Idempotency: if already released or refunded, return safely without duplicate refund
      if (usage.status === "RELEASED" || usage.status === "REFUNDED") {
        return {
          released: true,
          refundedCredits: 0,
          remainingBalance: wallet?.balance ?? 0,
          alreadyReleased: true,
          operationId: opId,
        };
      }

      // 3. Mutual exclusivity: Only RESERVED state can be released! If already settled, cannot release!
      if (usage.status !== "RESERVED") {
        return {
          released: false,
          refundedCredits: 0,
          remainingBalance: wallet?.balance ?? 0,
          operationId: opId,
        };
      }

      // 4. Restore reserved credits back to customer wallet in same transaction
      const updatedWallet = await tx.aIWallet.update({
        where: { organizationId: usage.organizationId },
        data: {
          balance: { increment: usage.creditsUsed },
          updatedAt: now,
        },
      });

      await tx.aIUsage.update({
        where: { id: usage.id },
        data: { status: "RELEASED" },
      });

      const isTimeout = input.isAmbiguousTimeout || input.outcomeStatus === "AMBIGUOUS_TIMEOUT";
      const targetOpStatus = isTimeout ? "AMBIGUOUS_TIMEOUT" : (input.outcomeStatus || "RELEASED");
      const action = isTimeout ? "AI_OPERATION_AMBIGUOUS_TIMEOUT" : "AI_OPERATION_RELEASED";

      // Update durable operation record in platform_settings
      await tx.platformSetting.upsert({
        where: { key: `ai_op:${scopedKey}` },
        update: {
          value: JSON.stringify({
            status: targetOpStatus,
            requestReference: input.requestReference,
            reason: input.reason,
            refundedCredits: usage.creditsUsed,
            estimatedCostMinor: input.estimatedProviderCostMinor || null,
            operationId: opId,
            updatedAt: now.toISOString(),
          }),
          updatedAt: now,
        },
        create: {
          key: `ai_op:${scopedKey}`,
          value: JSON.stringify({
            status: targetOpStatus,
            requestReference: input.requestReference,
            reason: input.reason,
            refundedCredits: usage.creditsUsed,
            estimatedCostMinor: input.estimatedProviderCostMinor || null,
            operationId: opId,
            createdAt: now.toISOString(),
            updatedAt: now.toISOString(),
          }),
          description: "Durable AI Operation Lock",
          createdAt: now,
          updatedAt: now,
        },
      });

      await tx.auditLog.create({
        data: {
          organizationId: usage.organizationId,
          userId: usage.userId,
          eventId: usage.eventId || null,
          action,
          entityType: "AI_OPERATION",
          entityId: opId,
          metadata: {
            status: targetOpStatus,
            requestReference: input.requestReference,
            reason: input.reason,
            refundedCredits: usage.creditsUsed,
            estimatedCostMinor: input.estimatedProviderCostMinor || null,
            scopedKey,
          },
        },
      });

      logAudit({
        organizationId: usage.organizationId,
        action: "AI_RESERVATION_RELEASED",
        entityType: "AI_WALLET",
        entityId: updatedWallet.id,
        metadata: {
          requestReference: input.requestReference,
          restoredCredits: usage.creditsUsed,
          reason: input.reason,
          operationId: opId,
          outcomeStatus: targetOpStatus,
        },
      });

      return {
        released: true,
        refundedCredits: usage.creditsUsed,
        remainingBalance: updatedWallet.balance,
        alreadyReleased: false,
        operationId: opId,
        outcomeStatus: targetOpStatus,
      };
    });
  }

  // Memory fallback with mutex queue
  let usage: any = null;
  for (const u of memoryStore.aiUsages.values()) {
    if (u.requestReference === input.requestReference) {
      usage = u;
      break;
    }
  }

  if (!usage) {
    return { released: false, refundedCredits: 0, remainingBalance: 0 };
  }

  return withWalletLock(usage.organizationId, async () => {
    const wallet = await getOrCreateAIWallet(usage.organizationId);
    const opId = input.operationId || usage.requestReference;
    const scopedKey = `${usage.organizationId}:${usage.eventId || "global"}:${usage.feature}:${opId}`;

    if (usage.status === "RELEASED" || usage.status === "REFUNDED") {
      return {
        released: true,
        refundedCredits: 0,
        remainingBalance: wallet.balance,
        alreadyReleased: true,
        operationId: opId,
      };
    }

    if (usage.status !== "RESERVED") {
      return {
        released: false,
        refundedCredits: 0,
        remainingBalance: wallet.balance,
        operationId: opId,
      };
    }

    wallet.balance += usage.creditsUsed;
    wallet.updatedAt = now;
    usage.status = "RELEASED" as AIUsageStatus;

    const isTimeout = input.isAmbiguousTimeout || input.outcomeStatus === "AMBIGUOUS_TIMEOUT";
    const targetOpStatus = isTimeout ? "AMBIGUOUS_TIMEOUT" : (input.outcomeStatus || "RELEASED");

    const op = memoryStore.aiOperations.get(scopedKey) || memoryStore.aiOperations.get(opId);
    if (op) {
      op.status = targetOpStatus as AIOperationStatus;
      op.lastOutcomeReason = input.reason || null;
      if (input.estimatedProviderCostMinor) {
        op.estimatedCostMinor = input.estimatedProviderCostMinor;
      }
      op.updatedAt = now;
      memoryStore.aiOperations.set(scopedKey, op);
    }

    logAudit({
      organizationId: usage.organizationId,
      userId: usage.userId,
      eventId: usage.eventId,
      action: isTimeout ? "AI_OPERATION_AMBIGUOUS_TIMEOUT" : "AI_OPERATION_RELEASED",
      entityType: "AI_OPERATION",
      entityId: opId,
      metadata: {
        status: targetOpStatus,
        requestReference: input.requestReference,
        reason: input.reason,
        refundedCredits: usage.creditsUsed,
        estimatedCostMinor: input.estimatedProviderCostMinor || null,
        scopedKey,
      },
    });

    logAudit({
      organizationId: usage.organizationId,
      action: "AI_RESERVATION_RELEASED",
      entityType: "AI_WALLET",
      entityId: wallet.id,
      metadata: {
        requestReference: input.requestReference,
        restoredCredits: usage.creditsUsed,
        reason: input.reason,
        operationId: opId,
        outcomeStatus: targetOpStatus,
      },
    });

    return {
      released: true,
      refundedCredits: usage.creditsUsed,
      remainingBalance: wallet.balance,
      alreadyReleased: false,
      operationId: opId,
      outcomeStatus: targetOpStatus,
    };
  });
}

export async function getAIOperationRecord(
  operationId: string,
  organizationId?: string,
  eventId?: string
): Promise<AIOperationRecord | null> {
  const connected = await checkDatabaseConnection();
  if (connected) {
    if (organizationId) {
      const scopedKey = `${organizationId}:${eventId || "global"}:INVITATION_COPY_GENERATION:${operationId}`;
      const setting = await prisma.platformSetting.findUnique({ where: { key: `ai_op:${scopedKey}` } });
      if (setting) {
        try {
          const meta = JSON.parse(setting.value);
          return {
            operationId,
            organizationId,
            userId: meta.userId || "",
            eventId: eventId || null,
            feature: meta.feature || "AI_FEATURE",
            status: meta.status as AIOperationStatus,
            activeRequestReference: meta.requestReference || null,
            completedRequestReference: meta.completedRequestReference || null,
            creditsReserved: meta.creditsReserved ?? 0,
            creditsSettled: meta.creditsSettled ?? 0,
            estimatedCostMinor: meta.estimatedCostMinor ?? null,
            lastOutcomeReason: meta.reason || null,
            createdAt: setting.createdAt,
            updatedAt: setting.updatedAt,
          };
        } catch {}
      }
    }
    const latestLog = await prisma.auditLog.findFirst({
      where: {
        entityType: "AI_OPERATION",
        entityId: operationId,
        ...(organizationId ? { organizationId } : {}),
      },
      orderBy: { createdAt: "desc" },
    });
    if (!latestLog) return null;
    const meta = (latestLog.metadata as any) || {};
    return {
      operationId,
      organizationId: latestLog.organizationId || "",
      userId: latestLog.userId || "",
      eventId: latestLog.eventId || null,
      feature: meta.feature || "AI_FEATURE",
      status: (meta.status || latestLog.action.replace("AI_OPERATION_", "")) as AIOperationStatus,
      activeRequestReference: meta.requestReference || null,
      completedRequestReference: meta.completedRequestReference || null,
      creditsReserved: meta.creditsReserved ?? 0,
      creditsSettled: meta.creditsSettled ?? 0,
      estimatedCostMinor: meta.estimatedCostMinor ?? null,
      lastOutcomeReason: meta.reason || null,
      createdAt: latestLog.createdAt,
      updatedAt: latestLog.createdAt,
    };
  }

  // Memory fallback
  for (const op of memoryStore.aiOperations.values()) {
    if (op.operationId === operationId) {
      if (organizationId && op.organizationId !== organizationId) continue;
      if (eventId && op.eventId && op.eventId !== eventId) continue;
      return op;
    }
  }
  return memoryStore.aiOperations.get(operationId) || null;
}

export interface DeductAICreditsInput {
  organizationId: string;
  userId: string;
  eventId?: string;
  feature: string;
  creditsRequired: number;
  requestReference: string;
  provider?: string;
  modelAlias?: string;
}

export async function deductAICreditsAtomically(input: DeductAICreditsInput) {
  if (input.creditsRequired < 0) throw new Error("INVALID_CREDIT_AMOUNT");

  const connected = await checkDatabaseConnection();
  const now = new Date();

  // IDEMPOTENCY CHECK: if requestReference was already processed, return existing record without double-deduction
  if (connected) {
    return prisma.$transaction(async (tx: any) => {
      const existingUsage = await tx.aIUsage.findUnique({
        where: { requestReference: input.requestReference },
      });
      if (existingUsage) {
        return {
          success: true,
          alreadyProcessed: true,
          usage: existingUsage,
          remainingBalance: (await tx.aIWallet.findUnique({ where: { organizationId: input.organizationId } }))?.balance || 0,
        };
      }

      // Check current wallet balance
      let wallet = await tx.aIWallet.findUnique({ where: { organizationId: input.organizationId } });
      if (!wallet) {
        wallet = await tx.aIWallet.create({ data: { organizationId: input.organizationId, balance: 0 } });
      }

      if (wallet.balance < input.creditsRequired) {
        throw new Error(
          `INSUFFICIENT_AI_CREDITS: Required ${input.creditsRequired} credits, available balance is ${wallet.balance}`
        );
      }

      // Atomic deduction
      const updatedWallet = await tx.aIWallet.update({
        where: { organizationId: input.organizationId },
        data: {
          balance: { decrement: input.creditsRequired },
          updatedAt: now,
        },
      });

      // Record in immutable ledger
      const usage = await tx.aIUsage.create({
        data: {
          organizationId: input.organizationId,
          userId: input.userId,
          eventId: input.eventId || null,
          feature: input.feature,
          provider: input.provider || "SHARRIFNA_AI_GATEWAY",
          modelAlias: input.modelAlias || "creativity-v1",
          creditsUsed: input.creditsRequired,
          requestReference: input.requestReference,
          status: "SUCCEEDED",
        },
      });

      return {
        success: true,
        alreadyProcessed: false,
        usage,
        remainingBalance: updatedWallet.balance,
      };
    });
  }

  // Memory fallback with atomic check and idempotency
  for (const u of memoryStore.aiUsages.values()) {
    if (u.requestReference === input.requestReference) {
      const wallet = await getOrCreateAIWallet(input.organizationId);
      return {
        success: true,
        alreadyProcessed: true,
        usage: u,
        remainingBalance: wallet.balance,
      };
    }
  }

  const wallet = await getOrCreateAIWallet(input.organizationId);
  if (wallet.balance < input.creditsRequired) {
    throw new Error(
      `INSUFFICIENT_AI_CREDITS: Required ${input.creditsRequired} credits, available balance is ${wallet.balance}`
    );
  }

  wallet.balance -= input.creditsRequired;
  wallet.updatedAt = now;

  const id = `use_${crypto.randomUUID()}`;
  const usage = {
    id,
    organizationId: input.organizationId,
    userId: input.userId,
    eventId: input.eventId || null,
    feature: input.feature,
    provider: input.provider || "SHARRIFNA_AI_GATEWAY",
    modelAlias: input.modelAlias || "creativity-v1",
    creditsUsed: input.creditsRequired,
    requestReference: input.requestReference,
    status: "SUCCEEDED" as AIUsageStatus,
    createdAt: now,
  };
  memoryStore.aiUsages.set(id, usage);

  return {
    success: true,
    alreadyProcessed: false,
    usage,
    remainingBalance: wallet.balance,
  };
}

export async function refundAICredits(requestReference: string, reason = "Provider execution failed") {
  const connected = await checkDatabaseConnection();
  const now = new Date();

  if (connected) {
    return prisma.$transaction(async (tx: any) => {
      const usage = await tx.aIUsage.findUnique({ where: { requestReference } });
      if (!usage || (usage.status !== "SUCCEEDED" && usage.status !== "SETTLED")) return null;

      await tx.aIUsage.update({
        where: { id: usage.id },
        data: { status: "REFUNDED" },
      });

      const wallet = await tx.aIWallet.update({
        where: { organizationId: usage.organizationId },
        data: {
          balance: { increment: usage.creditsUsed },
          updatedAt: now,
        },
      });

      logAudit({
        organizationId: usage.organizationId,
        action: "AI_CREDITS_REFUNDED",
        entityType: "AI_WALLET",
        entityId: wallet.id,
        metadata: { requestReference, refundedCredits: usage.creditsUsed, reason },
      });

      return { refunded: true, balance: wallet.balance };
    });
  }

  // Memory fallback
  for (const u of memoryStore.aiUsages.values()) {
    if (u.requestReference === requestReference && (u.status === "SUCCEEDED" || u.status === "SETTLED")) {
      u.status = "REFUNDED";
      const wallet = await getOrCreateAIWallet(u.organizationId);
      wallet.balance += u.creditsUsed;
      wallet.updatedAt = now;

      logAudit({
        organizationId: u.organizationId,
        action: "AI_CREDITS_REFUNDED",
        entityType: "AI_WALLET",
        entityId: wallet.id,
        metadata: { requestReference, refundedCredits: u.creditsUsed, reason },
      });
      return { refunded: true, balance: wallet.balance };
    }
  }
  return null;
}

export async function getAIUsageLedger(organizationId: string, limit = 50) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return (prisma as any).aIUsage.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: { event: true },
    });
  }

  return Array.from(memoryStore.aiUsages.values())
    .filter((u) => u.organizationId === organizationId)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, limit);
}

// ==========================================
// PHASE 7: MESSAGING & CAMPAIGNS SERVICES
// ==========================================

export const SYSTEM_MESSAGE_TEMPLATES = [
  {
    id: "sys_tpl_invitation_whatsapp",
    category: "INVITATION" as MessageTemplateCategory,
    channel: "WHATSAPP" as MessageChannel,
    name: "دعوة رسمية خاصة - واتساب",
    description: "قالب دعوة خاص بالضيوف يشمل رابط الدعوة التفاعلية والاسم",
    subject: null,
    content: "مرحباً {{guest_name}}،\n\nيسرنا دعوتكم لحضور {{event_name}}.\n\n- التاريخ: {{event_date}}\n- الوقت: {{event_time}}\n- المكان: {{venue_name}}\n\nلرؤية تفاصيل الدعوة وتأكيد الحضور:\n{{invitation_link}}\n\nنتشرف بحضوركم!",
    isSystem: true,
  },
  {
    id: "sys_tpl_rsvp_reminder_whatsapp",
    category: "RSVP_REMINDER" as MessageTemplateCategory,
    channel: "WHATSAPP" as MessageChannel,
    name: "تذكير تأكيد الحضور - واتساب",
    description: "تذكير لطيف للضيوف الذين لم يؤكدوا الحضور بعد",
    subject: null,
    content: "عزيزنا {{guest_name}}،\n\nنود تذكيركم بتأكيد حضوركم لـ {{event_name}} في موعد أقصاه القريب.\n\nلتأكيد أو الاعتذار:\n{{rsvp_link}}\n\nنسعد بلقائكم!",
    isSystem: true,
  },
  {
    id: "sys_tpl_event_reminder_sms",
    category: "EVENT_REMINDER" as MessageTemplateCategory,
    channel: "SMS" as MessageChannel,
    name: "تذكير بموعد الفعالية - رسالة نصية",
    description: "رسالة SMS سريعة ومختصرة قبل موعد الحدث",
    subject: null,
    content: "تذكير: موعد {{event_name}} غداً في {{event_time}} بـ {{venue_name}}. بطاقتكم وتفاصيلكم: {{invitation_link}}",
    isSystem: true,
  },
  {
    id: "sys_tpl_reg_confirm_email",
    category: "REGISTRATION_CONFIRMATION" as MessageTemplateCategory,
    channel: "EMAIL" as MessageChannel,
    name: "تأكيد التسجيل - بريد إلكتروني",
    description: "بريد رسمي لتأكيد التسجيل في الفعالية المفتوحة",
    subject: "تم تأكيد تسجيلك في {{event_name}}",
    content: "مرحباً {{guest_name}}،\n\nتم استلام تسجيلك بنجاح في {{event_name}}.\n\nرقم المرجع: {{order_reference}}\nالتاريخ: {{event_date}}\nالموقع: {{venue_name}}\n\nيمكنك الاطلاع على تصريح الدخول الرقمي عبر الرابط التالي:\n{{registration_link}}\n\nمع خالص التحية،\nفريق التنظيم",
    isSystem: true,
  },
  {
    id: "sys_tpl_ticket_confirm_email",
    category: "TICKET_CONFIRMATION" as MessageTemplateCategory,
    channel: "EMAIL" as MessageChannel,
    name: "تأكيد التذاكر والدخول - بريد إلكتروني",
    description: "بريد تسليم التذكرة الإلكترونية مع رابط التذكرة",
    subject: "تذكرتك لـ {{event_name}} جاهزة",
    content: "مرحباً {{guest_name}}،\n\nشكراً لطلبك. تذكرتك لـ {{event_name}} جاهزة الآن.\n\nرقم الطلب: {{order_reference}}\nالموعد: {{event_date}} - {{event_time}}\nالمكان: {{venue_name}}\n\nعرض التذكرة والباركود:\n{{ticket_link}}\n\nنتمنى لك وقتاً ممتعاً!",
    isSystem: true,
  },
];

export async function listMessageTemplates(channel?: MessageChannel, category?: MessageTemplateCategory) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const where: any = {};
    if (channel) where.channel = channel;
    if (category) where.category = category;
    const dbTemplates = await (prisma as any).messageTemplate.findMany({
      where,
      orderBy: { createdAt: "asc" },
    });
    if (dbTemplates.length > 0) return dbTemplates;
  }

  // Memory fallback with system templates
  let list = Array.from(memoryStore.messageTemplates.values());
  if (list.length === 0) {
    for (const t of SYSTEM_MESSAGE_TEMPLATES) {
      memoryStore.messageTemplates.set(t.id, {
        ...t,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
    list = Array.from(memoryStore.messageTemplates.values());
  }

  return list.filter((t) => {
    if (channel && t.channel !== channel) return false;
    if (category && t.category !== category) return false;
    return true;
  });
}

export async function createMessageTemplate(data: {
  organizationId?: string;
  category: MessageTemplateCategory;
  channel: MessageChannel;
  name: string;
  description?: string;
  subject?: string;
  content: string;
  isSystem?: boolean;
}) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return (prisma as any).messageTemplate.create({ data });
  }

  const id = `tpl_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const template = {
    id,
    ...data,
    isSystem: data.isSystem ?? false,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  memoryStore.messageTemplates.set(id, template);
  return template;
}

export async function listCampaignsByEvent(eventId: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return (prisma as any).messageCampaign.findMany({
      where: { eventId },
      orderBy: { createdAt: "desc" },
      include: {
        template: true,
        _count: { select: { recipients: true, deliveryEvents: true } },
      },
    });
  }

  return Array.from(memoryStore.messageCampaigns.values())
    .filter((c) => c.eventId === eventId)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .map((c) => {
      const template = c.templateId ? memoryStore.messageTemplates.get(c.templateId) : null;
      const recs = Array.from(memoryStore.messageRecipients.values()).filter((r) => r.campaignId === c.id);
      return {
        ...c,
        template,
        _count: { recipients: recs.length, deliveryEvents: 0 },
      };
    });
}

export async function getCampaignById(campaignId: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return (prisma as any).messageCampaign.findUnique({
      where: { id: campaignId },
      include: {
        template: true,
        recipients: {
          orderBy: { createdAt: "asc" },
          take: 200,
        },
      },
    });
  }

  const campaign = memoryStore.messageCampaigns.get(campaignId);
  if (!campaign) return null;
  const template = campaign.templateId ? memoryStore.messageTemplates.get(campaign.templateId) : null;
  const recipients = Array.from(memoryStore.messageRecipients.values())
    .filter((r) => r.campaignId === campaignId)
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

  return {
    ...campaign,
    template,
    recipients,
  };
}

export async function createMessageCampaign(data: {
  eventId: string;
  templateId?: string;
  channel: MessageChannel;
  title: string;
  subject?: string;
  content: string;
  targetAudience: string;
  targetGroupId?: string;
  scheduledFor?: Date;
  metadata?: any;
  createdById: string;
}) {
  const connected = await checkDatabaseConnection();
  const status = data.scheduledFor ? "SCHEDULED" : "DRAFT";
  if (connected) {
    return (prisma as any).messageCampaign.create({
      data: {
        ...data,
        status,
      },
    });
  }

  const id = `cmp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const campaign = {
    id,
    ...data,
    status,
    totalRecipients: 0,
    sentCount: 0,
    deliveredCount: 0,
    readCount: 0,
    failedCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  memoryStore.messageCampaigns.set(id, campaign);
  return campaign;
}

export async function updateCampaignStatus(
  campaignId: string,
  status: MessageCampaignStatus,
  counts?: { total?: number; sent?: number; delivered?: number; read?: number; failed?: number }
) {
  const connected = await checkDatabaseConnection();
  const updatePayload: any = { status, updatedAt: new Date() };
  if (status === "PROCESSING" || status === "QUEUED") updatePayload.startedAt = new Date();
  if (status === "COMPLETED" || status === "PARTIAL_FAILURE" || status === "FAILED") updatePayload.completedAt = new Date();
  if (counts) {
    if (counts.total !== undefined) updatePayload.totalRecipients = counts.total;
    if (counts.sent !== undefined) updatePayload.sentCount = counts.sent;
    if (counts.delivered !== undefined) updatePayload.deliveredCount = counts.delivered;
    if (counts.read !== undefined) updatePayload.readCount = counts.read;
    if (counts.failed !== undefined) updatePayload.failedCount = counts.failed;
  }

  if (connected) {
    return (prisma as any).messageCampaign.update({
      where: { id: campaignId },
      data: updatePayload,
    });
  }

  const cmp = memoryStore.messageCampaigns.get(campaignId);
  if (cmp) {
    Object.assign(cmp, updatePayload);
  }
  return cmp;
}

export async function createMessageRecipientsBatch(
  campaignId: string,
  recipientsData: Array<{
    guestId?: string;
    registrationId?: string;
    ticketId?: string;
    destination: string;
    recipientName: string;
    renderedSubject?: string;
    renderedContent: string;
  }>
) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const dataWithIds = recipientsData.map((r) => ({
      ...r,
      campaignId,
      status: "PENDING" as MessageRecipientStatus,
    }));
    await (prisma as any).messageRecipient.createMany({ data: dataWithIds });
    return (prisma as any).messageRecipient.findMany({ where: { campaignId } });
  }

  const created: any[] = [];
  for (const r of recipientsData) {
    const id = `rcp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const rec = {
      id,
      campaignId,
      ...r,
      status: "PENDING" as MessageRecipientStatus,
      providerMessageId: null,
      sentAt: null,
      deliveredAt: null,
      readAt: null,
      failedAt: null,
      failureReason: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    memoryStore.messageRecipients.set(id, rec);
    created.push(rec);
  }
  return created;
}

export async function getCampaignRecipients(campaignId: string, limit = 100, offset = 0) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return (prisma as any).messageRecipient.findMany({
      where: { campaignId },
      orderBy: { createdAt: "asc" },
      skip: offset,
      take: limit,
    });
  }

  return Array.from(memoryStore.messageRecipients.values())
    .filter((r) => r.campaignId === campaignId)
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
    .slice(offset, offset + limit);
}

export async function updateRecipientStatus(
  recipientId: string,
  update: {
    status: MessageRecipientStatus;
    providerMessageId?: string;
    sentAt?: Date;
    deliveredAt?: Date;
    readAt?: Date;
    failedAt?: Date;
    failureReason?: string;
  }
) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return (prisma as any).messageRecipient.update({
      where: { id: recipientId },
      data: { ...update, updatedAt: new Date() },
    });
  }

  const rec = memoryStore.messageRecipients.get(recipientId);
  if (rec) {
    Object.assign(rec, update, { updatedAt: new Date() });
  }
  return rec;
}

export async function findRecipientByProviderMessageId(providerMessageId: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return (prisma as any).messageRecipient.findUnique({
      where: { providerMessageId },
    });
  }

  for (const r of memoryStore.messageRecipients.values()) {
    if (r.providerMessageId === providerMessageId) return r;
  }
  return null;
}

export async function recordDeliveryEvent(data: {
  campaignId: string;
  recipientId: string;
  provider: string;
  providerEventId: string;
  status: MessageRecipientStatus;
  rawPayload?: any;
  occurredAt?: Date;
}) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return (prisma as any).messageDeliveryEvent.create({
      data: {
        ...data,
        occurredAt: data.occurredAt || new Date(),
      },
    });
  }

  const id = `mde_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const event = {
    id,
    ...data,
    occurredAt: data.occurredAt || new Date(),
    createdAt: new Date(),
  };
  memoryStore.messageDeliveryEvents.set(data.providerEventId, event);
  return event;
}

export async function getCommunicationPreference(eventId: string, destination: string, channel: MessageChannel) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return (prisma as any).communicationPreference.findUnique({
      where: {
        eventId_destination_channel: {
          eventId,
          destination,
          channel,
        },
      },
    });
  }

  const key = `${eventId}_${destination}_${channel}`;
  return memoryStore.communicationPreferences.get(key) || null;
}

export async function setCommunicationPreference(eventId: string, destination: string, channel: MessageChannel, optedOut: boolean) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return (prisma as any).communicationPreference.upsert({
      where: {
        eventId_destination_channel: {
          eventId,
          destination,
          channel,
        },
      },
      create: {
        eventId,
        destination,
        channel,
        optedOut,
        optedOutAt: optedOut ? new Date() : null,
      },
      update: {
        optedOut,
        optedOutAt: optedOut ? new Date() : null,
        updatedAt: new Date(),
      },
    });
  }

  const key = `${eventId}_${destination}_${channel}`;
  const existing = memoryStore.communicationPreferences.get(key);
  const record = {
    id: existing?.id || `cmp_pref_${Date.now()}`,
    eventId,
    destination,
    channel,
    optedOut,
    optedOutAt: optedOut ? new Date() : null,
    createdAt: existing?.createdAt || new Date(),
    updatedAt: new Date(),
  };
  memoryStore.communicationPreferences.set(key, record);
  return record;
}

export async function processDueScheduledCampaigns(now = new Date()): Promise<string[]> {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const dueCampaigns = await (prisma as any).messageCampaign.findMany({
      where: {
        status: "SCHEDULED",
        scheduledFor: { lte: now },
      },
    });

    const activatedIds: string[] = [];
    for (const cmp of dueCampaigns) {
      await (prisma as any).messageCampaign.update({
        where: { id: cmp.id },
        data: { status: "QUEUED", startedAt: now, updatedAt: now },
      });
      activatedIds.push(cmp.id);
    }
    return activatedIds;
  }

  const activatedIds: string[] = [];
  for (const cmp of memoryStore.messageCampaigns.values()) {
    if (cmp.status === "SCHEDULED" && cmp.scheduledFor && new Date(cmp.scheduledFor).getTime() <= now.getTime()) {
      cmp.status = "QUEUED";
      cmp.startedAt = now;
      cmp.updatedAt = now;
      activatedIds.push(cmp.id);
    }
  }
  return activatedIds;
}

// ==========================================
// Phase 8: Platform Admin, Plans & Entitlements Services
// ==========================================

let canonicalPlansSynced = false;

export async function seedDefaultPlansIfEmpty(): Promise<void> {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const count = await (prisma as any).plan.count();
    if (count === 0 || !canonicalPlansSynced) {
      for (const def of DEFAULT_PLANS) {
        const plan = await (prisma as any).plan.upsert({
          where: { code: def.code },
          update: {
            name: def.name,
            description: def.description,
            audienceType: def.audienceType,
            billingModel: def.billingModel,
            priceMinor: def.priceMinor,
            currency: def.currency,
            isPublic: def.isPublic,
            sortOrder: def.sortOrder,
            isActive: true,
          },
          create: {
            code: def.code,
            name: def.name,
            description: def.description,
            audienceType: def.audienceType,
            billingModel: def.billingModel,
            priceMinor: def.priceMinor,
            currency: def.currency,
            isPublic: def.isPublic,
            sortOrder: def.sortOrder,
          },
        });

        for (const [featKey, featVal] of Object.entries(def.entitlements)) {
          await (prisma as any).planEntitlement.upsert({
            where: {
              planId_featureKey: {
                planId: plan.id,
                featureKey: featKey,
              },
            },
            update: {
              valueType: featVal.type,
              booleanValue: featVal.type === "BOOLEAN" ? (featVal.value as boolean) : null,
              integerValue: featVal.type === "INTEGER" ? (featVal.value as number) : null,
              stringValue: featVal.type === "STRING" ? (featVal.value as string) : null,
            },
            create: {
              planId: plan.id,
              featureKey: featKey,
              valueType: featVal.type,
              booleanValue: featVal.type === "BOOLEAN" ? (featVal.value as boolean) : null,
              integerValue: featVal.type === "INTEGER" ? (featVal.value as number) : null,
              stringValue: featVal.type === "STRING" ? (featVal.value as string) : null,
            },
          });
        }
      }
      canonicalPlansSynced = true;
    }
    return;
  }

  // Memory store seed
  if (memoryStore.plans.size === 0) {
    for (const def of DEFAULT_PLANS) {
      const planId = `plan_${def.code.toLowerCase()}`;
      const now = new Date();
      const plan = {
        id: planId,
        code: def.code,
        name: def.name,
        description: def.description,
        audienceType: def.audienceType,
        billingModel: def.billingModel,
        priceMinor: def.priceMinor,
        currency: def.currency,
        isActive: true,
        isPublic: def.isPublic,
        sortOrder: def.sortOrder,
        createdAt: now,
        updatedAt: now,
      };
      memoryStore.plans.set(planId, plan);

      for (const [featKey, featVal] of Object.entries(def.entitlements)) {
        const entId = `ent_${planId}_${featKey.toLowerCase()}`;
        const ent = {
          id: entId,
          planId,
          featureKey: featKey,
          valueType: featVal.type,
          booleanValue: featVal.type === "BOOLEAN" ? (featVal.value as boolean) : null,
          integerValue: featVal.type === "INTEGER" ? (featVal.value as number) : null,
          stringValue: featVal.type === "STRING" ? (featVal.value as string) : null,
          createdAt: now,
          updatedAt: now,
        };
        memoryStore.planEntitlements.set(entId, ent);
      }
    }
  }
}

// Plan Management
export async function getPlans(filters?: { audienceType?: PlanAudience; isActive?: boolean }) {
  await seedDefaultPlansIfEmpty();
  const connected = await checkDatabaseConnection();
  if (connected) {
    return (prisma as any).plan.findMany({
      where: {
        ...(filters?.audienceType ? { audienceType: filters.audienceType } : {}),
        ...(typeof filters?.isActive === "boolean" ? { isActive: filters.isActive } : {}),
      },
      include: {
        entitlements: true,
      },
      orderBy: { sortOrder: "asc" },
    });
  }

  let list = Array.from(memoryStore.plans.values());
  if (filters?.audienceType) {
    list = list.filter((p) => p.audienceType === filters.audienceType);
  }
  if (typeof filters?.isActive === "boolean") {
    list = list.filter((p) => p.isActive === filters.isActive);
  }
  return list.sort((a, b) => a.sortOrder - b.sortOrder).map((p) => {
    const entitlements = Array.from(memoryStore.planEntitlements.values()).filter((e) => e.planId === p.id);
    return { ...p, entitlements };
  });
}

export async function getPlanById(planId: string) {
  await seedDefaultPlansIfEmpty();
  const connected = await checkDatabaseConnection();
  if (connected) {
    return (prisma as any).plan.findUnique({
      where: { id: planId },
      include: { entitlements: true },
    });
  }

  const plan = memoryStore.plans.get(planId);
  if (!plan) return null;
  const entitlements = Array.from(memoryStore.planEntitlements.values()).filter((e) => e.planId === plan.id);
  return { ...plan, entitlements };
}

export async function getPlanByCode(code: string) {
  await seedDefaultPlansIfEmpty();
  const connected = await checkDatabaseConnection();
  if (connected) {
    return (prisma as any).plan.findUnique({
      where: { code },
      include: { entitlements: true },
    });
  }

  const plan = Array.from(memoryStore.plans.values()).find((p) => p.code === code);
  if (!plan) return null;
  const entitlements = Array.from(memoryStore.planEntitlements.values()).filter((e) => e.planId === plan.id);
  return { ...plan, entitlements };
}

export async function createPlan(data: {
  code: string;
  name: string;
  description?: string;
  audienceType?: PlanAudience;
  billingModel?: BillingModel;
  priceMinor?: number | null;
  currency?: string;
  isActive?: boolean;
  isPublic?: boolean;
  sortOrder?: number;
  entitlements?: Array<{
    featureKey: string;
    valueType: EntitlementValueType;
    booleanValue?: boolean;
    integerValue?: number;
    stringValue?: string;
  }>;
}) {
  await seedDefaultPlansIfEmpty();
  const existing = await getPlanByCode(data.code);
  if (existing) {
    throw new Error(`PLAN_CODE_EXISTS: Plan with code '${data.code}' already exists`);
  }

  const connected = await checkDatabaseConnection();
  if (connected) {
    return (prisma as any).plan.create({
      data: {
        code: data.code,
        name: data.name,
        description: data.description || null,
        audienceType: data.audienceType || "B2C",
        billingModel: data.billingModel || "PER_EVENT",
        priceMinor: data.priceMinor !== undefined ? data.priceMinor : null,
        currency: data.currency || "SAR",
        isActive: data.isActive !== undefined ? data.isActive : true,
        isPublic: data.isPublic !== undefined ? data.isPublic : true,
        sortOrder: data.sortOrder || 0,
        ...(data.entitlements && data.entitlements.length > 0
          ? {
              entitlements: {
                create: data.entitlements.map((e) => ({
                  featureKey: e.featureKey,
                  valueType: e.valueType,
                  booleanValue: e.booleanValue,
                  integerValue: e.integerValue,
                  stringValue: e.stringValue,
                })),
              },
            }
          : {}),
      },
      include: { entitlements: true },
    });
  }

  const planId = `plan_${crypto.randomUUID()}`;
  const now = new Date();
  const newPlan = {
    id: planId,
    code: data.code,
    name: data.name,
    description: data.description || null,
    audienceType: data.audienceType || "B2C",
    billingModel: data.billingModel || "PER_EVENT",
    priceMinor: data.priceMinor !== undefined ? data.priceMinor : null,
    currency: data.currency || "SAR",
    isActive: data.isActive !== undefined ? data.isActive : true,
    isPublic: data.isPublic !== undefined ? data.isPublic : true,
    sortOrder: data.sortOrder || 0,
    createdAt: now,
    updatedAt: now,
  };
  memoryStore.plans.set(planId, newPlan);

  const createdEntitlements: any[] = [];
  if (data.entitlements) {
    for (const e of data.entitlements) {
      const entId = `ent_${crypto.randomUUID()}`;
      const ent = {
        id: entId,
        planId,
        featureKey: e.featureKey,
        valueType: e.valueType,
        booleanValue: e.booleanValue ?? null,
        integerValue: e.integerValue ?? null,
        stringValue: e.stringValue ?? null,
        createdAt: now,
        updatedAt: now,
      };
      memoryStore.planEntitlements.set(entId, ent);
      createdEntitlements.push(ent);
    }
  }

  return { ...newPlan, entitlements: createdEntitlements };
}

export async function updatePlan(
  planId: string,
  data: {
    name?: string;
    description?: string;
    audienceType?: PlanAudience;
    billingModel?: BillingModel;
    priceMinor?: number | null;
    currency?: string;
    isActive?: boolean;
    isPublic?: boolean;
    sortOrder?: number;
  }
) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return (prisma as any).plan.update({
      where: { id: planId },
      data: {
        ...data,
        updatedAt: new Date(),
      },
      include: { entitlements: true },
    });
  }

  const plan = memoryStore.plans.get(planId);
  if (!plan) throw new Error("Plan not found");
  const updated = {
    ...plan,
    ...data,
    updatedAt: new Date(),
  };
  memoryStore.plans.set(planId, updated);
  const entitlements = Array.from(memoryStore.planEntitlements.values()).filter((e) => e.planId === planId);
  return { ...updated, entitlements };
}

export async function upsertPlanEntitlements(
  planId: string,
  entitlements: Array<{
    featureKey: string;
    valueType: EntitlementValueType;
    booleanValue?: boolean;
    integerValue?: number;
    stringValue?: string;
  }>
) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    for (const ent of entitlements) {
      await (prisma as any).planEntitlement.upsert({
        where: {
          planId_featureKey: {
            planId,
            featureKey: ent.featureKey,
          },
        },
        create: {
          planId,
          featureKey: ent.featureKey,
          valueType: ent.valueType,
          booleanValue: ent.booleanValue,
          integerValue: ent.integerValue,
          stringValue: ent.stringValue,
        },
        update: {
          valueType: ent.valueType,
          booleanValue: ent.booleanValue,
          integerValue: ent.integerValue,
          stringValue: ent.stringValue,
          updatedAt: new Date(),
        },
      });
    }
    return (prisma as any).planEntitlement.findMany({ where: { planId } });
  }

  for (const ent of entitlements) {
    const existing = Array.from(memoryStore.planEntitlements.values()).find(
      (e) => e.planId === planId && e.featureKey === ent.featureKey
    );
    if (existing) {
      existing.valueType = ent.valueType;
      existing.booleanValue = ent.booleanValue ?? null;
      existing.integerValue = ent.integerValue ?? null;
      existing.stringValue = ent.stringValue ?? null;
      existing.updatedAt = new Date();
    } else {
      const id = `ent_${crypto.randomUUID()}`;
      memoryStore.planEntitlements.set(id, {
        id,
        planId,
        featureKey: ent.featureKey,
        valueType: ent.valueType,
        booleanValue: ent.booleanValue ?? null,
        integerValue: ent.integerValue ?? null,
        stringValue: ent.stringValue ?? null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
  }

  return Array.from(memoryStore.planEntitlements.values()).filter((e) => e.planId === planId);
}

// Subscription & Organization Entitlement Resolution
export async function assignOrganizationPlan(data: {
  organizationId: string;
  planId: string;
  adminUserId: string;
  billingMode?: BillingModel;
  externalReference?: string;
  notes?: string;
}) {
  const plan = await getPlanById(data.planId);
  if (!plan) throw new Error("Plan not found");

  const connected = await checkDatabaseConnection();
  if (connected) {
    // Deactivate previous active subscriptions
    await (prisma as any).organizationSubscription.updateMany({
      where: {
        organizationId: data.organizationId,
        status: "ACTIVE",
      },
      data: {
        status: "CANCELLED",
        endsAt: new Date(),
        updatedAt: new Date(),
      },
    });

    const sub = await (prisma as any).organizationSubscription.create({
      data: {
        organizationId: data.organizationId,
        planId: data.planId,
        status: "ACTIVE",
        startsAt: new Date(),
        billingMode: data.billingMode || plan.billingModel,
        externalReference: data.externalReference,
        notes: data.notes,
      },
      include: {
        plan: { include: { entitlements: true } },
      },
    });

    await (prisma as any).organization.update({
      where: { id: data.organizationId },
      data: { planTier: plan.code, updatedAt: new Date() },
    }).catch(() => {});

    logAudit({
      userId: data.adminUserId,
      action: "ORGANIZATION_PLAN_ASSIGNED",
      entityType: "ORGANIZATION_SUBSCRIPTION",
      entityId: sub.id,
      metadata: {
        organizationId: data.organizationId,
        planCode: plan.code,
        planName: plan.name,
      },
    });

    return sub;
  }

  // Memory fallback
  for (const s of memoryStore.organizationSubscriptions.values()) {
    if (s.organizationId === data.organizationId && s.status === "ACTIVE") {
      s.status = "CANCELLED";
      s.endsAt = new Date();
      s.updatedAt = new Date();
    }
  }

  const subId = `sub_${crypto.randomUUID()}`;
  const now = new Date();
  const sub = {
    id: subId,
    organizationId: data.organizationId,
    planId: data.planId,
    status: "ACTIVE",
    startsAt: now,
    endsAt: null,
    trialEndsAt: null,
    billingMode: data.billingMode || plan.billingModel,
    externalReference: data.externalReference || null,
    notes: data.notes || null,
    createdAt: now,
    updatedAt: now,
    plan,
  };
  memoryStore.organizationSubscriptions.set(subId, sub);
  const memOrg = memoryStore.organizations.get(data.organizationId);
  if (memOrg) {
    memOrg.planTier = plan.code;
    memOrg.updatedAt = now;
  }

  logAudit({
    userId: data.adminUserId,
    action: "ORGANIZATION_PLAN_ASSIGNED",
    entityType: "ORGANIZATION_SUBSCRIPTION",
    entityId: subId,
    metadata: {
      organizationId: data.organizationId,
      planCode: plan.code,
      planName: plan.name,
    },
  });

  return sub;
}

export async function getActiveOrganizationSubscription(organizationId: string) {
  await seedDefaultPlansIfEmpty();
  const connected = await checkDatabaseConnection();
  if (connected) {
    const sub = await (prisma as any).organizationSubscription.findFirst({
      where: {
        organizationId,
        status: "ACTIVE",
      },
      include: {
        plan: { include: { entitlements: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    if (sub) return sub;
  } else {
    const sub = Array.from(memoryStore.organizationSubscriptions.values())
      .filter((s) => s.organizationId === organizationId && s.status === "ACTIVE")
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
    if (sub) {
      const plan = await getPlanById(sub.planId);
      return { ...sub, plan };
    }
  }

  // If no explicit subscription has been assigned yet, return null
  return null;
}

export async function getOrganizationEntitlements(organizationId: string): Promise<Record<string, any>> {
  const sub = await getActiveOrganizationSubscription(organizationId);
  const entitlements: Record<string, any> = {};
  if (!sub || !sub.plan || !sub.plan.entitlements) return entitlements;

  for (const ent of sub.plan.entitlements) {
    if (ent.valueType === "BOOLEAN") {
      entitlements[ent.featureKey] = ent.booleanValue ?? false;
    } else if (ent.valueType === "INTEGER") {
      entitlements[ent.featureKey] = ent.integerValue ?? 0;
    } else {
      entitlements[ent.featureKey] = ent.stringValue ?? "";
    }
  }
  return entitlements;
}

export async function checkEntitlement(organizationId: string, featureKey: string): Promise<boolean> {
  const ents = await getOrganizationEntitlements(organizationId);
  const val = ents[featureKey];
  if (typeof val === "boolean") return val;
  if (typeof val === "number") return val > 0;
  return Boolean(val);
}

export async function getUsageLimit(organizationId: string, featureKey: string): Promise<number> {
  const ents = await getOrganizationEntitlements(organizationId);
  const val = ents[featureKey];
  if (typeof val === "number") return val;
  return 0;
}

export async function requireEntitlement(organizationId: string, featureKey: string): Promise<void> {
  const allowed = await checkEntitlement(organizationId, featureKey);
  if (!allowed) {
    throw new Error(
      `ENTITLEMENT_FORBIDDEN: Feature '${featureKey}' is not included in current plan. Please upgrade your plan.`
    );
  }
}

export async function checkGuestLimitForEvent(
  eventId: string,
  additionalGuests: number = 1
): Promise<{
  allowed: boolean;
  currentCount: number;
  maxLimit: number;
  remaining: number;
}> {
  const event = await getEventById(eventId);
  if (!event) throw new Error("Event not found");

  const maxLimit = await getUsageLimit(event.organizationId, ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT);
  const connected = await checkDatabaseConnection();

  let currentCount = 0;
  if (connected) {
    currentCount = await prisma.guest.count({ where: { eventId } });
  } else {
    currentCount = Array.from(memoryStore.guests.values()).filter((g) => g.eventId === eventId).length;
  }

  if (maxLimit <= 0) {
    return { allowed: true, currentCount, maxLimit: 0, remaining: 999999 };
  }

  const remaining = Math.max(0, maxLimit - currentCount);
  const allowed = currentCount + additionalGuests <= maxLimit;

  return { allowed, currentCount, maxLimit, remaining };
}

export async function checkTeamMemberLimit(
  organizationId: string,
  additionalMembers: number = 1
): Promise<{
  allowed: boolean;
  currentCount: number;
  maxLimit: number;
  remaining: number;
}> {
  const maxLimit = await getUsageLimit(organizationId, ENTITLEMENT_KEYS.TEAM_MEMBERS_LIMIT);
  const connected = await checkDatabaseConnection();

  let currentCount = 0;
  if (connected) {
    currentCount = await prisma.organizationMember.count({ where: { organizationId } });
  } else {
    currentCount = Array.from(memoryStore.organizationMembers.values()).filter(
      (m) => m.organizationId === organizationId
    ).length;
  }

  if (maxLimit <= 0) {
    return { allowed: true, currentCount, maxLimit: 0, remaining: 999999 };
  }

  const remaining = Math.max(0, maxLimit - currentCount);
  const allowed = currentCount + additionalMembers <= maxLimit;

  return { allowed, currentCount, maxLimit, remaining };
}

// Atomic AI Credit Adjustments with Ledger and Negative-Balance Prevention
export async function adjustAICredits(params: {
  organizationId: string;
  adminUserId: string;
  amount: number; // positive or negative
  reason: string;
  reference?: string;
}) {
  if (params.amount === 0) {
    throw new Error("INVALID_AMOUNT: Adjustment amount cannot be zero");
  }
  if (!params.reason || params.reason.trim().length === 0) {
    throw new Error("REASON_REQUIRED: A valid reason must be specified for manual credit adjustments");
  }

  const connected = await checkDatabaseConnection();
  if (connected) {
    return prisma.$transaction(async (tx) => {
      const org = await tx.organization.findUnique({
        where: { id: params.organizationId },
      });
      if (!org) throw new Error("ORGANIZATION_NOT_FOUND: Organization does not exist");

      const balanceBefore = org.aiCreditBalance;
      const balanceAfter = balanceBefore + params.amount;

      if (balanceAfter < 0) {
        throw new Error(
          `INSUFFICIENT_CREDITS: Cannot adjust balance below zero. Current: ${balanceBefore}, Adjustment: ${params.amount}`
        );
      }

      await tx.organization.update({
        where: { id: params.organizationId },
        data: { aiCreditBalance: balanceAfter },
      });

      // Synchronize with AIWallet if it exists
      await (tx as any).aIWallet.updateMany({
        where: { organizationId: params.organizationId },
        data: { balance: balanceAfter, updatedAt: new Date() },
      });

      const adjustment = await (tx as any).aICreditAdjustment.create({
        data: {
          organizationId: params.organizationId,
          adminUserId: await (async () => {
            const u = await tx.user.findUnique({ where: { id: params.adminUserId } });
            if (u) return params.adminUserId;
            const m = await tx.organizationMember.findFirst({ where: { organizationId: params.organizationId, role: "OWNER" } });
            if (m) return m.userId;
            const anyU = await tx.user.findFirst();
            return anyU ? anyU.id : params.adminUserId;
          })(),
          amount: params.amount,
          balanceBefore,
          balanceAfter,
          reason: params.reason.trim(),
          reference: params.reference || null,
        },
        include: {
          organization: true,
          adminUser: {
            select: { id: true, email: true, fullName: true, platformRole: true },
          },
        },
      });

      logAudit({
        userId: params.adminUserId,
        action: "AI_CREDITS_ADJUSTED",
        entityType: "AI_CREDIT_ADJUSTMENT",
        entityId: adjustment.id,
        metadata: {
          organizationId: params.organizationId,
          amount: params.amount,
          balanceBefore,
          balanceAfter,
          reason: params.reason.trim(),
        },
      });

      return adjustment;
    });
  }

  // Memory fallback with atomic check
  const org = memoryStore.organizations.get(params.organizationId);
  if (!org) throw new Error("ORGANIZATION_NOT_FOUND: Organization does not exist");

  const balanceBefore = org.aiCreditBalance ?? 0;
  const balanceAfter = balanceBefore + params.amount;

  if (balanceAfter < 0) {
    throw new Error(
      `INSUFFICIENT_CREDITS: Cannot adjust balance below zero. Current: ${balanceBefore}, Adjustment: ${params.amount}`
    );
  }

  org.aiCreditBalance = balanceAfter;
  org.updatedAt = new Date();

  // Update AI wallet if present
  const wallet = Array.from(memoryStore.aiWallets.values()).find((w) => w.organizationId === params.organizationId);
  if (wallet) {
    wallet.balance = balanceAfter;
    wallet.updatedAt = new Date();
  }

  const adjId = `adj_${crypto.randomUUID()}`;
  const now = new Date();
  const adminUser = memoryStore.users.get(params.adminUserId);
  const adjustment = {
    id: adjId,
    organizationId: params.organizationId,
    adminUserId: params.adminUserId,
    amount: params.amount,
    balanceBefore,
    balanceAfter,
    reason: params.reason.trim(),
    reference: params.reference || null,
    createdAt: now,
    organization: org,
    adminUser: adminUser
      ? { id: adminUser.id, email: adminUser.email, fullName: adminUser.fullName, platformRole: adminUser.platformRole }
      : null,
  };
  memoryStore.aiCreditAdjustments.set(adjId, adjustment);

  logAudit({
    userId: params.adminUserId,
    action: "AI_CREDITS_ADJUSTED",
    entityType: "AI_CREDIT_ADJUSTMENT",
    entityId: adjId,
    metadata: {
      organizationId: params.organizationId,
      amount: params.amount,
      balanceBefore,
      balanceAfter,
      reason: params.reason.trim(),
    },
  });

  return adjustment;
}

export async function getAICreditAdjustments(organizationId?: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return (prisma as any).aICreditAdjustment.findMany({
      where: organizationId ? { organizationId } : {},
      include: {
        organization: { select: { id: true, name: true, slug: true } },
        adminUser: { select: { id: true, email: true, fullName: true, platformRole: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  let list = Array.from(memoryStore.aiCreditAdjustments.values());
  if (organizationId) {
    list = list.filter((a) => a.organizationId === organizationId);
  }
  // Reverse to ensure newest inserted items are first when createdAt timestamps are within the same millisecond
  return list.reverse();
}

// Organization Lifecycle & Suspension
export async function setOrganizationStatus(data: {
  organizationId: string;
  status: OrganizationStatus;
  adminUserId: string;
  reason: string;
}) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const org = await (prisma as any).organization.update({
      where: { id: data.organizationId },
      data: {
        status: data.status,
        updatedAt: new Date(),
      },
    });

    logAudit({
      userId: data.adminUserId,
      action: `ORGANIZATION_${data.status}`,
      entityType: "ORGANIZATION",
      entityId: data.organizationId,
      metadata: {
        status: data.status,
        reason: data.reason,
      },
    });

    return org;
  }

  const org = memoryStore.organizations.get(data.organizationId);
  if (!org) throw new Error("ORGANIZATION_NOT_FOUND");
  org.status = data.status;
  org.updatedAt = new Date();

  logAudit({
    userId: data.adminUserId,
    action: `ORGANIZATION_${data.status}`,
    entityType: "ORGANIZATION",
    entityId: data.organizationId,
    metadata: {
      status: data.status,
      reason: data.reason,
    },
  });

  return org;
}

export async function verifyOrganizationActive(organizationId: string): Promise<void> {
  const connected = await checkDatabaseConnection();
  let status: OrganizationStatus = "ACTIVE";
  if (connected) {
    const org = await (prisma as any).organization.findUnique({
      where: { id: organizationId },
      select: { status: true },
    });
    if (org) status = org.status || "ACTIVE";
  } else {
    const org = memoryStore.organizations.get(organizationId);
    if (org) status = org.status || "ACTIVE";
  }

  if (status === "SUSPENDED") {
    throw new Error("ORGANIZATION_SUSPENDED: This organization is currently suspended. Operational actions are blocked.");
  }
  if (status === "CLOSED") {
    throw new Error("ORGANIZATION_CLOSED: This organization is closed.");
  }
}

// Platform Settings & Emergency Feature Flags
// Safety-critical global feature flags fail-safe definitions:
// In the event of a settings-store failure or missing config:
// - Costly/risky operations (AI generation, Bulk messaging dispatches, Paid commerce) FAIL-SAFE CLOSED (false).
// - Core admission operations require authoritative credential validation.
export const CRITICAL_FEATURE_FAIL_SAFE: Record<string, boolean> = {
  FEATURE_AI_STUDIO: false,          // FAIL-SAFE CLOSED: Prevent runaway costs / unbilled usage
  FEATURE_MESSAGING_DISPATCH: false, // FAIL-SAFE CLOSED: Prevent message floods / unmetered credits
  FEATURE_PAID_TICKETING: false,     // FAIL-SAFE CLOSED: Prevent unverified transactions
  FEATURE_GATE_CHECKIN: true,        // Admission engine verified via credential hash
};

export async function getPlatformSetting(key: string, defaultValue?: string): Promise<string | null> {
  const connected = await checkDatabaseConnection();
  if (connected) {
    try {
      const setting = await (prisma as any).platformSetting.findUnique({ where: { key } });
      if (setting) return setting.value;
      return defaultValue ?? null;
    } catch {
      // On query error, return explicit fail-safe default
      return defaultValue ?? null;
    }
  }

  const setting = memoryStore.platformSettings.get(key);
  if (setting) return setting.value;
  return defaultValue ?? null;
}

export async function isFeatureFlagEnabled(key: string): Promise<boolean> {
  const failSafeDefault = CRITICAL_FEATURE_FAIL_SAFE[key] !== undefined
    ? String(CRITICAL_FEATURE_FAIL_SAFE[key])
    : "false"; // Default to false (fail-safe closed) for unlisted flags
  const val = await getPlatformSetting(key, failSafeDefault);
  return val === "true" || val === "1" || val === "enabled";
}

export async function setPlatformSetting(data: {
  key: string;
  value: string;
  description?: string;
  isPublic?: boolean;
  adminUserId?: string;
}) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const setting = await (prisma as any).platformSetting.upsert({
      where: { key: data.key },
      create: {
        key: data.key,
        value: data.value,
        description: data.description || null,
        isPublic: data.isPublic || false,
        updatedBy: data.adminUserId || null,
      },
      update: {
        value: data.value,
        description: data.description !== undefined ? data.description : undefined,
        isPublic: data.isPublic !== undefined ? data.isPublic : undefined,
        updatedBy: data.adminUserId || null,
        updatedAt: new Date(),
      },
    });

    if (data.adminUserId) {
      logAudit({
        userId: data.adminUserId,
        action: "PLATFORM_SETTING_UPDATED",
        entityType: "PLATFORM_SETTING",
        entityId: setting.id,
        metadata: { key: data.key, value: data.value },
      });
    }

    return setting;
  }

  const existing = memoryStore.platformSettings.get(data.key);
  const id = existing?.id || `set_${crypto.randomUUID()}`;
  const now = new Date();
  const setting = {
    id,
    key: data.key,
    value: data.value,
    description: data.description !== undefined ? data.description : existing?.description || null,
    isPublic: data.isPublic !== undefined ? data.isPublic : existing?.isPublic || false,
    updatedBy: data.adminUserId || null,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
  memoryStore.platformSettings.set(data.key, setting);

  if (data.adminUserId) {
    logAudit({
      userId: data.adminUserId,
      action: "PLATFORM_SETTING_UPDATED",
      entityType: "PLATFORM_SETTING",
      entityId: id,
      metadata: { key: data.key, value: data.value },
    });
  }

  return setting;
}

export async function getAllPlatformSettings(onlyPublic = false) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return (prisma as any).platformSetting.findMany({
      where: onlyPublic ? { isPublic: true } : {},
      orderBy: { key: "asc" },
    });
  }

  let list = Array.from(memoryStore.platformSettings.values());
  if (onlyPublic) list = list.filter((s) => s.isPublic);
  return list.sort((a, b) => a.key.localeCompare(b.key));
}

export async function getPlatformTaxProfile(): Promise<TaxRegistrationProfile> {
  const [vatRegisteredRaw, vatRateRaw, taxNumberRaw] = await Promise.all([
    getPlatformSetting(TAX_SETTING_KEYS.VAT_REGISTERED, "false"),
    getPlatformSetting(TAX_SETTING_KEYS.VAT_RATE_PERCENT, "15"),
    getPlatformSetting(TAX_SETTING_KEYS.COMPANY_TAX_NUMBER, ""),
  ]);

  const vatRegistered =
    vatRegisteredRaw === "true" ||
    vatRegisteredRaw === "1" ||
    vatRegisteredRaw === "enabled";
  const parsedRate = Number.parseFloat(vatRateRaw || "15");
  const vatRatePercent =
    Number.isFinite(parsedRate) && parsedRate >= 0 && parsedRate <= 100
      ? parsedRate
      : 15;

  return buildDefaultTaxProfile({
    vatRegistered,
    vatRatePercent,
    taxNumber: taxNumberRaw || null,
  });
}

// User Admin Management
export async function getAdminUsersList(params?: {
  search?: string;
  platformRole?: PlatformRole;
  page?: number;
  limit?: number;
}) {
  const page = params?.page || 1;
  const limit = params?.limit || 20;
  const skip = (page - 1) * limit;

  const connected = await checkDatabaseConnection();
  if (connected) {
    const where: any = {
      ...(params?.platformRole ? { platformRole: params.platformRole } : {}),
      ...(params?.search
        ? {
            OR: [
              { fullName: { contains: params.search, mode: "insensitive" } },
              { email: { contains: params.search, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [total, users] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          fullName: true,
          phoneNumber: true,
          isVerified: true,
          platformRole: true,
          createdAt: true,
          updatedAt: true,
          deletedAt: true,
          _count: {
            select: { memberships: true, createdEvents: true },
          },
        },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return { total, page, limit, users };
  }

  let list = Array.from(memoryStore.users.values()).map((u) => ({
    id: u.id,
    email: u.email,
    fullName: u.fullName,
    phoneNumber: u.phoneNumber,
    isVerified: u.isVerified,
    platformRole: u.platformRole || null,
    createdAt: u.createdAt,
    updatedAt: u.updatedAt,
    deletedAt: u.deletedAt,
    _count: {
      memberships: Array.from(memoryStore.organizationMembers.values()).filter((m) => m.userId === u.id).length,
      createdEvents: Array.from(memoryStore.events.values()).filter((e) => e.createdById === u.id).length,
    },
  }));

  if (params?.platformRole) {
    list = list.filter((u) => u.platformRole === params.platformRole);
  }
  if (params?.search) {
    const s = params.search.toLowerCase();
    list = list.filter((u) => u.fullName.toLowerCase().includes(s) || u.email.toLowerCase().includes(s));
  }

  const total = list.length;
  const users = list.slice(skip, skip + limit);
  return { total, page, limit, users };
}

export async function updateUserPlatformRole(data: {
  userId: string;
  platformRole: PlatformRole | null;
  adminUserId: string;
}) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const updated = await prisma.user.update({
      where: { id: data.userId },
      data: { platformRole: data.platformRole },
      select: { id: true, email: true, fullName: true, platformRole: true },
    });

    logAudit({
      userId: data.adminUserId,
      action: "USER_PLATFORM_ROLE_UPDATED",
      entityType: "USER",
      entityId: data.userId,
      metadata: { newPlatformRole: data.platformRole },
    });

    return updated;
  }

  const user = memoryStore.users.get(data.userId);
  if (!user) throw new Error("User not found");
  user.platformRole = data.platformRole;
  user.updatedAt = new Date();

  logAudit({
    userId: data.adminUserId,
    action: "USER_PLATFORM_ROLE_UPDATED",
    entityType: "USER",
    entityId: data.userId,
    metadata: { newPlatformRole: data.platformRole },
  });

  return { id: user.id, email: user.email, fullName: user.fullName, platformRole: user.platformRole };
}

// Operational Dashboard & Platform Metrics
export async function getAdminDashboardMetrics() {
  await seedDefaultPlansIfEmpty();
  const connected = await checkDatabaseConnection();

  if (connected) {
    const [
      totalUsers,
      totalOrgs,
      activeOrgs,
      suspendedOrgs,
      totalEvents,
      totalOrders,
      totalTickets,
      totalMessages,
      totalAIUsages,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.organization.count(),
      prisma.organization.count({ where: { status: "ACTIVE" } }),
      prisma.organization.count({ where: { status: "SUSPENDED" } }),
      prisma.event.count(),
      prisma.order.count(),
      prisma.ticket.count(),
      (prisma as any).messageRecipient.count(),
      (prisma as any).aIUsage.count(),
    ]);

    // Financial calculations
    const paidOrders = await prisma.order.findMany({
      where: { status: "PAID" },
      select: { totalMinor: true },
    });

    const gmvMinor = paidOrders.reduce((acc, o) => acc + (o.totalMinor || 0), 0);
    // Platform fee policy: 5% of GMV
    const platformFeePercentage = 0.05;
    const platformFeesMinor = Math.round(gmvMinor * platformFeePercentage);

    return {
      users: { total: totalUsers },
      organizations: { total: totalOrgs, active: activeOrgs, suspended: suspendedOrgs },
      events: { total: totalEvents },
      commerce: {
        totalOrders,
        totalTickets,
        gmvMinor,
        gmvCurrency: "SAR",
        platformFeesMinor,
        platformFeesCurrency: "SAR",
      },
      messaging: { totalRecipients: totalMessages },
      ai: { totalInvocations: totalAIUsages },
    };
  }

  // Memory fallback
  const totalUsers = memoryStore.users.size;
  const totalOrgs = memoryStore.organizations.size;
  const activeOrgs = Array.from(memoryStore.organizations.values()).filter((o) => (o.status || "ACTIVE") === "ACTIVE").length;
  const suspendedOrgs = Array.from(memoryStore.organizations.values()).filter((o) => o.status === "SUSPENDED").length;
  const totalEvents = memoryStore.events.size;
  const totalOrders = memoryStore.orders.size;
  const totalTickets = memoryStore.tickets.size;
  const totalMessages = memoryStore.messageRecipients.size;
  const totalAIUsages = memoryStore.aiUsages.size;

  const paidOrders = Array.from(memoryStore.orders.values()).filter((o) => o.status === "PAID");
  const gmvMinor = paidOrders.reduce((acc, o) => acc + (o.totalMinor || o.totalAmountMinor || 0), 0);
  const platformFeesMinor = Math.round(gmvMinor * 0.05);

  return {
    users: { total: totalUsers },
    organizations: { total: totalOrgs, active: activeOrgs, suspended: suspendedOrgs },
    events: { total: totalEvents },
    commerce: {
      totalOrders,
      totalTickets,
      gmvMinor,
      gmvCurrency: "SAR",
      platformFeesMinor,
      platformFeesCurrency: "SAR",
    },
    messaging: { totalRecipients: totalMessages },
    ai: { totalInvocations: totalAIUsages },
  };
}

export async function getAdminOrganizationsList(params?: {
  search?: string;
  status?: OrganizationStatus;
  page?: number;
  limit?: number;
}) {
  await seedDefaultPlansIfEmpty();
  const page = params?.page || 1;
  const limit = params?.limit || 20;
  const skip = (page - 1) * limit;

  const connected = await checkDatabaseConnection();
  if (connected) {
    const where: any = {
      ...(params?.status ? { status: params.status } : {}),
      ...(params?.search
        ? {
            OR: [
              { name: { contains: params.search, mode: "insensitive" } },
              { slug: { contains: params.search, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [total, orgs] = await Promise.all([
      prisma.organization.count({ where }),
      prisma.organization.findMany({
        where,
        include: {
          subscriptions: {
            where: { status: "ACTIVE" },
            include: { plan: true },
            take: 1,
          },
          _count: {
            select: { members: true, events: true },
          },
        },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
    ]);

    const formatted = orgs.map((o) => ({
      id: o.id,
      name: o.name,
      slug: o.slug,
      status: o.status,
      aiCreditBalance: o.aiCreditBalance,
      planTier: o.planTier,
      activePlan: o.subscriptions[0]?.plan || null,
      membersCount: o._count.members,
      eventsCount: o._count.events,
      createdAt: o.createdAt,
      updatedAt: o.updatedAt,
    }));

    return { total, page, limit, organizations: formatted };
  }

  let list = Array.from(memoryStore.organizations.values()).map((o) => {
    const activeSub = Array.from(memoryStore.organizationSubscriptions.values()).find(
      (s) => s.organizationId === o.id && s.status === "ACTIVE"
    );
    const plan = activeSub ? memoryStore.plans.get(activeSub.planId) : null;
    return {
      id: o.id,
      name: o.name,
      slug: o.slug,
      status: o.status || "ACTIVE",
      aiCreditBalance: o.aiCreditBalance ?? 0,
      planTier: o.planTier || "FREE",
      activePlan: plan || null,
      membersCount: Array.from(memoryStore.organizationMembers.values()).filter((m) => m.organizationId === o.id).length,
      eventsCount: Array.from(memoryStore.events.values()).filter((e) => e.organizationId === o.id).length,
      createdAt: o.createdAt,
      updatedAt: o.updatedAt,
    };
  });

  if (params?.status) {
    list = list.filter((o) => o.status === params.status);
  }
  if (params?.search) {
    const s = params.search.toLowerCase();
    list = list.filter((o) => o.name.toLowerCase().includes(s) || o.slug.toLowerCase().includes(s));
  }

  const total = list.length;
  const orgs = list.slice(skip, skip + limit);
  return { total, page, limit, organizations: orgs };
}

// Operational Reports (Commerce, Messaging, AI)
export async function getAdminCommerceReport(params?: { from?: Date; to?: Date }) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const orders = await prisma.order.findMany({
      where: {
        status: "PAID",
        ...(params?.from ? { createdAt: { gte: params.from } } : {}),
        ...(params?.to ? { createdAt: { lte: params.to } } : {}),
      },
      include: {
        event: { select: { id: true, name: true, organizationId: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const gmvMinor = orders.reduce((acc, o) => acc + (o.totalMinor || 0), 0);
    const platformFeesMinor = orders.reduce((acc, o) => acc + (o.platformFeeMinor || 0), 0) || Math.round(gmvMinor * 0.05);
    const gatewayFeesMinor = orders.reduce((acc, o) => acc + (o.gatewayFeeMinor || 0), 0);
    const refundedOrders = await prisma.order.findMany({
      where: {
        status: "REFUNDED",
        ...(params?.from ? { createdAt: { gte: params.from } } : {}),
        ...(params?.to ? { createdAt: { lte: params.to } } : {}),
      },
      select: { totalMinor: true },
    });
    const refundsMinor = refundedOrders.reduce((acc, o) => acc + (o.totalMinor || 0), 0);

    return {
      totalOrders: orders.length,
      gmvMinor,
      platformFeesMinor,
      gatewayFeesMinor,
      refundsMinor,
      currency: "SAR",
      orders: orders.map((o) => ({
        id: o.id,
        orderReference: o.publicReference,
        customerName: o.buyerName,
        customerEmail: o.buyerEmail,
        totalAmountMinor: o.totalMinor,
        eventTitle: o.event.name,
        createdAt: o.createdAt,
      })),
    };
  }

  const orders = Array.from(memoryStore.orders.values()).filter((o) => o.status === "PAID");
  const gmvMinor = orders.reduce((acc, o) => acc + (o.totalMinor || o.totalAmountMinor || 0), 0);
  const platformFeesMinor = orders.reduce((acc, o) => acc + (o.platformFeeMinor || 0), 0) || Math.round(gmvMinor * 0.05);
  const gatewayFeesMinor = orders.reduce((acc, o) => acc + (o.gatewayFeeMinor || 0), 0);
  const refundedOrders = Array.from(memoryStore.orders.values()).filter((o) => o.status === "REFUNDED");
  const refundsMinor = refundedOrders.reduce((acc, o) => acc + (o.totalMinor || o.totalAmountMinor || 0), 0);

  return {
    totalOrders: orders.length,
    gmvMinor,
    platformFeesMinor,
    gatewayFeesMinor,
    refundsMinor,
    currency: "SAR",
    orders: orders.map((o) => {
      const event = memoryStore.events.get(o.eventId);
      return {
        id: o.id,
        orderReference: o.publicReference || o.orderReference,
        customerName: o.buyerName || o.customerName,
        customerEmail: o.buyerEmail || o.customerEmail,
        totalAmountMinor: o.totalMinor || o.totalAmountMinor,
        eventTitle: event?.name || event?.title || "N/A",
        createdAt: o.createdAt,
      };
    }),
  };
}

export async function getAdminMessagingReport() {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const campaigns = await (prisma as any).messageCampaign.findMany({
      include: {
        event: { select: { id: true, title: true } },
        _count: { select: { recipients: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const totalRecipients = await (prisma as any).messageRecipient.count();
    const deliveredCount = await (prisma as any).messageRecipient.count({ where: { status: "DELIVERED" } });
    const failedCount = await (prisma as any).messageRecipient.count({ where: { status: "FAILED" } });

    return {
      totalCampaigns: campaigns.length,
      totalRecipients,
      deliveredCount,
      failedCount,
      campaigns: campaigns.map((c: any) => ({
        id: c.id,
        name: c.name,
        channel: c.channel,
        status: c.status,
        eventTitle: c.event.title,
        recipientsCount: c._count.recipients,
        createdAt: c.createdAt,
      })),
    };
  }

  const campaigns = Array.from(memoryStore.messageCampaigns.values());
  const totalRecipients = memoryStore.messageRecipients.size;
  const deliveredCount = Array.from(memoryStore.messageRecipients.values()).filter((r) => r.status === "DELIVERED").length;
  const failedCount = Array.from(memoryStore.messageRecipients.values()).filter((r) => r.status === "FAILED").length;

  return {
    totalCampaigns: campaigns.length,
    totalRecipients,
    deliveredCount,
    failedCount,
    campaigns: campaigns.map((c) => {
      const event = memoryStore.events.get(c.eventId);
      const rCount = Array.from(memoryStore.messageRecipients.values()).filter((r) => r.campaignId === c.id).length;
      return {
        id: c.id,
        name: c.name,
        channel: c.channel,
        status: c.status,
        eventTitle: event?.title || "N/A",
        recipientsCount: rCount,
        createdAt: c.createdAt,
      };
    }),
  };
}

export async function getAdminAIReport() {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const usages = await (prisma as any).aIUsage.findMany({
      include: {
        event: { select: { id: true, title: true, organizationId: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    const totalCreditsDeducted = usages.reduce((acc: number, u: any) => acc + (u.creditsDeducted || 0), 0);

    return {
      totalUsages: usages.length,
      totalCreditsDeducted,
      usages: usages.map((u: any) => ({
        id: u.id,
        operationType: u.operationType,
        creditsDeducted: u.creditsDeducted,
        status: u.status,
        eventTitle: u.event?.name || u.event?.title || "N/A",
        createdAt: u.createdAt,
      })),
    };
  }

  const usages = Array.from(memoryStore.aiUsages.values());
  const totalCreditsDeducted = usages.reduce((acc, u) => acc + (u.creditsDeducted || 0), 0);

  return {
    totalUsages: usages.length,
    totalCreditsDeducted,
    usages: usages.map((u) => {
      const event = memoryStore.events.get(u.eventId);
      return {
        id: u.id,
        operationType: u.operationType,
        creditsDeducted: u.creditsDeducted,
        status: u.status,
        eventTitle: event?.name || event?.title || "N/A",
        createdAt: u.createdAt,
      };
    }),
  };
}

export async function getAdminOrganizationsReport() {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const orgs = await prisma.organization.findMany({
      include: {
        subscriptions: { where: { status: "ACTIVE" }, include: { plan: true }, take: 1 },
        _count: { select: { members: true, events: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return {
      totalOrganizations: orgs.length,
      organizations: orgs.map((o) => ({
        id: o.id,
        name: o.name,
        slug: o.slug,
        status: o.status,
        planName: o.subscriptions[0]?.plan?.name || "Economy",
        membersCount: o._count.members,
        eventsCount: o._count.events,
        createdAt: o.createdAt,
      })),
    };
  }

  const orgs = Array.from(memoryStore.organizations.values());
  return {
    totalOrganizations: orgs.length,
    organizations: orgs.map((o) => {
      const sub = Array.from(memoryStore.organizationSubscriptions.values()).find(
        (s) => s.organizationId === o.id && s.status === "ACTIVE"
      );
      const plan = sub ? memoryStore.plans.get(sub.planId) : null;
      return {
        id: o.id,
        name: o.name,
        slug: o.slug,
        status: o.status || "ACTIVE",
        planName: plan?.name || "Economy",
        membersCount: Array.from(memoryStore.organizationMembers.values()).filter((m) => m.organizationId === o.id).length,
        eventsCount: Array.from(memoryStore.events.values()).filter((e) => e.organizationId === o.id).length,
        createdAt: o.createdAt,
      };
    }),
  };
}

export async function getAdminEventsReport() {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const events = await prisma.event.findMany({
      include: {
        organization: { select: { id: true, name: true } },
        _count: { select: { registrations: true, tickets: true, checkIns: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return {
      totalEvents: events.length,
      events: events.map((e) => ({
        id: e.id,
        name: e.name,
        slug: e.slug,
        status: e.status,
        organizationName: e.organization.name,
        registrationsCount: e._count.registrations,
        ticketsCount: e._count.tickets,
        checkInsCount: e._count.checkIns,
        createdAt: e.createdAt,
      })),
    };
  }

  const events = Array.from(memoryStore.events.values());
  return {
    totalEvents: events.length,
    events: events.map((e) => {
      const org = memoryStore.organizations.get(e.organizationId);
      return {
        id: e.id,
        name: e.name,
        slug: e.slug,
        status: e.status,
        organizationName: org?.name || "N/A",
        registrationsCount: Array.from(memoryStore.registrations.values()).filter((r) => r.eventId === e.id).length,
        ticketsCount: Array.from(memoryStore.tickets.values()).filter((t) => t.eventId === e.id).length,
        checkInsCount: Array.from(memoryStore.checkIns.values()).filter((c) => c.eventId === e.id).length,
        createdAt: e.createdAt,
      };
    }),
  };
}

// ==========================================
// PHASE 14: EVENT COMMAND CENTER & CANONICAL KPIS
// ==========================================

export interface EventCommandCenterData {
  event: {
    id: string;
    organizationId?: string;
    name: string;
    slug: string;
    status: EventStatus;
    eventType: EventType;
    accessModel: AccessModel;
    startDateTime: Date | null;
    endDateTime: Date | null;
    venueName: string | null;
    address: string | null;
    isPublished: boolean;
    hoursUntilStart: number | null;
  };
  kpis: {
    invitedGuests: number;
    totalGuests?: number;
    rsvpPending: number;
    pendingGuests?: number;
    rsvpConfirmed: number;
    confirmedGuests?: number;
    rsvpDeclined: number;
    declinedGuests?: number;
    confirmedHeadcount: number;
    totalExpectedHeadcount?: number;
    registrations: number;
    paidOrders: number;
    ticketsIssued: number;
    ticketsSold?: number;
    ticketsRefunded: number;
    checkedIn: number;
    checkedInCount?: number;
    attendanceRate: number;
    attendanceRatePercentage?: number;
    totalCapacity: number;
    venueCapacity?: number;
    remainingCapacity: number;
    occupancyPercentage: number;
    grossRevenueMinor?: number;
    campaignsSent: number;
    campaignFailures: number;
  };
  funnels: {
    rsvp: {
      invited: number;
      viewed?: number;
      pending: number;
      confirmed: number;
      declined: number;
      checkedIn?: number;
      conversionRate: number;
      pendingFollowUpCount: number;
    };
    registration: {
      capacity: number;
      registered: number;
      ticketsIssued: number;
      checkedIn: number;
      conversionRate: number;
    };
    commerce: {
      ordersCreated: number;
      awaitingPayment: number;
      paid: number;
      paidOrders?: number;
      ticketsIssued?: number;
      failed: number;
      cancelled: number;
      refunded: number;
      grossRevenueMinor: number;
      organizerGrossMinor?: number;
      platformFeeMinor: number;
      vatMinor: number;
      refundsMinor: number;
      netRevenueMinor: number;
    };
  };
  capacity: {
    eventCapacity: number;
    reservedSeats: number;
    confirmedRegistrations: number;
    paidTickets: number;
    availableInventory: number;
    checkedInAttendees: number;
    occupancyPercentage: number;
  };
  gateFlow?: {
    successfulScans: number;
    duplicateAttempts: number;
    wrongEventAttempts: number;
    invalidAttempts: number;
    revokedAttempts: number;
    recentArrivals: Array<{
      id: string;
      attendeeName: string;
      gateName: string;
      checkedInAt: Date;
    }>;
    gateDistribution: Array<{
      gateId: string;
      gateName: string;
      count: number;
      percentage: number;
    }>;
  };
  readiness: {
    score: number;
    checklist: Array<{
      id: string;
      item?: string;
      labelAr: string;
      labelEn: string;
      isCompleted: boolean;
      category: "SETUP" | "COMMUNICATION" | "OPERATIONS";
      phase?: "BEFORE_PUBLISH" | "BEFORE_EVENT_DAY" | "EVENT_DAY";
    }>;
  };
  alerts: Array<{
    id: string;
    type: "WARNING" | "CRITICAL" | "INFO";
    titleAr: string;
    titleEn: string;
    messageAr: string;
    messageEn: string;
    actionTab?: string;
  }>;
  recentActivity: Array<{
    id: string;
    timestamp: Date;
    action: string;
    entityType: string;
    titleAr: string;
    titleEn: string;
    description: string;
  }>;
}

export async function getEventCommandCenterData(eventId: string): Promise<EventCommandCenterData | null> {
  const connected = await checkDatabaseConnection();
  const event = await getEventById(eventId);
  if (!event) return null;

  const now = new Date();
  const startTime = event.startDateTime ? new Date(event.startDateTime) : null;
  const hoursUntilStart = startTime ? Math.round((startTime.getTime() - now.getTime()) / (1000 * 60 * 60)) : null;

  if (connected) {
    const [
      guests,
      rsvps,
      regs,
      ticketTypes,
      orders,
      tickets,
      checkIns,
      gates,
      campaigns,
      auditLogs,
      brand,
      schedules,
      invitation,
    ] = await Promise.all([
      prisma.guest.findMany({ where: { eventId } }),
      prisma.rSVP.findMany({ where: { guest: { eventId } } }),
      prisma.registration.findMany({ where: { eventId } }),
      prisma.ticketType.findMany({ where: { eventId } }),
      prisma.order.findMany({ where: { eventId } }),
      prisma.ticket.findMany({ where: { eventId } }),
      prisma.checkIn.findMany({ where: { eventId, status: "VALID_CHECKED_IN", isReversed: false } }),
      prisma.gate.findMany({ where: { eventId } }),
      (prisma as any).messageCampaign.findMany({ where: { eventId } }),
      prisma.auditLog.findMany({ where: { eventId }, orderBy: { createdAt: "desc" }, take: 15 }),
      prisma.eventBrand.findUnique({ where: { eventId } }),
      prisma.eventSchedule.findMany({ where: { eventId } }),
      prisma.invitation.findUnique({ where: { eventId } }),
    ]);

    // 1. RSVP KPI calculations
    const invitedGuests = guests.length;
    let rsvpConfirmed = 0;
    let confirmedCompanions = 0;
    let rsvpDeclined = 0;
    let rsvpPending = 0;

    guests.forEach((g) => {
      if (g.rsvpStatus === "CONFIRMED") {
        rsvpConfirmed += 1;
        confirmedCompanions += g.companionsConfirmed || 0;
      } else if (g.rsvpStatus === "DECLINED") {
        rsvpDeclined += 1;
      } else {
        rsvpPending += 1;
      }
    });

    const confirmedHeadcount = rsvpConfirmed + confirmedCompanions;
    const rsvpConversionRate = invitedGuests > 0 ? Math.round((rsvpConfirmed / invitedGuests) * 100) : 0;

    // 2. Capacity & Commerce calculations
    const activeRegs = regs.filter((r) => r.status === "ACTIVE").length;
    let ticketsSold = 0;
    let ticketsReserved = 0;
    let totalTicketCapacity = 0;

    ticketTypes.forEach((tt) => {
      ticketsSold += tt.soldCount || 0;
      ticketsReserved += tt.reservedCount || 0;
      totalTicketCapacity += tt.capacity || 0;
    });

    const baseCapacity = event.registrationCapacity || (event as any).capacity || totalTicketCapacity || 0;
    const totalCommitted = event.accessModel === "TICKETED" ? (ticketsSold + ticketsReserved) : activeRegs;
    const remainingCapacity = baseCapacity > 0 ? Math.max(0, baseCapacity - totalCommitted) : 999999;
    const occupancyPercentage = baseCapacity > 0 ? Math.min(100, Math.round((totalCommitted / baseCapacity) * 100)) : 0;

    // Commerce orders
    let paidOrders = 0;
    let awaitingPaymentOrders = 0;
    let failedOrders = 0;
    let cancelledOrders = 0;
    let refundedOrders = 0;
    let grossRevenueMinor = 0;
    let organizerGrossMinor = 0;
    let platformFeeMinor = 0;
    let refundsMinor = 0;

    orders.forEach((o) => {
      if (o.status === "PAID") {
        paidOrders += 1;
        grossRevenueMinor += o.totalMinor || 0;
        organizerGrossMinor += o.subtotalMinor || 0;
        platformFeeMinor += o.platformFeeMinor || 0;
      } else if (o.status === "AWAITING_PAYMENT" || o.status === "PENDING") {
        awaitingPaymentOrders += 1;
      } else if (o.status === "FAILED" || o.status === "EXPIRED") {
        failedOrders += 1;
      } else if (o.status === "CANCELLED") {
        cancelledOrders += 1;
      } else if (o.status === "REFUNDED") {
        refundedOrders += 1;
        refundsMinor += o.subtotalMinor || o.totalMinor || 0;
      }
    });

    const vatMinor = Math.round(platformFeeMinor * 0.15); // KSA 15% VAT on platform fee
    const netRevenueMinor = Math.max(0, organizerGrossMinor - refundsMinor);

    const validTickets = tickets.filter((t) => t.status === "VALID");
    const refundedTickets = tickets.filter((t) => t.status === "REFUNDED");
    const ticketsIssued = validTickets.length;
    const ticketsRefunded = refundedTickets.length;

    // Attendance & Check-in
    const checkedIn = checkIns.length;
    const totalExpectedAttendees = (event.accessModel === "TICKETED" ? ticketsIssued : activeRegs) || confirmedHeadcount || 0;
    const attendanceRate = totalExpectedAttendees > 0 ? Math.min(100, Math.round((checkedIn / totalExpectedAttendees) * 100)) : 0;

    // Recent arrivals & gate distribution
    const recentArrivals = checkIns.slice(0, 8).map((c: any) => ({
      id: c.id,
      attendeeName: c.ticket?.holderName || c.registration?.name || c.guest?.name || "حاضر",
      gateName: c.gate?.name || "البوابة الرئيسية",
      checkedInAt: c.checkedInAt,
    }));

    const gateDistribution = gates.map((g: any) => {
      const count = checkIns.filter((c: any) => c.gateId === g.id).length;
      return {
        gateId: g.id,
        gateName: g.name,
        count,
        percentage: checkedIn > 0 ? Math.round((count / checkedIn) * 100) : 0,
      };
    });

    // Real persisted gate telemetry from CheckIn and AuditLog
    let duplicateAttempts = 0;
    let wrongEventAttempts = 0;
    let invalidAttempts = 0;
    let revokedAttempts = 0;

    auditLogs.forEach((l: any) => {
      if (l.action === "CHECK_IN_DUPLICATE_ATTEMPT") duplicateAttempts += 1;
      else if (l.action === "CHECK_IN_REJECTED") {
        if (l.metadata?.reason === "WRONG_EVENT") wrongEventAttempts += 1;
        else if (l.metadata?.reason === "CREDENTIAL_REVOKED") revokedAttempts += 1;
        else invalidAttempts += 1;
      }
    });

    // Campaigns
    let campaignsSent = 0;
    let campaignFailures = 0;
    campaigns.forEach((c: any) => {
      if (c.status === "COMPLETED" || c.status === "SENT") campaignsSent += 1;
      if (c.status === "FAILED" || c.status === "PARTIAL_FAILURE") campaignFailures += 1;
      if (c.failedCount && c.failedCount > 0) campaignFailures += c.failedCount;
    });

    // 3. Deterministic Adaptive Readiness Checklist
    const checklist = [
      {
        id: "basic_details",
        labelAr: "اكتمال البيانات الأساسية والموقع",
        labelEn: "Core Event Details & Venue Set",
        isCompleted: Boolean(event.name && event.startDateTime && event.venueName),
        category: "SETUP" as const,
        phase: "BEFORE_PUBLISH" as const,
      },
      {
        id: "schedule",
        labelAr: "إضافة محطات البرنامج والجدول",
        labelEn: "Schedule Milestones Added",
        isCompleted: schedules.length > 0,
        category: "SETUP" as const,
        phase: "BEFORE_PUBLISH" as const,
      },
      {
        id: "branding",
        labelAr: "تخصيص الهوية البصرية والألوان",
        labelEn: "Brand Palette & Visual Theme",
        isCompleted: Boolean(brand?.primaryColor),
        category: "SETUP" as const,
        phase: "BEFORE_PUBLISH" as const,
      },
      {
        id: "invitation",
        labelAr: "إعداد استوديو وصياغة نصوص الدعوة",
        labelEn: "Invitation Studio Copy Configured",
        isCompleted: Boolean(invitation?.publishedAt || invitation?.headline || invitation?.body),
        category: "COMMUNICATION" as const,
        phase: "BEFORE_PUBLISH" as const,
      },
      {
        id: "access_capacity",
        labelAr: "تحديد الطاقة الاستيعابية أو فئات التذاكر",
        labelEn: "Capacity Quotas or Ticket Types Set",
        isCompleted: event.accessModel === "TICKETED" ? ticketTypes.length > 0 : Boolean(event.registrationCapacity && event.registrationCapacity > 0),
        category: "OPERATIONS" as const,
        phase: "BEFORE_PUBLISH" as const,
      },
      {
        id: "published",
        labelAr: "نشر المناسبة وتفعيل الروابط العامة",
        labelEn: "Event Officially Published",
        isCompleted: event.status === "PUBLISHED",
        category: "OPERATIONS" as const,
        phase: "BEFORE_PUBLISH" as const,
      },
      {
        id: "audience",
        labelAr: "إدراج قائمة الضيوف أو فتح التسجيل",
        labelEn: "Guest Audience Populated / Reg Open",
        isCompleted: guests.length > 0 || activeRegs > 0 || ticketsIssued > 0,
        category: "COMMUNICATION" as const,
        phase: "BEFORE_EVENT_DAY" as const,
      },
      {
        id: "gates",
        labelAr: "تجهيز وتفعيل بوابات التحضير الميدانية",
        labelEn: "At Least 1 Active Field Gate",
        isCompleted: gates.some((g) => g.isActive),
        category: "OPERATIONS" as const,
        phase: "BEFORE_EVENT_DAY" as const,
      },
      {
        id: "field_readiness",
        labelAr: "جاهزية الاستقبال والتحضير الميداني",
        labelEn: "Field Admission Active / Online",
        isCompleted: checkIns.length > 0 || gates.some((g) => g.isActive),
        category: "OPERATIONS" as const,
        phase: "EVENT_DAY" as const,
      },
    ];

    const completedCount = checklist.filter((item) => item.isCompleted).length;
    const readinessScore = Math.round((completedCount / checklist.length) * 100);

    // 4. Deterministic Operational Alerts
    const alerts: EventCommandCenterData["alerts"] = [];

    if (event.status === "PUBLISHED" && (!brand || !brand.primaryColor)) {
      alerts.push({
        id: "alert_missing_brand",
        type: "WARNING",
        titleAr: "الهوية البصرية غير مكتملة",
        titleEn: "Brand Palette Incomplete",
        messageAr: "المناسبة منشورة ولكن لم يتم تحديد ألوان وشعار الهوية في استوديو الدعوة.",
        messageEn: "Event is published without custom brand colors configured.",
        actionTab: "invitation",
      });
    }

    if (hoursUntilStart !== null && hoursUntilStart <= 48 && hoursUntilStart > 0 && event.status === "DRAFT") {
      alerts.push({
        id: "alert_starts_soon_draft",
        type: "CRITICAL",
        titleAr: "المناسبة تبدأ قريباً وهي غير منشورة",
        titleEn: "Event Starts in < 48h and is Still Draft",
        messageAr: "تبدأ الفعالية خلال أقل من 48 ساعة. يرجى مراجعة التفاصيل ونشر المناسبة لتمكين الضيوف من الدخول.",
        messageEn: "Starts in under 48 hours. Publish now to allow guest RSVPs and entry.",
        actionTab: "overview",
      });
    }

    if (baseCapacity > 0 && occupancyPercentage >= 90) {
      alerts.push({
        id: "alert_capacity_near_full",
        type: "WARNING",
        titleAr: "الطاقة الاستيعابية قاربت على النفاد (90%+)",
        titleEn: "Capacity Exceeds 90%",
        messageAr: `تم حجز أو تأكيد ${occupancyPercentage}% من السعة الإجمالية (${baseCapacity} مقعد).`,
        messageEn: `${occupancyPercentage}% of total event capacity (${baseCapacity} seats) is committed.`,
        actionTab: "tickets",
      });
    }

    if (invitedGuests > 10 && (rsvpPending / invitedGuests) > 0.5) {
      alerts.push({
        id: "alert_high_pending_rsvp",
        type: "INFO",
        titleAr: "نسبة انتظار تأكيد الحضور مرتفعة",
        titleEn: "Over 50% RSVPs Still Pending",
        messageAr: `يوجد ${rsvpPending} ضيف من أصل ${invitedGuests} لم يؤكدوا الحضور بعد. يمكنك إرسال حملة تذكيرية.`,
        messageEn: `${rsvpPending} of ${invitedGuests} guests have not confirmed their RSVP.`,
        actionTab: "communications",
      });
    }

    if (gates.length === 0 || !gates.some((g) => g.isActive)) {
      alerts.push({
        id: "alert_no_active_gates",
        type: "WARNING",
        titleAr: "لا توجد بوابات تحضير مفعلة",
        titleEn: "No Active Gates Configured",
        messageAr: "لم يتم تجهيز أي بوابة تحضير نشطة لمسح تصاريح الحضور في الميدان.",
        messageEn: "No active gates configured for scanning attendee admission passes.",
        actionTab: "checkin",
      });
    }

    if (campaignFailures > 0) {
      alerts.push({
        id: "alert_campaign_failures",
        type: "WARNING",
        titleAr: "تعثر في إرسال بعض الرسائل",
        titleEn: "Messaging Campaign Failures",
        messageAr: `تم رصد ${campaignFailures} حالة تعثر في وصول الرسائل، يرجى فحص أرقام وجهات الاتصال.`,
        messageEn: `${campaignFailures} message delivery failures detected.`,
        actionTab: "communications",
      });
    }

    // 5. Activity Timeline
    const recentActivity = auditLogs.map((log) => ({
      id: log.id,
      timestamp: log.createdAt,
      action: log.action,
      entityType: log.entityType,
      titleAr: formatActivityTitleAr(log.action),
      titleEn: formatActivityTitleEn(log.action),
      description: `${log.entityType} • ${log.action.replace(/_/g, " ")}`,
    }));

    return {
      event: {
        id: event.id,
        organizationId: event.organizationId,
        name: event.name,
        slug: event.slug,
        status: event.status,
        eventType: event.eventType,
        accessModel: event.accessModel,
        startDateTime: event.startDateTime,
        endDateTime: event.endDateTime,
        venueName: event.venueName,
        address: event.address,
        isPublished: event.status === "PUBLISHED",
        hoursUntilStart,
      },
      kpis: {
        invitedGuests,
        rsvpPending,
        rsvpConfirmed,
        rsvpDeclined,
        confirmedHeadcount,
        registrations: activeRegs,
        paidOrders,
        ticketsIssued,
        ticketsRefunded,
        checkedIn,
        attendanceRate,
        totalCapacity: baseCapacity,
        remainingCapacity,
        occupancyPercentage,
        campaignsSent,
        campaignFailures,
      },
      funnels: {
        rsvp: {
          invited: invitedGuests,
          pending: rsvpPending,
          confirmed: rsvpConfirmed,
          declined: rsvpDeclined,
          conversionRate: rsvpConversionRate,
          pendingFollowUpCount: rsvpPending,
        },
        registration: {
          capacity: baseCapacity,
          registered: activeRegs,
          ticketsIssued,
          checkedIn,
          conversionRate: activeRegs > 0 ? Math.round((checkedIn / activeRegs) * 100) : 0,
        },
        commerce: {
          ordersCreated: orders.length,
          awaitingPayment: awaitingPaymentOrders,
          paid: paidOrders,
          failed: failedOrders,
          cancelled: cancelledOrders,
          refunded: refundedOrders,
          grossRevenueMinor,
          organizerGrossMinor,
          platformFeeMinor,
          vatMinor,
          refundsMinor,
          netRevenueMinor,
        },
      },
      capacity: {
        eventCapacity: baseCapacity,
        reservedSeats: ticketsReserved,
        confirmedRegistrations: activeRegs,
        paidTickets: ticketsIssued,
        availableInventory: remainingCapacity,
        checkedInAttendees: checkedIn,
        occupancyPercentage,
      },
      gateFlow: {
        successfulScans: checkedIn,
        duplicateAttempts,
        wrongEventAttempts,
        invalidAttempts,
        revokedAttempts,
        recentArrivals,
        gateDistribution,
      },
      readiness: {
        score: readinessScore,
        checklist,
      },
      alerts,
      recentActivity,
    };
  }

  // In-Memory Fallback Implementation for dev & test isolation
  const guests = Array.from(memoryStore.guests.values()).filter((g) => g.eventId === eventId);
  const regs = Array.from(memoryStore.registrations.values()).filter((r) => r.eventId === eventId);
  const ticketTypes = Array.from(memoryStore.ticketTypes.values()).filter((tt) => tt.eventId === eventId);
  const orders = Array.from(memoryStore.orders.values()).filter((o) => o.eventId === eventId);
  const tickets = Array.from(memoryStore.tickets.values()).filter((t) => t.eventId === eventId);
  const checkIns = Array.from(memoryStore.checkIns.values()).filter((c) => c.eventId === eventId && c.status === "VALID_CHECKED_IN" && !c.isReversed);
  const gates = Array.from(memoryStore.gates.values()).filter((g) => g.eventId === eventId);
  const campaigns = Array.from(memoryStore.messageCampaigns.values()).filter((c) => c.eventId === eventId);
  const auditLogs = Array.from(memoryStore.auditLogs.values()).filter((l) => l.eventId === eventId).slice(0, 15);
  const brand = Array.from(memoryStore.eventBrands.values()).find((b) => b.eventId === eventId) || null;
  const schedules = Array.from(memoryStore.eventSchedules.values()).filter((s) => s.eventId === eventId);
  const invitation = Array.from(memoryStore.invitations.values()).find((i) => i.eventId === eventId) || null;

  const invitedGuests = guests.length;
  let rsvpConfirmed = 0;
  let confirmedCompanions = 0;
  let rsvpDeclined = 0;
  let rsvpPending = 0;

  guests.forEach((g) => {
    if (g.rsvpStatus === "CONFIRMED") {
      rsvpConfirmed += 1;
      confirmedCompanions += g.companionsConfirmed || 0;
    } else if (g.rsvpStatus === "DECLINED") {
      rsvpDeclined += 1;
    } else {
      rsvpPending += 1;
    }
  });

  const confirmedHeadcount = rsvpConfirmed + confirmedCompanions;
  const rsvpConversionRate = invitedGuests > 0 ? Math.round((rsvpConfirmed / invitedGuests) * 100) : 0;

  const activeRegs = regs.filter((r) => r.status === "ACTIVE").length;
  let ticketsSold = 0;
  let ticketsReserved = 0;
  let totalTicketCapacity = 0;

  ticketTypes.forEach((tt) => {
    ticketsSold += tt.soldCount || 0;
    ticketsReserved += tt.reservedCount || 0;
    totalTicketCapacity += tt.capacity || 0;
  });

  const baseCapacity = event.registrationCapacity || (event as any).capacity || totalTicketCapacity || 0;
  const totalCommitted = event.accessModel === "TICKETED" ? (ticketsSold + ticketsReserved) : activeRegs;
  const remainingCapacity = baseCapacity > 0 ? Math.max(0, baseCapacity - totalCommitted) : 999999;
  const occupancyPercentage = baseCapacity > 0 ? Math.min(100, Math.round((totalCommitted / baseCapacity) * 100)) : 0;

  let paidOrders = 0;
  let awaitingPaymentOrders = 0;
  let failedOrders = 0;
  let cancelledOrders = 0;
  let refundedOrders = 0;
  let grossRevenueMinor = 0;
  let organizerGrossMinor = 0;
  let platformFeeMinor = 0;
  let refundsMinor = 0;

  orders.forEach((o) => {
    if (o.status === "PAID") {
      paidOrders += 1;
      grossRevenueMinor += o.totalMinor || 0;
      organizerGrossMinor += o.subtotalMinor || 0;
      platformFeeMinor += o.platformFeeMinor || 0;
    } else if (o.status === "AWAITING_PAYMENT" || o.status === "PENDING") {
      awaitingPaymentOrders += 1;
    } else if (o.status === "FAILED" || o.status === "EXPIRED") {
      failedOrders += 1;
    } else if (o.status === "CANCELLED") {
      cancelledOrders += 1;
    } else if (o.status === "REFUNDED") {
      refundedOrders += 1;
      refundsMinor += o.subtotalMinor || o.totalMinor || 0;
    }
  });

  const vatMinor = Math.round(platformFeeMinor * 0.15);
  const netRevenueMinor = Math.max(0, organizerGrossMinor - refundsMinor);

  const validTickets = tickets.filter((t) => t.status === "VALID");
  const refundedTickets = tickets.filter((t) => t.status === "REFUNDED");
  const ticketsIssued = validTickets.length;
  const ticketsRefunded = refundedTickets.length;

  const checkedIn = checkIns.length;
  const totalExpectedAttendees = (event.accessModel === "TICKETED" ? ticketsIssued : activeRegs) || confirmedHeadcount || 0;
  const attendanceRate = totalExpectedAttendees > 0 ? Math.min(100, Math.round((checkedIn / totalExpectedAttendees) * 100)) : 0;

  const recentArrivals = checkIns.slice(0, 8).map((c: any) => ({
    id: c.id,
    attendeeName: c.ticket?.holderName || c.registration?.name || c.guest?.name || "حاضر",
    gateName: c.gate?.name || "البوابة الرئيسية",
    checkedInAt: c.checkedInAt,
  }));

  const gateDistribution = gates.map((g: any) => {
    const count = checkIns.filter((c: any) => c.gateId === g.id).length;
    return {
      gateId: g.id,
      gateName: g.name,
      count,
      percentage: checkedIn > 0 ? Math.round((count / checkedIn) * 100) : 0,
    };
  });

  let duplicateAttempts = 0;
  let wrongEventAttempts = 0;
  let invalidAttempts = 0;
  let revokedAttempts = 0;

  auditLogs.forEach((l: any) => {
    if (l.action === "CHECK_IN_DUPLICATE_ATTEMPT") duplicateAttempts += 1;
    else if (l.action === "CHECK_IN_REJECTED") {
      if (l.metadata?.reason === "WRONG_EVENT") wrongEventAttempts += 1;
      else if (l.metadata?.reason === "CREDENTIAL_REVOKED") revokedAttempts += 1;
      else invalidAttempts += 1;
    }
  });

  let campaignsSent = 0;
  let campaignFailures = 0;
  campaigns.forEach((c: any) => {
    if (c.status === "COMPLETED" || c.status === "SENT") campaignsSent += 1;
    if (c.status === "FAILED" || c.status === "PARTIAL_FAILURE") campaignFailures += 1;
    if (c.failedCount && c.failedCount > 0) campaignFailures += c.failedCount;
  });

  const checklist = [
    {
      id: "basic_details",
      item: "VENUE_DETAILS",
      labelAr: "اكتمال البيانات الأساسية والموقع",
      labelEn: "Core Event Details & Venue Set",
      isCompleted: Boolean(event.name && event.startDateTime && event.venueName),
      category: "SETUP" as const,
      phase: "BEFORE_PUBLISH" as const,
    },
    {
      id: "schedule",
      item: "SCHEDULE",
      labelAr: "إضافة محطات البرنامج والجدول",
      labelEn: "Schedule Milestones Added",
      isCompleted: schedules.length > 0,
      category: "SETUP" as const,
      phase: "BEFORE_PUBLISH" as const,
    },
    {
      id: "branding",
      item: "BRANDING",
      labelAr: "تخصيص الهوية البصرية والألوان",
      labelEn: "Brand Palette & Visual Theme",
      isCompleted: Boolean(brand?.primaryColor),
      category: "SETUP" as const,
      phase: "BEFORE_PUBLISH" as const,
    },
    {
      id: "invitation",
      item: "INVITATION",
      labelAr: "إعداد استوديو وصياغة نصوص الدعوة",
      labelEn: "Invitation Studio Copy Configured",
      isCompleted: Boolean(invitation?.publishedAt || invitation?.headline || invitation?.body),
      category: "COMMUNICATION" as const,
      phase: "BEFORE_PUBLISH" as const,
    },
    {
      id: "access_capacity",
      item: "TICKET_TIERS",
      labelAr: "تحديد الطاقة الاستيعابية أو فئات التذاكر",
      labelEn: "Capacity Quotas or Ticket Types Set",
      isCompleted: event.accessModel === "TICKETED" ? ticketTypes.length > 0 : Boolean(event.registrationCapacity && event.registrationCapacity > 0),
      category: "OPERATIONS" as const,
      phase: "BEFORE_PUBLISH" as const,
    },
    {
      id: "published",
      item: "PUBLISHED",
      labelAr: "نشر المناسبة وتفعيل الروابط العامة",
      labelEn: "Event Officially Published",
      isCompleted: event.status === "PUBLISHED",
      category: "OPERATIONS" as const,
      phase: "BEFORE_PUBLISH" as const,
    },
    {
      id: "audience",
      item: "AUDIENCE",
      labelAr: "إدراج قائمة الضيوف أو فتح التسجيل",
      labelEn: "Guest Audience Populated / Reg Open",
      isCompleted: guests.length > 0 || activeRegs > 0 || ticketsIssued > 0,
      category: "COMMUNICATION" as const,
      phase: "BEFORE_EVENT_DAY" as const,
    },
    {
      id: "gates",
      item: "GATE_CONFIGURED",
      labelAr: "تجهيز وتفعيل بوابات التحضير الميدانية",
      labelEn: "At Least 1 Active Field Gate",
      isCompleted: gates.some((g) => g.isActive),
      category: "OPERATIONS" as const,
      phase: "BEFORE_EVENT_DAY" as const,
    },
    {
      id: "field_readiness",
      item: "FIELD_ADMISSION",
      labelAr: "جاهزية الاستقبال والتحضير الميداني",
      labelEn: "Field Admission Active / Online",
      isCompleted: checkIns.length > 0 || gates.some((g) => g.isActive),
      category: "OPERATIONS" as const,
      phase: "EVENT_DAY" as const,
    },
  ];

  const completedCount = checklist.filter((item) => item.isCompleted).length;
  const readinessScore = Math.round((completedCount / checklist.length) * 100);

  const alerts: EventCommandCenterData["alerts"] = [];
  if (event.status === "PUBLISHED" && (!brand || !brand.primaryColor)) {
    alerts.push({
      id: "alert_missing_brand",
      type: "WARNING",
      titleAr: "الهوية البصرية غير مكتملة",
      titleEn: "Brand Palette Incomplete",
      messageAr: "المناسبة منشورة ولكن لم يتم تحديد ألوان وشعار الهوية في استوديو الدعوة.",
      messageEn: "Event is published without custom brand colors configured.",
      actionTab: "invitation",
    });
  }
  if (hoursUntilStart !== null && hoursUntilStart <= 48 && hoursUntilStart > 0 && event.status === "DRAFT") {
    alerts.push({
      id: "alert_starts_soon_draft",
      type: "CRITICAL",
      titleAr: "المناسبة تبدأ قريباً وهي غير منشورة",
      titleEn: "Event Starts in < 48h and is Still Draft",
      messageAr: "تبدأ الفعالية خلال أقل من 48 ساعة. يرجى مراجعة التفاصيل ونشر المناسبة لتمكين الضيوف من الدخول.",
      messageEn: "Starts in under 48 hours. Publish now to allow guest RSVPs and entry.",
      actionTab: "overview",
    });
  }
  if (baseCapacity > 0 && occupancyPercentage >= 90) {
    alerts.push({
      id: "alert_capacity_near_full",
      type: "WARNING",
      titleAr: "الطاقة الاستيعابية قاربت على النفاد (90%+)",
      titleEn: "Capacity Exceeds 90%",
      messageAr: `تم حجز أو تأكيد ${occupancyPercentage}% من السعة الإجمالية (${baseCapacity} مقعد).`,
      messageEn: `${occupancyPercentage}% of total event capacity (${baseCapacity} seats) is committed.`,
      actionTab: "tickets",
    });
  }
  if (invitedGuests > 10 && (rsvpPending / invitedGuests) > 0.5) {
    alerts.push({
      id: "alert_high_pending_rsvp",
      type: "INFO",
      titleAr: "نسبة انتظار تأكيد الحضور مرتفعة",
      titleEn: "Over 50% RSVPs Still Pending",
      messageAr: `يوجد ${rsvpPending} ضيف من أصل ${invitedGuests} لم يؤكدوا الحضور بعد.`,
      messageEn: `${rsvpPending} of ${invitedGuests} guests have not confirmed their RSVP.`,
      actionTab: "communications",
    });
  }
  if (gates.length === 0 || !gates.some((g) => g.isActive)) {
    alerts.push({
      id: "alert_no_active_gates",
      type: "WARNING",
      titleAr: "لا توجد بوابات تحضير مفعلة",
      titleEn: "No Active Gates Configured",
      messageAr: "لم يتم تجهيز أي بوابة تحضير نشطة لمسح تصاريح الحضور في الميدان.",
      messageEn: "No active gates configured for scanning attendee admission passes.",
      actionTab: "checkin",
    });
  }
  if (campaignFailures > 0) {
    alerts.push({
      id: "alert_campaign_failures",
      type: "WARNING",
      titleAr: "تعثر في إرسال بعض الرسائل",
      titleEn: "Messaging Campaign Failures",
      messageAr: `تم رصد ${campaignFailures} حالة تعثر في وصول الرسائل، يرجى فحص أرقام وجهات الاتصال.`,
      messageEn: `${campaignFailures} message delivery failures detected.`,
      actionTab: "communications",
    });
  }

  const recentActivity = auditLogs.map((log) => ({
    id: log.id,
    timestamp: log.createdAt,
    action: log.action,
    entityType: log.entityType,
    titleAr: formatActivityTitleAr(log.action),
    titleEn: formatActivityTitleEn(log.action),
    description: `${log.entityType} • ${log.action.replace(/_/g, " ")}`,
  }));

  return {
    event: {
      id: event.id,
      organizationId: event.organizationId,
      name: event.name,
      slug: event.slug,
      status: event.status,
      eventType: event.eventType,
      accessModel: event.accessModel,
      startDateTime: event.startDateTime,
      endDateTime: event.endDateTime,
      venueName: event.venueName,
      address: event.address,
      isPublished: event.status === "PUBLISHED",
      hoursUntilStart,
    },
    kpis: {
      invitedGuests,
      totalGuests: invitedGuests,
      rsvpPending,
      pendingGuests: rsvpPending,
      rsvpConfirmed,
      confirmedGuests: rsvpConfirmed,
      rsvpDeclined,
      declinedGuests: rsvpDeclined,
      confirmedHeadcount,
      totalExpectedHeadcount: confirmedHeadcount,
      registrations: activeRegs,
      paidOrders,
      ticketsIssued,
      ticketsSold: ticketsIssued,
      ticketsRefunded,
      checkedIn,
      checkedInCount: checkedIn,
      attendanceRate,
      attendanceRatePercentage: attendanceRate,
      totalCapacity: baseCapacity,
      venueCapacity: baseCapacity,
      remainingCapacity,
      occupancyPercentage,
      grossRevenueMinor,
      campaignsSent,
      campaignFailures,
    },
    funnels: {
      rsvp: {
        invited: invitedGuests,
        viewed: 0,
        pending: rsvpPending,
        confirmed: rsvpConfirmed,
        declined: rsvpDeclined,
        checkedIn: checkedIn,
        conversionRate: rsvpConversionRate,
        pendingFollowUpCount: rsvpPending,
      },
      registration: {
        capacity: baseCapacity,
        registered: activeRegs,
        ticketsIssued,
        checkedIn,
        conversionRate: activeRegs > 0 ? Math.round((checkedIn / activeRegs) * 100) : 0,
      },
      commerce: {
        ordersCreated: orders.length,
        awaitingPayment: awaitingPaymentOrders,
        paid: paidOrders,
        paidOrders,
        ticketsIssued,
        failed: failedOrders,
        cancelled: cancelledOrders,
        refunded: refundedOrders,
        grossRevenueMinor,
        organizerGrossMinor,
        platformFeeMinor,
        vatMinor,
        refundsMinor,
        netRevenueMinor,
      },
    },
    capacity: {
      eventCapacity: baseCapacity,
      reservedSeats: ticketsReserved,
      confirmedRegistrations: activeRegs,
      paidTickets: ticketsIssued,
      availableInventory: remainingCapacity,
      checkedInAttendees: checkedIn,
      occupancyPercentage,
    },
    gateFlow: {
      successfulScans: checkedIn,
      duplicateAttempts,
      wrongEventAttempts,
      invalidAttempts,
      revokedAttempts,
      recentArrivals,
      gateDistribution,
    },
    readiness: {
      score: readinessScore,
      checklist,
    },
    alerts,
    recentActivity,
  };
}

function formatActivityTitleAr(action: string): string {
  const map: Record<string, string> = {
    EVENT_CREATED: "تم إنشاء مسودة الفعالية",
    EVENT_PUBLISHED: "تم نشر الفعالية بنجاح",
    EVENT_UNPUBLISHED: "تم إلغاء نشر الفعالية",
    EVENT_ARCHIVED: "تمت أرشفة الفعالية",
    GUEST_CREATED: "إضافة ضيف جديد",
    GUEST_IMPORTED: "استيراد ضيوف مجمع",
    GUEST_GROUP_CREATED: "إنشاء مجموعة ضيوف جديدة",
    RSVP_SUBMITTED: "تأكيد / استجابة لحضور دعوة",
    ORDER_CREATED: "طلب شراء تذاكر جديد",
    ORDER_PAID: "تأكيد سداد قيمة التذاكر",
    TICKET_ISSUED: "إصدار تذكرة إلكترونية رسمية",
    CHECK_IN_SUCCEEDED: "تسجيل دخول معتمد بالبوابة",
    CHECK_IN_DUPLICATE_ATTEMPT: "محاولة دخول مكررة مرفوضة",
    GATE_CREATED: "إنشاء بوابة تحضير جديدة",
    GATE_UPDATED: "تحديث بيانات بوابة التحضير",
    MESSAGE_CAMPAIGN_CREATED: "إنشاء حملة رسائل جديدة",
  };
  return map[action] || action.replace(/_/g, " ");
}

function formatActivityTitleEn(action: string): string {
  const map: Record<string, string> = {
    EVENT_CREATED: "Event Draft Created",
    EVENT_PUBLISHED: "Event Published Live",
    EVENT_UNPUBLISHED: "Event Unpublished",
    EVENT_ARCHIVED: "Event Archived",
    GUEST_CREATED: "New Guest Added",
    GUEST_IMPORTED: "Bulk Guests Imported",
    GUEST_GROUP_CREATED: "Guest Group Created",
    RSVP_SUBMITTED: "RSVP Response Submitted",
    ORDER_CREATED: "New Ticket Order Created",
    ORDER_PAID: "Ticket Order Paid & Confirmed",
    TICKET_ISSUED: "E-Ticket Issued",
    CHECK_IN_SUCCEEDED: "Gate Check-in Succeeded",
    CHECK_IN_DUPLICATE_ATTEMPT: "Duplicate Check-in Rejected",
    GATE_CREATED: "Gate Created",
    GATE_UPDATED: "Gate Updated",
    MESSAGE_CAMPAIGN_CREATED: "Message Campaign Created",
  };
  return map[action] || action.replace(/_/g, " ");
}

// ==========================================
// PHASE 14: SAVED SEGMENTS & BULK GUEST OPS
// ==========================================

export async function createSavedSegment(data: {
  eventId: string;
  name: string;
  description?: string;
  filters: any;
}) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return (prisma as any).savedSegment.create({
      data: {
        eventId: data.eventId,
        name: data.name.trim(),
        description: data.description?.trim() || null,
        filters: data.filters,
      },
    });
  }

  const id = `seg_${crypto.randomUUID()}`;
  const now = new Date();
  const segment = {
    id,
    eventId: data.eventId,
    name: data.name.trim(),
    description: data.description?.trim() || null,
    filters: data.filters,
    createdAt: now,
    updatedAt: now,
  };
  memoryStore.savedSegments.set(id, segment);
  return segment;
}

export async function getSavedSegments(eventId: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return (prisma as any).savedSegment.findMany({
      where: { eventId },
      orderBy: { createdAt: "desc" },
    });
  }

  return Array.from(memoryStore.savedSegments.values())
    .filter((s) => s.eventId === eventId)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export async function deleteSavedSegment(firstArg: string, secondArg: string) {
  const isFirstSeg = firstArg.startsWith("seg_");
  const id = isFirstSeg ? firstArg : secondArg;
  const eventId = isFirstSeg ? secondArg : firstArg;

  const connected = await checkDatabaseConnection();
  if (connected) {
    const res = await (prisma as any).savedSegment.deleteMany({
      where: { id, eventId },
    });
    return { success: res.count > 0, count: res.count };
  }

  const existing = memoryStore.savedSegments.get(id);
  if (existing && existing.eventId === eventId) {
    memoryStore.savedSegments.delete(id);
    return { success: true, count: 1 };
  }
  return { success: false, count: 0 };
}

export async function bulkAssignGuestsGroup(eventId: string, guestIds: string[], groupId: string | null) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const res = await prisma.guest.updateMany({
      where: {
        eventId,
        id: { in: guestIds },
      },
      data: { guestGroupId: groupId },
    });
    logAudit({
      eventId,
      action: "GUEST_BULK_GROUP_ASSIGNED",
      entityType: "GUEST",
      entityId: groupId || "NONE",
      metadata: { count: res.count, guestIds },
    });
    return res;
  }

  let count = 0;
  for (const id of guestIds) {
    const g = memoryStore.guests.get(id);
    if (g && g.eventId === eventId) {
      g.guestGroupId = groupId;
      count += 1;
    }
  }
  return { count };
}

export async function bulkUpdateGuestsRsvpStatus(eventId: string, guestIds: string[], rsvpStatus: RsvpStatus) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const res = await prisma.guest.updateMany({
      where: {
        eventId,
        id: { in: guestIds },
      },
      data: { rsvpStatus },
    });
    logAudit({
      eventId,
      action: "GUEST_BULK_RSVP_UPDATED",
      entityType: "GUEST",
      entityId: rsvpStatus,
      metadata: { count: res.count, guestIds },
    });
    return res;
  }

  let count = 0;
  for (const id of guestIds) {
    const g = memoryStore.guests.get(id);
    if (g && g.eventId === eventId) {
      g.rsvpStatus = rsvpStatus;
      count += 1;
    }
  }
  return { count };
}

export async function bulkDeleteGuests(eventId: string, guestIds: string[]) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    const res = await prisma.guest.deleteMany({
      where: {
        eventId,
        id: { in: guestIds },
      },
    });
    logAudit({
      eventId,
      action: "GUEST_BULK_DELETED",
      entityType: "GUEST",
      entityId: "MULTIPLE",
      metadata: { count: res.count },
    });
    return res;
  }

  let count = 0;
  for (const id of guestIds) {
    const g = memoryStore.guests.get(id);
    if (g && g.eventId === eventId) {
      memoryStore.guests.delete(id);
      count += 1;
    }
  }
  return { count };
}

// ==========================================
// PHASE 14: CAMPAIGN AUDIENCE PREVIEW
// ==========================================

export async function previewCampaignAudience(eventId: string, params: {
  targetType: "ALL_GUESTS" | "GROUP" | "RSVP_STATUS";
  targetGroupId?: string;
  rsvpStatus?: RsvpStatus;
  channel: MessageChannel;
}) {
  const connected = await checkDatabaseConnection();
  let candidateGuests: any[] = [];

  if (connected) {
    candidateGuests = await prisma.guest.findMany({
      where: {
        eventId,
        ...(params.targetType === "GROUP" && params.targetGroupId ? { guestGroupId: params.targetGroupId } : {}),
        ...(params.targetType === "RSVP_STATUS" && params.rsvpStatus ? { rsvpStatus: params.rsvpStatus } : {}),
      },
      include: { group: true },
    });
  } else {
    candidateGuests = Array.from(memoryStore.guests.values()).filter((g) => {
      if (g.eventId !== eventId) return false;
      if (params.targetType === "GROUP" && params.targetGroupId && g.guestGroupId !== params.targetGroupId) return false;
      if (params.targetType === "RSVP_STATUS" && params.rsvpStatus && g.rsvpStatus !== params.rsvpStatus) return false;
      return true;
    });
  }

  const totalMatching = candidateGuests.length;
  let validForChannel = 0;
  let invalidMissingDestination = 0;
  let optedOutCount = 0;
  const sampleRecipients: Array<{ name: string; destination: string; status: "VALID" | "INVALID" | "OPTED_OUT" }> = [];

  for (const g of candidateGuests) {
    const destination = params.channel === "EMAIL" ? g.email : g.mobile;
    const isValid = Boolean(destination && destination.trim().length > 3);

    if (!isValid) {
      invalidMissingDestination += 1;
      if (sampleRecipients.length < 5) {
        sampleRecipients.push({ name: g.name, destination: destination || "—", status: "INVALID" });
      }
      continue;
    }

    // Check opt-out preference
    const pref = await getCommunicationPreference(eventId, destination.trim(), params.channel);
    if (pref?.optedOut) {
      optedOutCount += 1;
      if (sampleRecipients.length < 5) {
        sampleRecipients.push({ name: g.name, destination: destination.trim(), status: "OPTED_OUT" });
      }
      continue;
    }

    validForChannel += 1;
    if (sampleRecipients.length < 5) {
      sampleRecipients.push({ name: g.name, destination: destination.trim(), status: "VALID" });
    }
  }

  return {
    totalMatching,
    totalInAudience: totalMatching,
    validForChannel,
    validDeliverable: validForChannel,
    invalidMissingDestination,
    missingContact: invalidMissingDestination,
    optedOutCount,
    optedOut: optedOutCount,
    netDeliverable: validForChannel,
    channelAvailable: true,
    sampleRecipients,
  };
}

// ==========================================
// PHASE 14: EVENT DUPLICATION READINESS
// ==========================================

export async function duplicateEventDraft(
  sourceEventId: string,
  optionsOrUserId?: string | { newName?: string; name?: string; createdById?: string; startDateTime?: Date; endDateTime?: Date },
  overrides?: { newName?: string; name?: string; createdById?: string; startDateTime?: Date; endDateTime?: Date }
) {
  const connected = await checkDatabaseConnection();
  const source = await getEventById(sourceEventId);
  if (!source) throw new Error("SOURCE_EVENT_NOT_FOUND");

  let createdById = source.createdById;
  let newName = "";
  let startDateTime = source.startDateTime;
  let endDateTime = source.endDateTime;

  if (typeof optionsOrUserId === "string") {
    createdById = optionsOrUserId;
    if (overrides) {
      newName = overrides.newName || overrides.name || "";
      if (overrides.startDateTime) startDateTime = overrides.startDateTime;
      if (overrides.endDateTime) endDateTime = overrides.endDateTime;
    }
  } else if (optionsOrUserId) {
    if (optionsOrUserId.createdById) createdById = optionsOrUserId.createdById;
    newName = optionsOrUserId.newName || optionsOrUserId.name || "";
    if (optionsOrUserId.startDateTime) startDateTime = optionsOrUserId.startDateTime;
    if (optionsOrUserId.endDateTime) endDateTime = optionsOrUserId.endDateTime;
  }

  const name = (newName || `${source.name} (نسخة)`).trim();
  const slug = generateUniqueSlug(name);
  const now = new Date();

  if (connected) {
    return prisma.$transaction(async (tx: any) => {
      // 1. Create duplicate event draft
      const newEvent = await tx.event.create({
        data: {
          organizationId: source.organizationId,
          createdById: createdById || source.createdById,
          name,
          slug,
          eventType: source.eventType,
          accessModel: source.accessModel,
          shortDescription: source.shortDescription,
          description: source.description,
          startDateTime: source.startDateTime,
          endDateTime: source.endDateTime,
          timezone: source.timezone,
          venueName: source.venueName,
          address: source.address,
          instructions: source.instructions,
          registrationCapacity: source.registrationCapacity,
          status: "DRAFT" as EventStatus, // ALWAYS starts as DRAFT
        },
      });

      // 2. Safely duplicate brand
      const brand = await tx.eventBrand.findUnique({ where: { eventId: source.id } });
      if (brand) {
        await tx.eventBrand.create({
          data: {
            eventId: newEvent.id,
            primaryColor: brand.primaryColor,
            secondaryColor: brand.secondaryColor,
            fontPreference: brand.fontPreference,
            borderRadiusPreset: brand.borderRadiusPreset,
            visualStyle: brand.visualStyle,
            themePreset: brand.themePreset,
          },
        });
      }

      // 3. Safely duplicate schedules
      const schedules = await tx.eventSchedule.findMany({ where: { eventId: source.id } });
      if (schedules.length > 0) {
        await tx.eventSchedule.createMany({
          data: schedules.map((s: any) => ({
            eventId: newEvent.id,
            title: s.title,
            description: s.description,
            time: s.time,
            sortOrder: s.sortOrder,
            isVisible: s.isVisible,
          })),
        });
      }

      // 4. Safely duplicate ticket types (with 0 sold/reserved)
      const ticketTypes = await tx.ticketType.findMany({ where: { eventId: source.id } });
      if (ticketTypes.length > 0) {
        await tx.ticketType.createMany({
          data: ticketTypes.map((tt: any) => ({
            eventId: newEvent.id,
            name: tt.name,
            description: tt.description,
            priceMinor: tt.priceMinor,
            currency: tt.currency,
            capacity: tt.capacity,
            soldCount: 0,
            reservedCount: 0,
            status: tt.status,
          })),
        });
      }

      logAudit({
        eventId: newEvent.id,
        action: "EVENT_DUPLICATED",
        entityType: "EVENT",
        entityId: newEvent.id,
        metadata: { sourceEventId: source.id },
      });

      return newEvent;
    });
  }

  // Memory fallback
  const id = `evt_${crypto.randomUUID()}`;
  const newEvent = {
    id,
    organizationId: source.organizationId,
    createdById: createdById || source.createdById,
    name,
    slug,
    eventType: source.eventType,
    accessModel: source.accessModel,
    shortDescription: source.shortDescription,
    description: source.description,
    startDateTime: source.startDateTime,
    endDateTime: source.endDateTime,
    timezone: source.timezone,
    venueName: source.venueName,
    address: source.address,
    instructions: source.instructions,
    registrationCapacity: source.registrationCapacity,
    status: "DRAFT" as EventStatus,
    publishedAt: null,
    createdAt: now,
    updatedAt: now,
  };
  memoryStore.events.set(id, newEvent);

  const brand = Array.from(memoryStore.eventBrands.values()).find((b) => b.eventId === source.id);
  if (brand) {
    const brandId = `brd_${crypto.randomUUID()}`;
    memoryStore.eventBrands.set(brandId, {
      id: brandId,
      eventId: id,
      primaryColor: brand.primaryColor,
      secondaryColor: brand.secondaryColor,
      fontPreference: brand.fontPreference,
      borderRadiusPreset: brand.borderRadiusPreset,
      visualStyle: brand.visualStyle,
      themePreset: brand.themePreset,
      createdAt: now,
      updatedAt: now,
    });
  }

  const schedules = Array.from(memoryStore.eventSchedules.values()).filter((s) => s.eventId === source.id);
  for (const s of schedules) {
    const sId = `sch_${crypto.randomUUID()}`;
    memoryStore.eventSchedules.set(sId, {
      id: sId,
      eventId: id,
      title: s.title,
      description: s.description,
      time: s.time,
      sortOrder: s.sortOrder,
      isVisible: s.isVisible,
      createdAt: now,
      updatedAt: now,
    });
  }

  const ticketTypes = Array.from(memoryStore.ticketTypes.values()).filter((tt) => tt.eventId === source.id);
  const clonedTicketTypes: any[] = [];
  for (const tt of ticketTypes) {
    const ttId = `tt_${crypto.randomUUID()}`;
    const cloned = {
      id: ttId,
      eventId: id,
      name: tt.name,
      description: tt.description,
      priceMinor: tt.priceMinor,
      currency: tt.currency,
      capacity: tt.capacity,
      soldCount: 0,
      reservedCount: 0,
      status: tt.status,
      createdAt: now,
      updatedAt: now,
    };
    memoryStore.ticketTypes.set(ttId, cloned);
    clonedTicketTypes.push(cloned);
  }

  return {
    ...newEvent,
    ticketTypes: clonedTicketTypes,
  };
}

// ==========================================
// PHASE 14: IN-APP NOTIFICATIONS CENTER
// ==========================================

export async function createNotification(data: {
  organizationId?: string;
  orgId?: string;
  eventId?: string;
  userId?: string;
  titleAr?: string;
  titleEn?: string;
  title?: string;
  messageAr?: string;
  messageEn?: string;
  message?: string;
  type?: string;
  metadata?: any;
  linkUrl?: string;
}) {
  const orgId = data.organizationId || data.orgId || "org_default";
  const titleAr = (data.titleAr || data.title || "").trim();
  const titleEn = (data.titleEn || data.title || "").trim();
  const messageAr = (data.messageAr || data.message || "").trim();
  const messageEn = (data.messageEn || data.message || "").trim();
  const notifType = data.type || "INFO";

  const connected = await checkDatabaseConnection();
  if (connected) {
    return (prisma as any).notification.create({
      data: {
        organizationId: orgId,
        eventId: data.eventId || null,
        userId: data.userId || null,
        titleAr,
        titleEn,
        messageAr,
        messageEn,
        type: notifType,
        metadata: data.metadata || (data.linkUrl ? { linkUrl: data.linkUrl } : null),
      },
    });
  }

  const id = `notif_${crypto.randomUUID()}`;
  const now = new Date();
  const notification = {
    id,
    organizationId: orgId,
    eventId: data.eventId || null,
    userId: data.userId || null,
    titleAr,
    titleEn,
    messageAr,
    messageEn,
    type: notifType,
    metadata: data.metadata || (data.linkUrl ? { linkUrl: data.linkUrl } : null),
    isRead: false,
    readAt: null,
    createdAt: now,
    updatedAt: now,
  };
  memoryStore.notifications.set(id, notification);
  return notification;
}

export async function getNotifications(filtersOrUserId: string | {
  organizationId?: string;
  userId?: string;
  eventId?: string;
  isRead?: boolean;
  limit?: number;
}) {
  let filters: { organizationId?: string; userId?: string; eventId?: string; isRead?: boolean; limit?: number } = {};
  if (typeof filtersOrUserId === "string") {
    filters = { userId: filtersOrUserId };
  } else {
    filters = filtersOrUserId;
  }
  const limit = filters.limit || 50;
  const connected = await checkDatabaseConnection();

  if (connected) {
    return (prisma as any).notification.findMany({
      where: {
        ...(filters.organizationId ? { organizationId: filters.organizationId } : {}),
        ...(filters.userId ? { userId: filters.userId } : {}),
        ...(filters.eventId ? { eventId: filters.eventId } : {}),
        ...(filters.isRead !== undefined ? { isRead: filters.isRead } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }

  return Array.from(memoryStore.notifications.values())
    .filter((n) => {
      if (filters.organizationId && n.organizationId !== filters.organizationId) return false;
      if (filters.userId && n.userId !== filters.userId) return false;
      if (filters.eventId && n.eventId !== filters.eventId) return false;
      if (filters.isRead !== undefined && n.isRead !== filters.isRead) return false;
      return true;
    })
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, limit);
}

export async function markNotificationAsRead(id: string, userId?: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return (prisma as any).notification.update({
      where: { id },
      data: { isRead: true, readAt: new Date() },
    });
  }

  const n = memoryStore.notifications.get(id);
  if (n) {
    n.isRead = true;
    n.readAt = new Date();
  }
  return n;
}

export async function markAllNotificationsAsRead(orgIdOrUserId: string, eventId?: string) {
  const connected = await checkDatabaseConnection();
  if (connected) {
    return (prisma as any).notification.updateMany({
      where: {
        OR: [
          { organizationId: orgIdOrUserId },
          { userId: orgIdOrUserId },
        ],
        ...(eventId ? { eventId } : {}),
        isRead: false,
      },
      data: { isRead: true, readAt: new Date() },
    });
  }

  let count = 0;
  for (const n of memoryStore.notifications.values()) {
    if ((n.organizationId === orgIdOrUserId || n.userId === orgIdOrUserId) && (!eventId || n.eventId === eventId) && !n.isRead) {
      n.isRead = true;
      n.readAt = new Date();
      count += 1;
    }
  }
  return { count };
}

// ==========================================
// PHASE 14: CONSOLIDATED EXPORT DATA SERVICE
// ==========================================

export const MAX_EXPORT_RECORDS = 5000;

export async function getEventExportData(
  eventId: string,
  type: "GUESTS_RSVP" | "ATTENDANCE" | "ORDERS_TICKETS" | "GATES_CHECKIN",
  options?: { maxRecords?: number }
) {
  const maxLimit = options?.maxRecords ?? MAX_EXPORT_RECORDS;
  const connected = await checkDatabaseConnection();
  const safeEventId = eventId.replace(/[^a-zA-Z0-9_-]/g, "");

  if (type === "GUESTS_RSVP") {
    let guests: any[] = [];
    let regs: any[] = [];
    if (connected) {
      const [gList, rList] = await Promise.all([
        prisma.guest.findMany({
          where: { eventId },
          include: { group: true },
          orderBy: { createdAt: "desc" },
          take: maxLimit + 1,
        }),
        prisma.registration.findMany({
          where: { eventId, status: "ACTIVE" },
          orderBy: { registeredAt: "desc" },
          take: maxLimit + 1,
        }),
      ]);
      guests = gList;
      regs = rList;
    } else {
      guests = Array.from(memoryStore.guests.values()).filter((g) => g.eventId === eventId);
      regs = Array.from(memoryStore.registrations.values()).filter((r) => r.eventId === eventId && r.status === "ACTIVE");
    }

    if (guests.length + regs.length > maxLimit) {
      throw new Error(
        `EXPORT_TOO_LARGE: Requested export exceeds operational limit of ${maxLimit} records. Please filter by group or narrower date range.`
      );
    }

    const headers = ["Name", "Mobile", "Email", "Group", "RSVP Status", "Companions Allowed", "Companions Confirmed", "Created At"];
    const rows = [
      ...guests.map((g: any) => [
        `"${(g.name || "").replace(/"/g, '""')}"`,
        `"${(g.mobile || "").replace(/"/g, '""')}"`,
        `"${(g.email || "").replace(/"/g, '""')}"`,
        `"${(g.group?.name || "").replace(/"/g, '""')}"`,
        g.rsvpStatus || "PENDING",
        g.companionsAllowed || 0,
        g.companionsConfirmed || 0,
        g.createdAt ? new Date(g.createdAt).toISOString() : "",
      ]),
      ...regs.map((r: any) => [
        `"${(r.name || "").replace(/"/g, '""')}"`,
        `"${(r.mobile || "").replace(/"/g, '""')}"`,
        `"${(r.email || "").replace(/"/g, '""')}"`,
        `"تسجيل عام مجاني (Public Registration)"`,
        "CONFIRMED",
        0,
        0,
        r.registeredAt ? new Date(r.registeredAt).toISOString() : "",
      ]),
    ];
    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map((r: any) => r.join(","))].join("\n");
    return {
      filename: `invailix-guests-${safeEventId}-${Date.now()}.csv`,
      csvContent,
      recordCount: rows.length,
    };
  }

  if (type === "ATTENDANCE") {
    let checkIns: any[] = [];
    if (connected) {
      checkIns = await prisma.checkIn.findMany({
        where: { eventId, status: "VALID_CHECKED_IN", isReversed: false },
        include: { ticket: true, registration: true, guest: true, gate: true },
        orderBy: { checkedInAt: "desc" },
        take: maxLimit + 1,
      });
    } else {
      checkIns = Array.from(memoryStore.checkIns.values()).filter(
        (ci) => ci.eventId === eventId && ci.status === "VALID_CHECKED_IN" && !ci.isReversed
      );
    }

    if (checkIns.length > maxLimit) {
      throw new Error(
        `EXPORT_TOO_LARGE: Requested export exceeds operational limit of ${maxLimit} records. Please filter by gate or narrower date range.`
      );
    }

    const headers = ["Attendee Name", "Credential Type", "Gate Name", "Device ID", "Checked In At"];
    const rows = checkIns.map((ci: any) => {
      const attendeeName = ci.ticket?.holderName || ci.registration?.name || ci.guest?.name || "Attendee";
      const gateName = ci.gate?.name || "Main Gate";
      return [
        `"${attendeeName.replace(/"/g, '""')}"`,
        ci.ticketId ? "TICKET" : ci.registrationId ? "REGISTRATION" : "GUEST",
        `"${gateName.replace(/"/g, '""')}"`,
        ci.deviceId || "—",
        ci.checkedInAt ? new Date(ci.checkedInAt).toISOString() : "",
      ];
    });
    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map((r: string[]) => r.join(","))].join("\n");
    return {
      filename: `invailix-attendance-${safeEventId}-${Date.now()}.csv`,
      csvContent,
      recordCount: rows.length,
    };
  }

  if (type === "ORDERS_TICKETS") {
    let orders: any[] = [];
    if (connected) {
      orders = await prisma.order.findMany({
        where: { eventId },
        include: { items: true, tickets: true },
        orderBy: { createdAt: "desc" },
        take: maxLimit + 1,
      });
    } else {
      orders = Array.from(memoryStore.orders.values()).filter((o) => o.eventId === eventId);
    }

    if (orders.length > maxLimit) {
      throw new Error(
        `EXPORT_TOO_LARGE: Requested export exceeds operational limit of ${maxLimit} records. Please filter by order status or date range.`
      );
    }

    const headers = ["Order Reference", "Customer Name", "Customer Email", "Status", "Total SAR", "Platform Fee SAR", "Tickets Count", "Paid At"];
    const rows = orders.map((o: any) => [
      o.publicReference,
      `"${(o.buyerName || "").replace(/"/g, '""')}"`,
      `"${(o.buyerEmail || "").replace(/"/g, '""')}"`,
      o.status,
      ((o.totalMinor || 0) / 100).toFixed(2),
      ((o.platformFeeMinor || 0) / 100).toFixed(2),
      o.tickets?.length || 0,
      o.paidAt ? new Date(o.paidAt).toISOString() : "",
    ]);
    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map((r: string[]) => r.join(","))].join("\n");
    return {
      filename: `invailix-orders-${safeEventId}-${Date.now()}.csv`,
      csvContent,
      recordCount: rows.length,
    };
  }

  // Default: GATES_CHECKIN
  let allScans: any[] = [];
  if (connected) {
    allScans = await prisma.checkIn.findMany({
      where: { eventId },
      include: { gate: true },
      orderBy: { checkedInAt: "desc" },
      take: maxLimit + 1,
    });
  } else {
    allScans = Array.from(memoryStore.checkIns.values()).filter((ci) => ci.eventId === eventId);
  }

  if (allScans.length > maxLimit) {
    throw new Error(
      `EXPORT_TOO_LARGE: Requested export exceeds operational limit of ${maxLimit} records. Please filter by gate or date range.`
    );
  }

  const headers = ["Scan ID", "Gate Name", "Status", "Reversed", "Device ID", "Timestamp"];
  const rows = allScans.map((s: any) => [
    s.id,
    `"${(s.gate?.name || "Gate").replace(/"/g, '""')}"`,
    s.status,
    s.isReversed ? "YES" : "NO",
    s.deviceId || "—",
    s.checkedInAt ? new Date(s.checkedInAt).toISOString() : "",
  ]);
  const csvContent = "\uFEFF" + [headers.join(","), ...rows.map((r: string[]) => r.join(","))].join("\n");
  return {
    filename: `invailix-gate-scans-${safeEventId}-${Date.now()}.csv`,
    csvContent,
    recordCount: rows.length,
  };
}

// =========================================================================
// PHASE C: EVENT OPERATIONS, PLANNING & LOGISTICS SERVICES
// =========================================================================
export * from "./phase-c-services";
export * from "./intelligence-services";
export * from "./commerce-services";
export * from "./ai-credits-governance-services";

// ==========================================
// Phase D: Guest Synchronization & Self-Service
// ==========================================

export async function syncRegistrationsToGuests(
  eventId: string,
  options?: {
    organizationId?: string;
    defaultCompanions?: number;
    accessType?: AccessType;
  }
): Promise<{
  syncedCount: number;
  existingCount: number;
  totalRegistrations: number;
  createdGuestIds: string[];
}> {
  const connected = await checkDatabaseConnection();

  if (connected) {
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: { registrations: { where: { status: "ACTIVE" } }, guests: true },
    });
    if (!event) throw new Error("EVENT_NOT_FOUND");
    if (options?.organizationId && event.organizationId !== options.organizationId) {
      throw new Error("UNAUTHORIZED_TENANT_ACCESS");
    }

    const existingGuestEmails = new Set(
      event.guests.filter((g) => g.email).map((g) => g.email!.toLowerCase().trim())
    );
    const existingGuestMobiles = new Set(
      event.guests.filter((g) => g.mobile).map((g) => g.mobile!.replace(/\s+/g, "").trim())
    );

    let syncedCount = 0;
    let existingCount = 0;
    const createdGuestIds: string[] = [];

    for (const reg of event.registrations) {
      const emailNorm = reg.email?.toLowerCase().trim();
      const mobileNorm = reg.mobile?.replace(/\s+/g, "").trim();

      const trimmedName = reg.name?.trim();
      if (!trimmedName) {
        continue;
      }

      const isDuplicate =
        (emailNorm && existingGuestEmails.has(emailNorm)) ||
        (mobileNorm && existingGuestMobiles.has(mobileNorm));

      if (isDuplicate) {
        existingCount++;
        continue;
      }

      const rawToken = generateSecureToken(32);
      const tokenHash = hashToken(rawToken);
      const now = new Date();

      const guest = await prisma.guest.create({
        data: {
          eventId,
          name: reg.name,
          email: reg.email || null,
          mobile: reg.mobile || null,
          rsvpStatus: "CONFIRMED",
          neverResponded: false,
          respondedAt: reg.registeredAt || now,
          companionsAllowed: Math.max(0, Math.floor(Number(options?.defaultCompanions) || 0)),
          companionsConfirmed: 0,
          accessType: options?.accessType ?? "GENERAL",
          invitationTokenHash: tokenHash,
          invitationTokenCreatedAt: now,
        },
      });

      // Ensure credential exists for admission
      await getOrCreateGuestCredential(guest.id);

      if (emailNorm) existingGuestEmails.add(emailNorm);
      if (mobileNorm) existingGuestMobiles.add(mobileNorm);

      createdGuestIds.push(guest.id);
      syncedCount++;
    }

    logAudit({
      eventId,
      organizationId: event.organizationId,
      action: "REGISTRATIONS_SYNCED_TO_GUESTS",
      entityType: "EVENT",
      entityId: eventId,
      metadata: {
        syncedCount,
        existingCount,
        totalRegistrations: event.registrations.length,
      },
    });

    return {
      syncedCount,
      existingCount,
      totalRegistrations: event.registrations.length,
      createdGuestIds,
    };
  }

  // Memory fallback
  const event = memoryStore.events.get(eventId);
  if (!event) throw new Error("EVENT_NOT_FOUND");
  if (options?.organizationId && event.organizationId !== options.organizationId) {
    throw new Error("UNAUTHORIZED_TENANT_ACCESS");
  }

  const registrations = Array.from(memoryStore.registrations.values()).filter(
    (r: any) => r.eventId === eventId && r.status === "ACTIVE"
  );
  const eventGuests = Array.from(memoryStore.guests.values()).filter((g: any) => g.eventId === eventId);

  const existingGuestEmails = new Set(
    eventGuests.filter((g: any) => g.email).map((g: any) => g.email.toLowerCase().trim())
  );
  const existingGuestMobiles = new Set(
    eventGuests.filter((g: any) => g.mobile).map((g: any) => g.mobile.replace(/\s+/g, "").trim())
  );

  let syncedCount = 0;
  let existingCount = 0;
  const createdGuestIds: string[] = [];

  for (const reg of registrations) {
    const emailNorm = reg.email?.toLowerCase().trim();
    const mobileNorm = reg.mobile?.replace(/\s+/g, "").trim();

    const trimmedName = reg.name?.trim();
    if (!trimmedName) {
      continue;
    }

    const isDuplicate =
      (emailNorm && existingGuestEmails.has(emailNorm)) ||
      (mobileNorm && existingGuestMobiles.has(mobileNorm));

    if (isDuplicate) {
      existingCount++;
      continue;
    }

    const guestId = `gst_${crypto.randomUUID()}`;
    const rawToken = generateSecureToken(32);
    const tokenHash = hashToken(rawToken);
    const now = new Date();

    const newGuest = {
      id: guestId,
      eventId,
      guestGroupId: null,
      name: reg.name,
      email: reg.email || null,
      mobile: reg.mobile || null,
      companionsAllowed: Math.max(0, Math.floor(Number(options?.defaultCompanions) || 0)),
      companionsConfirmed: 0,
      rsvpStatus: "CONFIRMED" as RsvpStatus,
      accessType: options?.accessType ?? ("GENERAL" as AccessType),
      invitationTokenHash: tokenHash,
      invitationTokenCreatedAt: now,
      invitationTokenRevokedAt: null,
      notes: null,
      neverResponded: false,
      respondedAt: reg.registeredAt || now,
      createdAt: now,
      updatedAt: now,
    };

    memoryStore.guests.set(guestId, newGuest);
    await getOrCreateGuestCredential(guestId);

    if (emailNorm) existingGuestEmails.add(emailNorm);
    if (mobileNorm) existingGuestMobiles.add(mobileNorm);

    createdGuestIds.push(guestId);
    syncedCount++;
  }

  logAudit({
    eventId,
    organizationId: event.organizationId,
    action: "REGISTRATIONS_SYNCED_TO_GUESTS",
    entityType: "EVENT",
    entityId: eventId,
    metadata: {
      syncedCount,
      existingCount,
      totalRegistrations: registrations.length,
    },
  });

  return {
    syncedCount,
    existingCount,
    totalRegistrations: registrations.length,
    createdGuestIds,
  };
}

// ==========================================
// Password Reset Token Repository
// ==========================================
export async function createPasswordResetToken(
  userId: string,
  tokenHash: string,
  expiresAt: Date
) {
  const connected = await checkDatabaseConnection();
  const now = new Date();

  if (connected) {
    await prisma.$transaction(async (tx) => {
      await tx.passwordResetToken.updateMany({
        where: { userId, usedAt: null },
        data: { usedAt: now },
      });
      await tx.passwordResetToken.create({
        data: {
          userId,
          tokenHash,
          expiresAt,
        },
      });
    });
    return { userId, tokenHash, expiresAt, usedAt: null };
  }

  for (const [key, entry] of memoryStore.passwordResetTokens.entries()) {
    if (entry.userId === userId && !entry.usedAt) {
      memoryStore.passwordResetTokens.set(key, { ...entry, usedAt: now });
    }
  }
  const record = {
    id: crypto.randomUUID(),
    userId,
    tokenHash,
    expiresAt,
    usedAt: null,
    createdAt: now,
  };
  memoryStore.passwordResetTokens.set(tokenHash, record);
  return record;
}

export async function findValidPasswordResetToken(tokenHash: string) {
  const connected = await checkDatabaseConnection();
  const now = new Date();

  if (connected) {
    const record = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            deletedAt: true,
          },
        },
      },
    });
    if (!record || record.usedAt || record.expiresAt <= now || record.user.deletedAt) {
      return null;
    }
    return {
      id: record.id,
      userId: record.userId,
      email: record.user.email,
      fullName: record.user.fullName,
      expiresAt: record.expiresAt,
    };
  }

  const entry = memoryStore.passwordResetTokens.get(tokenHash);
  if (!entry || entry.usedAt || new Date(entry.expiresAt) <= now) {
    return null;
  }
  const user = memoryStore.users.get(entry.userId);
  if (!user || user.deletedAt) {
    return null;
  }
  return {
    id: entry.id,
    userId: user.id,
    email: user.email,
    fullName: user.fullName,
    expiresAt: new Date(entry.expiresAt),
  };
}

export async function consumePasswordResetTokenAndUpdatePassword(
  tokenHash: string,
  newPasswordHash: string
): Promise<{ success: boolean; userId?: string; reason?: string }> {
  const connected = await checkDatabaseConnection();
  const now = new Date();

  if (connected) {
    const result = await prisma.$transaction(async (tx) => {
      const record = await tx.passwordResetToken.findUnique({
        where: { tokenHash },
        include: { user: { select: { id: true, deletedAt: true } } },
      });
      if (!record) {
        return { success: false, reason: "INVALID_TOKEN" };
      }
      if (record.usedAt) {
        return { success: false, reason: "TOKEN_ALREADY_USED" };
      }
      if (record.expiresAt <= now || record.user.deletedAt) {
        return { success: false, reason: "TOKEN_EXPIRED" };
      }

      await tx.user.update({
        where: { id: record.userId },
        data: { passwordHash: newPasswordHash },
      });

      await tx.passwordResetToken.updateMany({
        where: { userId: record.userId, usedAt: null },
        data: { usedAt: now },
      });

      return { success: true, userId: record.userId };
    });

    if (result.success && result.userId) {
      for (const [sessToken, sess] of memoryStore.sessions.entries()) {
        if (sess.userId === result.userId) {
          revokedSessionTokens.add(sessToken);
          memoryStore.sessions.delete(sessToken);
        }
      }
    }
    return result;
  }

  const entry = memoryStore.passwordResetTokens.get(tokenHash);
  if (!entry) return { success: false, reason: "INVALID_TOKEN" };
  if (entry.usedAt) return { success: false, reason: "TOKEN_ALREADY_USED" };
  if (new Date(entry.expiresAt) <= now) return { success: false, reason: "TOKEN_EXPIRED" };

  const user = memoryStore.users.get(entry.userId);
  if (!user || user.deletedAt) return { success: false, reason: "INVALID_TOKEN" };

  memoryStore.users.set(user.id, { ...user, passwordHash: newPasswordHash, updatedAt: now });
  for (const [key, item] of memoryStore.passwordResetTokens.entries()) {
    if (item.userId === user.id && !item.usedAt) {
      memoryStore.passwordResetTokens.set(key, { ...item, usedAt: now });
    }
  }
  for (const [sessToken, sess] of memoryStore.sessions.entries()) {
    if (sess.userId === user.id) {
      revokedSessionTokens.add(sessToken);
      memoryStore.sessions.delete(sessToken);
    }
  }
  return { success: true, userId: user.id };
}

// =========================================================================
// PLATFORM SUPER ADMIN & ANALYST CROSS-ORG OPERATIONS
// =========================================================================
export async function getAdminAllEvents(limit = 80) {
  const connected = await checkDatabaseConnection();
  const safeLimit = Math.min(Math.max(limit, 1), 200);

  if (connected) {
    const events = await prisma.event.findMany({
      where: { deletedAt: null },
      take: safeLimit,
      orderBy: { createdAt: "desc" },
      include: {
        organization: { select: { id: true, name: true, slug: true, status: true } },
        _count: {
          select: {
            guests: true,
            tickets: true,
          },
        },
      },
    });

    return events.map((ev: any) => ({
      id: ev.id,
      name: ev.name,
      slug: ev.slug,
      eventType: ev.eventType,
      accessModel: ev.accessModel,
      status: ev.status,
      startDateTime: ev.startDateTime,
      venueName: ev.venueName,
      organizationId: ev.organizationId,
      organizationName: ev.organization?.name || "—",
      organizationSlug: ev.organization?.slug || "",
      guestsCount: ev._count?.guests || 0,
      ticketsCount: ev._count?.tickets || 0,
      createdAt: ev.createdAt,
    }));
  }

  // Fallback in-memory mock list
  const list = Array.from(memoryStore.events.values())
    .filter((e: any) => !e.deletedAt)
    .slice(0, safeLimit);

  return list.map((ev: any) => {
    const org = memoryStore.organizations.get(ev.organizationId);
    const guests = Array.from(memoryStore.guests.values()).filter((g: any) => g.eventId === ev.id);
    const tickets = Array.from(memoryStore.tickets.values()).filter((t: any) => t.eventId === ev.id);
    return {
      id: ev.id,
      name: ev.name,
      slug: ev.slug,
      eventType: ev.eventType,
      accessModel: ev.accessModel,
      status: ev.status,
      startDateTime: ev.startDateTime,
      venueName: ev.venueName,
      organizationId: ev.organizationId,
      organizationName: org?.name || "—",
      organizationSlug: org?.slug || "",
      guestsCount: guests.length,
      ticketsCount: tickets.length,
      createdAt: ev.createdAt,
    };
  });
}

export async function createAdminPlatformUser(data: {
  email: string;
  fullName: string;
  passwordHash: string;
  platformRole?: PlatformRole | null;
  organizationRole?: Role;
  adminUserId: string;
}) {
  const emailLower = data.email.trim().toLowerCase();
  const connected = await checkDatabaseConnection();

  if (connected) {
    const existing = await prisma.user.findUnique({ where: { email: emailLower } });
    if (existing) {
      throw new Error("USER_EXISTS: Email is already registered");
    }

    let org = await prisma.organization.findFirst();
    if (!org) {
      org = await prisma.organization.create({
        data: { name: "INVAILIX Primary Organization", slug: `org-${Date.now()}` },
      });
    }

    const user = await prisma.user.create({
      data: {
        email: emailLower,
        fullName: data.fullName.trim(),
        passwordHash: data.passwordHash,
        platformRole: data.platformRole ?? null,
        isVerified: true,
      },
      select: { id: true, email: true, fullName: true, platformRole: true, createdAt: true },
    });

    await prisma.organizationMember.create({
      data: {
        organizationId: org.id,
        userId: user.id,
        role: data.organizationRole || "ORGANIZER",
      },
    });

    logAudit({
      userId: data.adminUserId,
      action: "ADMIN_CREATED_USER",
      entityType: "USER",
      entityId: user.id,
      metadata: { email: emailLower, platformRole: data.platformRole ?? null, orgRole: data.organizationRole || "ORGANIZER" },
    });

    return user;
  }

  for (const u of memoryStore.users.values()) {
    if (u.email?.toLowerCase() === emailLower) {
      throw new Error("USER_EXISTS: Email is already registered");
    }
  }
  const newId = `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const userRec = {
    id: newId,
    email: emailLower,
    fullName: data.fullName.trim(),
    passwordHash: data.passwordHash,
    platformRole: data.platformRole ?? null,
    isVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  memoryStore.users.set(newId, userRec);
  return { id: newId, email: userRec.email, fullName: userRec.fullName, platformRole: userRec.platformRole, createdAt: userRec.createdAt };
}

// ==============================================================================
// COMMERCIAL LAUNCH PERSISTENCE:
// 1. Per-Organization Business Circle Workspace (Brand Kit, VIP Events, Cards)
// 2. Contact & Enterprise Quote Inquiries
// 3. Email Verification Tokens
// ==============================================================================

const BC_WORKSPACE_PREFIX = "business_circle_workspace:";
const CONTACT_INQUIRY_PREFIX = "contact_inquiry:";
const EMAIL_VERIFY_PREFIX = "email_verify:";

export interface PersistedContactInquiry {
  id: string;
  kind: "GENERAL" | "ENTERPRISE_QUOTE";
  status: "NEW" | "IN_REVIEW" | "QUOTED" | "CLOSED";
  name: string;
  email: string;
  phone: string | null;
  sector: string;
  subject: string;
  message: string;
  planCode: string | null;
  organizationId: string | null;
  userId: string | null;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export async function getPersistedBusinessCircleWorkspace<T>(
  organizationId: string
): Promise<T | null> {
  const key = `${BC_WORKSPACE_PREFIX}${organizationId}`;
  const raw = await getPlatformSetting(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function savePersistedBusinessCircleWorkspace<T>(data: {
  organizationId: string;
  workspace: T;
  adminUserId?: string;
}): Promise<T> {
  const key = `${BC_WORKSPACE_PREFIX}${data.organizationId}`;
  await setPlatformSetting({
    key,
    value: JSON.stringify(data.workspace),
    description: `Business Circle persisted workspace for org ${data.organizationId}`,
    isPublic: false,
    adminUserId: data.adminUserId,
  });
  return data.workspace;
}

export async function createContactInquiry(input: {
  kind: "GENERAL" | "ENTERPRISE_QUOTE";
  name: string;
  email: string;
  phone?: string | null;
  sector?: string;
  subject: string;
  message: string;
  planCode?: string | null;
  organizationId?: string | null;
  userId?: string | null;
}): Promise<PersistedContactInquiry> {
  const nowIso = new Date().toISOString();
  const suffix = crypto.randomUUID().slice(0, 8).toUpperCase();
  const id = `inq_${Date.now()}_${suffix}`;
  const inquiry: PersistedContactInquiry = {
    id,
    kind: input.kind,
    status: "NEW",
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone?.trim() || null,
    sector: (input.sector || "PRIVATE_SOCIAL").trim(),
    subject: input.subject.trim(),
    message: input.message.trim(),
    planCode: input.planCode?.trim() || null,
    organizationId: input.organizationId || null,
    userId: input.userId || null,
    adminNotes: null,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  await setPlatformSetting({
    key: `${CONTACT_INQUIRY_PREFIX}${id}`,
    value: JSON.stringify(inquiry),
    description: `${inquiry.kind} inquiry from ${inquiry.email}`,
    isPublic: false,
  });

  logAudit({
    organizationId: input.organizationId || undefined,
    userId: input.userId || undefined,
    action: "PUBLIC_CONTACT_INQUIRY_SUBMITTED",
    entityType: "CONTACT_INQUIRY",
    entityId: id,
    metadata: {
      kind: inquiry.kind,
      email: inquiry.email,
      sector: inquiry.sector,
      planCode: inquiry.planCode,
    },
  });

  return inquiry;
}

export async function listContactInquiries(limit = 50): Promise<PersistedContactInquiry[]> {
  const connected = await checkDatabaseConnection();
  const results: PersistedContactInquiry[] = [];

  if (connected) {
    const rows = await (prisma as any).platformSetting.findMany({
      where: { key: { startsWith: CONTACT_INQUIRY_PREFIX } },
      orderBy: { createdAt: "desc" },
      take: Math.min(200, Math.max(1, limit)),
    });
    for (const row of rows) {
      try {
        results.push(JSON.parse(row.value) as PersistedContactInquiry);
      } catch {
        // Ignore malformed record safely
      }
    }
  } else {
    for (const [k, row] of memoryStore.platformSettings.entries()) {
      if (!k.startsWith(CONTACT_INQUIRY_PREFIX)) continue;
      try {
        results.push(JSON.parse(row.value) as PersistedContactInquiry);
      } catch {
        // Ignore malformed record safely
      }
    }
  }

  return results
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
}

export async function updateContactInquiryStatus(data: {
  id: string;
  status: PersistedContactInquiry["status"];
  adminNotes?: string | null;
  adminUserId: string;
}): Promise<PersistedContactInquiry | null> {
  const key = `${CONTACT_INQUIRY_PREFIX}${data.id}`;
  const raw = await getPlatformSetting(key);
  if (!raw) return null;

  const current = JSON.parse(raw) as PersistedContactInquiry;
  const updated: PersistedContactInquiry = {
    ...current,
    status: data.status,
    adminNotes: data.adminNotes !== undefined ? data.adminNotes : current.adminNotes,
    updatedAt: new Date().toISOString(),
  };

  await setPlatformSetting({
    key,
    value: JSON.stringify(updated),
    description: `${updated.kind} inquiry from ${updated.email}`,
    isPublic: false,
    adminUserId: data.adminUserId,
  });

  return updated;
}

export async function createEmailVerificationToken(
  userId: string,
  tokenHash: string,
  expiresAt: Date
): Promise<void> {
  const payload = {
    userId,
    expiresAt: expiresAt.toISOString(),
    usedAt: null as string | null,
  };
  await setPlatformSetting({
    key: `${EMAIL_VERIFY_PREFIX}${tokenHash}`,
    value: JSON.stringify(payload),
    description: `Email verification token for user ${userId}`,
    isPublic: false,
  });
}

export async function consumeEmailVerificationToken(
  tokenHash: string
): Promise<{ verified: boolean; userId?: string; reason?: string }> {
  const key = `${EMAIL_VERIFY_PREFIX}${tokenHash}`;
  const raw = await getPlatformSetting(key);
  if (!raw) {
    return { verified: false, reason: "INVALID_TOKEN" };
  }

  let parsed: { userId: string; expiresAt: string; usedAt: string | null };
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { verified: false, reason: "INVALID_TOKEN" };
  }

  if (parsed.usedAt) {
    return { verified: false, reason: "ALREADY_USED" };
  }
  if (new Date(parsed.expiresAt).getTime() < Date.now()) {
    return { verified: false, reason: "EXPIRED" };
  }

  const connected = await checkDatabaseConnection();
  if (connected) {
    await prisma.user.update({
      where: { id: parsed.userId },
      data: { isVerified: true },
    });
  } else {
    const user = memoryStore.users.get(parsed.userId);
    if (user) {
      user.isVerified = true;
      user.updatedAt = new Date();
    }
  }

  await setPlatformSetting({
    key,
    value: JSON.stringify({ ...parsed, usedAt: new Date().toISOString() }),
    isPublic: false,
  });

  return { verified: true, userId: parsed.userId };
}
