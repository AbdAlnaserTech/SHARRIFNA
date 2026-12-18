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

import { InvitationLayerDocumentSchema } from "@sharrifna/shared";
import { InvitationRenderer } from "../../apps/web/src/components/InvitationRenderer";
import { RoyalPhoneEnvelopeShowcase } from "../../apps/web/src/components/invitation/RoyalPhoneEnvelopeShowcase";
import { GET as getPublicEventBySlug } from "../../apps/web/src/app/api/v1/public/events/[slug]/route";

describe("Phase 50: Wedding Etiquette Guest Note ('نرجو عدم اصطحاب الأطفال')", () => {
  it("renders 'نرجو عدم اصطحاب الأطفال' by default inside important guest notes for wedding invitations", () => {
    const html = renderToStaticMarkup(
      React.createElement(InvitationRenderer, {
        event: {
          id: "evt_royal_wed",
          name: "حفل زفاف فيصل ونورة",
          slug: "invailix-royal-wedding",
          eventType: "WEDDING",
          accessModel: "PRIVATE_INVITATION",
          startDateTime: "2027-05-29T19:30:00.000Z",
          venueName: "قاعة الخزامى الكبرى — فندق الريتز كارلتون",
          venueAddress: "الرياض",
        },
        invitation: {
          headline: "حفل زفاف فيصل & نورة",
          template: {
            slug: "silk-ribbon",
            category: "حفلات الزفاف الملكية",
            openerVariant: "SILK_CURTAINS",
          },
          layoutConfig: {
            weddingDetails: {
              groomName: "فيصل",
              brideName: "نورة",
              hostsText: "عائلة آل فهد وآل منصور الكرام",
            },
          },
        },
      })
    );

    expect(html).toContain('data-testid="wedding-no-kids-note"');
    expect(html).toContain("نرجو عدم اصطحاب الأطفال");
    expect(html).toContain("ملاحظات هامة للضيوف");
    expect(html).toContain("اللبس والبروتوكول المعتمد");
    expect(html).toContain("اللبس الرسمي الفاخر / فستان سهرة مناسب للحفل");
    expect(html).toContain("عائلة آل فهد وآل منصور الكرام");
    expect(html).not.toContain("الزي");
  });

  it("allows disabling the no-kids note via weddingDetails.noKidsPolicy=false and renders customGuestNote", () => {
    const disabledHtml = renderToStaticMarkup(
      React.createElement(InvitationRenderer, {
        event: {
          id: "evt_wed_allow_kids",
          name: "حفل زفاف عائلي",
          slug: "family-wedding",
          eventType: "WEDDING",
          accessModel: "PRIVATE_INVITATION",
          startDateTime: "2027-06-10T19:30:00.000Z",
        },
        invitation: {
          layoutConfig: {
            weddingDetails: {
              noKidsPolicy: false,
              customGuestNote: "نرحب بحضور الجميع من الساعة 7 مساءً",
            },
          },
        },
      })
    );

    expect(disabledHtml).not.toContain('data-testid="wedding-no-kids-note"');
    expect(disabledHtml).not.toContain("نرجو عدم اصطحاب الأطفال");
    expect(disabledHtml).toContain("نرحب بحضور الجميع من الساعة 7 مساءً");
  });

  it("omits 'نرجو عدم اصطحاب الأطفال' on non-wedding events (birthday, newborn, conference, graduation)", () => {
    for (const cfg of [
      { eventType: "BIRTHDAY", category: "أنمي الأعياد والأطفال", slug: "anime-kids-balloons" },
      { eventType: "NEWBORN", category: "استقبال المواليد والتمايم", slug: "olive-newborn-cart" },
      { eventType: "CONFERENCE", category: "قمة الأعمال والمؤتمرات", slug: "executive-summit" },
      { eventType: "GRADUATION", category: "حفلات التخرج", slug: "graduation-honors" },
    ]) {
      const html = renderToStaticMarkup(
        React.createElement(InvitationRenderer, {
          event: {
            id: `evt_${cfg.eventType}`,
            name: `مناسبة ${cfg.eventType}`,
            slug: `slug-${cfg.eventType}`,
            eventType: cfg.eventType,
            accessModel: "PRIVATE_INVITATION",
            startDateTime: "2027-05-29T19:30:00.000Z",
          },
          invitation: {
            template: {
              slug: cfg.slug,
              category: cfg.category,
            },
          },
        })
      );

      expect(html, `Unexpected no-kids note on ${cfg.eventType}`).not.toContain(
        "نرجو عدم اصطحاب الأطفال"
      );
    }
  });

  it("renders 'نرجو عدم اصطحاب الأطفال' inside opened RoyalPhoneEnvelopeShowcase for wedding templates only", () => {
    const weddingPhoneHtml = renderToStaticMarkup(
      React.createElement(RoyalPhoneEnvelopeShowcase, {
        slug: "silk-ribbon",
        titleAr: "شريط الحرير",
        titleEn: "Silk Ribbon",
        category: "حفلات الزفاف",
        taglineAr: "تصميم زفاف فاخر",
        taglineEn: "Royal wedding design",
        coupleAr: "فيصل & نورة",
        coupleEn: "Faisal & Noura",
        hostsAr: "عائلة آل فهد وآل منصور الكرام",
        hostsEn: "Al-Fahad & Al-Mansour Families",
        poemAr: "دعوة كريمة",
        poemEn: "Cordially invited",
        venueAr: "قاعة الخزامى",
        venueEn: "Al-Khozama Hall",
        cityAr: "الرياض",
        cityEn: "Riyadh",
        dateStrAr: "29 مايو 2027",
        dateStrEn: "May 29, 2027",
        openerVariant: "SILK_CURTAINS",
        accentColor: "#BC9368",
        defaultOpened: true,
      })
    );
    expect(weddingPhoneHtml).toContain('data-testid="phone-wedding-no-kids-note"');
    expect(weddingPhoneHtml).toContain("نرجو عدم اصطحاب الأطفال");
    expect(weddingPhoneHtml).toContain("فستان سهرة مناسب");
    expect(weddingPhoneHtml).not.toContain("الزي");

    const kidsPhoneHtml = renderToStaticMarkup(
      React.createElement(RoyalPhoneEnvelopeShowcase, {
        slug: "olive-newborn-cart",
        titleAr: "استقبال مولود",
        titleEn: "Newborn Reception",
        category: "استقبال المواليد",
        taglineAr: "قالب مولود",
        taglineEn: "Newborn template",
        coupleAr: "المولود الصغير",
        coupleEn: "Baby",
        hostsAr: "العائلة الكريمة",
        hostsEn: "The Family",
        poemAr: "أهلاً بمولودنا",
        poemEn: "Welcome",
        venueAr: "فيلا النرجس",
        venueEn: "Al-Narjes Villa",
        cityAr: "الرياض",
        cityEn: "Riyadh",
        dateStrAr: "10 يونيو 2027",
        dateStrEn: "June 10, 2027",
        openerVariant: "FLORAL_ENVELOPE",
        accentColor: "#7C9070",
        defaultOpened: true,
      })
    );
    expect(kidsPhoneHtml).not.toContain('data-testid="phone-wedding-no-kids-note"');
    expect(kidsPhoneHtml).not.toContain("نرجو عدم اصطحاب الأطفال");
  });

  it("persists noKidsPolicy & customGuestNote in schema and serves noKidsPolicy=true on showcase endpoint", async () => {
    const parsed = InvitationLayerDocumentSchema.parse({
      version: "1.0",
      canvas: {
        width: 1080,
        height: 1920,
        backgroundColor: "#1B1B1B",
        backgroundType: "COLOR",
      },
      layers: [],
      weddingDetails: {
        groomName: "فيصل",
        brideName: "نورة",
        noKidsPolicy: true,
        customGuestNote: "تفتح الأبواب الساعة 7:30 مساءً",
        attireNote: "فستان سهرة مناسب / اللبس الرسمي",
      },
    });
    expect(parsed.weddingDetails?.noKidsPolicy).toBe(true);
    expect(parsed.weddingDetails?.customGuestNote).toBe("تفتح الأبواب الساعة 7:30 مساءً");
    expect(parsed.weddingDetails?.attireNote).toBe("فستان سهرة مناسب / اللبس الرسمي");

    const res = await getPublicEventBySlug(
      new Request("https://invailix.vercel.app/api/v1/public/events/invailix-royal-wedding"),
      { params: Promise.resolve({ slug: "invailix-royal-wedding" }) }
    );
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json?.data?.invitation?.layoutConfig?.weddingDetails?.noKidsPolicy).toBe(true);
  });
});
