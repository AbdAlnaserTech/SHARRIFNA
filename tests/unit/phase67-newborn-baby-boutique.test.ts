import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { findWeddingThemeOrNull } from "@sharrifna/shared";
import { hasRegisteredShowcase } from "../../apps/web/src/components/invitation/TemplateRegistry";

const REPO_ROOT = path.resolve(__dirname, "../..");

const UNIQUE_IMAGES = [
  "01-boutique-facade.webp",
  "02-wardrobe.webp",
  "03-flatlay-blanket.webp",
  "04-bow-stage.webp",
  "05-hospitality.webp",
  "06-invitation-card.webp",
  "07-finale-atrium.webp",
];

describe("Phase 67: Baby Boutique (newborn-blush-pram-reception v2) Upgrade & Isolation", () => {
  it("preserves slug, aliases, pricing tier, and upgrades metadata to Baby Boutique", () => {
    const theme = findWeddingThemeOrNull("newborn-blush-pram-reception");
    expect(theme).not.toBeNull();
    expect(theme!.slug).toBe("newborn-blush-pram-reception");
    expect(theme!.nameAr).toBe("بوتيك أميرتنا");
    expect(theme!.nameEn).toBe("Baby Boutique");
    expect(theme!.aliases).toEqual(
      expect.arrayContaining(["blush-pram-reception", "pink-neon-newborn", "newborn-girl-hall"])
    );
    expect(theme!.recommendedPlanCode).toBe("B2C_PRO");
    expect(theme!.heroVideoUrl).toBe("/videos/themes/reel_baby_boutique.mp4");
    expect(hasRegisteredShowcase("newborn-blush-pram-reception")).toBe(true);
  });

  it("stages all 7 unique WebPs + MP4 while keeping legacy v1 media untouched", () => {
    const imgDir = path.join(REPO_ROOT, "apps/web/public/images/templates/newborn-baby-boutique");
    for (const file of UNIQUE_IMAGES) {
      const full = path.join(imgDir, file);
      expect(fs.existsSync(full), `Missing exclusive image ${file}`).toBe(true);
      expect(fs.statSync(full).size).toBeGreaterThan(20_000);
    }

    const newVideo = path.join(REPO_ROOT, "apps/web/public/videos/themes/reel_baby_boutique.mp4");
    expect(fs.existsSync(newVideo)).toBe(true);
    expect(fs.statSync(newVideo).size).toBeGreaterThan(1_000_000);

    expect(
      fs.existsSync(path.join(REPO_ROOT, "apps/web/public/images/newborn/newborn_blush_pram_reception.jpg"))
    ).toBe(true);
    expect(
      fs.existsSync(
        path.join(REPO_ROOT, "apps/web/public/videos/themes/reel_newborn_blush_pram_reception.mp4")
      )
    ).toBe(true);
  });

  it("guards legacy v1 invitations and maintains zero Math.random or Unicode emojis", () => {
    const rendererSrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/InvitationRenderer.tsx"),
      "utf8"
    );
    expect(rendererSrc).toContain('resolvedRegistrySlug === "newborn-blush-pram-reception"');

    const files = [
      "apps/web/src/components/invitation/BabyBoutiqueShowcase.tsx",
      "apps/web/src/components/invitation/BabyBoutiqueWishlist.tsx",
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
