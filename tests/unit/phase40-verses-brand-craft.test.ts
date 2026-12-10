import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect } from "vitest";
import {
  generateProInvitationCopySuite,
  resolveOccasionBlessing as sharedResolveOccasionBlessing,
} from "@sharrifna/shared";
import {
  IslamicBlessingsBanner,
  resolveOccasionBlessing,
} from "../../apps/web/src/components/invitation/IslamicBlessingsBanner";

const WEB_SRC_DIR = path.resolve(process.cwd(), "apps/web/src");

function readWebFile(relPath: string): string {
  return fs.readFileSync(path.join(WEB_SRC_DIR, relPath), "utf8");
}

describe("Phase 40 (Verses & Brand Craft): Context-Aware Blessings, Neutral Surnames & Brand Logo/Colors", () => {
  describe("1. Edit #4d — Context-Aware Quranic Verses & Blessings across Occasions", () => {
    it("exports identical resolveOccasionBlessing from IslamicBlessingsBanner and @sharrifna/shared", () => {
      expect(resolveOccasionBlessing).toBe(sharedResolveOccasionBlessing);

      const wedding = resolveOccasionBlessing("WEDDING");
      expect(wedding.isMarriage).toBe(true);
      expect(wedding.quoteAr).toContain("وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم");
      expect(wedding.subAr).toContain("بارك الله لهما وبارك عليهما وجمع بينهما في خير");

      const engagement = resolveOccasionBlessing("ENGAGEMENT");
      expect(engagement.isMarriage).toBe(true);
      expect(engagement.quoteAr).toContain("أَزْوَاجًا");
      expect(engagement.subAr).toContain("بارك الله لهما وبارك عليهما وجمع بينهما في خير");

      const grad = resolveOccasionBlessing("GRADUATION");
      expect(grad.isMarriage).toBe(false);
      expect(grad.quoteAr).toBe("«وَقُل رَّبِّ زِدْنِي عِلْمًا»");
      expect(grad.subAr).toContain("مباركٌ هذا الإنجاز المشرّف وعقبال أعلى المراتب");
      expect(grad.quoteAr + grad.subAr).not.toContain("أَزْوَاجًا");
      expect(grad.quoteAr + grad.subAr).not.toContain("بارك الله لهما");

      const conf = resolveOccasionBlessing("CONFERENCE");
      expect(conf.isMarriage).toBe(false);
      expect(conf.bismillahAr).toBe("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ");
      expect(conf.quoteAr).toContain("وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ");
      expect(conf.subAr).toContain("تشريفكم يثري حوارات هذا الملتقى ويثمر نجاحه");
      expect(conf.quoteAr + conf.subAr).not.toContain("أَزْوَاجًا");
      expect(conf.quoteAr + conf.subAr).not.toContain("بارك الله لهما");

      const biz = resolveOccasionBlessing("BUSINESS");
      expect(biz.category).toBe("conference");
      expect(biz.isMarriage).toBe(false);

      const eid = resolveOccasionBlessing("EID");
      expect(eid.isMarriage).toBe(false);
      expect(eid.quoteAr).toContain("تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ صَالِحَ الْأَعْمَالِ");
      expect(eid.quoteAr).toContain("عيدكم مبارك وعساكم من عواده");
      expect(eid.quoteAr + eid.subAr).not.toContain("أَزْوَاجًا");
      expect(eid.quoteAr + eid.subAr).not.toContain("بارك الله لهما");

      const celebration = resolveOccasionBlessing("CELEBRATION");
      expect(celebration.category).toBe("eid");
      expect(celebration.isMarriage).toBe(false);

      for (const type of ["BIRTHDAY", "KIDS", "NEWBORN"]) {
        const bdayOrKids = resolveOccasionBlessing(type);
        expect(bdayOrKids.isMarriage).toBe(false);
        expect(bdayOrKids.bismillahAr).toBe("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ");
        expect(bdayOrKids.quoteAr).toContain("تمنياتنا لكم بأيامٍ سعيدةٍ تفيض بالبهجة والضحكات والبركة");
        expect(bdayOrKids.quoteAr + bdayOrKids.subAr).not.toContain("أَزْوَاجًا");
        expect(bdayOrKids.quoteAr + bdayOrKids.subAr).not.toContain("بارك الله لهما");
      }
    });

    it("renders IslamicBlessingsBanner via SSR without marriage verses on non-wedding occasions", () => {
      const ssrGrad = renderToStaticMarkup(
        React.createElement(IslamicBlessingsBanner, {
          locale: "ar",
          variant: "ivory",
          occasionType: "GRADUATION",
        })
      );
      expect(ssrGrad).toContain("وَقُل رَّبِّ زِدْنِي عِلْمًا");
      expect(ssrGrad).not.toContain("سورة الروم");
      expect(ssrGrad).not.toContain("بارك الله لهما");

      const ssrConf = renderToStaticMarkup(
        React.createElement(IslamicBlessingsBanner, {
          locale: "ar",
          variant: "dark",
          occasionType: "CONFERENCE",
        })
      );
      expect(ssrConf).toContain("وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ");
      expect(ssrConf).toContain("تشريفكم يثري حوارات هذا الملتقى ويثمر نجاحه");
      expect(ssrConf).not.toContain("سورة الروم");
      expect(ssrConf).not.toContain("أَزْوَاجًا");

      const ssrEid = renderToStaticMarkup(
        React.createElement(IslamicBlessingsBanner, {
          locale: "ar",
          variant: "ivory",
          occasionType: "EID",
        })
      );
      expect(ssrEid).toContain("تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ");
      expect(ssrEid).not.toContain("سورة الروم");

      const ssrKids = renderToStaticMarkup(
        React.createElement(IslamicBlessingsBanner, {
          locale: "ar",
          variant: "dark",
          occasionType: "KIDS",
        })
      );
      expect(ssrKids).toContain("تمنياتنا لكم بأيامٍ سعيدةٍ");
      expect(ssrKids).not.toContain("سورة الروم");

      const ssrWedding = renderToStaticMarkup(
        React.createElement(IslamicBlessingsBanner, {
          locale: "ar",
          variant: "ivory",
          occasionType: "WEDDING",
        })
      );
      expect(ssrWedding).toContain("سورة الروم");
      expect(ssrWedding).toContain("بارك الله لهما وبارك عليهما وجمع بينهما في خير");
    });

    it("generates context-aware copy suites without marriage verses for conference, eid, graduation, birthday & kids", () => {
      for (const occ of ["CONFERENCE", "EID", "graduations", "birthdays", "kids"]) {
        const suite = generateProInvitationCopySuite({
          occasionWorld: occ,
          style: "PRINCESS_FAIRY",
          language: "ar",
        });
        const joined = suite.variations
          .map((v) => `${v.openingBlessing} ${v.poeticVerse} ${v.formalBody} ${v.reelScript.act1Blessing}`)
          .join(" ");
        expect(joined).not.toContain("بارك الله لهما");
        expect(joined).not.toContain("أزواجاً");
        expect(joined).not.toContain("أَزْوَاجًا");
      }

      const confSuite = generateProInvitationCopySuite({
        occasionWorld: "CONFERENCE",
        language: "ar",
      });
      expect(confSuite.variations[0]!.openingBlessing).toContain("وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ");
    });

    it("wires occasionType into InvitationRenderer, BotanicalBloomStage, RoyalPhoneEnvelopeShowcase & VideoReelGenerator without hardcoded marriage verses on non-weddings", () => {
      const renderer = readWebFile("components/InvitationRenderer.tsx");
      expect(renderer).toContain("resolvedOccasionType");
      expect(renderer).toContain("occasionType={resolvedOccasionType}");
      expect(renderer).toContain("resolveOccasionBlessing");

      const stage = readWebFile("components/invitation/BotanicalBloomStage.tsx");
      expect(stage).toContain("resolveOccasionBlessing");
      expect(stage).toContain("occasionBlessing.toastAr");

      const phone = readWebFile("components/invitation/RoyalPhoneEnvelopeShowcase.tsx");
      expect(phone).toContain("inferShowcaseOccasion");
      expect(phone).toContain("resolveOccasionBlessing");
      expect(phone).toContain('data-testid="phone-occasion-blessing"');
      expect(phone).not.toContain("«وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا");

      const videoGen = readWebFile("components/invitation/VideoReelGenerator.tsx");
      expect(videoGen).toContain("inferReelOccasion");
      expect(videoGen).toContain("resolveOccasionBlessing");
      expect(videoGen).not.toContain('blessingText || (isAr ? "بارك الله لهما');
    });
  });

  describe("2. Edit #3 — Neutral Non-Famous Surnames in InteractiveOpenersSpotlight", () => {
    it("replaces famous surnames with neutral Arabic family names in InteractiveOpenersSpotlight", () => {
      const spotlight = readWebFile("components/home/InteractiveOpenersSpotlight.tsx");
      expect(spotlight).toContain("تتشرف عائلتا الفهد والمنصور بدعوتكم");
      expect(spotlight).not.toContain("آل سعود");
      expect(spotlight).not.toContain("العنود");
      expect(spotlight).toContain("resolveOccasionBlessing");
    });
  });

  describe("3. Edit #4c — Brand Logo & Brand Colors in AIConciergeDesigner & InvitationRenderer", () => {
    it("adds Brand Logo & Colors section in AIConciergeDesigner while preserving wizard testids and overflow safety", () => {
      const concierge = readWebFile("components/home/AIConciergeDesigner.tsx");
      expect(concierge).toContain("هوية الجهة والمؤتمر: الشعار والألوان");
      expect(concierge).toContain('data-testid="brand-identity-accordion-toggle"');
      expect(concierge).toContain('data-testid="brand-identity-panel"');
      expect(concierge).toContain('data-testid="brand-logo-file-input"');
      expect(concierge).toContain('data-testid="brand-logo-url-input"');
      expect(concierge).toContain('data-testid="brand-logo-clear-btn"');
      expect(concierge).toContain('data-testid="brand-primary-color-input"');
      expect(concierge).toContain('data-testid="brand-accent-color-input"');
      expect(concierge).toContain('data-testid="studio-preview-brand-logo"');
      expect(concierge).toContain("readAsDataURL");
      expect(concierge).toContain("BRAND_COLOR_PRESETS");
      expect(concierge).toContain("occasionType={selectedWorld}");

      // Required existing wizard testids preserved
      for (const tid of [
        "studio-step-1-tab",
        "ai-copywriter-tab",
        "studio-step-3-tab",
        "concierge-video-tab-btn",
        "apply-copy-to-video-btn",
      ]) {
        expect(concierge).toContain(tid);
      }

      const videoGen = readWebFile("components/invitation/VideoReelGenerator.tsx");
      expect(videoGen).toContain('data-testid="director-advanced-toggle"');
    });

    it("supports brandLogoUrl and brandColors from event.themeConfig and brand props in InvitationRenderer", () => {
      const renderer = readWebFile("components/InvitationRenderer.tsx");
      expect(renderer).toContain("themeConfig");
      expect(renderer).toContain("brandLogoUrl");
      expect(renderer).toContain("brandColors");
      expect(renderer).toContain("brandPrimaryColor");
      expect(renderer).toContain("brandAccentColor");
      expect(renderer).toContain('data-testid="renderer-brand-logo-badge"');
      expect(renderer).toContain("overflow-x-hidden");
    });
  });
});
