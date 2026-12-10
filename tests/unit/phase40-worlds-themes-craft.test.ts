import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import {
  OCCASION_WORLDS,
  CONFERENCE_OCCASION_WORLD,
  ALL_OCCASION_WORLDS,
  OCCASION_FLAIR_BURSTS,
  resolveOccasionWorld,
  resolveExtendedOccasionWorld,
  resolveOccasionReelPreset,
  getOccasionRecommendedThemes,
  CURATED_WEDDING_THEMES,
  GALLERY_WEDDING_THEMES,
  findWeddingThemeOrNull,
  resolveWeddingTheme,
  resolveThemeReelPreset,
} from "@sharrifna/shared";

const ROOT_DIR = process.cwd();
const WEB_SRC_DIR = path.resolve(ROOT_DIR, "apps/web/src");
const WEB_PUBLIC_DIR = path.resolve(ROOT_DIR, "apps/web/public");
const SHARED_SRC_DIR = path.resolve(ROOT_DIR, "packages/shared/src");

describe("Phase 40 (Worlds & Themes Craft): Conferences, Anime Eid/Kids, Neutral Surnames & Proper Verses", () => {
  it("Edit #5 & #3: updates weddings heroImage to v3 and removes all famous surnames across owned files", () => {
    const wedWorld = resolveOccasionWorld("weddings");
    expect(wedWorld.heroImage).toBe("/images/homepage/card_weddings_v3.jpg");
    expect(
      fs.existsSync(path.join(WEB_PUBLIC_DIR, "images/homepage/card_weddings_v3.jpg"))
    ).toBe(true);

    const ownedFiles = [
      path.join(SHARED_SRC_DIR, "occasion-worlds.ts"),
      path.join(SHARED_SRC_DIR, "wedding-themes.ts"),
      path.join(WEB_SRC_DIR, "components/home/OccasionWorldsExplorer.tsx"),
      path.join(WEB_SRC_DIR, "app/occasions/page.tsx"),
      path.join(WEB_SRC_DIR, "app/occasions/[slug]/page.tsx"),
      path.join(WEB_SRC_DIR, "app/templates/page.tsx"),
      path.join(WEB_SRC_DIR, "app/templates/[slug]/page.tsx"),
    ];

    const forbiddenPattern = /آل سعود|Al-Saud|Al Saud|العنود|Al-Anoud|آل رشيد|Al-Rashid/i;
    for (const filePath of ownedFiles) {
      const content = fs.readFileSync(filePath, "utf8");
      expect(
        forbiddenPattern.test(content),
        `Forbidden name/surname found in ${path.basename(filePath)}`
      ).toBe(false);
    }
  });

  it("Edit #4a: preserves 5-world OCCASION_WORLDS compatibility and adds complete conferences world via ALL_OCCASION_WORLDS", () => {
    expect(OCCASION_WORLDS).toHaveLength(5);
    expect(ALL_OCCASION_WORLDS).toHaveLength(6);
    expect(ALL_OCCASION_WORLDS.map((w) => w.slug)).toEqual([
      "weddings",
      "engagements",
      "graduations",
      "birthdays",
      "kids",
      "conferences",
    ]);

    expect(CONFERENCE_OCCASION_WORLD.slug).toBe("conferences");
    expect(CONFERENCE_OCCASION_WORLD.eventType).toBe("CORPORATE");
    expect(CONFERENCE_OCCASION_WORLD.heroImage).toBe("/images/homepage/card_conferences_v3.jpg");
    expect(
      fs.existsSync(path.join(WEB_PUBLIC_DIR, "images/homepage/card_conferences_v3.jpg"))
    ).toBe(true);
    expect(CONFERENCE_OCCASION_WORLD.flair.kind).toBe("CONFERENCE_EXECUTIVE_SUMMIT");
    expect(OCCASION_FLAIR_BURSTS.CONFERENCE_EXECUTIVE_SUMMIT.length).toBeGreaterThanOrEqual(8);

    expect(resolveExtendedOccasionWorld("conferences").slug).toBe("conferences");
    expect(resolveExtendedOccasionWorld("CORPORATE").slug).toBe("conferences");
    expect(resolveOccasionWorld("conferences").slug).toBe("conferences");

    const confThemes = getOccasionRecommendedThemes(CONFERENCE_OCCASION_WORLD);
    expect(confThemes.some((t) => t.slug === "executive-summit")).toBe(true);
    expect(CONFERENCE_OCCASION_WORLD.cards.length).toBeGreaterThanOrEqual(3);
    expect(
      CONFERENCE_OCCASION_WORLD.cards.some((c) => c.templateSlug === "executive-summit")
    ).toBe(true);

    const reel = resolveOccasionReelPreset(
      CONFERENCE_OCCASION_WORLD,
      CONFERENCE_OCCASION_WORLD.cards[0]
    );
    expect(reel.cinemaTheme).toBeTruthy();
    expect(reel.soundtrackMood).toBeTruthy();
  });

  it("Edit #4a & #4b: adds executive-summit, anime-eid-lanterns, and anime-kids-balloons while keeping all 13 existing themes", () => {
    const newSlugs = ["executive-summit", "anime-eid-lanterns", "anime-kids-balloons"] as const;
    for (const slug of newSlugs) {
      const theme = findWeddingThemeOrNull(slug);
      expect(theme, `Missing theme ${slug}`).not.toBeNull();
      expect(theme?.showInGallery).toBe(true);
      expect(theme?.poemAr).toBeTruthy();
      expect(theme?.poemEn).toBeTruthy();
      const assetRel = (theme?.coverSvg || "").replace(/^\/+/, "");
      expect(fs.existsSync(path.join(WEB_PUBLIC_DIR, assetRel)), `Missing asset ${assetRel}`).toBe(
        true
      );
      const reel = resolveThemeReelPreset(theme!);
      expect(reel.cinemaTheme).toBe("ROYAL_FIREWORKS");
      expect(reel.soundtrack).toBe("JOYFUL_CHIMES");
    }

    expect(resolveWeddingTheme("executive-summit").galleryCategory).toBe("conferences");
    expect(resolveWeddingTheme("anime-eid-lanterns").galleryCategory).toBe("anime-kids");
    expect(resolveWeddingTheme("anime-kids-balloons").galleryCategory).toBe("anime-kids");
    expect(GALLERY_WEDDING_THEMES.length).toBeGreaterThanOrEqual(16);
    expect(CURATED_WEDDING_THEMES.length).toBeGreaterThanOrEqual(18);
  });

  it("Edit #4b & #4d: wires Anime Eid/Kids images into worlds and forbids marriage verses on non-wedding worlds/themes", () => {
    const kidsWorld = resolveExtendedOccasionWorld("kids");
    expect(kidsWorld.heroImage).toBe("/images/homepage/card_anime_kids_v3.jpg");
    expect(
      kidsWorld.cards.some(
        (c) =>
          c.templateSlug === "anime-kids-balloons" &&
          c.cardImage === "/images/homepage/card_anime_kids_v3.jpg"
      )
    ).toBe(true);

    const birthdaysWorld = resolveExtendedOccasionWorld("birthdays");
    expect(
      birthdaysWorld.cards.some(
        (c) =>
          c.templateSlug === "anime-eid-lanterns" &&
          c.cardImage === "/images/homepage/card_anime_eid_v3.jpg"
      )
    ).toBe(true);

    const marriageVersePattern = /وَمِنْ آيَاتِهِ|أَنْ خَلَقَ لَكُم|أَزْوَاجًا|بارك الله لهما|بارك عليهما|سورة الروم/;
    for (const slug of ["graduations", "birthdays", "kids", "conferences"] as const) {
      const world = resolveExtendedOccasionWorld(slug);
      for (const card of world.cards) {
        expect(
          marriageVersePattern.test(card.sampleVerseAr),
          `Marriage verse leaked into ${slug}/${card.id}`
        ).toBe(false);
      }
    }

    for (const slug of [
      "graduation-honors",
      "celebration-joy",
      "executive-summit",
      "anime-eid-lanterns",
      "anime-kids-balloons",
    ]) {
      const theme = resolveWeddingTheme(slug);
      expect(
        marriageVersePattern.test(theme.poemAr || ""),
        `Marriage verse leaked into theme ${slug}`
      ).toBe(false);
    }
  });

  it("UI parity: wires ALL_OCCASION_WORLDS, playful Kids/Eid sparkles, new filter tabs, and SSR-safe templates/[slug]", () => {
    const explorerSrc = fs.readFileSync(
      path.join(WEB_SRC_DIR, "components/home/OccasionWorldsExplorer.tsx"),
      "utf8"
    );
    expect(explorerSrc).toContain("ALL_OCCASION_WORLDS");
    expect(explorerSrc).toContain("CONFERENCE_EXECUTIVE_SUMMIT");
    expect(explorerSrc).toContain("playful-kids-eid-sparkle");
    expect(explorerSrc).toContain("occasion-star-twinkle");
    expect(explorerSrc).toContain("prefers-reduced-motion: reduce");
    expect(explorerSrc).not.toContain("Math.random");
    expect(explorerSrc).not.toContain("Date.now");

    const occasionsHub = fs.readFileSync(path.join(WEB_SRC_DIR, "app/occasions/page.tsx"), "utf8");
    expect(occasionsHub).toContain("ALL_OCCASION_WORLDS");

    const occasionDetail = fs.readFileSync(
      path.join(WEB_SRC_DIR, "app/occasions/[slug]/page.tsx"),
      "utf8"
    );
    expect(occasionDetail).toContain("ALL_OCCASION_WORLDS");
    expect(occasionDetail).toContain("resolveExtendedOccasionWorld");

    const templatesPage = fs.readFileSync(path.join(WEB_SRC_DIR, "app/templates/page.tsx"), "utf8");
    expect(templatesPage).toContain('"conferences"');
    expect(templatesPage).toContain('"anime-kids"');
    expect(templatesPage).toContain('"wax-sealed"');
    expect(templatesPage).toContain('"illustrated"');
    expect(templatesPage).toContain('"islamic"');
    expect(templatesPage).toContain('"blossom"');
    expect(templatesPage).toContain('"occasions"');

    const templateDetail = fs.readFileSync(
      path.join(WEB_SRC_DIR, "app/templates/[slug]/page.tsx"),
      "utf8"
    );
    expect(templateDetail).toContain('"executive-summit"');
    expect(templateDetail).toContain('"anime-eid-lanterns"');
    expect(templateDetail).toContain('"anime-kids-balloons"');
    expect(templateDetail).not.toContain("Math.random");
  });
});
