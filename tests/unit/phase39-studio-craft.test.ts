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
  getInvitationTemplates,
  seedDefaultInvitationTemplates,
} from "@sharrifna/database";
import { GALLERY_WEDDING_THEMES } from "../../packages/shared/src/wedding-themes";
import { GET as getPublicEventBySlugRoute } from "../../apps/web/src/app/api/v1/public/events/[slug]/route";

const WEB_SRC_DIR = path.resolve(process.cwd(), "apps/web/src");

function readWebFile(relPath: string): string {
  return fs.readFileSync(path.join(WEB_SRC_DIR, relPath), "utf8");
}

describe("Phase 39 (Studio Craft): Organizer Studio Parity, Video Reel Workspace & Public Royal Demo Fallback", () => {
  beforeEach(() => {
    enablePhaseCTestMemoryMock();
  });

  describe("1. InvitationStudio & InvitationCanvasCard: 13 Curated Luxury Themes, Swatches & Openers", () => {
    it("wires all 13 curated luxury themes (including diriyah-najdi, pearl-zafaf, saffron-mehfil) with palette swatches and 8 openers", () => {
      const studio = readWebFile("components/InvitationStudio.tsx");

      // Uses shared canonical 13-theme catalog & Wave-1 cinema preset resolvers
      expect(studio).toContain("GALLERY_WEDDING_THEMES");
      expect(studio).toContain("findWeddingThemeOrNull");
      expect(studio).toContain("resolveThemeReelPreset");
      expect(studio).toContain("resolveDefaultCinemaPreset");
      expect(studio).toContain("CINEMA_THEMES_META");
      expect(studio).toContain("SOUNDTRACK_MOODS_META");

      // Verify all 13 gallery theme slugs exist in shared catalog
      expect(GALLERY_WEDDING_THEMES.length).toBeGreaterThanOrEqual(13);
      const slugs = GALLERY_WEDDING_THEMES.map((t) => t.slug);
      expect(slugs).toEqual(
        expect.arrayContaining([
          "silk-ribbon",
          "bustan-floral",
          "ward-rose",
          "velvet-atelier",
          "liwan-olive",
          "palace-gates",
          "lilac-lavender",
          "emerald-ekran",
          "celebration-joy",
          "graduation-honors",
          "diriyah-najdi",
          "pearl-zafaf",
          "saffron-mehfil",
        ])
      );

      // Studio templates & brand palette swatches + curated filter
      expect(studio).toContain('data-testid="studio-filter-curated-13"');
      expect(studio).toContain("template-swatches-");
      expect(studio).toContain('data-testid="studio-brand-theme-swatches"');
      expect(studio).toContain('data-testid="studio-opener-selector"');
      expect(studio).toContain('<span dir="ltr" className="font-mono text-[#D4D0CD]">');

      // Supports all 8 opener options
      for (const opener of [
        "SILK_RIBBON",
        "FLORAL_ENVELOPE",
        "PALACE_DOORS",
        "VELVET_POCKET",
        "ROYAL_ENVELOPE",
        "SILK_CURTAINS",
        "GOLD_SCRATCH",
        "ROYAL_SCROLL",
      ]) {
        expect(studio).toContain(opener);
      }

      // Preserves existing wedding couple & layer studio contracts
      expect(studio).toContain("بيانات العروسين وحفل الزفاف");
      expect(studio).toContain("تعديل الموعد والمقر المباشر");
      expect(studio).toContain("InvitationCanvasCard");
    });

    it("upgrades InvitationCanvasCard with containerType inline-size, unicodeBidi isolate, and theme-aware corner motifs", () => {
      const card = readWebFile("components/InvitationCanvasCard.tsx");

      expect(card).toContain('data-testid="invitation-canvas-card"');
      expect(card).toContain('containerType: "inline-size"');
      expect(card).toContain('unicodeBidi: "isolate"');
      expect(card).toContain("findWeddingThemeOrNull");
      expect(card).toContain("ThemeCornerMotif");
      expect(card).toContain("pearl-noir");
      expect(card).toContain("najdi");
      expect(card).toContain("saffron");
      expect(card).not.toContain("Math.random");
      expect(card).not.toContain("Date.now");
    });
  });

  describe("2. Integrated Video Reel Studio in Event Studio & Event Workspace (SSR-safe)", () => {
    it("integrates استوديو فيديو الدعوة (VideoReelGenerator) in both InvitationStudio and events/[id]/page.tsx", () => {
      const studio = readWebFile("components/InvitationStudio.tsx");
      const workspace = readWebFile("app/events/[id]/page.tsx");

      // Studio Video Reel Workspace integration
      expect(studio).toContain("استوديو فيديو الدعوة");
      expect(studio).toContain('data-testid="studio-open-video-reel-btn"');
      expect(studio).toContain('data-testid="studio-video-reel-workspace"');
      expect(studio).toContain('data-testid="studio-reel-aspect-9-16"');
      expect(studio).toContain('data-testid="studio-reel-aspect-1-1"');
      expect(studio).toContain("defaultAspect={reelAspect}");
      expect(studio).toContain("defaultCinemaTheme={cinemaTheme}");
      expect(studio).toContain("defaultSoundtrack={soundtrackMood}");
      expect(studio).toContain('timeZone: "UTC"');

      // Event workspace tab & header shortcut integration + TopToast preserved
      expect(workspace).toContain("TopToast");
      expect(workspace).toContain('id: "video_reel"');
      expect(workspace).toContain('labelAr: "استوديو فيديو الدعوة"');
      expect(workspace).toContain('data-testid="workspace-video-reel-shortcut"');
      expect(workspace).toContain('initialTab={activeTab === "video_reel" ? "video_reel" : undefined}');

      // Zero unguarded Math.random / Date.now in JSX render of Studio & Workspace
      const studioReturnIdx = studio.indexOf('<div className="space-y-6 text-start select-none"');
      expect(studioReturnIdx).toBeGreaterThan(-1);
      const studioJsx = studio.slice(studioReturnIdx);
      expect(studioJsx).not.toContain("Math.random()");
      expect(studioJsx).not.toContain("Date.now()");
      expect(workspace).not.toContain("Math.random");
      expect(workspace).not.toContain("Date.now");
    });
  });

  describe("3. Public Event Slug Route (/api/v1/public/events/[slug]) & Offline Royal Showcase Fallback", () => {
    it("returns 404 for unknown non-showcase slugs and 400 when slug is empty", async () => {
      const resEmpty = await getPublicEventBySlugRoute(
        new Request("http://localhost:3000/api/v1/public/events/"),
        { params: Promise.resolve({ slug: "" }) }
      );
      expect(resEmpty.status).toBe(400);

      const resMissing = await getPublicEventBySlugRoute(
        new Request("http://localhost:3000/api/v1/public/events/missing-event-999"),
        { params: Promise.resolve({ slug: "missing-event-999" }) }
      );
      expect(resMissing.status).toBe(404);
    });

    it("returns clean read-only showcase payload for invailix-royal-wedding when absent from DB and memoryStore", async () => {
      // Ensure memoryStore has no invailix-royal-wedding record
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
      expect(json.success).toBe(true);
      expect(json.data.slug).toBe("invailix-royal-wedding");
      expect(json.data.eventType).toBe("WEDDING");
      expect(json.data.accessModel).toBe("PRIVATE_INVITATION");
      expect(json.data.isReadOnlyShowcase).toBe(true);
      expect(json.data.invitation).toBeDefined();
      expect(json.data.invitation.status).toBe("PUBLISHED");
      expect(json.data.invitation.layoutConfig.openerVariant).toBe("SILK_CURTAINS");
      expect(json.data.invitation.layoutConfig.weddingDetails.groomName).toBe("فيصل");
      expect(json.data.invitation.layoutConfig.weddingDetails.brideName).toBe("نورة");
      expect(Array.isArray(json.data.schedules)).toBe(true);
      expect(json.data.schedules.length).toBeGreaterThanOrEqual(3);
    });

    it("strictly preserves real published resolution and blocks unpublished drafts even for invailix-royal-wedding", async () => {
      await seedDefaultInvitationTemplates();
      const templates = await getInvitationTemplates();
      const org = await createOrganization({
        name: "Real Showcase Override Org",
        slug: `real-org-${Date.now()}`,
        ownerId: `usr_real_${Date.now()}`,
      });

      const realEvent = await createEventDraft({
        organizationId: org.id,
        createdById: org.ownerId,
        name: "زفاف حقيقي من قاعدة البيانات",
        slug: "invailix-royal-wedding",
        eventType: "WEDDING",
        accessModel: "PRIVATE_INVITATION",
        startDateTime: new Date("2027-07-01T19:00:00.000Z"),
        venueName: "قصر طويق الرياض",
      });

      await upsertInvitationDraft({
        eventId: realEvent.id,
        templateId: templates[0].id,
        headline: "دعوة حقيقية منشورة",
      });

      // Draft MUST still return 404 (no draft leak!)
      const resDraft = await getPublicEventBySlugRoute(
        new Request("http://localhost:3000/api/v1/public/events/invailix-royal-wedding"),
        { params: Promise.resolve({ slug: "invailix-royal-wedding" }) }
      );
      expect(resDraft.status).toBe(404);

      // Once published, route returns the REAL event & published invitation, not fallback
      await publishInvitation(realEvent.id);
      await publishEvent(realEvent.id);

      const resPublished = await getPublicEventBySlugRoute(
        new Request("http://localhost:3000/api/v1/public/events/invailix-royal-wedding"),
        { params: Promise.resolve({ slug: "invailix-royal-wedding" }) }
      );
      expect(resPublished.status).toBe(200);
      const jsonPublished = await resPublished.json();
      expect(jsonPublished.data.id).toBe(realEvent.id);
      expect(jsonPublished.data.name).toBe("زفاف حقيقي من قاعدة البيانات");
      expect(jsonPublished.data.isReadOnlyShowcase).toBeUndefined();
      expect(jsonPublished.data.invitation.headline).toBe("دعوة حقيقية منشورة");
    });
  });
});
