import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { findWeddingThemeOrNull } from "@sharrifna/shared";
import { hasRegisteredShowcase } from "../../apps/web/src/components/invitation/TemplateRegistry";
import { FAVOR_PRODUCTS } from "../../apps/web/src/components/invitation/balloonFavorsDesigner";

const REPO_ROOT = path.resolve(__dirname, "../..");

const EXCLUSIVE_IMAGES = [
  "01-foyer-balloon.webp",
  "02-teddy-basket.webp",
  "03-baby-bassinet.webp",
  "04-family-balloon.webp",
  "05-hanging-balloons.webp",
  "06-hospitality.webp",
  "07-favors-flatlay.webp",
];

describe("Phase 66: Balloon Adventure (newborn-royal-blue-reception v2) Upgrade & Isolation", () => {
  it("preserves slug, aliases, pricing tier, and upgrades catalog metadata to Balloon Adventure", () => {
    const theme = findWeddingThemeOrNull("newborn-royal-blue-reception");
    expect(theme).not.toBeNull();
    expect(theme!.slug).toBe("newborn-royal-blue-reception");
    expect(theme!.nameAr).toBe("رحلة المنطاد");
    expect(theme!.nameEn).toBe("Balloon Adventure");
    expect(theme!.aliases).toEqual(
      expect.arrayContaining(["royal-blue-reception", "blue-balloon-newborn", "newborn-hall-boy"])
    );
    expect(theme!.recommendedPlanCode).toBe("B2C_PRO");
    expect(theme!.heroVideoUrl).toBe("/videos/themes/reel_balloon_adventure.mp4");
    expect(hasRegisteredShowcase("newborn-royal-blue-reception")).toBe(true);
  });

  it("stages all 7 attached exclusive WebPs + MP4 while preserving legacy v1 files untouched", () => {
    const imgDir = path.join(REPO_ROOT, "apps/web/public/images/templates/newborn-balloon-adventure");
    for (const file of EXCLUSIVE_IMAGES) {
      const full = path.join(imgDir, file);
      expect(fs.existsSync(full), `Missing exclusive image ${file}`).toBe(true);
      expect(fs.statSync(full).size).toBeGreaterThan(20_000);
    }

    const newVideo = path.join(REPO_ROOT, "apps/web/public/videos/themes/reel_balloon_adventure.mp4");
    expect(fs.existsSync(newVideo)).toBe(true);
    expect(fs.statSync(newVideo).size).toBeGreaterThan(1_000_000);

    expect(
      fs.existsSync(path.join(REPO_ROOT, "apps/web/public/images/newborn/newborn_royal_blue_reception.jpg"))
    ).toBe(true);
    expect(
      fs.existsSync(
        path.join(REPO_ROOT, "apps/web/public/videos/themes/reel_newborn_royal_blue_reception.mp4")
      )
    ).toBe(true);
  });

  it("defines 5 independent printable favor templates with millimeter specs and zero fake checkout", () => {
    expect(FAVOR_PRODUCTS.length).toBe(5);
    const ids = FAVOR_PRODUCTS.map((p) => p.id);
    expect(ids).toEqual([
      "chocolate-box",
      "thank-you-card",
      "round-sticker",
      "gift-bag-tag",
      "perfume-label",
    ]);
    for (const p of FAVOR_PRODUCTS) {
      expect(p.widthMm).toBeGreaterThanOrEqual(40);
      expect(p.heightMm).toBeGreaterThanOrEqual(40);
      expect(p.bleedMm).toBe(3);
      expect(p.skuPlaceholder).toMatch(/^INV-ND-/);
    }
  });

  it("guards legacy v1 invitations and maintains zero Math.random or Unicode emojis", () => {
    const rendererSrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/InvitationRenderer.tsx"),
      "utf8"
    );
    expect(rendererSrc).toContain('resolvedRegistrySlug === "newborn-royal-blue-reception"');

    const files = [
      "apps/web/src/components/invitation/BalloonAdventureShowcase.tsx",
      "apps/web/src/components/invitation/balloonFavorsDesigner.ts",
    ];
    for (const rel of files) {
      const src = fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");
      expect(src, `${rel} must not use Math.random()`).not.toContain("Math.random()");
      expect(src, `${rel} must not include Unicode emoji pictographs`).not.toMatch(
        /[\u{1F300}-\u{1FAFF}]/u
      );
    }
  });
});
