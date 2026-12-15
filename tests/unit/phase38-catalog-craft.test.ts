import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import {
  CURATED_WEDDING_THEMES,
  GALLERY_WEDDING_THEMES,
  EIGHT_FLAGSHIP_WEDDING_THEMES,
  resolveWeddingTheme,
  findWeddingThemeOrNull,
  resolveThemeReelPreset,
} from "../../packages/shared/src/wedding-themes";

const WEB_SRC_DIR = path.resolve(process.cwd(), "apps/web/src");
const WEB_PUBLIC_DIR = path.resolve(process.cwd(), "apps/web/public");

describe("Phase 38: Luxury Themes Catalog, Opener Spotlight & Dual-Phone Gallery Enhancements", () => {
  it("preserves all 12 existing curated themes and adds diriyah-najdi, pearl-zafaf, and saffron-mehfil with valid SVG assets", () => {
    const slugs = new Set(CURATED_WEDDING_THEMES.map((t) => t.slug));
    const expectedExisting = [
      "silk-ribbon",
      "bustan-floral",
      "ward-rose",
      "velvet-atelier",
      "liwan-olive",
      "palace-gates",
      "lilac-lavender",
      "emerald-ekran",
      "signature-elegance",
      "classic-luxe",
      "celebration-joy",
      "graduation-honors",
    ];

    for (const slug of expectedExisting) {
      expect(slugs.has(slug), `Missing preserved slug: ${slug}`).toBe(true);
    }

    expect(EIGHT_FLAGSHIP_WEDDING_THEMES).toHaveLength(8);
    expect(EIGHT_FLAGSHIP_WEDDING_THEMES.map((t) => t.slug)).toEqual([
      "silk-ribbon",
      "bustan-floral",
      "ward-rose",
      "velvet-atelier",
      "liwan-olive",
      "palace-gates",
      "lilac-lavender",
      "emerald-ekran",
    ]);

    const newSlugs = ["diriyah-najdi", "pearl-zafaf", "saffron-mehfil"];
    for (const slug of newSlugs) {
      const found = findWeddingThemeOrNull(slug);
      expect(found, `Missing new theme: ${slug}`).not.toBeNull();
      expect(found?.showInGallery).toBe(true);
      expect(found?.poemAr).toBeTruthy();
      expect(found?.poemEn).toBeTruthy();
      expect(found?.openerStyleLabelAr).toBeTruthy();
      expect(found?.inspirationTagEn).toBeTruthy();
    }

    expect(resolveWeddingTheme("najdi").slug).toBe("diriyah-najdi");
    expect(resolveWeddingTheme("dream-pearl").slug).toBe("pearl-zafaf");
    expect(resolveWeddingTheme("saffron").slug).toBe("saffron-mehfil");
    expect(resolveWeddingTheme("ward").slug).toBe("ward-rose");

    expect(resolveThemeReelPreset(resolveWeddingTheme("diriyah-najdi"))).toEqual({
      cinemaTheme: "PRINCESS_PALACE",
      soundtrack: "ROYAL_ZAFFA",
    });
    expect(resolveThemeReelPreset(resolveWeddingTheme("saffron-mehfil"))).toEqual({
      cinemaTheme: "ROYAL_FIREWORKS",
      soundtrack: "JOYFUL_CHIMES",
    });

    expect(GALLERY_WEDDING_THEMES.length).toBeGreaterThanOrEqual(13);

    for (const theme of CURATED_WEDDING_THEMES) {
      if (theme.coverSvg) {
        const rel = theme.coverSvg.replace(/^\/+/, "");
        expect(fs.existsSync(path.join(WEB_PUBLIC_DIR, rel)), `Missing coverSvg: ${rel}`).toBe(true);
      }
      if (theme.artSvg) {
        const rel = theme.artSvg.replace(/^\/+/, "");
        expect(fs.existsSync(path.join(WEB_PUBLIC_DIR, rel)), `Missing artSvg: ${rel}`).toBe(true);
      }
    }
  });

  it("upgrades InteractiveOpenersSpotlight with motion aesthetic tags, replay trigger, and deterministic SSR markup", () => {
    const file = fs.readFileSync(
      path.join(WEB_SRC_DIR, "components/home/InteractiveOpenersSpotlight.tsx"),
      "utf8"
    );

    expect(file).toContain('data-testid="interactive-openers-spotlight"');
    expect(file).toContain("spotlight-opener-");
    expect(file).toContain("Zafaf Silk");
    expect(file).toContain("3D Arch");
    expect(file).toContain("Dream Foil");
    expect(file).toContain("Kinetic Scratch");
    expect(file).toContain("RotateCcw");
    expect(file).toContain("min-h-[44px]");
    expect(file).not.toContain("Math.random");
    expect(file).not.toContain("Date.now");
  });

  it("elevates DualPhoneCard gallery with SVG foil/arch overlays, specular sweep, reel preset sync & non-overlapping CTA", () => {
    const file = fs.readFileSync(path.join(WEB_SRC_DIR, "app/templates/page.tsx"), "utf8");

    expect(file).toContain("Hover Curtain/Flap Peek");
    expect(file).toContain("ThemeCoverFoilOverlay");
    expect(file).toContain("resolveThemeReelPreset");
    expect(file).toContain("defaultCinemaTheme={resolveThemeReelPreset(previewingTemplate).cinemaTheme}");
    expect(file).toContain('"اضغطوا لفتح الدعوة"');
    expect(file).toContain("min-h-[44px]");
    expect(file).toContain("GALLERY_WEDDING_THEMES.length");
    expect(file).not.toContain("Math.random");
  });

  it("enhances templates/[slug]/page.tsx with new theme catalog entries, palette DNA panel, replay control & UTC-safe dates", () => {
    const file = fs.readFileSync(path.join(WEB_SRC_DIR, "app/templates/[slug]/page.tsx"), "utf8");

    expect(file).toContain('"diriyah-najdi"');
    expect(file).toContain('"pearl-zafaf"');
    expect(file).toContain('"saffron-mehfil"');
    expect(file).toContain('data-testid="theme-design-dna"');
    expect(file).toContain('<span dir="ltr" className="font-mono text-[#D4D0CD]">{sw.hex}</span>');
    expect(file).toContain('data-testid="replay-template-simulator-btn"');
    expect(file).toContain("resolveThemeReelPreset");
    expect(file).toContain('timeZone: "UTC"');
    expect(file).toContain("min-h-[44px]");
    expect(file).not.toContain("Math.random");
  });
});
