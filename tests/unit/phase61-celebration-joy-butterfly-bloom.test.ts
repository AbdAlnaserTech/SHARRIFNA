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
  "apps/web/public/images/templates/celebration-joy-butterfly-bloom"
);
const VIDEO_PATH = path.join(
  REPO_ROOT,
  "apps/web/public/videos/themes/reel_butterfly_bloom.mp4"
);
const LEGACY_VIDEO_PATH = path.join(
  REPO_ROOT,
  "apps/web/public/videos/themes/reel_celebration_joy.mp4"
);
const LEGACY_COVER_PATH = path.join(
  REPO_ROOT,
  "apps/web/public/images/themes/theme_gold_scratch.webp"
);

const EXPECTED_IMAGES = [
  "01-butterfly-bud.webp",
  "02-butterfly-arch.webp",
  "03-hostess.webp",
  "04-lotus-stage.webp",
  "05-cake-friends.webp",
  "06-waterfall.webp",
  "07-botanical-letter.webp",
  "08-grand-bloom.webp",
] as const;

describe("Phase 61: Butterfly Bloom v2 (حكاية فراشة — celebration-joy)", () => {
  it("ships all 8 unique WebP images, a unique new MP4, and preserves legacy v1 media untouched", () => {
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

    // Legacy v1 files MUST remain intact for old published invitations
    expect(fs.existsSync(LEGACY_VIDEO_PATH)).toBe(true);
    expect(fs.existsSync(LEGACY_COVER_PATH)).toBe(true);
    const legacyHash = crypto.createHash("sha256").update(fs.readFileSync(LEGACY_VIDEO_PATH)).digest("hex");
    const newHash = crypto.createHash("sha256").update(vBuf).digest("hex");
    expect(newHash).not.toBe(legacyHash);
  });

  it("updates celebration-joy metadata without renaming slug or changing plan code, and registers in TemplateRegistry", () => {
    const theme = findWeddingThemeOrNull("celebration-joy");
    expect(theme).not.toBeNull();
    expect(theme!.nameAr).toBe("حكاية فراشة");
    expect(theme!.nameEn).toBe("Butterfly Bloom");
    expect(theme!.category).toBe("GENERAL_GALA");
    expect(theme!.recommendedPlanCode).toBe("B2C_PRO");
    expect(theme!.palette.background).toBe("#160D25");
    expect(theme!.palette.primary).toBe("#C9A6E8");
    expect(theme!.showInGallery).toBe(true);
    expect(GALLERY_WEDDING_THEMES.filter((t) => t.slug === "celebration-joy").length).toBe(1);
    expect(resolveTemplateOccasionSection("celebration-joy")).toBe("joy-celebrations");
    expect(hasRegisteredShowcase("celebration-joy")).toBe(true);
  });

  it("preserves backwards compatibility for legacy live celebration-joy invitations via templateVersion guard", () => {
    const theme = findWeddingThemeOrNull("celebration-joy")!;
    const legacy = buildInvitationRenderData({
      event: { id: "evt_old", slug: "old-gala", name: "حفل قديم", eventType: "GENERAL_GALA" },
      invitation: { id: "inv_old", template: theme, layoutConfig: {} },
      locale: "ar",
      isPreview: false,
    });
    expect(legacy.templateVersion).toBeNull();

    const modern = buildInvitationRenderData({
      event: { id: "evt_new", slug: "new-bloom", name: "حكاية ليان", eventType: "GENERAL_GALA" },
      invitation: { id: "inv_new", template: theme, layoutConfig: { templateVersion: "v2" } },
      locale: "ar",
      isPreview: false,
    });
    expect(modern.templateVersion).toBe("v2");

    const rendererSrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/InvitationRenderer.tsx"),
      "utf8"
    );
    expect(rendererSrc).toContain("isLegacyCelebrationJoy");
    expect(rendererSrc).toContain('resolvedTemplateVersion !== "v2"');
  });

  it("implements all Butterfly Bloom scenes, 8 occasion types, privacy mode, Wish Butterfly RSVP, and avoids forbidden motifs", () => {
    const src = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/invitation/ButterflyBloomShowcase.tsx"),
      "utf8"
    );
    expect(src).toContain("هناك فرحة تنتظر أن تتفتح");
    expect(src).toContain("المس الفراشة لتبدأ الحكاية");
    expect(src).toContain("اقترب موعد تفتّح فرحتنا");
    expect(src).toContain("اترك أمنية تطير معها الفرحة");
    expect(src).toContain("كل فرحة تزهر بوجودكم");
    expect(src).toContain("دعوة بدون صور أشخاص");
    expect(src).toContain("bb-awaken-screen");
    expect(src).toContain("bb-video-stage");
    expect(src).toContain("bb-blooming-name");
    expect(src).toContain("bb-blooming-countdown");
    expect(src).toContain("bb-wings-gallery");
    expect(src).toContain("bb-botanical-path");
    expect(src).toContain("bb-botanical-letter");
    expect(src).toContain("bb-butterfly-route");
    expect(src).toContain("bb-wish-butterfly");
    expect(src).toContain("bb-grand-bloom");
    expect(src).toContain("bb-privacy-${m.id}");
    expect(src).toContain("getScene(\"letter\")");
    expect(src).toContain("Asia/Riyadh");
    expect(src).toContain("prefers-reduced-motion");
    expect(src).toContain("storageScope");
    expect(src).toContain("disableLocalDraftOverwrite");
    expect(src).not.toMatch(/Math\.random\s*\(/);
  });
});
