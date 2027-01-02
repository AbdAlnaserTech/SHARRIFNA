import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import {
  buildInvitationRenderData,
  getOccasionRelevantFields,
  findWeddingThemeOrNull,
} from "@sharrifna/shared";
import {
  REGISTERED_SHOWCASE_SLUGS,
  hasRegisteredShowcase,
} from "../../apps/web/src/components/invitation/TemplateRegistry";

const REPO_ROOT = path.resolve(__dirname, "../..");

const PILOT_FOUR_SLUGS = [
  "luxury-unboxing-wedding",
  "starlit-fashion-birthday",
  "graduation-honors",
  "winter-opera-gala",
] as const;

const PROTECTED_WEDDING_SLUGS = [
  "royal-rose-palace",
  "pearl-palace-wedding",
  "spring-garden-wedding",
  "spring-garden-story",
] as const;

describe("Phase 54: Unified Template Registry, InvitationRenderData & Customer Isolation", () => {
  it("registers all 55 bespoke showcase templates including the 4 pilot, winter-carousel-village, alpine-winter-express, rose-snow-city, dream-carnival-birthday, royal-midnight-wedding, moonlight-garden-wedding, celebration-joy (Butterfly Bloom v2), saffron-mehfil (Arabian Henna Night v2), newborn-prince-cradle (Little Aviator v2), newborn-princess-blossom (Swan Lullaby v2), newborn-celestial-moon (Najm Darna v2), newborn-royal-blue-reception (Balloon Adventure v2), newborn-blush-pram-reception (Baby Boutique v2), newborn-pastel-table-welcome (Sweet Arrival v2), newborn-sage-cart-reception (Little Safari v2), anime-ninja-scroll (Orbit One Mission Control v2), and 4 protected themes", () => {
    expect(REGISTERED_SHOWCASE_SLUGS.length).toBe(55);
    const unique = new Set(REGISTERED_SHOWCASE_SLUGS);
    expect(unique.size).toBe(55);
    expect(hasRegisteredShowcase("winter-carousel-village")).toBe(true);
    expect(hasRegisteredShowcase("alpine-winter-express")).toBe(true);
    expect(hasRegisteredShowcase("rose-snow-city")).toBe(true);
    expect(hasRegisteredShowcase("dream-carnival-birthday")).toBe(true);
    expect(hasRegisteredShowcase("royal-midnight-wedding")).toBe(true);
    expect(hasRegisteredShowcase("moonlight-garden-wedding")).toBe(true);
    expect(hasRegisteredShowcase("celebration-joy")).toBe(true);
    expect(hasRegisteredShowcase("saffron-mehfil")).toBe(true);
    expect(hasRegisteredShowcase("newborn-prince-cradle")).toBe(true);
    expect(hasRegisteredShowcase("newborn-princess-blossom")).toBe(true);
    expect(hasRegisteredShowcase("newborn-celestial-moon")).toBe(true);
    expect(hasRegisteredShowcase("newborn-royal-blue-reception")).toBe(true);
    expect(hasRegisteredShowcase("newborn-blush-pram-reception")).toBe(true);
    expect(hasRegisteredShowcase("newborn-pastel-table-welcome")).toBe(true);
    expect(hasRegisteredShowcase("newborn-sage-cart-reception")).toBe(true);
    expect(hasRegisteredShowcase("anime-ninja-scroll")).toBe(true);

    for (const slug of [...PILOT_FOUR_SLUGS, ...PROTECTED_WEDDING_SLUGS]) {
      expect(hasRegisteredShowcase(slug), `Missing ${slug} in registry`).toBe(true);
      expect(findWeddingThemeOrNull(slug), `Missing ${slug} in theme catalog`).not.toBeNull();
    }

    // Legacy & hidden templates must gracefully fall back (not claim registered showcase)
    expect(hasRegisteredShowcase("anime-sea-captain")).toBe(false);
    expect(hasRegisteredShowcase("signature-elegance")).toBe(false);
    expect(hasRegisteredShowcase(null)).toBe(false);
  });

  it("never leaks template demo/sample names into published live invitations (isPreview: false)", () => {
    const theme = findWeddingThemeOrNull("luxury-unboxing-wedding")!;
    const liveData = buildInvitationRenderData({
      event: {
        id: "evt_live_only",
        slug: "tareq-dana-wedding",
        name: "زفاف طارق ودانة",
        eventType: "WEDDING",
        startDateTime: "2027-08-14T19:30:00.000Z",
        venueName: "فندق الفورسيزونز الرياض",
      },
      invitation: {
        id: "inv_live_only",
        template: theme,
        headline: "زفاف طارق ودانة",
        body: "",
        layoutConfig: {
          weddingDetails: {
            groomName: "طارق",
            brideName: "دانة",
            hostsText: "",
          },
        },
      },
      locale: "ar",
      isPreview: false,
    });

    expect(liveData.eventName).toBe("طارق & دانة");
    expect(liveData.venue).toBe("فندق الفورسيزونز الرياض");
    expect(liveData.hostName).toBe("");
    expect(liveData.hostName).not.toBe(theme.sampleHostsAr);
    expect(liveData.welcomeMessage).toBe("");
    expect(liveData.welcomeMessage).not.toBe(theme.poemAr);
    expect(liveData.customPhoto).toBeNull();
    expect(liveData.coverImage).toBe(theme.coverSvg);
  });

  it("isolates two independent customers sharing the exact same template without cross-leakage", () => {
    const theme = findWeddingThemeOrNull("luxury-unboxing-wedding")!;

    const customerA = buildInvitationRenderData({
      event: {
        id: "evt_customer_a",
        slug: "customer-a-wedding",
        name: "حفل العميل الأول",
        eventType: "WEDDING",
        startDateTime: "2027-09-10T18:00:00.000Z",
        venueName: "قاعة النخيل — الرياض",
        city: "الرياض",
      },
      invitation: {
        id: "inv_a",
        template: theme,
        headline: "أحمد وليان",
        body: "رسالة العميل الأول الخاصة",
        layoutConfig: {
          weddingDetails: {
            groomName: "أحمد",
            brideName: "ليان",
            hostsText: "عائلة العميل الأول",
            couplePhotoUrl: "/api/v1/uploads/org_a/couple_a.webp",
          },
        },
      },
      guest: { name: "ضيف العميل الأول", rsvpStatus: "CONFIRMED" },
      locale: "ar",
      isPreview: false,
    });

    const customerB = buildInvitationRenderData({
      event: {
        id: "evt_customer_b",
        slug: "customer-b-wedding",
        name: "حفل العميل الثاني",
        eventType: "WEDDING",
        startDateTime: "2027-11-22T20:30:00.000Z",
        venueName: "قصر اللؤلؤ — جدة",
        city: "جدة",
      },
      invitation: {
        id: "inv_b",
        template: theme,
        headline: "خالد وسارة",
        body: "رسالة العميل الثاني الخاصة",
        layoutConfig: {
          weddingDetails: {
            groomName: "خالد",
            brideName: "سارة",
            hostsText: "عائلة العميل الثاني",
            couplePhotoUrl: "/api/v1/uploads/org_b/couple_b.webp",
          },
        },
      },
      guest: { name: "ضيف العميل الثاني", rsvpStatus: "PENDING" },
      locale: "ar",
      isPreview: false,
    });

    expect(customerA.templateSlug).toBe(customerB.templateSlug);
    expect(customerA.eventId).not.toBe(customerB.eventId);
    expect(customerA.invitationId).not.toBe(customerB.invitationId);
    expect(customerA.eventSlug).not.toBe(customerB.eventSlug);
    expect(customerA.eventName).toBe("أحمد & ليان");
    expect(customerB.eventName).toBe("خالد & سارة");
    expect(customerA.customPhoto).toBe("/api/v1/uploads/org_a/couple_a.webp");
    expect(customerB.customPhoto).toBe("/api/v1/uploads/org_b/couple_b.webp");
    expect(customerA.venue).not.toBe(customerB.venue);
    expect(customerA.eventDate).not.toBe(customerB.eventDate);
    expect(customerA.guestName).not.toBe(customerB.guestName);
    expect(customerA.rsvpSettings.guestStatus).toBe("CONFIRMED");
    expect(customerB.rsvpSettings.guestStatus).toBe("PENDING");
  });

  it("returns occasion-specific editor fields for each event type", () => {
    const wedFields = getOccasionRelevantFields("WEDDING");
    expect(wedFields).toContain("groomName");
    expect(wedFields).toContain("brideName");
    expect(wedFields).not.toContain("babyWeight");
    expect(wedFields).not.toContain("university");

    const bdayFields = getOccasionRelevantFields("BIRTHDAY");
    expect(bdayFields).toContain("birthdayName");
    expect(bdayFields).toContain("age");
    expect(bdayFields).not.toContain("groomName");

    const newbornFields = getOccasionRelevantFields("NEWBORN");
    expect(newbornFields).toContain("babyName");
    expect(newbornFields).toContain("babyGender");
    expect(newbornFields).toContain("babyWeight");
    expect(newbornFields).toContain("babyLength");

    const gradFields = getOccasionRelevantFields("GRADUATION");
    expect(gradFields).toContain("graduateName");
    expect(gradFields).toContain("university");
    expect(gradFields).toContain("major");

    const confFields = getOccasionRelevantFields("CONFERENCE");
    expect(confFields).toContain("organizer");
    expect(confFields).toContain("speakers");
    expect(confFields).toContain("schedule");
  });

  it("wires TemplateRegistry dynamically into gallery, detail editor, live renderer, and guest pages", () => {
    const registrySrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/invitation/TemplateRegistry.tsx"),
      "utf8"
    );
    expect(registrySrc).toContain('import dynamic from "next/dynamic"');
    expect(registrySrc).toContain("ssr: false");
    expect(registrySrc).toContain("customPhotoUrl: data.customPhoto || null");

    const rendererSrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/InvitationRenderer.tsx"),
      "utf8"
    );
    expect(rendererSrc).toContain("RegisteredTemplateShowcase");
    expect(rendererSrc).toContain("buildInvitationRenderData");
    expect(rendererSrc).toContain("isPreview: previewMode");

    const detailSrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/app/templates/[slug]/page.tsx"),
      "utf8"
    );
    expect(detailSrc).toContain("RegisteredTemplateShowcase");
    expect(detailSrc).toContain("couplePhotoUrl: customPhotoUrl || null");

    const gallerySrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/app/templates/page.tsx"),
      "utf8"
    );
    expect(gallerySrc).toContain("gallery-modal-registered-showcase");
    expect(gallerySrc).toContain("RegisteredTemplateShowcase");

    const publicEventSrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/app/e/[slug]/page.tsx"),
      "utf8"
    );
    expect(publicEventSrc).toContain("hasRegisteredShowcase");

    const tokenPageSrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/app/e/[slug]/invitation/[token]/page.tsx"),
      "utf8"
    );
    expect(tokenPageSrc).toContain("hasRegisteredShowcase");

    const wogSrc = fs.readFileSync(
      path.join(REPO_ROOT, "apps/web/src/components/invitation/WinterOperaGalaShowcase.tsx"),
      "utf8"
    );
    expect(wogSrc).toContain("storageScope");
    expect(wogSrc).toContain("disableLocalDraftOverwrite");
  });
});
