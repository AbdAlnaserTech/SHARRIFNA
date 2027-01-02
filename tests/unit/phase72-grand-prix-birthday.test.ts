import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { findWeddingThemeOrNull } from "@sharrifna/shared";
import { hasRegisteredShowcase } from "../../apps/web/src/components/invitation/TemplateRegistry";
import {
  DEFAULT_CAR_CONFIG,
  GP_CIRCUIT_STATIONS,
  evaluateReactionMs,
  sanitizeGpText,
} from "../../apps/web/src/components/invitation/grandPrixModel";

const REPO_ROOT = path.resolve(__dirname, "../..");

const EXCLUSIVE_FILES = [
  "01-garage.webp",
  "02-circuit.webp",
  "03-helmet.webp",
  "04-driver-view.webp",
  "05-vip-lounge.webp",
  "06-trophy.webp",
  "07-gift-kit.webp",
  "08-starting-grid.webp",
  "intro.mp4",
];

describe("Phase 72: Grand Prix Birthday (anime-sea-captain v2) Upgrade & Race Mechanics", () => {
  it("preserves slug, aliases, plan tier, motifKey, and upgrades metadata to Grand Prix Birthday", () => {
    const theme = findWeddingThemeOrNull("anime-sea-captain");
    expect(theme).not.toBeNull();
    expect(theme!.slug).toBe("anime-sea-captain");
    expect(theme!.nameAr).toBe("سباق الأبطال");
    expect(theme!.nameEn).toBe("Grand Prix Birthday");
    expect(theme!.aliases).toEqual(
      expect.arrayContaining(["sea-captain", "anime-pirate-scroll", "anime-adventure"])
    );
    expect(theme!.recommendedPlanCode).toBe("B2C_BASIC");
    expect(theme!.motifKey).toBe("anime-kids");
    expect(theme!.heroVideoUrl).toBe("/images/templates/grand-prix-birthday/intro.mp4");
    expect(hasRegisteredShowcase("anime-sea-captain")).toBe(true);
  });

  it("stages all 8 exclusive WebPs + intro.mp4 inside grand-prix-birthday while keeping legacy v1 media intact", () => {
    const dir = path.join(REPO_ROOT, "apps/web/public/images/templates/grand-prix-birthday");
    for (const file of EXCLUSIVE_FILES) {
      const full = path.join(dir, file);
      expect(fs.existsSync(full), `Missing ${file}`).toBe(true);
      expect(fs.statSync(full).size).toBeGreaterThan(20_000);
    }

    expect(fs.existsSync(path.join(REPO_ROOT, "apps/web/public/images/anime/anime_sea_captain.jpg"))).toBe(true);
    expect(fs.existsSync(path.join(REPO_ROOT, "apps/web/public/videos/themes/reel_anime_sea_captain.mp4"))).toBe(true);
  });

  it("ships 8 circuit stations, default car config, real reaction evaluation, and strict sanitization", () => {
    expect(GP_CIRCUIT_STATIONS.length).toBe(8);
    expect(DEFAULT_CAR_CONFIG.bodyColor).toBe("#FF5900");
    expect(evaluateReactionMs(false, null, 1000)).toEqual({ status: "false_start" });
    expect(evaluateReactionMs(true, 1000, 1284)).toEqual({ status: "valid", ms: 284 });

    const clean = sanitizeGpText("<script>javascript:bad</script> ريان", 24);
    expect(clean).not.toContain("<");
    expect(clean.toLowerCase()).not.toContain("javascript:");
  });

  it("guards legacy v1 invitations and maintains zero Unicode emojis", () => {
    const rendererSrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/InvitationRenderer.tsx"),
      "utf8"
    );
    expect(rendererSrc).toContain('resolvedRegistrySlug === "anime-sea-captain"');

    const files = [
      "apps/web/src/components/invitation/GrandPrixBirthdayShowcase.tsx",
      "apps/web/src/components/invitation/GrandPrixModules.tsx",
      "apps/web/src/components/invitation/grandPrixModel.ts",
    ];
    for (const rel of files) {
      const src = fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");
      expect(src, `${rel} must not include Unicode emoji pictographs`).not.toMatch(
        /[\u{1F300}-\u{1FAFF}]/u
      );
    }
  });
});
