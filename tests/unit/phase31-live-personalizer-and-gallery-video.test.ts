import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { OCCASION_WORLDS, resolveOccasionWorld } from "@sharrifna/shared";

const WEB_APP_DIR = path.resolve(process.cwd(), "apps/web/src/app");

describe("Phase 31: Live Occasion Personalizer & Gallery Animated Video Modal", () => {
  it("provides 5 distinct occasion worlds with authentic presets, particle moods, and opener styles", () => {
    expect(OCCASION_WORLDS.length).toBe(5);
    const slugs = OCCASION_WORLDS.map((w) => w.slug);
    expect(slugs).toEqual(["weddings", "engagements", "graduations", "birthdays", "kids"]);
    for (const w of OCCASION_WORLDS) {
      expect(w.cards.length).toBeGreaterThanOrEqual(3);
      expect(resolveOccasionWorld(w.slug).slug).toBe(w.slug);
    }
  });

  it("wires real-time name/venue/date personalizer and full handoff params in /occasions/[slug]", () => {
    const occasionPage = fs.readFileSync(
      path.join(WEB_APP_DIR, "occasions/[slug]/page.tsx"),
      "utf8"
    );

    expect(occasionPage).toContain("customTitle");
    expect(occasionPage).toContain("customVenue");
    expect(occasionPage).toContain("customDate");
    expect(occasionPage).toContain("effectiveTitle");
    expect(occasionPage).toContain("effectiveVenue");
    expect(occasionPage).toContain("effectiveDate");
    expect(occasionPage).toContain("secondaryColor: activeCard.secondaryColor");
    expect(occasionPage).toContain("opener: activeCard.openerVariant");
  });

  it("adds Video Reel quick button and animated modal tab to /templates gallery", () => {
    const templatesPage = fs.readFileSync(
      path.join(WEB_APP_DIR, "templates/page.tsx"),
      "utf8"
    );

    expect(templatesPage).toContain("openQuickPreview");
    expect(templatesPage).toContain('previewTab === "card"');
    expect(templatesPage).toContain('previewTab === "video"');
    expect(templatesPage).toContain("VideoReelGenerator");
    expect(templatesPage).toContain("showScratchDateReveal={true}");
    expect(templatesPage).toContain("فيديو ريلز");
  });
});
