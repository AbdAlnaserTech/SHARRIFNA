import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { findWeddingThemeOrNull, TEMPLATE_OCCASION_SECTIONS } from "@sharrifna/shared";
import { hasRegisteredShowcase } from "../../apps/web/src/components/invitation/TemplateRegistry";
import {
  DINO_MEDIA,
  DINO_PALETTE,
  EXPEDITION_STATIONS,
  FOSSIL_PIECES,
  FUTURE_DINO_KIT_ITEMS,
  EDUCATIONAL_DISCLAIMER_AR,
  EDUCATIONAL_DISCLAIMER_EN,
  computeRevealFraction,
  isFossilReadyToCollect,
  isWithinSnapTolerance,
  sanitizeDinoText,
  isSafeHttpUrl,
  formatFieldCountdown,
} from "../../apps/web/src/components/invitation/dinoExpeditionModel";

const REPO_ROOT = path.resolve(__dirname, "../..");

describe("Phase 75: Dino Expedition — The Lost Fossils (anime-royal-princess v2)", () => {
  it("preserves slug, aliases, legacy v1 media, and promotes v2 in anime-kids", () => {
    const theme = findWeddingThemeOrNull("anime-royal-princess");
    expect(theme).not.toBeNull();
    expect(theme?.nameAr).toContain("بعثة الديناصورات");
    expect(theme?.nameEn).toContain("DINO EXPEDITION");
    expect(theme?.aliases).toEqual(
      expect.arrayContaining(["royal-princess", "anime-princess-layan", "castle-princess"]),
    );
    expect(theme?.galleryCategory).toBe("anime-kids");
    expect(theme?.motifKey).toBe("anime-kids");
    expect(theme?.recommendedPlanCode).toBe("B2C_BASIC");
    expect(theme?.palette.primary).toBe(DINO_PALETTE.expeditionGreen);
    expect(theme?.palette.secondary).toBe(DINO_PALETTE.rockBrown);
    expect(theme?.palette.accent).toBe(DINO_PALETTE.adventureOrange);
    expect(theme?.palette.background).toBe(DINO_PALETTE.fossilIvory);
    expect(hasRegisteredShowcase("anime-royal-princess")).toBe(true);

    const animeSection = TEMPLATE_OCCASION_SECTIONS.find((s) => s.id === "anime-kids");
    expect(animeSection?.prioritySlugs).toContain("anime-royal-princess");

    // Legacy v1 files preserved untouched
    expect(fs.existsSync(path.join(REPO_ROOT, "apps/web/public/images/anime/anime_royal_princess.jpg"))).toBe(true);
    expect(fs.existsSync(path.join(REPO_ROOT, "apps/web/public/videos/themes/reel_anime_royal_princess.mp4"))).toBe(true);
  });

  it("stages all 8 exclusive WebP images and intro.mp4 with zero broken paths", () => {
    for (const relPath of Object.values(DINO_MEDIA)) {
      const fullPath = path.join(REPO_ROOT, "apps/web/public", relPath.replace(/^\/+/, ""));
      expect(fs.existsSync(fullPath), `Missing asset: ${relPath}`).toBe(true);
      expect(fs.statSync(fullPath).size).toBeGreaterThan(1024);
    }
  });

  it("models 8 expedition stations, 6 collectible fossils, accurate reveal & snap math, and scientific honesty", () => {
    expect(EXPEDITION_STATIONS.length).toBe(8);
    expect(FOSSIL_PIECES.length).toBe(6);
    expect(FOSSIL_PIECES.map((p) => p.id)).toEqual([
      "skull",
      "neck",
      "ribcage",
      "forelimbs",
      "hindlimbs",
      "tail",
    ]);

    expect(computeRevealFraction(0, 10)).toBe(0);
    expect(computeRevealFraction(5, 10)).toBe(0.5);
    expect(computeRevealFraction(15, 10)).toBe(1);

    expect(isFossilReadyToCollect(0.36, "easy")).toBe(true);
    expect(isFossilReadyToCollect(0.36, "medium")).toBe(false);
    expect(isFossilReadyToCollect(0.65, "hard")).toBe(true);

    expect(isWithinSnapTolerance(100, 60, 92, 54, "easy")).toBe(true);
    expect(isWithinSnapTolerance(200, 200, 92, 54, "easy")).toBe(false);
    expect(isWithinSnapTolerance(135, 54, 92, 54, "hard")).toBe(false);

    expect(EDUCATIONAL_DISCLAIMER_AR).toContain("صربودي");
    expect(EDUCATIONAL_DISCLAIMER_EN).toContain("not attributed to a specific Saudi fossil");
  });

  it("sanitizes inputs, validates URLs, computes countdown, and keeps future kit schema free of fake prices", () => {
    expect(sanitizeDinoText("<script>x</script>  Rayyan")).toBe("x Rayyan");
    expect(isSafeHttpUrl("https://maps.google.com/?q=AlUla")).toBe(true);
    expect(isSafeHttpUrl("javascript:void(0)")).toBe(false);

    const future = formatFieldCountdown(Date.now() + 120_000, Date.now());
    expect(future.valid).toBe(true);
    expect(future.expired).toBe(false);

    const past = formatFieldCountdown(Date.now() - 1_000, Date.now());
    expect(past.valid).toBe(true);
    expect(past.expired).toBe(true);

    expect(FUTURE_DINO_KIT_ITEMS.length).toBe(7);
    for (const item of FUTURE_DINO_KIT_ITEMS) {
      expect(item.availability).toBe("planned");
      expect("price" in item).toBe(false);
      expect("priceMinor" in item).toBe(false);
    }
  });

  it("guards legacy v1 invitations in InvitationRenderer and avoids Unicode emojis or Math.random", () => {
    const renderer = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/InvitationRenderer.tsx"),
      "utf8",
    );
    expect(renderer).toContain('resolvedRegistrySlug === "anime-royal-princess"');

    const filesToCheck = [
      "apps/web/src/components/invitation/dinoExpeditionModel.ts",
      "apps/web/src/components/invitation/DinoExpeditionModules.tsx",
      "apps/web/src/components/invitation/DinoExpeditionShowcase.tsx",
    ];
    const emojiPattern = /\p{Extended_Pictographic}/u;
    for (const rel of filesToCheck) {
      const content = fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");
      expect(emojiPattern.test(content), `Found Unicode emoji in ${rel}`).toBe(false);
      expect(content.includes("Math.random"), `Avoid Math.random in ${rel}`).toBe(false);
    }
  });
});
