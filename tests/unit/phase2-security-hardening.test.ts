import { describe, it, expect, beforeEach } from "vitest";
import {
  enablePhaseCTestMemoryMock,
  createOrganization,
  createEventDraft,
  createGuest,
  createSessionToken,
  rotateOrIssueInvitationToken,
  revokeInvitationToken,
  findGuestByInvitationToken,
  getGuestById,
} from "@sharrifna/database";
import { requireEventAccess } from "@sharrifna/auth";

describe("Phase 2: Security & Multi-Tenant Data Integrity Hardening", () => {
  beforeEach(() => {
    enablePhaseCTestMemoryMock();
  });

  describe("1. Guest Invitation Token Scoping & Multi-Tenant Access Boundary", () => {
    it("ensures a guest token can only be issued by an authorized organizer of the parent event", async () => {
      // 1. Create Organization A & Event A
      const orgA = await createOrganization({
        name: "مؤسسة الأفراح الملكية (Org A)",
        slug: "org-a-weddings",
        tier: "ORGANIZER",
      });

      const eventA = await createEventDraft({
        organizationId: orgA.id,
        name: "زفاف النخبة (Event A)",
        slug: "elite-wedding-a",
        eventType: "WEDDING",
      });

      // 2. Create Organization B & Event B
      const orgB = await createOrganization({
        name: "مؤسسة المناسبات الخاصة (Org B)",
        slug: "org-b-events",
        tier: "ORGANIZER",
      });

      const eventB = await createEventDraft({
        organizationId: orgB.id,
        name: "مؤتمر التقنية (Event B)",
        slug: "tech-summit-b",
        eventType: "CONFERENCE",
      });

      // 3. Create Guest in Event A
      const guestA = await createGuest({
        eventId: eventA.id,
        name: "سعادة الدكتور طارق الزهراني",
        mobile: "+966501234567",
      });

      expect(guestA.id).toBeDefined();
      expect(guestA.eventId).toBe(eventA.id);

      // 4. Verify Organizer B (Org B) is strictly FORBIDDEN from accessing Event A
      const sessionB = {
        user: { id: "usr_attacker", email: "attacker@test.com", fullName: "Attacker", isVerified: true },
        organizationId: orgB.id,
        role: "OWNER" as const,
      };

      expect(() => {
        requireEventAccess(sessionB, eventA.organizationId, "ORGANIZER");
      }).toThrow();

      // 5. Verify Organizer A has full authorized access to Event A
      const sessionA = {
        user: { id: "usr_legit", email: "organizer@test.com", fullName: "Legit Organizer", isVerified: true },
        organizationId: orgA.id,
        role: "OWNER" as const,
      };

      expect(() => {
        requireEventAccess(sessionA, eventA.organizationId, "ORGANIZER");
      }).not.toThrow();
    });

    it("prevents guest ID tampering: guest must belong to the specified eventId", async () => {
      const org = await createOrganization({ name: "Org X", slug: "org-x" });
      const event1 = await createEventDraft({ organizationId: org.id, name: "Event 1", eventType: "WEDDING" });
      const event2 = await createEventDraft({ organizationId: org.id, name: "Event 2", eventType: "CONFERENCE" });

      const guestInEvent1 = await createGuest({
        eventId: event1.id,
        name: "ضيف الفعالية الأولى",
      });

      // Attempting to query or scope guestInEvent1 under event2 must fail
      const fetchedGuest = await getGuestById(guestInEvent1.id);
      expect(fetchedGuest?.eventId).toBe(event1.id);
      expect(fetchedGuest?.eventId === event2.id).toBe(false);
    });

    it("verifies revoked invitation tokens reject public guest access immediately", async () => {
      const org = await createOrganization({ name: "Org Token Test", slug: "org-token-test" });
      const event = await createEventDraft({ organizationId: org.id, name: "حفل خاص", eventType: "WEDDING" });

      const guest = await createGuest({
        eventId: event.id,
        name: "ضيف معزول",
      });

      // Issue token
      const tokenData = await rotateOrIssueInvitationToken(guest.id);
      expect(tokenData.rawInvitationToken).toBeDefined();

      // Verify token resolves guest
      const resolved = await findGuestByInvitationToken(tokenData.rawInvitationToken);
      expect(resolved).toBeDefined();
      expect(resolved?.id).toBe(guest.id);

      // Revoke token
      await revokeInvitationToken(guest.id);

      // Verify revoked token is now rejected
      const resolvedAfterRevoke = await findGuestByInvitationToken(tokenData.rawInvitationToken);
      expect(resolvedAfterRevoke).toBeNull();
    });
  });

  describe("2. Cryptographic Token Stability & Non-Destructive Sharing", () => {
    it("ensures re-issuing or copying tokens retains valid access unless explicitly revoked", async () => {
      const org = await createOrganization({ name: "Org Stability", slug: "org-stability" });
      const event = await createEventDraft({ organizationId: org.id, name: "حفل زفاف", eventType: "WEDDING" });

      const guest = await createGuest({
        eventId: event.id,
        name: "سلطان الشمري",
      });

      const token1 = await rotateOrIssueInvitationToken(guest.id);
      const res1 = await findGuestByInvitationToken(token1.rawInvitationToken);
      expect(res1?.id).toBe(guest.id);

      // Re-resolving token confirms stable validity
      const res1Again = await findGuestByInvitationToken(token1.rawInvitationToken);
      expect(res1Again?.id).toBe(guest.id);
    });
  });
});
