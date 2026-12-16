import { describe, it, expect, beforeEach } from "vitest";
import {
  enablePhaseCTestMemoryMock,
  createOrganization,
  createEventDraft,
  createGuest,
  submitRsvp,
  getOrCreateGuestCredential,
  getEventCommandCenterData,
  getInvitationTemplates,
  getInvitationTemplateById,
  updateEventDraft,
} from "@sharrifna/database";
import fs from "fs";
import path from "path";

describe("Phase 25: Luxury Wedding Invitation Experience & End-to-End Guest Portal", () => {
  beforeEach(() => {
    enablePhaseCTestMemoryMock();
  });

  describe("1. Wedding Template Registry & Gallery Preview", () => {
    it("verifies wedding templates exist in the database with rich metadata", async () => {
      const templates = await getInvitationTemplates();
      expect(templates.length).toBeGreaterThan(0);

      const weddingTemplates = templates.filter(
        (t) =>
          t.category.toLowerCase().includes("wedding") ||
          t.category.toLowerCase().includes("luxury") ||
          t.category.toLowerCase().includes("engagement")
      );
      expect(weddingTemplates.length).toBeGreaterThanOrEqual(1);

      const sigTpl = await getInvitationTemplateById("signature-elegance");
      expect(sigTpl).toBeDefined();
      expect(sigTpl?.name).toContain("الفخامة الراقية");
      expect(sigTpl?.supportedEventTypes).toContain("WEDDING");
    });

    it("verifies template gallery includes mobile preview modal and wedding preview CTA", () => {
      const templatesPagePath = path.resolve(process.cwd(), "apps/web/src/app/templates/page.tsx");
      const content = fs.readFileSync(templatesPagePath, "utf-8");

      expect(content).toContain("previewingTemplate");
      expect(content).toContain("setPreviewingTemplate");
      expect(content).toContain("معاينة الدعوة");
      expect(content).toContain("InvitationOpeningExperience");
      expect(content).toContain("ROYAL_ENVELOPE");
      expect(content).toContain("حفل زفاف عبدالرحمن & نورة");
      expect(content).toContain("قاعة ريتز كارلتون");
    });
  });

  describe("2. Animated Luxury Opener Component Mechanics", () => {
    it("verifies opening experience component has envelope and palace door variants", () => {
      const openerPath = path.resolve(
        process.cwd(),
        "apps/web/src/components/invitation/InvitationOpeningExperience.tsx"
      );
      expect(fs.existsSync(openerPath)).toBe(true);

      const openerContent = fs.readFileSync(openerPath, "utf-8");
      expect(openerContent).toContain("ROYAL_ENVELOPE");
      expect(openerContent).toContain("PALACE_DOORS");
      expect(openerContent).toContain("prefers-reduced-motion");
      expect(openerContent).toContain("تخطي الافتتاحية");
      expect(openerContent).toMatch(/ختم (إنفايليكس|شَرِّفْنا)/);
      expect(openerContent).toContain("rotate-x-180");
    });
  });

  describe("3. Studio Wedding Couple Customization & Section Toggles", () => {
    it("verifies InvitationStudio has dedicated wedding details and live schedule/venue editor", () => {
      const studioPath = path.resolve(process.cwd(), "apps/web/src/components/InvitationStudio.tsx");
      const studioContent = fs.readFileSync(studioPath, "utf-8");

      expect(studioContent).toContain("groomName");
      expect(studioContent).toContain("brideName");
      expect(studioContent).toContain("weddingHostsText");
      expect(studioContent).toContain("editableEvent");
      expect(studioContent).toContain("بيانات العروسين وحفل الزفاف");
      expect(studioContent).toContain("تعديل الموعد والمقر المباشر");
      expect(studioContent).toContain("calendar");
      expect(studioContent).toContain("إضافة الموعد للتقويم");
    });

    it("verifies saving draft persists wedding details in layoutConfig and updates event", async () => {
      const org = await createOrganization({
        name: "Al-Hassoun Family Weddings",
        slug: "alhassoun-weddings",
        tier: "ORGANIZER",
      });

      const event = await createEventDraft({
        organizationId: org.id,
        name: "حفل زفاف عبدالرحمن & نورة",
        slug: "abdulrahman-noura-wedding",
        eventType: "WEDDING",
        accessModel: "PRIVATE_INVITATION",
      });

      // Update venue and date via draft update
      const updated = await updateEventDraft(event.id, {
        venueName: "قاعة ريتز كارلتون الفاخرة",
        address: "طريق مكة المكرمة، الهدا، الرياض",
        startDateTime: new Date("2026-12-15T19:00:00Z"),
      });

      expect(updated.venueName).toBe("قاعة ريتز كارلتون الفاخرة");
      expect(updated.address).toContain("طريق مكة المكرمة");
    });
  });

  describe("4. Add to Calendar Exports (Google Calendar & iCal .ics)", () => {
    it("verifies AddToCalendar component supports Google Calendar and RFC 5545 iCal format", () => {
      const calPath = path.resolve(
        process.cwd(),
        "apps/web/src/components/invitation/AddToCalendar.tsx"
      );
      expect(fs.existsSync(calPath)).toBe(true);

      const calContent = fs.readFileSync(calPath, "utf-8");
      expect(calContent).toContain("calendar.google.com");
      expect(calContent).toContain("BEGIN:VCALENDAR");
      expect(calContent).toContain("BEGIN:VEVENT");
      expect(calContent).toContain("SUMMARY:");
      expect(calContent).toContain("DTSTART:");
      expect(calContent).toContain("DTEND:");
      expect(calContent).toContain("END:VCALENDAR");
      expect(calContent).toContain(".ics");
    });
  });

  describe("5. End-to-End Guest Journey & Digital QR Pass Issuance", () => {
    it("completes guest RSVP lifecycle from unique invitation to QR gate pass and command center telemetry", async () => {
      const org = await createOrganization({
        name: "Royal Weddings Foundation",
        slug: "royal-weddings",
        tier: "ENTERPRISE",
      });

      const event = await createEventDraft({
        organizationId: org.id,
        name: "زفاف فهد والهنوف",
        slug: "fahad-alhanouf-wedding",
        eventType: "WEDDING",
        accessModel: "PRIVATE_INVITATION",
      });

      // 1. Create Guest with companion allowance
      const guest = await createGuest({
        eventId: event.id,
        name: "سعادة الدكتور طارق الزهراني",
        mobile: "+966501234567",
        companionsAllowed: 2,
        accessType: "VIP",
      });

      expect(guest.id).toBeDefined();
      expect(guest.rsvpStatus).toBe("PENDING");
      expect(guest.companionsAllowed).toBe(2);

      // 2. Submit RSVP: Accept with 1 companion and dietary note
      const rsvp = await submitRsvp({
        eventId: event.id,
        guestId: guest.id,
        status: "CONFIRMED",
        companionsConfirmed: 1,
        notes: "نباتي خالي من الجلوتين",
      });

      expect(rsvp.status).toBe("CONFIRMED");
      expect(rsvp.companionsConfirmed).toBe(1);

      // 3. Issue Gate Credential Code for fast entry
      const credential = await getOrCreateGuestCredential(guest.id);
      expect(credential).toBeDefined();
      expect(credential.token).toBeDefined();
      expect(credential.token.length).toBeGreaterThan(0);

      // 4. Verify Event Command Center Telemetry reflects the wedding attendance
      const telemetry = await getEventCommandCenterData(event.id);
      expect(telemetry).toBeDefined();
      expect(telemetry?.kpis.rsvpConfirmed).toBe(1);
      expect(telemetry?.kpis.confirmedHeadcount).toBe(2);
    });
  });

  describe("6. WhatsApp Manual Sharing & Messaging Isolation", () => {
    it("verifies GuestManager provides direct manual WhatsApp button without provider balance", () => {
      const gmPath = path.resolve(process.cwd(), "apps/web/src/components/GuestManager.tsx");
      const gmContent = fs.readFileSync(gmPath, "utf-8");

      expect(gmContent).toContain("handleShareWhatsApp");
      expect(gmContent).toContain("api.whatsapp.com/send");
      expect(gmContent).toContain("مشاركة الروابط المخصصة عبر واتساب");
      expect(gmContent).toContain("جاهزة ومفعلة فوراً (مجاناً)");
      expect(gmContent).toContain("الإرسال الآلي الجماعي (SMS / WhatsApp Gateway) يتطلب مزوداً معتمداً");
    });
  });
});
