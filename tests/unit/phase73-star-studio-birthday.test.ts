import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { findWeddingThemeOrNull } from "@sharrifna/shared";
import { hasRegisteredShowcase } from "../../apps/web/src/components/invitation/TemplateRegistry";
import {
  ALBUM_COVER_STYLES,
  STAR_TRACKS,
  normalizeWaveSamples,
  sanitizeStudioText,
} from "../../apps/web/src/components/invitation/starStudioModel";

const REPO_ROOT = path.resolve(__dirname, "../..");

const EXCLUSIVE_FILES = [
  "01-studio.webp",
  "02-microphone.webp",
  "03-vinyl.webp",
  "04-photoshoot.webp",
  "05-lounge.webp",
  "06-mixer.webp",
  "07-gift-box.webp",
  "08-album-reveal.webp",
  "intro.mp4",
];

describe("Phase 73: STAR STUDIO (anime-soccer-striker v2) Upgrade & Voice Wave Art", () => {
  it("preserves slug, aliases, plan tier, motifKey, and upgrades metadata to STAR STUDIO", () => {
    const theme = findWeddingThemeOrNull("anime-soccer-striker");
    expect(theme).not.toBeNull();
    expect(theme!.slug).toBe("anime-soccer-striker");
    expect(theme!.nameAr).toBe("استوديو النجوم");
    expect(theme!.nameEn).toBe("STAR STUDIO");
    expect(theme!.aliases).toEqual(
      expect.arrayContaining(["soccer-striker", "captain-stadium", "anime-football"])
    );
    expect(theme!.recommendedPlanCode).toBe("B2C_BASIC");
    expect(theme!.motifKey).toBe("anime-kids");
    expect(theme!.heroVideoUrl).toBe("/images/templates/star-studio-birthday/intro.mp4");
    expect(hasRegisteredShowcase("anime-soccer-striker")).toBe(true);
  });

  it("stages all 8 exclusive WebPs + intro.mp4 inside star-studio-birthday while keeping legacy v1 media intact", () => {
    const dir = path.join(REPO_ROOT, "apps/web/public/images/templates/star-studio-birthday");
    for (const file of EXCLUSIVE_FILES) {
      const full = path.join(dir, file);
      expect(fs.existsSync(full), `Missing ${file}`).toBe(true);
      expect(fs.statSync(full).size).toBeGreaterThan(15_000);
    }

    expect(fs.existsSync(path.join(REPO_ROOT, "apps/web/public/images/anime/anime_soccer_striker.jpg"))).toBe(true);
    expect(fs.existsSync(path.join(REPO_ROOT, "apps/web/public/videos/themes/reel_anime_soccer_striker.mp4"))).toBe(true);
  });

  it("ships 7 album tracks, 3 cover styles, deterministic wave sample normalization, and strict sanitization", () => {
    expect(STAR_TRACKS.length).toBe(7);
    expect(ALBUM_COVER_STYLES.length).toBe(3);

    expect(normalizeWaveSamples([], 72)).toEqual([]);
    const normalized = normalizeWaveSamples([0, 0.2, 0.5, 1.0, 0.25], 10);
    expect(normalized.length).toBe(10);
    expect(Math.max(...normalized)).toBeLessThanOrEqual(1);
    expect(Math.min(...normalized)).toBeGreaterThanOrEqual(0.08);

    const clean = sanitizeStudioText("<script>javascript:bad</script> نجم الحفل", 30);
    expect(clean).not.toContain("<");
    expect(clean.toLowerCase()).not.toContain("javascript:");
  });

  it("guards legacy v1 invitations and maintains zero random or Unicode emoji usage", () => {
    const rendererSrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/InvitationRenderer.tsx"),
      "utf8"
    );
    expect(rendererSrc).toContain('resolvedRegistrySlug === "anime-soccer-striker"');

    const files = [
      "apps/web/src/components/invitation/StarStudioShowcase.tsx",
      "apps/web/src/components/invitation/StarStudioModules.tsx",
      "apps/web/src/components/invitation/starStudioModel.ts",
    ];
    for (const rel of files) {
      const src = fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");
      expect(src, `${rel} must not use random`).not.toContain("Math.random()");
      expect(src, `${rel} must not include Unicode emoji pictographs`).not.toMatch(
        /[\u{1F300}-\u{1FAFF}]/u
      );
    }
  });
});
