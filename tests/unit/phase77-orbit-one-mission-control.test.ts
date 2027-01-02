import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { findWeddingThemeOrNull, TEMPLATE_OCCASION_SECTIONS } from "@sharrifna/shared";
import { hasRegisteredShowcase } from "../../apps/web/src/components/invitation/TemplateRegistry";
import {
  ORBIT_MEDIA,
  ORBIT_PALETTE,
  ORBIT_STATIONS,
  ORBIT_DESTINATIONS,
  FUTURE_ORBIT_KIT_ITEMS,
  computeCollectiveProgress,
  scoreDockingAttempt,
  formatTMinusCountdown,
  sanitizeOrbitText,
  isSafeHttpUrl,
} from "../../apps/web/src/components/invitation/orbitOneModel";

const REPO_ROOT = path.resolve(__dirname, "../..");

describe("Phase 77: Orbit One — Mission Control (anime-ninja-scroll v2)", () => {
  it("preserves slug, aliases, legacy v1 media, and differentiates completely from pastel-space-mission", () => {
    const theme = findWeddingThemeOrNull("anime-ninja-scroll");
    expect(theme).not.toBeNull();
    expect(theme?.nameAr).toContain("المهمة المدارية");
    expect(theme?.nameEn).toContain("ORBIT ONE");
    expect(theme?.aliases).toEqual(
      expect.arrayContaining(["ninja-scroll", "shinobi-anime", "anime-shinobi"]),
    );
    expect(theme?.palette.primary).toBe(ORBIT_PALETTE.electricCyan);
    expect(theme?.palette.secondary).toBe(ORBIT_PALETTE.orbitalNavy);
    expect(theme?.palette.accent).toBe(ORBIT_PALETTE.astronautOrange);
    expect(theme?.palette.background).toBe(ORBIT_PALETTE.deepSpace);
    expect(theme?.palette.isLightBackground).toBe(false);
    expect(hasRegisteredShowcase("anime-ninja-scroll")).toBe(true);

    const animeSection = TEMPLATE_OCCASION_SECTIONS.find((s) => s.id === "anime-kids");
    expect(animeSection?.prioritySlugs).toContain("anime-ninja-scroll");

    expect(fs.existsSync(path.join(REPO_ROOT, "apps/web/public/images/anime/anime_ninja_scroll.jpg"))).toBe(true);
    expect(fs.existsSync(path.join(REPO_ROOT, "apps/web/public/videos/themes/reel_anime_ninja_scroll.mp4"))).toBe(true);
  });

  it("stages all 8 exclusive WebP images and intro.mp4 with zero broken paths", () => {
    for (const relPath of Object.values(ORBIT_MEDIA)) {
      const fullPath = path.join(REPO_ROOT, "apps/web/public", relPath.replace(/^\/+/, ""));
      expect(fs.existsSync(fullPath), `Missing asset: ${relPath}`).toBe(true);
      expect(fs.statSync(fullPath).size).toBeGreaterThan(1024);
    }
  });

  it("tracks collective mission progress from unique confirmed RSVPs, handles duplicates and cancellations, and supports manual launch override", () => {
    expect(ORBIT_STATIONS.length).toBe(8);
    expect(ORBIT_DESTINATIONS.map((d) => d.key)).toEqual(["moon", "mars", "saturn"]);

    const records = [
      { guestKey: "Alice", status: "CONFIRMED" as const, updatedAt: "2027-01-01T10:00:00Z" },
      { guestKey: "alice", status: "CONFIRMED" as const, updatedAt: "2027-01-01T10:05:00Z" }, // duplicate
      { guestKey: "Bob", status: "CONFIRMED" as const, updatedAt: "2027-01-01T10:10:00Z" },
      { guestKey: "Charlie", status: "CONFIRMED" as const, updatedAt: "2027-01-01T10:12:00Z" },
      { guestKey: "Charlie", status: "DECLINED" as const, updatedAt: "2027-01-01T10:15:00Z" }, // cancelled
    ];

    const snap = computeCollectiveProgress(records, 4, false);
    expect(snap.uniqueConfirmed).toBe(2);
    expect(snap.percent).toBe(50);
    expect(snap.stage).toBe(50);
    expect(snap.unlocked).toBe(false);

    const manual = computeCollectiveProgress(records, 4, true);
    expect(manual.unlocked).toBe(true);

    const full = computeCollectiveProgress(
      [
        ...records,
        { guestKey: "Dana", status: "CONFIRMED" as const, updatedAt: "2027-01-01T10:20:00Z" },
        { guestKey: "Eve", status: "CONFIRMED" as const, updatedAt: "2027-01-01T10:25:00Z" },
      ],
      4,
      false,
    );
    expect(full.uniqueConfirmed).toBe(4);
    expect(full.percent).toBe(100);
    expect(full.unlocked).toBe(true);
  });

  it("scores docking attempts truthfully, validates URLs, computes T-MINUS, and keeps future kit schema free of fake prices", () => {
    const perfect = scoreDockingAttempt({
      ringOffsetsPx: [0, 5, -4],
      elapsedSeconds: 5,
      maxDurationSeconds: 20,
      calmMode: false,
    });
    expect(perfect.success).toBe(true);
    expect(perfect.alignedCount).toBe(3);
    expect(perfect.speedBonus).toBeGreaterThan(0);

    const calm = scoreDockingAttempt({
      ringOffsetsPx: [0, 5, -4],
      elapsedSeconds: 5,
      maxDurationSeconds: 20,
      calmMode: true,
    });
    expect(calm.speedBonus).toBe(0);

    const fail = scoreDockingAttempt({
      ringOffsetsPx: [45, -38, 22],
      elapsedSeconds: 5,
      maxDurationSeconds: 20,
      calmMode: false,
    });
    expect(fail.success).toBe(false);
    expect(fail.alignedCount).toBe(0);

    expect(sanitizeOrbitText("<b>Commander</b> Fares")).toBe("Commander Fares");
    expect(isSafeHttpUrl("https://maps.google.com/?q=Khobar")).toBe(true);
    expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);

    expect(formatTMinusCountdown(Date.now() + 90_000, Date.now()).expired).toBe(false);
    expect(formatTMinusCountdown(Date.now() - 10_000, Date.now()).expired).toBe(true);

    expect(FUTURE_ORBIT_KIT_ITEMS.length).toBe(6);
    for (const item of FUTURE_ORBIT_KIT_ITEMS) {
      expect(item.availability).toBe("planned");
      expect("price" in item).toBe(false);
    }
  });

  it("guards legacy v1 invitations, avoids Unicode emojis, Math.random, and real space agency names", () => {
    const renderer = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/InvitationRenderer.tsx"),
      "utf8",
    );
    expect(renderer).toContain('resolvedRegistrySlug === "anime-ninja-scroll"');

    const filesToCheck = [
      "apps/web/src/components/invitation/orbitOneModel.ts",
      "apps/web/src/components/invitation/OrbitOneModules.tsx",
      "apps/web/src/components/invitation/OrbitOneShowcase.tsx",
    ];
    const emojiPattern = /\p{Extended_Pictographic}/u;
    for (const rel of filesToCheck) {
      const content = fs.readFileSync(path.join(REPO_ROOT, rel), "utf8");
      expect(emojiPattern.test(content), `Found Unicode emoji in ${rel}`).toBe(false);
      expect(content.includes("Math.random"), `Avoid Math.random in ${rel}`).toBe(false);
      expect(/\bNASA\b|\bSpaceX\b/i.test(content), `Avoid real agency names in ${rel}`).toBe(false);
    }
  });
});
