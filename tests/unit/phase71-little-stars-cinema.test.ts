import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { findWeddingThemeOrNull } from "@sharrifna/shared";
import { hasRegisteredShowcase } from "../../apps/web/src/components/invitation/TemplateRegistry";
import {
  POSTER_STYLES,
  buildCinemaTicketCode,
  createCinemaSeatGrid,
  sanitizeCinemaText,
  tryReserveCinemaSeat,
} from "../../apps/web/src/components/invitation/littleStarsCinemaModel";

const REPO_ROOT = path.resolve(__dirname, "../..");

const EXCLUSIVE_IMAGES = [
  "01-marquee-entrance.webp",
  "02-director-chair.webp",
  "03-theater-hall.webp",
  "04-popcorn.webp",
  "05-projector.webp",
  "06-poster-wall.webp",
  "07-tickets-velvet.webp",
  "08-screen-beam.webp",
];

describe("Phase 71: Little Stars Cinema (anime-kids-balloons v2) Upgrade & Cinema Mechanics", () => {
  it("preserves slug, aliases, plan tier, motifKey, and upgrades metadata to Little Stars Cinema", () => {
    const theme = findWeddingThemeOrNull("anime-kids-balloons");
    expect(theme).not.toBeNull();
    expect(theme!.slug).toBe("anime-kids-balloons");
    expect(theme!.nameAr).toBe("ليلة سينما الصغار");
    expect(theme!.nameEn).toBe("Little Stars Cinema");
    expect(theme!.aliases).toEqual(expect.arrayContaining(["anime-kids", "kids-balloons"]));
    expect(theme!.recommendedPlanCode).toBe("B2C_BASIC");
    expect(theme!.motifKey).toBe("anime-kids");
    expect(theme!.heroVideoUrl).toBe("/videos/themes/reel_little_stars_cinema.mp4");
    expect(hasRegisteredShowcase("anime-kids-balloons")).toBe(true);
  });

  it("stages all 8 exclusive WebPs + MP4 while keeping legacy v1 media intact", () => {
    const imgDir = path.join(REPO_ROOT, "apps/web/public/images/templates/little-stars-cinema");
    for (const file of EXCLUSIVE_IMAGES) {
      const full = path.join(imgDir, file);
      expect(fs.existsSync(full), `Missing exclusive image ${file}`).toBe(true);
      expect(fs.statSync(full).size).toBeGreaterThan(20_000);
    }

    const newVideo = path.join(REPO_ROOT, "apps/web/public/videos/themes/reel_little_stars_cinema.mp4");
    expect(fs.existsSync(newVideo)).toBe(true);
    expect(fs.statSync(newVideo).size).toBeGreaterThan(1_000_000);

    // Legacy v1 files preserved
    expect(
      fs.existsSync(path.join(REPO_ROOT, "apps/web/public/images/homepage/card_anime_kids_v4.jpg"))
    ).toBe(true);
    expect(
      fs.existsSync(path.join(REPO_ROOT, "apps/web/public/videos/themes/reel_anime_kids_balloons.mp4"))
    ).toBe(true);
  });

  it("generates deterministic unique ticket codes, 3 poster styles, and prevents duplicate seat booking", () => {
    expect(POSTER_STYLES.length).toBe(3);

    const t1 = buildCinemaTicketCode("inv_a", "أحمد");
    const t2 = buildCinemaTicketCode("inv_a", "سارة");
    const t1Again = buildCinemaTicketCode("inv_a", "أحمد");
    expect(t1).toMatch(/^LSC-[A-Z0-9]{6}$/);
    expect(t1).toBe(t1Again);
    expect(t1).not.toBe(t2);

    const grid = createCinemaSeatGrid(4, 3);
    expect(grid.length).toBe(24);

    const r1 = tryReserveCinemaSeat(grid, "A1", "ahmed");
    expect(r1.ok).toBe(true);

    // Second guest cannot double-book A1
    const r2 = tryReserveCinemaSeat(r1.nextSeats, "A1", "sara");
    expect(r2.ok).toBe(false);
    expect(r2.reason).toBe("already_taken");

    // Moving first guest from A1 -> B2 frees A1
    const r3 = tryReserveCinemaSeat(r1.nextSeats, "B2", "ahmed");
    expect(r3.ok).toBe(true);
    expect(r3.nextSeats.find((s) => s.id === "A1")?.reservedBy).toBeNull();
    expect(r3.nextSeats.find((s) => s.id === "B2")?.reservedBy).toBe("ahmed");

    const clean = sanitizeCinemaText("<script>javascript:bad</script> نجم العرض", 60);
    expect(clean).not.toContain("<");
    expect(clean.toLowerCase()).not.toContain("javascript:");
  });

  it("guards legacy v1 invitations and maintains zero random or Unicode emoji usage", () => {
    const rendererSrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/InvitationRenderer.tsx"),
      "utf8"
    );
    expect(rendererSrc).toContain('resolvedRegistrySlug === "anime-kids-balloons"');

    const files = [
      "apps/web/src/components/invitation/LittleStarsCinemaShowcase.tsx",
      "apps/web/src/components/invitation/LittleStarsCinemaModules.tsx",
      "apps/web/src/components/invitation/littleStarsCinemaModel.ts",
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
