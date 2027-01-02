import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { findWeddingThemeOrNull, TEMPLATE_OCCASION_SECTIONS } from "@sharrifna/shared";
import { hasRegisteredShowcase } from "../../apps/web/src/components/invitation/TemplateRegistry";
import {
  ARTIST_MEDIA,
  ARTIST_PALETTE,
  GALLERY_WALLS,
  FUTURE_ARTIST_KIT_ITEMS,
  canGuestModifyArtwork,
  filterApprovedArtworksForScope,
  computeMasterpieceSlotPositions,
  formatPaintJarCountdown,
  sanitizeArtistText,
  isSafeHttpUrl,
  type ArtistArtworkContribution,
} from "../../apps/web/src/components/invitation/littleArtistModel";

const REPO_ROOT = path.resolve(__dirname, "../..");

describe("Phase 76: The Little Artist — Our Masterpiece (anime-sky-hero v2)", () => {
  it("preserves slug, aliases, legacy v1 media, and promotes v2 in anime-kids", () => {
    const theme = findWeddingThemeOrNull("anime-sky-hero");
    expect(theme).not.toBeNull();
    expect(theme?.nameAr).toContain("معرض الفنان الصغير");
    expect(theme?.nameEn).toContain("LITTLE ARTIST");
    expect(theme?.aliases).toEqual(
      expect.arrayContaining(["sky-hero", "superhero-anime", "city-hero"]),
    );
    expect(theme?.galleryCategory).toBe("anime-kids");
    expect(theme?.motifKey).toBe("anime-kids");
    expect(theme?.recommendedPlanCode).toBe("B2C_BASIC");
    expect(theme?.palette.primary).toBe(ARTIST_PALETTE.cobaltBlue);
    expect(theme?.palette.secondary).toBe(ARTIST_PALETTE.sunYellow);
    expect(theme?.palette.accent).toBe(ARTIST_PALETTE.coralPink);
    expect(theme?.palette.background).toBe(ARTIST_PALETTE.canvasWhite);
    expect(hasRegisteredShowcase("anime-sky-hero")).toBe(true);

    const animeSection = TEMPLATE_OCCASION_SECTIONS.find((s) => s.id === "anime-kids");
    expect(animeSection?.prioritySlugs).toContain("anime-sky-hero");

    // Legacy v1 files preserved untouched
    expect(fs.existsSync(path.join(REPO_ROOT, "apps/web/public/images/anime/anime_sky_hero.jpg"))).toBe(true);
    expect(fs.existsSync(path.join(REPO_ROOT, "apps/web/public/videos/themes/reel_anime_sky_hero.mp4"))).toBe(true);
  });

  it("stages all 8 exclusive WebP images and intro.mp4 with zero broken paths", () => {
    for (const relPath of Object.values(ARTIST_MEDIA)) {
      const fullPath = path.join(REPO_ROOT, "apps/web/public", relPath.replace(/^\/+/, ""));
      expect(fs.existsSync(fullPath), `Missing asset: ${relPath}`).toBe(true);
      expect(fs.statSync(fullPath).size).toBeGreaterThan(1024);
    }
  });

  it("enforces invitation isolation, guest ownership, approval privacy, and 4 layout formations", () => {
    expect(GALLERY_WALLS.length).toBe(6);

    const sampleA: ArtistArtworkContribution = {
      id: "art-1",
      invitationScope: "inv-A",
      guestOwnerId: "guest-1",
      guestDisplayName: "Sara",
      showAuthorName: false,
      message: "Happy birthday",
      dataUrl: "data:image/png;base64,AAAA",
      status: "approved",
      orderIndex: 1,
      createdAt: "2027-01-01T10:00:00.000Z",
      consentGiven: true,
    };
    const pendingA: ArtistArtworkContribution = { ...sampleA, id: "art-2", status: "pending" };
    const otherInv: ArtistArtworkContribution = { ...sampleA, id: "art-3", invitationScope: "inv-B" };

    // Ownership checks
    expect(canGuestModifyArtwork(sampleA, "inv-A", "guest-1")).toBe(true);
    expect(canGuestModifyArtwork(sampleA, "inv-A", "guest-2")).toBe(false);
    expect(canGuestModifyArtwork(sampleA, "inv-B", "guest-1")).toBe(false);

    // Public gallery only reveals approved works for active invitation
    const visible = filterApprovedArtworksForScope([sampleA, pendingA, otherInv], "inv-A");
    expect(visible.map((a) => a.id)).toEqual(["art-1"]);

    // Layouts adapt dynamically for multiple counts
    for (const mode of ["grid", "heart", "age", "initial"] as const) {
      expect(computeMasterpieceSlotPositions(0, mode).length).toBe(0);
      expect(computeMasterpieceSlotPositions(6, mode).length).toBe(6);
      expect(computeMasterpieceSlotPositions(14, mode).length).toBe(14);
    }
  });

  it("computes paint-jar countdown levels, sanitizes text, validates URLs, and avoids fake merch pricing", () => {
    expect(sanitizeArtistText("<i>Yasser</i>  Art")).toBe("Yasser Art");
    expect(isSafeHttpUrl("https://maps.google.com/?q=Jeddah")).toBe(true);
    expect(isSafeHttpUrl("javascript:alert(0)")).toBe(false);

    const future = formatPaintJarCountdown(Date.now() + 3_600_000 * 5, Date.now());
    expect(future.valid).toBe(true);
    expect(future.expired).toBe(false);
    expect(future.hoursLevel).toBeGreaterThan(0);
    expect(future.hoursLevel).toBeLessThanOrEqual(1);

    const past = formatPaintJarCountdown(Date.now() - 2_000, Date.now());
    expect(past.expired).toBe(true);

    expect(FUTURE_ARTIST_KIT_ITEMS.length).toBe(6);
    for (const item of FUTURE_ARTIST_KIT_ITEMS) {
      expect(item.availability).toBe("planned");
      expect("price" in item).toBe(false);
      expect("priceMinor" in item).toBe(false);
    }
  });

  it("guards legacy v1 invitations in InvitationRenderer and avoids Unicode emojis or Math.random", () => {
    const renderer = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/InvitationRenderer.tsx"),
      "utf8",
    );
    expect(renderer).toContain('resolvedRegistrySlug === "anime-sky-hero"');

    const filesToCheck = [
      "apps/web/src/components/invitation/littleArtistModel.ts",
      "apps/web/src/components/invitation/LittleArtistModules.tsx",
      "apps/web/src/components/invitation/LittleArtistShowcase.tsx",
    ];
    const emojiPattern = /\p{Extended_Pictographic}/u;
    for (const rel of filesToCheck) {
      const content = fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");
      expect(emojiPattern.test(content), `Found Unicode emoji in ${rel}`).toBe(false);
      expect(content.includes("Math.random"), `Avoid Math.random in ${rel}`).toBe(false);
    }
  });
});
