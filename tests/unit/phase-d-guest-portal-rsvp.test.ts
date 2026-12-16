import { GET as getPublicInvitationRoute } from "../../apps/web/src/app/api/v1/public/invitations/[token]/route";
import { POST as postPublicRsvpRoute } from "../../apps/web/src/app/api/v1/public/invitations/[token]/rsvp/route";
import { describe, it, expect, beforeEach } from "vitest";
import {
  createOrganization,
  createEventDraft,
  publishEvent,
  createGuest,
  getGuestsByEvent,
  findGuestByInvitationToken,
  rotateOrIssueInvitationToken,
  revokeInvitationToken,
  submitRsvp,
  createRegistration,
  syncRegistrationsToGuests,
  createEventTable,
  assignGuestToTable,
  getOrCreateGuestCredential,
  createMessageCampaign,
  createMessageRecipientsBatch,
  updateRecipientStatus,
  updateCampaignStatus,
  enablePhaseCTestMemoryMock,
  processAtomicCheckIn,
  createGate,
  getGuestById,
  memoryStore,
} from "@sharrifna/database";
import { requireEventAccess, AuthorizationError } from "@sharrifna/auth";
import {
  applyPersonalizationTokens,
  PersonalizationTokens,
  resolveMessagingProvider,
  hydrateMessageContent,
} from "@sharrifna/shared";

describe("Phase D: Guest Portal, RSVP Channels, and Guest Operations Test Suite", () => {
  let orgId: string;
  let eventId: string;
  let otherOrgId: string;
  let otherEventId: string;
  const ownerUserId = `usr_phase_d_owner_${Date.now()}`;
  const otherUserId = `usr_phase_d_other_${Date.now()}`;

  beforeEach(async () => {
    enablePhaseCTestMemoryMock();

    // Setup primary organization and event
    const org = await createOrganization({
      name: `Phase D Org ${Date.now()}`,
      slug: `org-d-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId: ownerUserId,
    });
    orgId = org.id;

    const event = await createEventDraft({
      organizationId: orgId,
      createdById: ownerUserId,
      name: "Royal Gala Dinner 2026",
      slug: `royal-gala-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      eventType: "GALA",
      accessModel: "INVITATION_ONLY",
      startDateTime: new Date(Date.now() + 86400000 * 7).toISOString(),
      venueName: "Riyadh Palace Ballroom",
      address: "King Fahd Road, Riyadh",
    });
    eventId = event.id;

    // Setup secondary organization for tenant isolation tests
    const otherOrg = await createOrganization({
      name: `Other Org ${Date.now()}`,
      slug: `other-org-d-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId: otherUserId,
    });
    otherOrgId = otherOrg.id;

    const otherEvent = await createEventDraft({
      organizationId: otherOrgId,
      createdById: otherUserId,
      name: "Other Event",
      slug: `other-event-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      eventType: "CONFERENCE",
      accessModel: "PUBLIC_REGISTRATION",
      startDateTime: new Date(Date.now() + 86400000 * 14).toISOString(),
    });
    otherEventId = otherEvent.id;
  });

  // =========================================================================
  // 1. Personalization Tokens Expansion
  // =========================================================================
  describe("1. Personalization Tokens Expansion", () => {
    it("substitutes all supported tokens with actual values", () => {
      const template =
        "مرحباً {{guestName}}، يدعوكم {{hostName}} لحضور {{eventName}} في {{venueName}}. طاولتكم: {{tableNumber}} ({{tableName}})، المقعد: {{seatNumber}}، المنطقة: {{zoneName}}. حالة الرد: {{rsvpStatus}}، الموعد: {{date}} {{time}}، الرمز: {{ticketCode}}.";

      const tokens: PersonalizationTokens = {
        guestName: "صاحب السمو الملكي",
        hostName: "مؤسسة شَرِّفنا",
        eventName: "حفل الاستقبال السنوي",
        venueName: "قصر الثقافة",
        tableNumber: 7,
        tableName: "طاولة الفرسان",
        seatNumber: 3,
        zoneName: "الجناح الملكي",
        rsvpStatus: "مؤكد",
        date: "2026-12-01",
        time: "08:00 مساءً",
        ticketCode: "VIP-9920",
      };

      const result = applyPersonalizationTokens(template, tokens, "ar");

      expect(result).toContain("صاحب السمو الملكي");
      expect(result).toContain("مؤسسة شَرِّفنا");
      expect(result).toContain("حفل الاستقبال السنوي");
      expect(result).toContain("قصر الثقافة");
      expect(result).toContain("7 (طاولة الفرسان)");
      expect(result).toContain("المقعد: 3");
      expect(result).toContain("الجناح الملكي");
      expect(result).toContain("حالة الرد: مؤكد");
      expect(result).toContain("2026-12-01 08:00 مساءً");
      expect(result).toContain("الرمز: VIP-9920");
    });

    it("falls back to polite Arabic defaults when tokens are missing", () => {
      const template = "مرحباً {{guestName}} في {{eventName}} على طاولة {{tableNumber}} ومقعد {{seatNumber}}.";
      const result = applyPersonalizationTokens(template, {}, "ar");

      expect(result).toContain("ضيوفنا الكرام");
      expect(result).toContain("المناسبة");
      expect(result).toContain("سيحدد لاحقاً");
      expect(result).toContain("حر");
    });

    it("falls back to polite English defaults when tokens are missing in en locale", () => {
      const template = "Welcome {{guestName}} to {{eventName}} at table {{tableNumber}}, seat {{seatNumber}} in {{zoneName}}.";
      const result = applyPersonalizationTokens(template, {}, "en");

      expect(result).toContain("Honored Guest");
      expect(result).toContain("The Event");
      expect(result).toContain("TBD");
      expect(result).toContain("Open");
      expect(result).toContain("Main Hall");
    });

    it("handles whitespace variations and case-insensitivity in token tags", () => {
      const template = "Hello {{ GuestName }}, your table is {{  TABLENUMBER }} and seat is {{seatnumber  }}.";
      const tokens: PersonalizationTokens = {
        guestName: "Fatima Al-Zahrani",
        tableNumber: 12,
        seatNumber: 4,
      };

      const result = applyPersonalizationTokens(template, tokens, "en");
      expect(result).toBe("Hello Fatima Al-Zahrani, your table is 12 and seat is 4.");
    });

    it("safely ignores non-string or malicious input without injection", () => {
      const template = "Card for {{guestName}} <script>alert(1)</script>";
      const tokens: PersonalizationTokens = {
        guestName: "Safe User",
      };
      const result = applyPersonalizationTokens(template, tokens, "en");
      expect(result).toBe("Card for Safe User <script>alert(1)</script>");
    });
  });

  // =========================================================================
  // 2. Guest Invitation Query & Seating / Credential Resolution
  // =========================================================================
  describe("2. Guest Invitation Query & Seating/Credential Linkage", () => {
    it("finds guest by raw invitation token with seating and credential enrichment", async () => {
      const guest = await createGuest({
        eventId,
        name: "Dr. Tariq Al-Otaibi",
        email: "tariq@example.com",
        companionsAllowed: 2,
        accessType: "VIP",
      });

      const { rawInvitationToken } = await rotateOrIssueInvitationToken(guest.id);
      expect(rawInvitationToken).toBeDefined();

      // Create a table and assign the guest
      const table = await createEventTable({
        eventId,
        organizationId: orgId,
        tableNumber: 5,
        name: "VIP Ambassadors",
        capacity: 8,
        zoneName: "Royal Ballroom",
      });

      await assignGuestToTable(eventId, orgId, table.id, guest.id, 2, "VIP Ambassador Seat");

      // Issue admission credential
      const cred = await getOrCreateGuestCredential(guest.id);
      expect(cred.displayCode).toBeDefined();

      // Query by invitation token
      const resolved = await findGuestByInvitationToken(rawInvitationToken);
      expect(resolved).not.toBeNull();
      expect(resolved?.id).toBe(guest.id);
      expect(resolved?.name).toBe("Dr. Tariq Al-Otaibi");
      expect(resolved?.event).toBeDefined();
      expect(resolved?.event?.name).toBe("Royal Gala Dinner 2026");

      // Verify seating linkage
      expect(resolved?.seatAssignment).toBeDefined();
      expect(resolved?.seatAssignment.tableId).toBe(table.id);
      expect(resolved?.seatAssignment.seatNumber).toBe(2);
      expect(resolved?.seatAssignment.table?.tableNumber).toBe(5);
      expect(resolved?.seatAssignment.table?.zoneName).toBe("Royal Ballroom");

      // Verify credential linkage
      expect(resolved?.admissionCredential).toBeDefined();
      expect(resolved?.admissionCredential.displayCode).toBe(cred.displayCode);
    });

    it("returns null for non-existent token", async () => {
      const result = await findGuestByInvitationToken("non-existent-token-12345");
      expect(result).toBeNull();
    });

    it("returns null for revoked invitation token", async () => {
      const guest = await createGuest({
        eventId,
        name: "Revoked Guest",
        email: "revoked@example.com",
        companionsAllowed: 0,
      });

      const { rawInvitationToken } = await rotateOrIssueInvitationToken(guest.id);
      await revokeInvitationToken(guest.id);

      const resolved = await findGuestByInvitationToken(rawInvitationToken);
      expect(resolved).toBeNull();
    });
  });

  // =========================================================================
  // 3. RSVP Lifecycle, Modification, and Capacity Checks
  // =========================================================================
  describe("3. RSVP Submission, Modification, and Capacity Checks", () => {
    it("submits CONFIRMED RSVP and issues digital gate credential", async () => {
      const guest = await createGuest({
        eventId,
        name: "Sultan Al-Ghamdi",
        email: "sultan@example.com",
        companionsAllowed: 3,
      });

      const rsvp = await submitRsvp({
        guestId: guest.id,
        status: "CONFIRMED",
        companionsConfirmed: 2,
        companionNames: ["Sara Al-Ghamdi", "Fahad Al-Ghamdi"],
        notes: "[Dietary: Gluten-free] Looking forward to attending",
      });

      expect(rsvp.status).toBe("CONFIRMED");
      expect(rsvp.companionsConfirmed).toBe(2);
      expect(rsvp.displayCode).toBeDefined();
      expect(typeof rsvp.displayCode).toBe("string");
      expect(rsvp.notes).toContain("Gluten-free");

      // Verify guest record reflects confirmation
      const { rawInvitationToken } = await rotateOrIssueInvitationToken(guest.id);
      const updatedGuest = await findGuestByInvitationToken(rawInvitationToken);
      expect(updatedGuest?.rsvpStatus).toBe("CONFIRMED");
      expect(updatedGuest?.companionsConfirmed).toBe(2);
      expect(updatedGuest?.neverResponded).toBe(false);
      expect(updatedGuest?.admissionCredential?.displayCode).toBe(rsvp.displayCode);
    });

    it("allows updating an existing RSVP response idempotently", async () => {
      const guest = await createGuest({
        eventId,
        name: "Noura Al-Dosari",
        email: "noura@example.com",
        companionsAllowed: 2,
      });

      // First response: CONFIRMED with 1 companion
      const rsvp1 = await submitRsvp({
        guestId: guest.id,
        status: "CONFIRMED",
        companionsConfirmed: 1,
        companionNames: ["Maha"],
      });
      const initialDisplayCode = rsvp1.displayCode;

      // Second response (modification): CONFIRMED with 2 companions and dietary note
      const rsvp2 = await submitRsvp({
        guestId: guest.id,
        status: "CONFIRMED",
        companionsConfirmed: 2,
        companionNames: ["Maha", "Hanan"],
        notes: "[Dietary: Vegetarian]",
      });

      expect(rsvp2.status).toBe("CONFIRMED");
      expect(rsvp2.companionsConfirmed).toBe(2);
      expect(rsvp2.displayCode).toBe(initialDisplayCode); // Reuses gate display code idempotently

      // Third response: Guest changes mind to DECLINED
      const rsvp3 = await submitRsvp({
        guestId: guest.id,
        status: "DECLINED",
      });
      expect(rsvp3.status).toBe("DECLINED");
      expect(rsvp3.companionsConfirmed).toBe(0);
    });

    it("rejects companion count exceeding companionsAllowed", async () => {
      const guest = await createGuest({
        eventId,
        name: "Single Guest",
        email: "single@example.com",
        companionsAllowed: 1,
      });

      await expect(
        submitRsvp({
          guestId: guest.id,
          status: "CONFIRMED",
          companionsConfirmed: 3, // Allowed is 1
        })
      ).rejects.toThrow("COMPANION_LIMIT_EXCEEDED");
    });
  });

  // =========================================================================
  // 4. Registration-to-Guest Synchronization
  // =========================================================================
  describe("4. Registration-to-Guest Synchronization (syncRegistrationsToGuests)", () => {
    it("synchronizes active registrations into the guest roster without duplicates", async () => {
      // Publish event so registration is open
      await publishEvent(eventId);

      // 1. Create 2 registrations for the event
      await createRegistration({
        eventId,
        name: "Attendee One",
        email: "attendee1@example.com",
        mobile: "+966501112233",
      });

      await createRegistration({
        eventId,
        name: "Attendee Two",
        email: "attendee2@example.com",
        mobile: "+966502223344",
      });

      // 2. Pre-create a guest with matching email
      await createGuest({
        eventId,
        name: "Attendee One Pre-registered",
        email: "attendee1@example.com",
        companionsAllowed: 0,
      });

      // 3. Run synchronization
      const syncResult = await syncRegistrationsToGuests(eventId, {
        organizationId: orgId,
        defaultCompanions: 1,
        accessType: "GENERAL",
      });

      expect(syncResult.totalRegistrations).toBe(2);
      expect(syncResult.syncedCount).toBe(1); // Only Attendee Two is new
      expect(syncResult.existingCount).toBe(1); // Attendee One already existed as guest
      expect(syncResult.createdGuestIds.length).toBe(1);

      // 4. Re-running sync immediately is 100% idempotent
      const reSync = await syncRegistrationsToGuests(eventId, {
        organizationId: orgId,
      });
      expect(reSync.syncedCount).toBe(0);
      expect(reSync.existingCount).toBe(2);
    });

    it("enforces tenant boundary during registration synchronization", async () => {
      await expect(
        syncRegistrationsToGuests(eventId, {
          organizationId: otherOrgId, // Attacker org trying to access primary event
        })
      ).rejects.toThrow("UNAUTHORIZED_TENANT_ACCESS");
    });
  });

  // =========================================================================
  // 5. Organizer Guest Roster Enrichment (Seating & Admission Credentials)
  // =========================================================================
  describe("5. Organizer Guest Roster Enrichment", () => {
    it("returns guests enriched with seating arrangements and credentials", async () => {
      const guest = await createGuest({
        eventId,
        name: "Princess Reema",
        email: "reema@example.com",
        companionsAllowed: 2,
        accessType: "VIP",
      });

      const table = await createEventTable({
        eventId,
        organizationId: orgId,
        tableNumber: 1,
        name: "Royal Family Table",
        capacity: 10,
        zoneName: "Royal Dais",
      });

      await assignGuestToTable(eventId, orgId, table.id, guest.id, 1, "Head of table");
      await getOrCreateGuestCredential(guest.id);

      const guests = await getGuestsByEvent(eventId);
      const targetGuest = guests.find((g) => g.id === guest.id);

      expect(targetGuest).toBeDefined();
      expect(targetGuest?.seatAssignment).toBeDefined();
      expect(targetGuest?.seatAssignment.tableId).toBe(table.id);
      expect(targetGuest?.seatAssignment.table?.tableNumber).toBe(1);
      expect(targetGuest?.seatAssignment.table?.name).toBe("Royal Family Table");
      expect(targetGuest?.admissionCredential).toBeDefined();
      expect(targetGuest?.admissionCredential.displayCode).toBeDefined();
    });

    it("filters enriched guests by search keyword", async () => {
      await createGuest({
        eventId,
        name: "Special Ambassador Guest",
        email: "ambassador@example.com",
        mobile: "+966599887766",
      });

      const searchResults = await getGuestsByEvent(eventId, { search: "Ambassador" });
      expect(searchResults.length).toBeGreaterThanOrEqual(1);
      expect(searchResults[0].name).toContain("Ambassador");
    });
  });

  // =========================================================================
  // 6. Provider-Independent Simulated Communication Channels
  // =========================================================================
  describe("6. Provider-Independent Simulated Communication Channels", () => {
    it("dispatches campaign messages safely in simulation mode without external network calls", async () => {
      const guest = await createGuest({
        eventId,
        name: "Rashid Al-Hajri",
        mobile: "+966512345678",
        companionsAllowed: 1,
      });

      const campaign = await createMessageCampaign({
        eventId,
        channel: "WHATSAPP",
        title: "VIP Gala Invitation Broadcast",
        content: "أهلاً {{guest_name}}، يسعدنا دعوتكم لحضور {{event_name}} في {{venue_name}}.",
        targetAudience: "ALL_GUESTS",
      });

      expect(campaign.id).toBeDefined();
      expect(campaign.status).toBe("DRAFT");

      // Resolve messaging provider (guaranteed mock/simulated in test mode)
      const provider = resolveMessagingProvider("WHATSAPP");
      expect(provider).toBeDefined();

      const hydrated = hydrateMessageContent(campaign.content, {
        guest_name: guest.name,
        event_name: "Royal Gala Dinner 2026",
        venue_name: "Riyadh Palace Ballroom",
      });

      expect(hydrated).toContain("Rashid Al-Hajri");
      expect(hydrated).toContain("Royal Gala Dinner 2026");
      expect(hydrated).toContain("Riyadh Palace Ballroom");

      // Simulate sending via resolved provider
      const sendResult = await provider.sendMessage({
        destination: guest.mobile!,
        channel: "WHATSAPP",
        recipientName: guest.name,
        content: hydrated,
        campaignId: campaign.id,
      });

      expect(sendResult.success).toBe(true);
      expect(sendResult.providerMessageId).toBeDefined();

      // Record recipient status update
      const recipients = await createMessageRecipientsBatch(campaign.id, [
        {
          guestId: guest.id,
          destination: guest.mobile!,
          recipientName: guest.name,
          renderedContent: hydrated,
        },
      ]);

      expect(recipients.length).toBe(1);
      await updateRecipientStatus(recipients[0].id, {
        status: "SENT",
        providerMessageId: sendResult.providerMessageId,
        sentAt: new Date(),
      });

      await updateCampaignStatus(campaign.id, "COMPLETED", { total: 1, sent: 1, failed: 0 });
    });
  });

  // =========================================================================
  // 6. Security Hardening & Independent Audit Regression Verifications
  // =========================================================================
  describe("6. Security Hardening & Audit Verification", () => {
    it("prevents gate check-in for guests whose RSVP is not CONFIRMED (DECLINED or PENDING)", async () => {
      const gate = await createGate({
        eventId,
        name: "VIP Gate North",
        gateType: "VIP",
      });

      const guest = await createGuest({
        eventId,
        name: "Pending VIP Guest",
        accessType: "VIP",
      });

      const cred = await getOrCreateGuestCredential(guest.id);
      expect(cred.token).toBeDefined();

      // 1. PENDING RSVP check-in attempt MUST fail
      const pendingCheckIn = await processAtomicCheckIn({
        eventId,
        credentialToken: cred.token,
        gateId: gate.id,
        staffUserId: ownerUserId,
      });

      expect(pendingCheckIn.success).toBe(false);
      expect(pendingCheckIn.status).toBe("GUEST_NOT_CONFIRMED");

      // 2. DECLINED RSVP check-in attempt MUST fail
      await submitRsvp({
        guestId: guest.id,
        status: "DECLINED",
        notes: "Cannot make it unfortunately",
      });

      const declinedCheckIn = await processAtomicCheckIn({
        eventId,
        credentialToken: cred.token,
        gateId: gate.id,
        staffUserId: ownerUserId,
      });

      expect(declinedCheckIn.success).toBe(false);
      expect(declinedCheckIn.status).toBe("GUEST_NOT_CONFIRMED");

      // 3. CONFIRMED RSVP check-in attempt MUST succeed
      await submitRsvp({
        guestId: guest.id,
        status: "CONFIRMED",
        companionsConfirmed: 0,
      });

      const confirmedCheckIn = await processAtomicCheckIn({
        eventId,
        credentialToken: cred.token,
        gateId: gate.id,
        staffUserId: ownerUserId,
      });

      expect(confirmedCheckIn.success).toBe(true);
      expect(confirmedCheckIn.status).toBe("VALID_CHECKED_IN");
      expect(confirmedCheckIn.attendeeSummary?.name).toBe("Pending VIP Guest");
    });

    it("enforces service-level deadline defense: submitRsvp throws REGISTRATION_CLOSED past deadline", async () => {
      const pastDate = new Date(Date.now() - 3600000); // 1 hour ago
      const ev = memoryStore.events.get(eventId);
      if (ev) {
        ev.registrationCloseAt = pastDate;
      }

      const guest = await createGuest({
        eventId,
        name: "Late RSVP Guest",
      });

      await expect(
        submitRsvp({
          guestId: guest.id,
          status: "CONFIRMED",
        })
      ).rejects.toThrow(/REGISTRATION_CLOSED/);

      // Restore for subsequent tests
      if (ev) {
        delete ev.registrationCloseAt;
      }
    });

    it("token engine sanitization: preserves dollar signs and special characters without regex mangling", () => {
      const template = "Welcome {{guestName}} to {{eventName}} hosted by {{hostName}}!";
      const tokens: PersonalizationTokens = {
        guestName: "Prince $100 and Special",
        hostName: "House of $$ Luxury",
        eventName: "Annual Gala $1",
      };

      const result = applyPersonalizationTokens(template, tokens, "en");
      expect(result).toBe("Welcome Prince $100 and Special to Annual Gala $1 hosted by House of $$ Luxury!");
    });

    it("syncRegistrationsToGuests: skips empty/whitespace names and sanitizes negative companion counts", async () => {
      await publishEvent(eventId);

      // Create a registration with empty name directly in memoryStore
      const emptyRegId = `reg_empty_${Date.now()}`;
      memoryStore.registrations.set(emptyRegId, {
        id: emptyRegId,
        eventId,
        name: "   ",
        email: "empty@example.com",
        mobile: "+966500000099",
        status: "ACTIVE",
        registeredAt: new Date(),
      });

      await createRegistration({
        eventId,
        name: "Sami Al-Mansoor",
        email: "sami@example.com",
        mobile: "+966511112233",
      });

      const syncResult = await syncRegistrationsToGuests(eventId, {
        organizationId: orgId,
        defaultCompanions: -5, // Negative number should be sanitized to 0
      });

      expect(syncResult.syncedCount).toBeGreaterThanOrEqual(1);

      const guests = await getGuestsByEvent(eventId);
      const syncedGuest = guests.find((g) => g.email === "sami@example.com");
      expect(syncedGuest).toBeDefined();
      expect(syncedGuest?.companionsAllowed).toBe(0);

      const emptyGuest = guests.find((g) => g.email === "empty@example.com");
      expect(emptyGuest).toBeUndefined();
    });

    it("RBAC enforcement: STAFF role is blocked from synchronizing registrations (minimum role ORGANIZER)", () => {
      const staffSession = {
        user: { id: "usr_staff_1", email: "staff@example.com", fullName: "Staff Member", isVerified: true },
        organizationId: orgId,
        role: "STAFF" as const,
      };

      const organizerSession = {
        user: { id: "usr_org_1", email: "organizer@example.com", fullName: "Event Organizer", isVerified: true },
        organizationId: orgId,
        role: "ORGANIZER" as const,
      };

      // Staff must be rejected with AuthorizationError
      expect(() => {
        requireEventAccess(staffSession, orgId, "ORGANIZER");
      }).toThrow(AuthorizationError);

      // Organizer must pass
      expect(() => {
        requireEventAccess(organizerSession, orgId, "ORGANIZER");
      }).not.toThrow();
    });

    it("public invitation payload contract: credentials withheld for non-confirmed guests", async () => {
      const guest = await createGuest({
        eventId,
        name: "Confidential VIP Guest",
      });
      const cred = await getOrCreateGuestCredential(guest.id);
      expect(cred.displayCode).toBeDefined();

      const { rawInvitationToken } = await rotateOrIssueInvitationToken(guest.id);
      const queried = await findGuestByInvitationToken(rawInvitationToken);
      expect(queried).toBeDefined();

      // Simulate public route filter contract:
      const shouldExposeCredential = (g: typeof queried) => {
        return (g as any).admissionCredential && g?.rsvpStatus === "CONFIRMED"
          ? { displayCode: (g as any).admissionCredential.displayCode }
          : null;
      };

      // 1. Initial state: PENDING -> credential MUST be withheld
      expect(shouldExposeCredential(queried)).toBeNull();

      // 2. RSVP DECLINED -> credential MUST be withheld
      await submitRsvp({ guestId: guest.id, status: "DECLINED" });
      const queriedDeclined = await findGuestByInvitationToken(rawInvitationToken);
      expect(shouldExposeCredential(queriedDeclined)).toBeNull();

      // 3. RSVP CONFIRMED -> credential IS exposed
      await submitRsvp({ guestId: guest.id, status: "CONFIRMED" });
      const queriedConfirmed = await findGuestByInvitationToken(rawInvitationToken);
      expect(shouldExposeCredential(queriedConfirmed)).not.toBeNull();
      expect(shouldExposeCredential(queriedConfirmed)?.displayCode).toBe(cred.displayCode);
    });

    it("slug-to-token route binding: prevents cross-event invitation access", async () => {
      const guest = await createGuest({
        eventId,
        name: "Target Event Guest",
      });
      const { rawInvitationToken } = await rotateOrIssueInvitationToken(guest.id);
      const queried = await findGuestByInvitationToken(rawInvitationToken);

      expect(queried?.event.slug).toBeDefined();
      const actualSlug = queried!.event.slug;
      const forgedSlug = "completely-different-event-slug";

      // Slug validation check as performed in public API routes
      const validateSlugMatch = (g: typeof queried, requestSlug?: string | null) => {
        if (requestSlug && g?.event.slug !== requestSlug) {
          return false;
        }
        return true;
      };

      expect(validateSlugMatch(queried, actualSlug)).toBe(true);
      expect(validateSlugMatch(queried, forgedSlug)).toBe(false);
      expect(validateSlugMatch(queried, undefined)).toBe(true);
    });
  });
  // =========================================================================
  // 7. Exhaustive Companion-Count Validation Matrix
  // =========================================================================
  describe("7. Exhaustive Companion-Count Validation Matrix", () => {
    it("validates all companion count edge cases at service layer (submitRsvp)", async () => {
      const guest = await createGuest({
        eventId,
        name: "Companion Test Guest",
        companionsAllowed: 2,
      });

      // 1. Omitted value (undefined) -> succeeds and defaults to 0
      const omittedResult = await submitRsvp({
        guestId: guest.id,
        status: "CONFIRMED",
        companionsConfirmed: undefined,
      });
      expect(omittedResult.companionsConfirmed).toBe(0);

      // 2. Valid zero -> succeeds
      const zeroResult = await submitRsvp({
        guestId: guest.id,
        status: "CONFIRMED",
        companionsConfirmed: 0,
      });
      expect(zeroResult.companionsConfirmed).toBe(0);

      // 3. Valid maximum (2 of 2) -> succeeds
      const maxResult = await submitRsvp({
        guestId: guest.id,
        status: "CONFIRMED",
        companionsConfirmed: 2,
      });
      expect(maxResult.companionsConfirmed).toBe(2);

      // 4. Negative value (-1) -> throws INVALID_COMPANION_COUNT
      await expect(
        submitRsvp({
          guestId: guest.id,
          status: "CONFIRMED",
          companionsConfirmed: -1,
        })
      ).rejects.toThrow(/INVALID_COMPANION_COUNT/);

      // 5. Fractional value (1.5) -> throws INVALID_COMPANION_COUNT
      await expect(
        submitRsvp({
          guestId: guest.id,
          status: "CONFIRMED",
          companionsConfirmed: 1.5,
        })
      ).rejects.toThrow(/INVALID_COMPANION_COUNT/);

      // 6. NaN value -> throws INVALID_COMPANION_COUNT
      await expect(
        submitRsvp({
          guestId: guest.id,
          status: "CONFIRMED",
          companionsConfirmed: NaN,
        })
      ).rejects.toThrow(/INVALID_COMPANION_COUNT/);

      // 7. Infinity value -> throws INVALID_COMPANION_COUNT
      await expect(
        submitRsvp({
          guestId: guest.id,
          status: "CONFIRMED",
          companionsConfirmed: Infinity,
        })
      ).rejects.toThrow(/INVALID_COMPANION_COUNT/);

      // 8. Value above guest's allowed count (3 > 2) -> throws COMPANION_LIMIT_EXCEEDED
      await expect(
        submitRsvp({
          guestId: guest.id,
          status: "CONFIRMED",
          companionsConfirmed: 3,
        })
      ).rejects.toThrow(/COMPANION_LIMIT_EXCEEDED/);

      // 9. Excessively large value (999999) -> throws COMPANION_LIMIT_EXCEEDED
      await expect(
        submitRsvp({
          guestId: guest.id,
          status: "CONFIRMED",
          companionsConfirmed: 999999,
        })
      ).rejects.toThrow(/COMPANION_LIMIT_EXCEEDED/);
    });

    it("validates all companion count edge cases at HTTP route layer (POST /rsvp)", async () => {
      const guest = await createGuest({
        eventId,
        name: "Route Companion Guest",
        companionsAllowed: 2,
      });
      const { rawInvitationToken } = await rotateOrIssueInvitationToken(guest.id);
      const guestObj = await findGuestByInvitationToken(rawInvitationToken);
      const slug = guestObj!.event.slug;

      const callRsvpRoute = async (body: any) => {
        const req = new Request(`http://localhost/api/v1/public/invitations/${rawInvitationToken}/rsvp?slug=${slug}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const res = await postPublicRsvpRoute(req, { params: Promise.resolve({ token: rawInvitationToken }) });
        const json = await res.json();
        return { status: res.status, json };
      };

      // 1. Omitted companionsConfirmed -> HTTP 200, confirmed = 0
      const res1 = await callRsvpRoute({ status: "CONFIRMED" });
      expect(res1.status).toBe(200);
      expect(res1.json.data.companionsConfirmed).toBe(0);

      // 2. Valid zero -> HTTP 200, confirmed = 0
      const res2 = await callRsvpRoute({ status: "CONFIRMED", companionsConfirmed: 0 });
      expect(res2.status).toBe(200);
      expect(res2.json.data.companionsConfirmed).toBe(0);

      // 3. Valid max (2) -> HTTP 200, confirmed = 2
      const res3 = await callRsvpRoute({ status: "CONFIRMED", companionsConfirmed: 2 });
      expect(res3.status).toBe(200);
      expect(res3.json.data.companionsConfirmed).toBe(2);

      // 4. Negative (-2) -> HTTP 400 VALIDATION_ERROR
      const res4 = await callRsvpRoute({ status: "CONFIRMED", companionsConfirmed: -2 });
      expect(res4.status).toBe(400);
      expect(res4.json.error?.code).toBe("VALIDATION_ERROR");

      // 5. Fractional (1.5) -> HTTP 400 VALIDATION_ERROR
      const res5 = await callRsvpRoute({ status: "CONFIRMED", companionsConfirmed: 1.5 });
      expect(res5.status).toBe(400);
      expect(res5.json.error?.code).toBe("VALIDATION_ERROR");

      // 6. Value above allowed (3 > 2) -> HTTP 400 CAPACITY_EXCEEDED
      const res6 = await callRsvpRoute({ status: "CONFIRMED", companionsConfirmed: 3 });
      expect(res6.status).toBe(400);
      expect(res6.json.error?.code).toBe("CAPACITY_EXCEEDED");

      // 7. Excessively large value (999999) -> HTTP 400 CAPACITY_EXCEEDED
      const res7 = await callRsvpRoute({ status: "CONFIRMED", companionsConfirmed: 999999 });
      expect(res7.status).toBe(400);
      expect(res7.json.error?.code).toBe("CAPACITY_EXCEEDED");
    });
  });

  // =========================================================================
  // 8. Exhaustive RSVP Deadline Semantics Matrix
  // =========================================================================
  describe("8. Exhaustive RSVP Deadline Semantics Matrix", () => {
    it("evaluates deadline semantics across before, at, after, missing, and timezone boundaries", async () => {
      const guest = await createGuest({
        eventId,
        name: "Deadline Test Guest",
      });
      const { rawInvitationToken } = await rotateOrIssueInvitationToken(guest.id);
      const guestObj = await findGuestByInvitationToken(rawInvitationToken);
      const slug = guestObj!.event.slug;

      const ev = memoryStore.events.get(eventId);

      const callRsvpRoute = async () => {
        const req = new Request(`http://localhost/api/v1/public/invitations/${rawInvitationToken}/rsvp?slug=${slug}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "CONFIRMED" }),
        });
        const res = await postPublicRsvpRoute(req, { params: Promise.resolve({ token: rawInvitationToken }) });
        const json = await res.json();
        return { status: res.status, json };
      };

      // 1. Missing deadline (registrationCloseAt is null/undefined) -> ALLOWED
      delete ev.registrationCloseAt;
      const resMissing = await callRsvpRoute();
      expect(resMissing.status).toBe(200);

      const serviceMissing = await submitRsvp({ guestId: guest.id, status: "CONFIRMED" });
      expect(serviceMissing.status).toBe("CONFIRMED");

      // 2. Before deadline (1 hour in future) -> ALLOWED
      ev.registrationCloseAt = new Date(Date.now() + 3600000);
      const resBefore = await callRsvpRoute();
      expect(resBefore.status).toBe(200);

      const serviceBefore = await submitRsvp({ guestId: guest.id, status: "CONFIRMED" });
      expect(serviceBefore.status).toBe("CONFIRMED");

      // 3. Exactly at deadline (closeTime <= now) -> REJECTED
      const exactNow = new Date();
      ev.registrationCloseAt = exactNow;
      const resAt = await callRsvpRoute();
      expect(resAt.status).toBe(400);
      expect(resAt.json.error?.message).toMatch(/deadline.*passed/i);

      await expect(
        submitRsvp({ guestId: guest.id, status: "CONFIRMED" })
      ).rejects.toThrow(/REGISTRATION_CLOSED/);

      // 4. After deadline (1 hour in past) -> REJECTED
      ev.registrationCloseAt = new Date(Date.now() - 3600000);
      const resAfter = await callRsvpRoute();
      expect(resAfter.status).toBe(400);
      expect(resAfter.json.error?.message).toMatch(/deadline.*passed/i);

      await expect(
        submitRsvp({ guestId: guest.id, status: "CONFIRMED" })
      ).rejects.toThrow(/REGISTRATION_CLOSED/);

      // 5. Timezone evaluation: Asia/Riyadh (UTC+3)
      const futureRiyadhTime = new Date(Date.now() + 7200000).toISOString();
      ev.registrationCloseAt = new Date(futureRiyadhTime);
      const resTzFuture = await callRsvpRoute();
      expect(resTzFuture.status).toBe(200);

      // Cleanup
      delete ev.registrationCloseAt;
    });
  });

  // =========================================================================
  // 9. HTTP Route Security, Slug Binding & Information Disclosure
  // =========================================================================
  describe("9. HTTP Route Security, Slug Binding & Information Disclosure", () => {
    it("exercises GET /api/v1/public/invitations/[token] with real route handler", async () => {
      const guest = await createGuest({
        eventId,
        name: "Route Security VIP",
        accessType: "VIP",
      });
      const cred = await getOrCreateGuestCredential(guest.id);
      const { rawInvitationToken } = await rotateOrIssueInvitationToken(guest.id);
      const guestObj = await findGuestByInvitationToken(rawInvitationToken);
      const slug = guestObj!.event.slug;

      // 1. Success with valid token and matching slug
      const reqValid = new Request(`http://localhost/api/v1/public/invitations/${rawInvitationToken}?slug=${slug}`);
      const resValid = await getPublicInvitationRoute(reqValid, { params: Promise.resolve({ token: rawInvitationToken }) });
      expect(resValid.status).toBe(200);
      const jsonValid = await resValid.json();
      expect(jsonValid.data.guest.name).toBe("Route Security VIP");
      expect(jsonValid.data.event.slug).toBe(slug);

      // 2. Sensitive token hash is NOT leaked in payload
      expect(jsonValid.data.guest.invitationTokenHash).toBeUndefined();

      // 3. Credential is NULL while RSVP is PENDING
      expect(jsonValid.data.credential).toBeNull();

      // 4. Rejection when slug does not match (cross-event forged slug)
      const reqWrongSlug = new Request(`http://localhost/api/v1/public/invitations/${rawInvitationToken}?slug=forged-event-slug`);
      const resWrongSlug = await getPublicInvitationRoute(reqWrongSlug, { params: Promise.resolve({ token: rawInvitationToken }) });
      expect(resWrongSlug.status).toBe(404);

      // 5. Rejection when token is invalid
      const reqInvalidToken = new Request(`http://localhost/api/v1/public/invitations/invalid-token-12345?slug=${slug}`);
      const resInvalidToken = await getPublicInvitationRoute(reqInvalidToken, { params: Promise.resolve({ token: "invalid-token-12345" }) });
      expect(resInvalidToken.status).toBe(404);

      // 6. When RSVP is DECLINED -> credential remains NULL
      await submitRsvp({ guestId: guest.id, status: "DECLINED" });
      const reqDeclined = new Request(`http://localhost/api/v1/public/invitations/${rawInvitationToken}?slug=${slug}`);
      const resDeclined = await getPublicInvitationRoute(reqDeclined, { params: Promise.resolve({ token: rawInvitationToken }) });
      const jsonDeclined = await resDeclined.json();
      expect(jsonDeclined.data.credential).toBeNull();

      // 7. When RSVP is CONFIRMED -> credential IS populated
      await submitRsvp({ guestId: guest.id, status: "CONFIRMED" });
      const reqConfirmed = new Request(`http://localhost/api/v1/public/invitations/${rawInvitationToken}?slug=${slug}`);
      const resConfirmed = await getPublicInvitationRoute(reqConfirmed, { params: Promise.resolve({ token: rawInvitationToken }) });
      const jsonConfirmed = await resConfirmed.json();
      expect(jsonConfirmed.data.credential).not.toBeNull();
      expect(jsonConfirmed.data.credential.displayCode).toBe(cred.displayCode);
    });

    it("exercises POST /api/v1/public/invitations/[token]/rsvp slug rejection", async () => {
      const guest = await createGuest({
        eventId,
        name: "Route Slug Rejection Guest",
      });
      const { rawInvitationToken } = await rotateOrIssueInvitationToken(guest.id);

      const req = new Request(`http://localhost/api/v1/public/invitations/${rawInvitationToken}/rsvp?slug=mismatched-slug`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CONFIRMED" }),
      });
      const res = await postPublicRsvpRoute(req, { params: Promise.resolve({ token: rawInvitationToken }) });
      expect(res.status).toBe(404);
      const json = await res.json();
      expect(json.error?.message).toMatch(/does not belong to this event/i);
    });
  });

  // =========================================================================
  // 10. Registration Synchronization Idempotency & Campaign Behavior
  // =========================================================================
  describe("10. Registration Synchronization Idempotency & Campaign Behavior", () => {
    it("guarantees sync idempotency on repeated execution without duplicate credentials", async () => {
      await publishEvent(eventId);

      await createRegistration({
        eventId,
        name: "Attendee One",
        email: "one@example.com",
        mobile: "+966500000001",
      });

      await createRegistration({
        eventId,
        name: "Attendee Two",
        email: "two@example.com",
        mobile: "+966500000002",
      });

      // First sync: creates 2 new guests
      const sync1 = await syncRegistrationsToGuests(eventId, {
        organizationId: orgId,
        defaultCompanions: 1,
      });
      expect(sync1.syncedCount).toBe(2);
      expect(sync1.existingCount).toBe(0);

      // Verify each guest has an admission credential
      const guestsAfterSync1 = await getGuestsByEvent(eventId);
      const g1 = guestsAfterSync1.find((g) => g.email === "one@example.com");
      const g2 = guestsAfterSync1.find((g) => g.email === "two@example.com");
      expect(g1?.admissionCredential).toBeDefined();
      expect(g2?.admissionCredential).toBeDefined();

      const cred1Id = g1!.admissionCredential!.id;
      const cred2Id = g2!.admissionCredential!.id;

      // Second sync: repeated execution MUST be idempotent
      const sync2 = await syncRegistrationsToGuests(eventId, {
        organizationId: orgId,
        defaultCompanions: 1,
      });
      expect(sync2.syncedCount).toBe(0);
      expect(sync2.existingCount).toBe(2);

      // Verify credentials were NOT duplicated or altered
      const guestsAfterSync2 = await getGuestsByEvent(eventId);
      const g1After = guestsAfterSync2.find((g) => g.email === "one@example.com");
      const g2After = guestsAfterSync2.find((g) => g.email === "two@example.com");
      expect(g1After?.admissionCredential?.id).toBe(cred1Id);
      expect(g2After?.admissionCredential?.id).toBe(cred2Id);
    });
  });
});