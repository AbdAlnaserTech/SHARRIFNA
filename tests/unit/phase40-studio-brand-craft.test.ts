import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeEach } from "vitest";
import {
  enablePhaseCTestMemoryMock,
  memoryStore,
  createOrganization,
  createEventDraft,
  publishEvent,
  upsertInvitationDraft,
  publishInvitation,
  updateEventBrand,
  getInvitationTemplates,
  seedDefaultInvitationTemplates,
} from "@sharrifna/database";
import { GET as getPublicEventBySlugRoute } from "../../apps/web/src/app/api/v1/public/events/[slug]/route";

const WEB_SRC_DIR = path.resolve(process.cwd(), "apps/web/src");

function readWebFile(relPath: string): string {
  return fs.readFileSync(path.join(WEB_SRC_DIR, relPath), "utf8");
}

describe("Phase 40 (Studio Brand Craft): Brand Logo, Corporate & Eid/Kids Presets, Neutral Surnames & Context Blessings", () => {
  beforeEach(() => {
    enablePhaseCTestMemoryMock();
  });

  describe("1. Wizard (/events/new/page.tsx): Brand Logo, Color Swatches & Conference/Eid/Kids Picker", () => {
    it("renders dedicated Organization Brand Identity block with FileReader upload, URL paste, color pickers & luxury swatches", () => {
      const wizard = readWebFile("app/events/new/page.tsx");

      expect(wizard).toContain("هوية الشركة / المؤسسة (الشعار والألوان)");
      expect(wizard).toContain('data-testid="wizard-brand-identity-block"');
      expect(wizard).toContain("FileReader");
      expect(wizard).toContain("readAsDataURL");
      expect(wizard).toContain('data-testid="wizard-brand-logo-file-input"');
      expect(wizard).toContain('data-testid="wizard-brand-logo-url-input"');
      expect(wizard).toContain('data-testid="wizard-brand-logo-preview"');
      expect(wizard).toContain('data-testid="wizard-brand-primary-color"');
      expect(wizard).toContain('data-testid="wizard-brand-accent-color"');
      expect(wizard).toContain('data-testid="wizard-brand-luxury-swatches"');

      // Luxury swatches (#D4AF37, #0F766E, #1D4ED8, #7C2D12)
      for (const hex of ["#D4AF37", "#0F766E", "#1D4ED8", "#7C2D12"]) {
        expect(wizard).toContain(hex);
      }

      // Persists cleanly in themeConfig
      expect(wizard).toContain("themeConfig");
      expect(wizard).toContain("brandLogoUrl");
      expect(wizard).toContain("brandPrimaryColor");
      expect(wizard).toContain("brandAccentColor");
    });

    it("surfaces Conference/Corporate Summit and Eid/Kids celebration presets clearly in the event type picker", () => {
      const wizard = readWebFile("app/events/new/page.tsx");

      expect(wizard).toContain('data-event-type={cardKey}');
      expect(wizard).toContain("المؤتمرات والشركات والقمم");
      expect(wizard).toContain("Conferences & Corporate Summits");
      expect(wizard).toContain("احتفالات الأعياد");
      expect(wizard).toContain("حفلات الأطفال والميلاد");
      expect(wizard).toContain('presetKey: "EID"');
      expect(wizard).toContain('presetKey: "KIDS"');
    });
  });

  describe("2. InvitationStudio & InvitationCanvasCard & Event Workspace: Brand Logo Badge & Presets", () => {
    it("exposes Brand Logo upload/URL controls, quick corporate swatches, and passes logo to InvitationCanvasCard", () => {
      const studio = readWebFile("components/InvitationStudio.tsx");
      const card = readWebFile("components/InvitationCanvasCard.tsx");
      const workspace = readWebFile("app/events/[id]/page.tsx");

      expect(studio).toContain('data-testid="studio-brand-primary-color"');
      expect(studio).toContain('data-testid="studio-brand-accent-color"');
      expect(studio).toContain('data-testid="studio-brand-quick-swatches"');
      expect(studio).toContain('data-testid="studio-brand-logo-file-input"');
      expect(studio).toContain('data-testid="studio-brand-logo-url-input"');
      expect(studio).toContain("brandLogoUrl={brand?.logoUrl || brand?.logo || null}");

      // Studio presets & filters for Conferences & Eid/Kids
      expect(studio).toContain('data-testid="studio-filter-conferences"');
      expect(studio).toContain("المؤتمرات والشركات");
      expect(studio).toContain('data-testid="studio-filter-eid-kids"');
      expect(studio).toContain("الأعياد والأطفال");

      // InvitationCanvasCard header logo badge
      expect(card).toContain("brandLogoUrl?: string | null");
      expect(card).toContain('data-testid="canvas-brand-logo-badge"');

      // Event workspace header logo badge
      expect(workspace).toContain('data-testid="workspace-brand-logo"');
    });

    it("removes famous surnames from Studio placeholders and uses neutral family/corporate examples", () => {
      const studio = readWebFile("components/InvitationStudio.tsx");
      const wizard = readWebFile("app/events/new/page.tsx");
      const route = readWebFile("app/api/v1/public/events/[slug]/route.ts");

      for (const content of [studio, wizard, route]) {
        expect(content).not.toContain("آل سعود");
        expect(content).not.toContain("Al-Saud");
        expect(content).not.toContain("الحسون");
        expect(content).not.toContain("Hassoun");
      }

      expect(studio).toContain("عائلة السالم وعائلة المنصور");
      expect(studio).toContain("عائلة السالم أو مجلس إدارة الشركة");
    });

    it("derives Studio Video Reel blessingText from event category instead of defaulting non-weddings to marriage prayer", () => {
      const studio = readWebFile("components/InvitationStudio.tsx");
      expect(studio).toContain("export function resolveStudioBlessingText");
      expect(studio).toContain("blessingText={resolveStudioBlessingText(");
    });
  });

  describe("3. Public Event Route (/api/v1/public/events/[slug]): Category Blessings, themeConfig & Showcase", () => {
    it("returns appropriate category blessings without marriage verses for CONFERENCE, GRADUATION, EID, and KIDS", async () => {
      await seedDefaultInvitationTemplates();
      const templates = await getInvitationTemplates();
      const org = await createOrganization({
        name: "Summit Brand Org",
        slug: `summit-org-${Date.now()}`,
        ownerId: `usr_summit_${Date.now()}`,
      });

      const cases: Array<{
        slug: string;
        eventType: any;
        occasionPreset?: string;
        expectedFragment: string;
        forbidMarriage: boolean;
      }> = [
        {
          slug: `conf-${Date.now()}`,
          eventType: "CONFERENCE",
          expectedFragment: "وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ",
          forbidMarriage: true,
        },
        {
          slug: `grad-${Date.now()}`,
          eventType: "GRADUATION",
          expectedFragment: "وَقُل رَّبِّ زِدْنِي عِلْمًا",
          forbidMarriage: true,
        },
        {
          slug: `eid-${Date.now()}`,
          eventType: "PRIVATE",
          occasionPreset: "EID",
          expectedFragment: "عيدكم مبارك",
          forbidMarriage: true,
        },
        {
          slug: `kids-${Date.now()}`,
          eventType: "BIRTHDAY",
          occasionPreset: "KIDS",
          expectedFragment: "بالبهجة والضحكات",
          forbidMarriage: true,
        },
        {
          slug: `wed-${Date.now()}`,
          eventType: "WEDDING",
          expectedFragment: "بارك الله لهما",
          forbidMarriage: false,
        },
      ];

      for (const item of cases) {
        const ev = await createEventDraft({
          organizationId: org.id,
          createdById: org.ownerId,
          name: `Event ${item.slug}`,
          slug: item.slug,
          eventType: item.eventType,
          accessModel: "PRIVATE_INVITATION",
          startDateTime: new Date("2027-06-15T18:00:00.000Z"),
          venueName: "مركز المؤتمرات",
        });

        await updateEventBrand(ev.id, {
          primaryColor: "#0F766E",
          accentColor: "#5EEAD4",
          logo: "https://example.com/brand-logo.png",
        });

        await upsertInvitationDraft({
          eventId: ev.id,
          templateId: templates[0].id,
          headline: `Headline ${item.slug}`,
          styleConfig: {
            themeConfig: {
              brandLogoUrl: "https://example.com/brand-logo.png",
              brandPrimaryColor: "#0F766E",
              brandAccentColor: "#5EEAD4",
              occasionPreset: item.occasionPreset,
            },
          },
        });
        await publishInvitation(ev.id);
        await publishEvent(ev.id);

        const res = await getPublicEventBySlugRoute(
          new Request(`http://localhost:3000/api/v1/public/events/${item.slug}`),
          { params: Promise.resolve({ slug: item.slug }) }
        );
        expect(res.status).toBe(200);
        const json = await res.json();
        expect(json.data.defaultBlessingText).toContain(item.expectedFragment);
        if (item.forbidMarriage) {
          expect(json.data.defaultBlessingText).not.toContain("بارك الله لهما");
          expect(json.data.defaultBlessingText).not.toContain("أَزْوَاجًا");
        }
        expect(json.data.themeConfig.brandLogoUrl).toBe("https://example.com/brand-logo.png");
        expect(json.data.themeConfig.brandPrimaryColor).toBe("#0F766E");
        expect(json.data.themeConfig.brandAccentColor).toBe("#5EEAD4");
        expect(json.data.brand.logoUrl).toBe("https://example.com/brand-logo.png");
      }
    });

    it("keeps invailix-royal-wedding showcase fallback clean", async () => {
      for (const [key, ev] of memoryStore.events.entries()) {
        if (ev.slug === "invailix-royal-wedding") {
          memoryStore.events.delete(key);
        }
      }

      const res = await getPublicEventBySlugRoute(
        new Request("http://localhost:3000/api/v1/public/events/invailix-royal-wedding"),
        { params: Promise.resolve({ slug: "invailix-royal-wedding" }) }
      );
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.data.isReadOnlyShowcase).toBe(true);
      expect(json.data.defaultBlessingText).toContain("بارك الله لهما");
    });
  });
});
