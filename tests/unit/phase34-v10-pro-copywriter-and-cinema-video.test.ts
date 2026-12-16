import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { NextRequest } from "next/server";
import { generateProInvitationCopySuite } from "@sharrifna/shared";
import { POST as copywriterPost } from "../../apps/web/src/app/api/v1/ai/copywriter/route";

const WEB_SRC_DIR = path.resolve(process.cwd(), "apps/web/src");

describe("Phase 34 (V10): Pro Literary AI Copywriter & 3-Act Cinema Video Studio", () => {
  it("generates 3 bespoke Arabic variations with custom hosts, names, kids etiquette & cinema reel script", () => {
    const suite = generateProInvitationCopySuite({
      occasionWorld: "weddings",
      style: "PRINCESS_FAIRY",
      language: "ar",
      honoreeNames: "سامر & عبير",
      hostsText: "تتشرف عائلتا الأمين والحموي بدعوتكم",
      venue: "قاعة الأميرات الكبرى",
      dateStr: "السبت ٢٥ ديسمبر ٢٠٢٦",
      timeStr: "٧:٣٠ مساءً",
      kidsPolicy: "NO_KIDS",
    });

    expect(suite.variations).toHaveLength(3);
    const primary = suite.variations[0]!;
    expect(primary.style).toBe("PRINCESS_FAIRY");
    expect(primary.openingBlessing).toContain("بارك الله لهما");
    expect(primary.hostsDeclaration).toContain("تتشرف عائلتا الأمين والحموي");
    expect(primary.headline).toBe("سامر & عبير");
    expect(primary.whatsappInvite).toContain("قاعة الأميرات الكبرى");
    expect(primary.whatsappInvite).toContain("جنة الأطفال منازلهم");
    expect(primary.reelScript.act1Hosts).toContain("الأمين والحموي");
    expect(primary.reelScript.act2Headline).toBe("سامر & عبير");
    expect(primary.reelScript.act3Closing).toContain("وبحضوركم يتم لنا الفرح والسرور");
    expect(primary.reelScript.act3Note).toContain("جنة الأطفال منازلهم");
  });

  it("tailors copy across graduations and English modern style cleanly", () => {
    const grad = generateProInvitationCopySuite({
      occasionWorld: "graduations",
      style: "POETIC_GULF",
      language: "ar",
      honoreeNames: "طارق العتيبي",
    });
    expect(grad.variations[0]!.style).toBe("POETIC_GULF");
    expect(grad.variations[0]!.poeticVerse).toContain("طارق العتيبي");

    const enSuite = generateProInvitationCopySuite({
      occasionWorld: "engagements",
      style: "MODERN_CHIC",
      language: "en",
      honoreeNames: "Omar & Leila",
      venue: "Ritz-Carlton",
    });
    expect(enSuite.variations[0]!.style).toBe("MODERN_CHIC");
    expect(enSuite.variations[0]!.formalBody).toContain("Omar & Leila");
    expect(enSuite.variations[0]!.whatsappInvite).toContain("Ritz-Carlton");
  });

  it("handles POST /api/v1/ai/copywriter returning 3 structured drafts", async () => {
    const req = new NextRequest("http://localhost:3000/api/v1/ai/copywriter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        occasionWorld: "weddings",
        style: "PRINCESS_FAIRY",
        language: "ar",
        honoreeNames: "فيصل ونورة",
        hostsText: "تتشرف عائلتا آل فهد وآل سعود",
        venue: "قصر الملك عبدالعزيز للاحتفالات",
        kidsPolicy: "NO_KIDS",
      }),
    });

    const res = await copywriterPost(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.variations).toHaveLength(3);
    expect(json.data.variations[0].whatsappInvite).toContain("قصر الملك عبدالعزيز");
  });

  it("upgrades Cinema Video Studio with reference-faithful multi-act backdrops, curtains & Pro Copywriter wiring", () => {
    const rendererSrc = fs.readFileSync(
      path.join(WEB_SRC_DIR, "components/invitation/cinema-reel-renderer.ts"),
      "utf8"
    );
    expect(rendererSrc).toContain("princess_palace_arch.jpg");
    expect(rendererSrc).toContain("hand_in_hand_silk.jpg");
    expect(rendererSrc).toContain("royal_gala_fireworks.jpg");
    expect(rendererSrc).toContain("drawSheerSilkCurtains");
    expect(rendererSrc).toContain("drawPearlGoldFrame");
    expect(rendererSrc).toContain("drawCalendarGlyph");

    const generatorSrc = fs.readFileSync(
      path.join(WEB_SRC_DIR, "components/invitation/VideoReelGenerator.tsx"),
      "utf8"
    );
    expect(generatorSrc).toContain("video/mp4");
    expect(generatorSrc).toContain("PRINCESS_PALACE");
    expect(generatorSrc).toContain("HAND_IN_HAND");
    expect(generatorSrc).toContain("ROMANTIC_HARP");
    expect(generatorSrc).toContain("reel-script-editor-panel");

    const conciergeSrc = fs.readFileSync(
      path.join(WEB_SRC_DIR, "components/home/AIConciergeDesigner.tsx"),
      "utf8"
    );
    expect(conciergeSrc).toContain("ai-copywriter-tab");
    expect(conciergeSrc).toContain("generate-pro-copy-btn");
    expect(conciergeSrc).toContain("apply-copy-to-video-btn");
    expect(conciergeSrc).toContain("/api/v1/ai/copywriter");
  });
});
