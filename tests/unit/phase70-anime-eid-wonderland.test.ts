import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { findWeddingThemeOrNull } from "@sharrifna/shared";
import { hasRegisteredShowcase } from "../../apps/web/src/components/invitation/TemplateRegistry";
import {
  DEFAULT_EIDIYAH_CONFIG,
  EID_CARD_DESIGNS,
  EID_ENVELOPE_COLORS,
  HIDDEN_SWEETS,
  NEIGHBORHOOD_STATIONS,
  normalizeGuestKey,
  resolveActiveGuestEidiyah,
  sanitizeEidText,
  type EidiyahConfig,
} from "../../apps/web/src/components/invitation/eidWonderlandModel";

const REPO_ROOT = path.resolve(__dirname, "../..");

const EXCLUSIVE_IMAGES = [
  "01-gate-kids.webp",
  "02-turquoise-lantern.webp",
  "03-alley-walk.webp",
  "04-eidiya-envelopes.webp",
  "05-majlis-niche.webp",
  "06-hospitality-table.webp",
  "07-official-card.webp",
];

describe("Phase 70: Eid Wonderland (anime-eid-lanterns v2) Upgrade, Digital Eidiya & Isolation", () => {
  it("preserves slug, aliases, plan tier, motifKey, and upgrades metadata to Eid Wonderland", () => {
    const theme = findWeddingThemeOrNull("anime-eid-lanterns");
    expect(theme).not.toBeNull();
    expect(theme!.slug).toBe("anime-eid-lanterns");
    expect(theme!.nameAr).toBe("فرحة العيد");
    expect(theme!.nameEn).toBe("Eid Wonderland");
    expect(theme!.aliases).toEqual(expect.arrayContaining(["anime-eid", "eid-lanterns"]));
    expect(theme!.recommendedPlanCode).toBe("B2C_BASIC");
    expect(theme!.motifKey).toBe("anime-eid");
    expect(theme!.heroVideoUrl).toBe("/videos/themes/reel_eid_wonderland.mp4");
    expect(hasRegisteredShowcase("anime-eid-lanterns")).toBe(true);
  });

  it("stages the 7 supplied exclusive WebPs + MP4 while keeping legacy v1 media intact", () => {
    const imgDir = path.join(REPO_ROOT, "apps/web/public/images/templates/anime-eid-wonderland");
    for (const file of EXCLUSIVE_IMAGES) {
      const full = path.join(imgDir, file);
      expect(fs.existsSync(full), `Missing exclusive image ${file}`).toBe(true);
      expect(fs.statSync(full).size).toBeGreaterThan(20_000);
    }

    const newVideo = path.join(REPO_ROOT, "apps/web/public/videos/themes/reel_eid_wonderland.mp4");
    expect(fs.existsSync(newVideo)).toBe(true);
    expect(fs.statSync(newVideo).size).toBeGreaterThan(1_000_000);

    // Legacy v1 files untouched
    expect(
      fs.existsSync(path.join(REPO_ROOT, "apps/web/public/images/homepage/card_anime_eid_v4.jpg"))
    ).toBe(true);
    expect(
      fs.existsSync(path.join(REPO_ROOT, "apps/web/public/videos/themes/reel_anime_eid_lanterns.mp4"))
    ).toBe(true);
  });

  it("isolates per-guest Digital Eidiya surprises so Guest A never sees Guest B's surprise", () => {
    const config: EidiyahConfig = {
      ...DEFAULT_EIDIYAH_CONFIG,
      mode: "per_guest",
      perGuestMap: {
        [normalizeGuestKey("أحمد")]: {
          id: "s_ahmed",
          kind: "family_challenge",
          titleAr: "تحدي أحمد",
          titleEn: "Ahmed Challenge",
          bodyAr: "مفاجأة خاصة بأحمد فقط",
          bodyEn: "Only for Ahmed",
        },
        [normalizeGuestKey("ليلى")]: {
          id: "s_layla",
          kind: "symbolic_voucher",
          titleAr: "قسيمة ليلى",
          titleEn: "Layla Voucher",
          bodyAr: "مفاجأة خاصة بليلى فقط",
          bodyEn: "Only for Layla",
        },
      },
    };

    const ahmed = resolveActiveGuestEidiyah(config, "أحمد");
    const layla = resolveActiveGuestEidiyah(config, "ليلى");
    const unknown = resolveActiveGuestEidiyah(config, "خالد");

    expect(ahmed.id).toBe("s_ahmed");
    expect(ahmed.bodyAr).not.toContain("ليلى");
    expect(layla.id).toBe("s_layla");
    expect(layla.bodyAr).not.toContain("أحمد");
    // Unknown guest safely falls back to general surprise, never another guest's surprise
    expect(unknown.id).toBe(DEFAULT_EIDIYAH_CONFIG.generalSurprise.id);
  });

  it("ships 6 neighborhood stations, 5 envelopes, 4 greeting card designs, 5 hidden sweets, and strict sanitization", () => {
    expect(NEIGHBORHOOD_STATIONS.length).toBe(6);
    expect(EID_ENVELOPE_COLORS.length).toBe(5);
    expect(EID_CARD_DESIGNS.length).toBe(4);
    expect(HIDDEN_SWEETS.length).toBe(5);

    const cleaned = sanitizeEidText("<script>javascript:alert(1)</script> عيد مبارك", 80);
    expect(cleaned).not.toContain("<");
    expect(cleaned).not.toContain(">");
    expect(cleaned.toLowerCase()).not.toContain("javascript:");
    expect(cleaned).toContain("عيد مبارك");
  });

  it("guards legacy v1 invitations and maintains zero Math.random or Unicode emojis", () => {
    const rendererSrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/InvitationRenderer.tsx"),
      "utf8"
    );
    expect(rendererSrc).toContain('resolvedRegistrySlug === "anime-eid-lanterns"');

    const files = [
      "apps/web/src/components/invitation/EidWonderlandShowcase.tsx",
      "apps/web/src/components/invitation/EidWonderlandExtras.tsx",
      "apps/web/src/components/invitation/eidWonderlandModel.ts",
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
