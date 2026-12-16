import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

const WEB_SRC_DIR = path.resolve(process.cwd(), "apps/web/src");

function readWebFile(relPath: string): string {
  return fs.readFileSync(path.join(WEB_SRC_DIR, relPath), "utf8");
}

describe("Phase 38 (Stage Craft): Eager Category Fold, Luminous Botanical Stage & Tactile Opener Choreography", () => {
  it("eagerly loads all 4 homepage category cards with priority and editorial foil polish", () => {
    const file = readWebFile("components/home/FeaturedEventCards.tsx");

    expect(file).toContain('data-testid="featured-category-strip"');
    expect(file).toContain("card_weddings_v3.jpg");
    expect(file).toContain("card_conferences_v3.jpg");
    expect(file).toContain("card_anime_eid_v4.jpg");
    expect(file).toContain("card_graduations_v2.jpg");
    expect(file).toContain("priority");
    expect(file).toContain('decoding="sync"');
    expect(file).not.toContain("Math.random");
  });

  it("enhances BotanicalBloomStage with deterministic light-ray aura, gold-leaf burst flecks & non-occluding toast", () => {
    const file = readWebFile("components/invitation/BotanicalBloomStage.tsx");

    expect(file).toContain('data-testid="botanical-bloom-stage"');
    expect(file).toContain('data-testid="active-rose-bloom-burst"');
    expect(file).toContain('data-testid="blessing-bloom-toast"');
    expect(file).toContain("بارك الله لهما وبارك عليهما وجمع بينهما في خير");
    expect(file).toContain("STAGE_SHIMMER_FLECKS");
    expect(file).toContain("invailix-light-ray");
    expect(file).toContain("isGoldFleck");
    expect(file).toContain("bottom-24 sm:bottom-20");
    expect(file).toContain("prefers-reduced-motion: reduce");
    expect(file).not.toContain("Math.random");
    expect(file).not.toContain("Date.now");
  });

  it("upgrades InvitationOpeningExperience with specular wax-seal sweeps, arabesque doors, tulle petals & deterministic SSR", () => {
    const file = readWebFile("components/invitation/InvitationOpeningExperience.tsx");

    // Preserve required testids & dock contracts
    expect(file).toContain('data-testid="floating-cinematic-dock"');
    expect(file).toContain('data-testid="dock-minimize-btn"');
    expect(file).toContain('data-testid="dock-expand-btn"');
    expect(file).toContain('data-testid="dock-cinematic-switcher"');
    expect(file).toContain('data-testid="dock-rose-bloom-btn"');
    expect(file).toContain('data-testid="dock-music-toggle"');
    expect(file).toContain('data-testid="opener-paper-mode-toggle"');
    expect(file).toContain('data-testid="replay-opener-btn"');

    // Preserve all 8 variants
    for (const variant of [
      "SILK_RIBBON",
      "FLORAL_ENVELOPE",
      "PALACE_DOORS",
      "VELVET_POCKET",
      "ROYAL_ENVELOPE",
      "SILK_CURTAINS",
      "GOLD_SCRATCH",
      "ROYAL_SCROLL",
    ]) {
      expect(file).toContain(variant);
    }

    // Zafaf / Pacewalk / Dream Visuals stage upgrades
    expect(file).toContain("WaxSealSpecSweep");
    expect(file).toContain("invailix-foil-sweep");
    expect(file).toContain("CalligraphicEntranceMotif");
    expect(file).toContain("OPENER_SHIMMER_NODES");
    expect(file).toContain("CURTAIN_FLORAL_FLECKS");
    expect(file).toContain("formatStageEventDate");
    expect(file).toContain('timeZone: "UTC"');
    expect(file).toContain("prefers-reduced-motion: reduce");

    // Ensure JSX return trees do not call Math.random() or Date.now()
    const fnStart = file.indexOf("export function InvitationOpeningExperience");
    expect(fnStart).toBeGreaterThan(-1);
    const jsxStart = file.indexOf("return (", fnStart);
    expect(jsxStart).toBeGreaterThan(-1);
    const jsxMarkup = file.slice(jsxStart);
    expect(file).not.toContain("Math.random");
    expect(jsxMarkup).not.toContain("Date.now");
  });

  it("differentiates opener variants and adds specular foil & calligraphic framing in RoyalPhoneEnvelopeShowcase", () => {
    const file = readWebFile("components/invitation/RoyalPhoneEnvelopeShowcase.tsx");

    expect(file).toContain('data-testid="royal-phone-showcase"');
    expect(file).toContain('data-testid="phone-sealed-envelope"');
    expect(file).toContain('data-testid="phone-opened-invitation"');
    expect(file).toContain('data-testid="paper-mode-ivory-btn"');
    expect(file).toContain('data-testid="paper-mode-dark-btn"');
    expect(file).toContain('data-testid="phone-open-envelope-btn"');
    expect(file).toContain("MonthlyWeddingCalendar");
    expect(file).toContain("VenueRouteMapCard");
    expect(file).toContain("حتى يومنا الكبير");

    // Upgraded coverImageUrl support (no .jpg-only restriction) & differentiated opener branches
    expect(file).not.toContain('coverImageUrl.endsWith(".jpg")');
    expect(file).toContain("isPalaceDoors");
    expect(file).toContain("isVelvetPocket");
    expect(file).toContain("isRoyalGold");
    expect(file).toContain("PHONE_SEAL_SPARKLES");
    expect(file).toContain("invailix-phone-foil-sweep");
    expect(file).toContain("max-w-[296px]");
    expect(file).toContain("font-amiri");
    expect(file).toContain("prefers-reduced-motion: reduce");
    expect(file).not.toContain("Math.random");
  });
});
