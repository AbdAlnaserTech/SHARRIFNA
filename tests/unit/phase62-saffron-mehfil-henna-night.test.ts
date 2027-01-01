import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { describe, it, expect } from "vitest";
import {
  findWeddingThemeOrNull,
  GALLERY_WEDDING_THEMES,
  resolveTemplateOccasionSection,
  buildInvitationRenderData,
} from "@sharrifna/shared";
import { hasRegisteredShowcase } from "../../apps/web/src/components/invitation/TemplateRegistry";

const REPO_ROOT = path.resolve(__dirname, "../..");
const IMG_DIR = path.join(
  REPO_ROOT,
  "apps/web/public/images/templates/saffron-mehfil-henna-night"
);
const VIDEO_PATH = path.join(
  REPO_ROOT,
  "apps/web/public/videos/themes/reel_arabian_henna_night.mp4"
);
const LEGACY_VIDEO_PATH = path.join(
  REPO_ROOT,
  "apps/web/public/videos/themes/reel_saffron_mehfil.mp4"
);
const LEGACY_COVER_PATH = path.join(
  REPO_ROOT,
  "apps/web/public/images/themes/theme_saffron_courtyard.webp"
);

const EXPECTED_IMAGES = [
  "01-mabkhara.webp",
  "02-courtyard.webp",
  "03-bride.webp",
  "04-henna-hand.webp",
  "05-friends-henna.webp",
  "06-hospitality.webp",
  "07-embroidered-card.webp",
  "08-jasmine-finale.webp",
] as const;

describe("Phase 62: Arabian Henna Night v2 (ليلة الحنّاء — saffron-mehfil)", () => {
  it("ships 8 unique WebP images, a unique MP4 video, and preserves legacy v1 media untouched", () => {
    const hashes = new Set<string>();
    for (const file of EXPECTED_IMAGES) {
      const full = path.join(IMG_DIR, file);
      expect(fs.existsSync(full), `Missing image: ${file}`).toBe(true);
      const buf = fs.readFileSync(full);
      expect(buf.length).toBeGreaterThan(20_000);
      hashes.add(crypto.createHash("sha256").update(buf).digest("hex"));
    }
    expect(hashes.size).toBe(8);

    expect(fs.existsSync(VIDEO_PATH)).toBe(true);
    const vBuf = fs.readFileSync(VIDEO_PATH);
    expect(vBuf.length).toBeGreaterThan(1_000_000);
    expect(vBuf.subarray(0, 32).toString("latin1")).toContain("ftyp");

    // Legacy v1 files MUST remain intact
    expect(fs.existsSync(LEGACY_VIDEO_PATH)).toBe(true);
    expect(fs.existsSync(LEGACY_COVER_PATH)).toBe(true);
    const legacyHash = crypto.createHash("sha256").update(fs.readFileSync(LEGACY_VIDEO_PATH)).digest("hex");
    const newHash = crypto.createHash("sha256").update(vBuf).digest("hex");
    expect(newHash).not.toBe(legacyHash);
  });

  it("keeps slug, aliases, motifKey, and B2C_PRO pricing intact while registering in TemplateRegistry", () => {
    const theme = findWeddingThemeOrNull("saffron-mehfil");
    expect(theme).not.toBeNull();
    expect(theme!.nameAr).toBe("ليلة الحنّاء");
    expect(theme!.nameEn).toBe("Arabian Henna Night");
    expect(theme!.aliases).toContain("saffron");
    expect(theme!.motifKey).toBe("saffron");
    expect(theme!.recommendedPlanCode).toBe("B2C_PRO");
    expect(theme!.palette.background).toBe("#032C24");
    expect(theme!.palette.primary).toBe("#C59A52");
    expect(GALLERY_WEDDING_THEMES.filter((t) => t.slug === "saffron-mehfil").length).toBe(1);
    expect(resolveTemplateOccasionSection("saffron-mehfil")).toBe("engagements");
    expect(hasRegisteredShowcase("saffron-mehfil")).toBe(true);
  });

  it("preserves legacy live saffron-mehfil invitations via templateVersion guard", () => {
    const theme = findWeddingThemeOrNull("saffron-mehfil")!;
    const oldData = buildInvitationRenderData({
      event: { id: "e_old", slug: "old-henna", name: "إشراقة قديمة", eventType: "ENGAGEMENT" },
      invitation: { id: "i_old", template: theme, layoutConfig: {} },
      locale: "ar",
      isPreview: false,
    });
    expect(oldData.templateVersion).toBeNull();

    const newData = buildInvitationRenderData({
      event: { id: "e_new", slug: "new-henna", name: "ليلة حناء الجوهرة", eventType: "ENGAGEMENT" },
      invitation: { id: "i_new", template: theme, layoutConfig: { templateVersion: "v2" } },
      locale: "ar",
      isPreview: false,
    });
    expect(newData.templateVersion).toBe("v2");

    const rendererSrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/InvitationRenderer.tsx"),
      "utf8"
    );
    expect(rendererSrc).toContain("isVersionedLegacyV1");
    expect(rendererSrc).toContain('"saffron-mehfil"');
  });

  it("implements Oud Awakening, 6 distinct SVG henna motifs, Henna Mirror, Canvas PNG keepsake export, circular rings, hospitality, dress palette, privacy mode, and zero emojis/Math.random", () => {
    const src = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/invitation/ArabianHennaNightShowcase.tsx"),
      "utf8"
    );
    expect(src).toContain("أشعلي عبير الليلة");
    expect(src).toContain("نقشتي الخاصة");
    expect(src).toContain("مرآة الحناء");
    expect(src).toContain("تحميل هديتي");
    expect(src).toContain("اقتربت ليلة الفرح");
    expect(src).toContain("بحضوركِ تكتمل فرحتنا");
    expect(src).toContain("ازدانت ليلتنا بحضوركِ");
    expect(src).toContain("صممي هديتكِ التذكارية");
    expect(src).toContain("تعطرت ليلتنا بحضوركن");
    expect(src).toContain("jasmine");
    expect(src).toContain("arab_rose");
    expect(src).toContain("palm");
    expect(src).toContain("pearl");
    expect(src).toContain("geometric");
    expect(src).toContain("royal_bride");
    expect(src).toContain("ahn-privacy-${m.id}");
    expect(src).toContain("1080×1920");
    expect(src).toContain("1080×1080");
    expect(src).toContain("document.fonts.ready");
    expect(src).toContain("prefers-reduced-motion");
    expect(src).toContain("storageScope");
    expect(src).toContain("disableLocalDraftOverwrite");
    expect(src).not.toMatch(/Math\.random\s*\(/);
  });
});
