import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { buildConciergeRecommendation } from "@sharrifna/shared";

const WEB_SRC_DIR = path.resolve(process.cwd(), "apps/web/src");

describe("Phase 30: Video Studio Audio/1:1/Share, AI Handoff & Responsive Admin Console", () => {
  it("populates full AI Concierge visual spec params into createEventUrl", () => {
    const rec = buildConciergeRecommendation({
      prompt: "حفل زفاف عبدالله ونورة في قاعة الريتز كارلتون الرياض",
      locale: "ar",
      preferredWorld: "weddings",
    });

    expect(rec.studioQuickParams.color).toBeTruthy();
    expect(rec.studioQuickParams.opener).toBeTruthy();
    expect(rec.studioQuickParams.verse).toBeTruthy();
    expect(rec.studioQuickParams.hosts).toBeTruthy();
    expect(rec.createEventUrl).toContain("color=");
    expect(rec.createEventUrl).toContain("opener=");
    expect(rec.createEventUrl).toContain("verse=");
    expect(rec.createEventUrl).toContain("/events/new?");
  });

  it("upgrades VideoReelGenerator with Web Audio soundtrack, 1:1 Square mode, PNG card download, and WhatsApp share", () => {
    const reelSrc = fs.readFileSync(
      path.join(WEB_SRC_DIR, "components/invitation/VideoReelGenerator.tsx"),
      "utf8"
    );

    expect(reelSrc).toContain("createFestiveAudioTrack");
    expect(reelSrc).toContain("createMediaStreamDestination");
    expect(reelSrc).toContain('"1:1"');
    expect(reelSrc).toContain("handleDownloadPosterPng");
    expect(reelSrc).toContain("handleShareInvite");
    expect(reelSrc).toContain("https://wa.me/?text=");
  });

  it("wires AI Concierge params in events/new and responsive mobile pills in admin console", () => {
    const eventsNewSrc = fs.readFileSync(
      path.join(WEB_SRC_DIR, "app/events/new/page.tsx"),
      "utf8"
    );
    expect(eventsNewSrc).toContain("colorParam");
    expect(eventsNewSrc).toContain("verseParam");
    expect(eventsNewSrc).toContain("openerParam");
    expect(eventsNewSrc).toContain("openingStyle: openerParam?.trim()");

    const adminSrc = fs.readFileSync(
      path.join(WEB_SRC_DIR, "app/admin/page.tsx"),
      "utf8"
    );
    expect(adminSrc).toContain("flex-row md:flex-col");
    expect(adminSrc).toContain("overflow-x-auto");
  });
});
