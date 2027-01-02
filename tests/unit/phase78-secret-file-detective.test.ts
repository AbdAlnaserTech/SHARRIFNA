import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { findWeddingThemeOrNull, TEMPLATE_OCCASION_SECTIONS } from "@sharrifna/shared";
import { hasRegisteredShowcase } from "../../apps/web/src/components/invitation/TemplateRegistry";
import {
  SECRET_MEDIA,
  SECRET_PALETTE,
  DESK_ITEMS,
  CASE_SCENARIOS,
  FUTURE_DETECTIVE_KIT_ITEMS,
  verifySafeCode,
  areConnectionsComplete,
  countFoundClues,
  formatDetectiveCountdown,
  sanitizeSecretText,
  isSafeHttpUrl,
} from "../../apps/web/src/components/invitation/secretFileModel";

const REPO_ROOT = path.resolve(__dirname, "../..");

describe("Phase 78: Secret File — The Missing Birthday Gift (anime-sakura-party v2)", () => {
  it("preserves slug, aliases, legacy v1 media, and promotes v2 in anime-kids", () => {
    const theme = findWeddingThemeOrNull("anime-sakura-party");
    expect(theme).not.toBeNull();
    expect(theme?.nameAr).toContain("سر الهدية المفقودة");
    expect(theme?.nameEn).toContain("SECRET FILE");
    expect(theme?.aliases).toEqual(
      expect.arrayContaining(["sakura-party", "anime-festival", "anime-sakura"]),
    );
    expect(theme?.palette.primary).toBe(SECRET_PALETTE.detectiveGreen);
    expect(theme?.palette.secondary).toBe(SECRET_PALETTE.leatherBrown);
    expect(theme?.palette.accent).toBe(SECRET_PALETTE.antiqueBrass);
    expect(theme?.palette.background).toBe(SECRET_PALETTE.charcoal);
    expect(hasRegisteredShowcase("anime-sakura-party")).toBe(true);

    const animeSection = TEMPLATE_OCCASION_SECTIONS.find((s) => s.id === "anime-kids");
    expect(animeSection?.prioritySlugs[0]).toBe("anime-sakura-party");

    expect(fs.existsSync(path.join(REPO_ROOT, "apps/web/public/images/anime/anime_sakura_party.jpg"))).toBe(true);
    expect(fs.existsSync(path.join(REPO_ROOT, "apps/web/public/videos/themes/reel_anime_sakura_party.mp4"))).toBe(true);
  });

  it("stages all 8 exclusive WebP images and spoiler-free intro.mp4", () => {
    for (const relPath of Object.values(SECRET_MEDIA)) {
      const fullPath = path.join(REPO_ROOT, "apps/web/public", relPath.replace(/^\/+/, ""));
      expect(fs.existsSync(fullPath), `Missing asset: ${relPath}`).toBe(true);
      expect(fs.statSync(fullPath).size).toBeGreaterThan(1024);
    }
  });

  it("guarantees every difficulty scenario is deterministically solvable with exact codes", () => {
    expect(DESK_ITEMS.length).toBe(8);
    expect(CASE_SCENARIOS.level2.code).toEqual([4, 7, 3]);
    expect(CASE_SCENARIOS.level2.clue2Count).toBe(7);

    for (const key of ["level1", "level2", "level3"] as const) {
      const sc = CASE_SCENARIOS[key];
      expect(verifySafeCode(sc, sc.code)).toBe(true);
      expect(verifySafeCode(sc, [9, 9, 9])).toBe(false);
      expect(sc.clue2Count).toBe(sc.code[1]);
      expect(sc.clue3Pairs.length).toBe(sc.code[2]);

      const solvedMatches: Record<string, string> = {};
      sc.clue3Pairs.forEach((p) => {
        solvedMatches[p.keyId] = p.lockId;
      });
      expect(areConnectionsComplete(sc, solvedMatches)).toBe(true);
      expect(areConnectionsComplete(sc, {})).toBe(false);
    }

    expect(
      countFoundClues({
        clue1Found: true,
        clue2Found: false,
        clue3Found: true,
        safeSolved: false,
        hintsUsed: 1,
      }),
    ).toBe(2);
  });

  it("sanitizes text, validates URLs, computes countdown, and keeps future kit schema free of fake pricing", () => {
    expect(sanitizeSecretText("<script>x</script> Noura")).toBe("x Noura");
    expect(isSafeHttpUrl("https://maps.google.com/?q=Riyadh")).toBe(true);
    expect(isSafeHttpUrl("javascript:void(0)")).toBe(false);

    expect(formatDetectiveCountdown(Date.now() + 60_000, Date.now()).expired).toBe(false);
    expect(formatDetectiveCountdown(Date.now() - 1_000, Date.now()).expired).toBe(true);

    expect(FUTURE_DETECTIVE_KIT_ITEMS.length).toBe(7);
    for (const item of FUTURE_DETECTIVE_KIT_ITEMS) {
      expect(item.availability).toBe("planned");
      expect("price" in item).toBe(false);
    }
  });

  it("guards legacy v1 invitations and avoids Unicode emojis or Math.random", () => {
    const renderer = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/InvitationRenderer.tsx"),
      "utf8",
    );
    expect(renderer).toContain('resolvedRegistrySlug === "anime-sakura-party"');

    const filesToCheck = [
      "apps/web/src/components/invitation/secretFileModel.ts",
      "apps/web/src/components/invitation/SecretFileModules.tsx",
      "apps/web/src/components/invitation/SecretFileShowcase.tsx",
    ];
    const emojiPattern = /\p{Extended_Pictographic}/u;
    for (const rel of filesToCheck) {
      const content = fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");
      expect(emojiPattern.test(content), `Found Unicode emoji in ${rel}`).toBe(false);
      expect(content.includes("Math.random"), `Avoid Math.random in ${rel}`).toBe(false);
    }
  });
});
