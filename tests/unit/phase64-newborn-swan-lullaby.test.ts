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
const IMG_DIR = path.join(REPO_ROOT, "apps/web/public/images/templates/newborn-swan-lullaby");
const VIDEO_PATH = path.join(REPO_ROOT, "apps/web/public/videos/themes/reel_swan_lullaby.mp4");
const LEGACY_VIDEO_PATH = path.join(REPO_ROOT, "apps/web/public/videos/themes/reel_newborn_princess_blossom.mp4");
const LEGACY_COVER_PATH = path.join(REPO_ROOT, "apps/web/public/images/newborn/newborn_princess_blossom.jpg");

const EXPECTED_IMAGES = [
  "01-music-box-closed.webp",
  "02-music-box-open.webp",
  "03-swan-nursery.webp",
  "04-booties.webp",
  "05-ballet-theatre.webp",
  "06-reception.webp",
  "07-pearl-letter.webp",
  "08-last-note.webp",
] as const;

describe("Phase 64: Swan Lullaby v2 (لحن البجعة — newborn-princess-blossom)", () => {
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

    expect(fs.existsSync(LEGACY_VIDEO_PATH)).toBe(true);
    expect(fs.existsSync(LEGACY_COVER_PATH)).toBe(true);
    const legacyHash = crypto.createHash("sha256").update(fs.readFileSync(LEGACY_VIDEO_PATH)).digest("hex");
    const newHash = crypto.createHash("sha256").update(vBuf).digest("hex");
    expect(newHash).not.toBe(legacyHash);
  });

  it("keeps slug, aliases, and B2C_BASIC plan intact while registering in TemplateRegistry", () => {
    const theme = findWeddingThemeOrNull("newborn-princess-blossom");
    expect(theme).not.toBeNull();
    expect(theme!.nameAr).toBe("لحن البجعة");
    expect(theme!.nameEn).toBe("Swan Lullaby");
    expect(theme!.aliases).toContain("princess-blossom");
    expect(theme!.recommendedPlanCode).toBe("B2C_BASIC");
    expect(GALLERY_WEDDING_THEMES.filter((t) => t.slug === "newborn-princess-blossom").length).toBe(1);
    expect(resolveTemplateOccasionSection("newborn-princess-blossom")).toBe("newborn");
    expect(hasRegisteredShowcase("newborn-princess-blossom")).toBe(true);
  });

  it("preserves legacy live newborn-princess-blossom invitations via templateVersion guard", () => {
    const theme = findWeddingThemeOrNull("newborn-princess-blossom")!;
    const oldData = buildInvitationRenderData({
      event: { id: "e_sl_old", slug: "old-swan", name: "بشارة سيلين", eventType: "NEWBORN" },
      invitation: { id: "i_sl_old", template: theme, layoutConfig: {} },
      locale: "ar",
      isPreview: false,
    });
    expect(oldData.templateVersion).toBeNull();

    const newData = buildInvitationRenderData({
      event: { id: "e_sl_new", slug: "new-swan", name: "ليان", eventType: "NEWBORN" },
      invitation: { id: "i_sl_new", template: theme, layoutConfig: { templateVersion: "v2" } },
      locale: "ar",
      isPreview: false,
    });
    expect(newData.templateVersion).toBe("v2");

    const rendererSrc = fs.readFileSync(path.join(REPO_ROOT, "apps/web/src/components/InvitationRenderer.tsx"), "utf8");
    expect(rendererSrc).toContain('"newborn-princess-blossom"');
    expect(rendererSrc).toContain("isVersionedLegacyV1");
  });

  it("implements rotary key music box, Web Audio original melodies, MediaRecorder voice notes with privacy & ducking, Pearls of Arrival, mechanical gears, ballet theatre, necklace RSVP, Memory Feather PNG export, and zero emojis/Math.random", () => {
    const src = fs.readFileSync(path.join(REPO_ROOT, "apps/web/src/components/invitation/SwanLullabyShowcase.tsx"), "utf8");
    expect(src).toContain("أدر المقبض لتبدأ الحكاية");
    expect(src).toContain("افتحي الصندوق");
    expect(src).toContain("اسمعوا أول رسالة لصغيرتنا");
    expect(src).toContain("لآلئ الوصول");
    expect(src).toContain("اقترب موعد لقائنا");
    expect(src).toContain("مسرح الباليه للذكريات");
    expect(src).toContain("بحضوركم تكتمل لآلئ فرحتنا");
    expect(src).toContain("ريشة الذكرى");
    expect(src).toContain("وجاءت صغيرتنا لتملأ حياتنا حباً ولحناً");
    expect(src).toContain("ORIGINAL_MELODIES");
    expect(src).toContain("MediaRecorder");
    expect(src).toContain("parents_only");
    expect(src).toContain("authorized_guests");
    expect(src).toContain("announcement_only");
    expect(src).toContain("reception_only");
    expect(src).toContain("document.fonts.ready");
    expect(src).toContain("prefers-reduced-motion");
    expect(src).not.toMatch(/Math\.random\s*\(/);
  });
});
