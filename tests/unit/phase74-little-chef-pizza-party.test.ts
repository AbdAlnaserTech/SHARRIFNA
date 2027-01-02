import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { findWeddingThemeOrNull, TEMPLATE_OCCASION_SECTIONS } from "@sharrifna/shared";
import { hasRegisteredShowcase } from "../../apps/web/src/components/invitation/TemplateRegistry";
import {
  LITTLE_CHEF_MEDIA,
  LITTLE_CHEF_PALETTE,
  PIZZA_ORDERS,
  FUTURE_CHEF_KIT_ITEMS,
  scorePizzaOrder,
  sanitizeChefText,
  formatKitchenCountdown,
  isSafeHttpUrl,
} from "../../apps/web/src/components/invitation/littleChefModel";

const REPO_ROOT = path.resolve(__dirname, "../..");

describe("Phase 74: Little Chef — Pizza Party (anime-ocean-coral v2)", () => {
  it("preserves slug, aliases, legacy v1 media, and promotes v2 in anime-kids section", () => {
    const theme = findWeddingThemeOrNull("anime-ocean-coral");
    expect(theme).not.toBeNull();
    expect(theme?.nameAr).toContain("الشيف الصغير");
    expect(theme?.nameEn).toContain("LITTLE CHEF");
    expect(theme?.aliases).toEqual(
      expect.arrayContaining(["ocean-coral", "sponge-reef", "anime-underwater"]),
    );
    expect(theme?.galleryCategory).toBe("anime-kids");
    expect(theme?.motifKey).toBe("anime-kids");
    expect(theme?.recommendedPlanCode).toBe("B2C_BASIC");
    expect(theme?.palette.primary).toBe(LITTLE_CHEF_PALETTE.tomatoRed);
    expect(theme?.palette.secondary).toBe(LITTLE_CHEF_PALETTE.basilGreen);
    expect(theme?.palette.accent).toBe(LITTLE_CHEF_PALETTE.cheeseYellow);
    expect(theme?.palette.background).toBe(LITTLE_CHEF_PALETTE.cream);
    expect(hasRegisteredShowcase("anime-ocean-coral")).toBe(true);

    const animeSection = TEMPLATE_OCCASION_SECTIONS.find((sec) => sec.id === "anime-kids");
    expect(animeSection?.prioritySlugs).toContain("anime-ocean-coral");

    // Legacy v1 files preserved untouched
    expect(fs.existsSync(path.join(REPO_ROOT, "apps/web/public/images/anime/anime_ocean_coral.jpg"))).toBe(true);
    expect(fs.existsSync(path.join(REPO_ROOT, "apps/web/public/videos/themes/reel_anime_ocean_coral.mp4"))).toBe(true);
  });

  it("stages all 8 exclusive WebP images and intro.mp4 with zero broken paths", () => {
    for (const relPath of Object.values(LITTLE_CHEF_MEDIA)) {
      const fullPath = path.join(REPO_ROOT, "apps/web/public", relPath.replace(/^\/+/, ""));
      expect(fs.existsSync(fullPath), `Missing asset: ${relPath}`).toBe(true);
      expect(fs.statSync(fullPath).size).toBeGreaterThan(1024);
    }
  });

  it("scores pizza orders truthfully based on accuracy, penalties, and speed", () => {
    const margherita = PIZZA_ORDERS.find((o) => o.id === "order-tomato-basil")!;
    const perfectFast = scorePizzaOrder({
      order: margherita,
      placedToppings: ["mozzarella", "tomato", "basil"],
      elapsedSeconds: 5,
      durationSeconds: 30,
      difficulty: "medium",
      calmMode: false,
    });
    expect(perfectFast.isPerfect).toBe(true);
    expect(perfectFast.accuracyPercent).toBe(100);
    expect(perfectFast.speedBonus).toBeGreaterThan(0);

    const calmPerfect = scorePizzaOrder({
      order: margherita,
      placedToppings: ["mozzarella", "tomato", "basil"],
      elapsedSeconds: 5,
      durationSeconds: 30,
      difficulty: "medium",
      calmMode: true,
    });
    expect(calmPerfect.isPerfect).toBe(true);
    expect(calmPerfect.speedBonus).toBe(0);

    const wrongOrder = scorePizzaOrder({
      order: margherita,
      placedToppings: ["corn", "olive"],
      elapsedSeconds: 5,
      durationSeconds: 30,
      difficulty: "medium",
      calmMode: false,
    });
    expect(wrongOrder.isPerfect).toBe(false);
    expect(wrongOrder.points).toBe(0);
    expect(wrongOrder.accuracyPercent).toBe(0);

    const withExtraPenalty = scorePizzaOrder({
      order: margherita,
      placedToppings: ["mozzarella", "tomato", "basil", "corn"],
      elapsedSeconds: 5,
      durationSeconds: 30,
      difficulty: "medium",
      calmMode: false,
    });
    expect(withExtraPenalty.isPerfect).toBe(false);
    expect(withExtraPenalty.extra).toBe(1);
    expect(withExtraPenalty.accuracyPercent).toBeLessThan(100);
  });

  it("sanitizes text, validates URLs, computes countdown, and keeps future chef kit free of fake checkout", () => {
    expect(sanitizeChefText("<b>Chef</b>\nSaud")).toBe("Chef Saud");
    expect(isSafeHttpUrl("https://maps.google.com/?q=Riyadh")).toBe(true);
    expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);

    const future = formatKitchenCountdown(Date.now() + 90_000, Date.now());
    expect(future.valid).toBe(true);
    expect(future.expired).toBe(false);
    expect(future.minutes).toBeGreaterThanOrEqual(1);

    const past = formatKitchenCountdown(Date.now() - 5_000, Date.now());
    expect(past.valid).toBe(true);
    expect(past.expired).toBe(true);

    for (const item of FUTURE_CHEF_KIT_ITEMS) {
      expect(item.availability).toBe("planned");
      expect("price" in item).toBe(false);
      expect("priceMinor" in item).toBe(false);
    }
  });

  it("guards legacy v1 invitations in InvitationRenderer and avoids Unicode emojis and non-deterministic comments", () => {
    const renderer = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/InvitationRenderer.tsx"),
      "utf8",
    );
    expect(renderer).toContain('resolvedRegistrySlug === "anime-ocean-coral"');

    const filesToCheck = [
      "apps/web/src/components/invitation/littleChefModel.ts",
      "apps/web/src/components/invitation/LittleChefModules.tsx",
      "apps/web/src/components/invitation/LittleChefShowcase.tsx",
    ];
    const emojiPattern = /\p{Extended_Pictographic}/u;
    for (const rel of filesToCheck) {
      const content = fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");
      expect(emojiPattern.test(content), `Found Unicode emoji in ${rel}`).toBe(false);
      expect(content.includes("Math.random"), `Avoid Math.random in ${rel}`).toBe(false);
    }
  });
});
