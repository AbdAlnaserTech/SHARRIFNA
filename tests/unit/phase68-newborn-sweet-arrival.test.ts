import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { findWeddingThemeOrNull } from "@sharrifna/shared";
import { hasRegisteredShowcase } from "../../apps/web/src/components/invitation/TemplateRegistry";
import {
  COOKIE_SHAPES,
  ICING_COLORS,
  sanitizeCookieDesign,
} from "../../apps/web/src/components/invitation/cookieStudioModel";

const REPO_ROOT = path.resolve(__dirname, "../..");

const EXCLUSIVE_IMAGES = [
  "01-patisserie-facade.webp",
  "02-cake-dome.webp",
  "03-recipe-flatlay.webp",
  "04-cookie-studio-ref.webp",
  "05-hospitality.webp",
  "06-invitation-card.webp",
  "07-finale-hall.webp",
  "08-family-portrait.webp",
];

describe("Phase 68: Sweet Arrival (newborn-pastel-table-welcome v2) Upgrade & Isolation", () => {
  it("preserves slug, aliases, pricing tier, and upgrades metadata to Sweet Arrival", () => {
    const theme = findWeddingThemeOrNull("newborn-pastel-table-welcome");
    expect(theme).not.toBeNull();
    expect(theme!.slug).toBe("newborn-pastel-table-welcome");
    expect(theme!.nameAr).toBe("مخبز السعادة");
    expect(theme!.nameEn).toBe("Sweet Arrival");
    expect(theme!.aliases).toEqual(
      expect.arrayContaining(["pastel-table-welcome", "newborn-table-card", "newborn-cookies"])
    );
    expect(theme!.recommendedPlanCode).toBe("B2C_BASIC");
    expect(theme!.heroVideoUrl).toBe("/videos/themes/reel_sweet_arrival.mp4");
    expect(hasRegisteredShowcase("newborn-pastel-table-welcome")).toBe(true);
  });

  it("stages all 8 exclusive WebPs + MP4 while keeping legacy v1 media intact", () => {
    const imgDir = path.join(REPO_ROOT, "apps/web/public/images/templates/newborn-sweet-arrival");
    for (const file of EXCLUSIVE_IMAGES) {
      const full = path.join(imgDir, file);
      expect(fs.existsSync(full), `Missing exclusive image ${file}`).toBe(true);
      expect(fs.statSync(full).size).toBeGreaterThan(20_000);
    }

    const newVideo = path.join(REPO_ROOT, "apps/web/public/videos/themes/reel_sweet_arrival.mp4");
    expect(fs.existsSync(newVideo)).toBe(true);
    expect(fs.statSync(newVideo).size).toBeGreaterThan(1_000_000);

    expect(
      fs.existsSync(path.join(REPO_ROOT, "apps/web/public/images/newborn/newborn_pastel_table_welcome.jpg"))
    ).toBe(true);
    expect(
      fs.existsSync(
        path.join(REPO_ROOT, "apps/web/public/videos/themes/reel_newborn_pastel_table_welcome.mp4")
      )
    ).toBe(true);
  });

  it("sanitizes cookie designs strictly and supports 6 shapes + 6 icing colors", () => {
    expect(COOKIE_SHAPES.length).toBe(6);
    expect(ICING_COLORS.length).toBe(6);

    const dirty = sanitizeCookieDesign({
      shape: "invalid" as any,
      icing: "bad" as any,
      toppings: [
        {
          id: "<script>alert(1)</script>",
          kind: "evil" as any,
          x: 99,
          y: -99,
          scale: 50,
          color: "javascript:bad",
          letter: "<b>ت</b>",
        },
      ],
    });
    expect(dirty.shape).toBe("circle");
    expect(dirty.icing).toBe("vanilla");
    expect(dirty.toppings[0]!.x).toBe(0.42);
    expect(dirty.toppings[0]!.y).toBe(-0.42);
    expect(dirty.toppings[0]!.scale).toBe(1.8);
    expect(dirty.toppings[0]!.color).toBe("#FFF9EE");
    expect(dirty.toppings[0]!.kind).toBe("sugar_pearl");
    expect(dirty.toppings[0]!.id).not.toContain("<");
    expect(dirty.toppings[0]!.letter).not.toContain("<");
  });

  it("guards legacy v1 invitations and maintains zero Math.random or Unicode emojis", () => {
    const rendererSrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/InvitationRenderer.tsx"),
      "utf8"
    );
    expect(rendererSrc).toContain('resolvedRegistrySlug === "newborn-pastel-table-welcome"');

    const files = [
      "apps/web/src/components/invitation/SweetArrivalShowcase.tsx",
      "apps/web/src/components/invitation/SweetArrivalCookieStudio.tsx",
      "apps/web/src/components/invitation/cookieStudioModel.ts",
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
