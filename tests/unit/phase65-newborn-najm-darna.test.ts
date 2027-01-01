import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { findWeddingThemeOrNull } from "@sharrifna/shared";
import { hasRegisteredShowcase } from "../../apps/web/src/components/invitation/TemplateRegistry";
import {
  SKY_CITY_PRESETS,
  BRIGHT_STARS,
  projectBirthSky,
} from "../../apps/web/src/components/invitation/najmDarnaAstronomy";

const REPO_ROOT = path.resolve(__dirname, "../..");

const EXCLUSIVE_IMAGES = [
  "01-foyer-crescent.webp",
  "02-baby-hand.webp",
  "03-family-portrait.webp",
  "04-crescent-stage.webp",
  "05-hospitality.webp",
  "06-favors.webp",
  "07-invitation-card.webp",
  "08-finale-hall.webp",
];

describe("Phase 65: Najm Darna (newborn-celestial-moon v2) Upgrade & Isolation", () => {
  it("preserves slug, aliases, pricing tier, and upgrades catalog metadata to Najm Darna", () => {
    const theme = findWeddingThemeOrNull("newborn-celestial-moon");
    expect(theme).not.toBeNull();
    expect(theme!.slug).toBe("newborn-celestial-moon");
    expect(theme!.nameAr).toBe("نجم دارنا");
    expect(theme!.nameEn).toBe("Najm Darna");
    expect(theme!.aliases).toEqual(
      expect.arrayContaining(["celestial-moon", "newborn-classic", "newborn-arrival"])
    );
    expect(theme!.recommendedPlanCode).toBe("B2C_PRO");
    expect(theme!.heroVideoUrl).toBe("/videos/themes/reel_najm_darna.mp4");
    expect(theme!.coverSvg).toBe("/images/templates/newborn-najm-darna/01-foyer-crescent.webp");
    expect(hasRegisteredShowcase("newborn-celestial-moon")).toBe(true);
  });

  it("stages all 8 exclusive WebPs + MP4 while keeping legacy v1 files intact", () => {
    const imgDir = path.join(REPO_ROOT, "apps/web/public/images/templates/newborn-najm-darna");
    for (const file of EXCLUSIVE_IMAGES) {
      const full = path.join(imgDir, file);
      expect(fs.existsSync(full), `Missing exclusive image ${file}`).toBe(true);
      expect(fs.statSync(full).size).toBeGreaterThan(10_000);
    }

    const newVideo = path.join(REPO_ROOT, "apps/web/public/videos/themes/reel_najm_darna.mp4");
    expect(fs.existsSync(newVideo)).toBe(true);
    expect(fs.statSync(newVideo).size).toBeGreaterThan(1_000_000);

    // Legacy v1 files preserved untouched
    expect(
      fs.existsSync(path.join(REPO_ROOT, "apps/web/public/images/newborn/newborn_celestial_moon.jpg"))
    ).toBe(true);
    expect(
      fs.existsSync(
        path.join(REPO_ROOT, "apps/web/public/videos/themes/reel_newborn_celestial_moon.mp4")
      )
    ).toBe(true);
  });

  it("guards legacy v1 published invitations and maintains zero Math.random or Unicode emojis", () => {
    const rendererSrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/InvitationRenderer.tsx"),
      "utf8"
    );
    expect(rendererSrc).toContain('resolvedRegistrySlug === "newborn-celestial-moon"');

    const files = [
      "apps/web/src/components/invitation/NajmDarnaShowcase.tsx",
      "apps/web/src/components/invitation/NajmDarnaGalaxy.tsx",
      "apps/web/src/components/invitation/najmDarnaAstronomy.ts",
    ];
    for (const rel of files) {
      const src = fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");
      expect(src, `${rel} must not use Math.random()`).not.toContain("Math.random()");
      expect(src, `${rel} must not include Unicode emoji pictographs`).not.toMatch(
        /[\u{1F300}-\u{1FAFF}]/u
      );
    }
  });

  it("computes valid J2000 horizontal star projections across cities with finite bounds", () => {
    expect(BRIGHT_STARS.length).toBeGreaterThanOrEqual(35);
    const riyadh = SKY_CITY_PRESETS.find((c) => c.id === "riyadh")!;
    const result = projectBirthSky({
      dateIso: "2027-08-05",
      timeHm: "21:42",
      lat: riyadh.lat,
      lon: riyadh.lon,
      tzOffsetHours: riyadh.tzOffsetHours,
    });
    expect(result.stars.length).toBe(BRIGHT_STARS.length);
    expect(result.visibleCount).toBeGreaterThan(10);
    expect(result.visibleCount).toBeLessThan(BRIGHT_STARS.length);
    expect(result.moonIllumination).toBeGreaterThanOrEqual(0);
    expect(result.moonIllumination).toBeLessThanOrEqual(100);
    for (const st of result.stars) {
      expect(Number.isFinite(st.altDeg)).toBe(true);
      expect(Number.isFinite(st.azDeg)).toBe(true);
      expect(Number.isFinite(st.x)).toBe(true);
      expect(Number.isFinite(st.y)).toBe(true);
    }
  });
});
