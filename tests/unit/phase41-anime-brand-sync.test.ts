import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, vi } from "vitest";

vi.mock("@/providers/DirectionProvider", () => ({
  useDirection: () => ({
    locale: "ar",
    direction: "rtl",
    toggleLocale: () => {},
    setLocale: () => {},
  }),
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: any) =>
    React.createElement("a", { href, ...props }, children),
}));
import {
  resolveWeddingTheme,
  resolveExtendedOccasionWorld,
  ALL_OCCASION_WORLDS,
} from "@sharrifna/shared";
import {
  InvitationRenderer,
  isCorporateNetworkingEvent,
} from "../../apps/web/src/components/InvitationRenderer";

const ROOT_DIR = process.cwd();
const WEB_SRC_DIR = path.resolve(ROOT_DIR, "apps/web/src");
const WEB_PUBLIC_DIR = path.resolve(ROOT_DIR, "apps/web/public");
const SHARED_SRC_DIR = path.resolve(ROOT_DIR, "packages/shared/src");

function readWebFile(relPath: string): string {
  return fs.readFileSync(path.join(WEB_SRC_DIR, relPath), "utf8");
}

describe("Phase 41 (Anime V4, AI Brand Kit Auto-Apply & VIP Smart Networking Pass)", () => {
  it("1. Points anime-eid-lanterns, anime-kids-balloons, kids & birthdays worlds to V4 anime artwork while preserving all existing IDs", () => {
    const eidV4 = "/images/homepage/card_anime_eid_v4.jpg";
    const kidsV4 = "/images/homepage/card_anime_kids_v4.jpg";

    expect(fs.existsSync(path.join(WEB_PUBLIC_DIR, eidV4.replace(/^\/+/, "")))).toBe(true);
    expect(fs.existsSync(path.join(WEB_PUBLIC_DIR, kidsV4.replace(/^\/+/, "")))).toBe(true);

    const eidTheme = resolveWeddingTheme("anime-eid-lanterns");
    expect(eidTheme.coverSvg).toBe(eidV4);
    expect(eidTheme.artSvg).toBe(eidV4);

    const kidsTheme = resolveWeddingTheme("anime-kids-balloons");
    expect(kidsTheme.coverSvg).toBe(kidsV4);
    expect(kidsTheme.artSvg).toBe(kidsV4);

    const birthdaysWorld = resolveExtendedOccasionWorld("birthdays");
    expect(birthdaysWorld.heroImage).toBe(eidV4);
    expect(birthdaysWorld.cards.map((c) => c.id)).toEqual([
      "bday-fireworks",
      "bday-gold-noir",
      "bday-blush",
      "bday-saffron",
      "bday-anime-eid",
    ]);
    const bdayEidCard = birthdaysWorld.cards.find((c) => c.id === "bday-anime-eid");
    expect(bdayEidCard?.cardImage).toBe(eidV4);

    const kidsWorld = resolveExtendedOccasionWorld("kids");
    expect(kidsWorld.heroImage).toBe(kidsV4);
    expect(kidsWorld.cards.map((c) => c.id)).toEqual([
      "kids-wonderland",
      "kids-newborn",
      "kids-stars",
      "kids-saffron-joy",
      "kids-anime-balloons",
    ]);
    const kidsAnimeCard = kidsWorld.cards.find((c) => c.id === "kids-anime-balloons");
    expect(kidsAnimeCard?.cardImage).toBe(kidsV4);

    expect(ALL_OCCASION_WORLDS).toHaveLength(6);
  });

  it("2. Upgrades /occasions & /occasions/[slug] with Kids/Eid playful animations and Conferences Business Circle CTA banner", () => {
    const hubSrc = readWebFile("app/occasions/page.tsx");
    expect(hubSrc).toContain('data-testid="kids-playful-balloons-overlay"');
    expect(hubSrc).toContain('data-testid="eid-glowing-lanterns-overlay"');
    expect(hubSrc).toContain("kids-eid-sparkle-trail-");
    expect(hubSrc).toContain("prefers-reduced-motion: reduce");
    expect(hubSrc).not.toContain("Math.random");
    expect(hubSrc).not.toContain("Date.now");

    const detailSrc = readWebFile("app/occasions/[slug]/page.tsx");
    expect(detailSrc).toContain('data-testid="kids-floating-balloons-layer"');
    expect(detailSrc).toContain('data-testid="eid-glowing-lanterns-layer"');
    expect(detailSrc).toContain('data-testid="kids-eid-sparkle-trail"');
    expect(detailSrc).toContain('data-testid="kids-eid-replay-sparkles-btn"');
    expect(detailSrc).toContain('data-testid="conferences-business-circle-banner"');
    expect(detailSrc).toContain("للمؤسسات المتكررة: فعّل باقات INVAILIX Business Circle وAI Brand Kit");
    expect(detailSrc).toContain('href="/business-circle"');
    expect(detailSrc).toContain("prefers-reduced-motion: reduce");
    expect(detailSrc).not.toContain("Math.random");
    expect(detailSrc).not.toContain("Date.now");
  });

  it("3. Wires AI Brand Kit auto-apply in AIConciergeDesigner & events/new wizard", () => {
    const conciergeSrc = readWebFile("components/home/AIConciergeDesigner.tsx");
    expect(conciergeSrc).toContain("/api/v1/business-circle");
    expect(conciergeSrc).toContain("invailix_active_brand_kit");
    expect(conciergeSrc).toContain('data-testid="concierge-apply-brand-kit-pill"');
    expect(conciergeSrc).toContain('"تطبيق هوية AI Brand Kit المحفوظة"');
    expect(conciergeSrc).toContain("applySavedBrandKit");
    expect(conciergeSrc).toContain("brandLogo");

    const wizardSrc = readWebFile("app/events/new/page.tsx");
    expect(wizardSrc).toContain('searchParams.get("brandLogo")');
    expect(wizardSrc).toContain("/api/v1/business-circle");
    expect(wizardSrc).toContain("invailix_active_brand_kit");
    expect(wizardSrc).toContain('data-testid="wizard-import-brand-kit-btn"');
    expect(wizardSrc).toContain("استيراد هوية AI Brand Kit المحفوظة");
    expect(wizardSrc).toContain("handleImportSavedBrandKit");
  });

  it("4. Renders Smart Networking Card on corporate/conference/business/exhibition invitations via SSR with zero marriage verses", () => {
    expect(isCorporateNetworkingEvent("CONFERENCE", null)).toBe(true);
    expect(isCorporateNetworkingEvent("CORPORATE", null)).toBe(true);
    expect(isCorporateNetworkingEvent("BUSINESS", null)).toBe(true);
    expect(isCorporateNetworkingEvent("EXHIBITION", null)).toBe(true);
    expect(isCorporateNetworkingEvent("WEDDING", "WEDDING")).toBe(false);
    expect(isCorporateNetworkingEvent("GRADUATION", null)).toBe(false);

    for (const corpType of ["CONFERENCE", "CORPORATE", "BUSINESS", "EXHIBITION"]) {
      const html = renderToStaticMarkup(
        React.createElement(InvitationRenderer, {
          event: {
            id: `evt_${corpType}`,
            name: "قمة الابتكار التنفيذي ٢٠٢٧",
            slug: `summit-${corpType.toLowerCase()}`,
            eventType: corpType,
            accessModel: "PRIVATE_INVITATION",
            startDateTime: "2027-06-15T09:00:00.000Z",
            venueName: "مركز الملك عبدالعزيز للمؤتمرات",
          },
          guest: {
            id: "gst_vip_1",
            name: "طارق الفهد",
            rsvpStatus: "CONFIRMED",
          },
        })
      );

      expect(html).toContain('data-testid="smart-networking-card-section"');
      expect(html).toContain("بطاقة التعارف المهني الذكية — Smart Networking Card");
      expect(html).toContain('data-testid="smart-networking-toggle-btn"');
      expect(html).toContain('data-testid="smart-networking-pass-preview"');
      expect(html).toContain('data-testid="smart-networking-download-btn"');
      expect(html).toContain('data-testid="smart-networking-exchange-btn"');
      expect(html).toContain('href="/business-circle?tab=smart-networking"');
      expect(html).toContain("طارق الفهد");

      // Zero marriage verses on corporate/exhibition invitations
      expect(html).not.toContain("وَمِنْ آيَاتِهِ");
      expect(html).not.toContain("أَزْوَاجًا");
      expect(html).not.toContain("بارك الله لهما");
      expect(html).not.toContain("سورة الروم");
    }

    const weddingHtml = renderToStaticMarkup(
      React.createElement(InvitationRenderer, {
        event: {
          id: "evt_wed_1",
          name: "زفاف ليلى وعمر",
          slug: "layla-omar-wedding",
          eventType: "WEDDING",
          accessModel: "PRIVATE_INVITATION",
          startDateTime: "2027-06-15T19:00:00.000Z",
          venueName: "قاعة الخزامى",
        },
      })
    );
    expect(weddingHtml).not.toContain('data-testid="smart-networking-card-section"');
  });

  it("5. Enforces neutral names/surnames across all 7 owned source files", () => {
    const ownedSourceFiles = [
      path.join(SHARED_SRC_DIR, "wedding-themes.ts"),
      path.join(SHARED_SRC_DIR, "occasion-worlds.ts"),
      path.join(WEB_SRC_DIR, "app/occasions/page.tsx"),
      path.join(WEB_SRC_DIR, "app/occasions/[slug]/page.tsx"),
      path.join(WEB_SRC_DIR, "components/home/AIConciergeDesigner.tsx"),
      path.join(WEB_SRC_DIR, "components/InvitationRenderer.tsx"),
      path.join(WEB_SRC_DIR, "app/events/new/page.tsx"),
    ];
    const forbidden = /آل سعود|Al-Saud|Al Saud|الحسون|Hassoun/i;
    for (const filePath of ownedSourceFiles) {
      const content = fs.readFileSync(filePath, "utf8");
      expect(forbidden.test(content), `Forbidden surname in ${path.basename(filePath)}`).toBe(false);
    }
  });
});
