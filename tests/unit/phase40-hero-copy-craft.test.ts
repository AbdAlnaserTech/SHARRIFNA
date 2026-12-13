import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

const WEB_SRC_DIR = path.resolve(process.cwd(), "apps/web/src");
const HOMEPAGE_PUBLIC_DIR = path.resolve(process.cwd(), "apps/web/public/images/homepage");

describe("Phase 40: Hero Backdrop, 4-Sector Category Fold, Product Copy & Neutral Names", () => {
  it("uses hero_ballroom_rtl_v4.jpg with LTR scale-x-[-1] mirroring and warm golden scrims", () => {
    const heroBg = fs.readFileSync(
      path.join(WEB_SRC_DIR, "components/home/HeroBackgroundLayers.tsx"),
      "utf8"
    );

    expect(heroBg).toContain("/images/homepage/hero_ballroom_rtl_v4.jpg");
    expect(heroBg).not.toContain("hero_ballroom_rtl_v2.jpg");
    expect(heroBg).not.toContain("hero_ballroom_ltr_v2.jpg");
    expect(heroBg).toContain('isRtl ? "" : "scale-x-[-1]"');
    expect(heroBg).toContain("style={{ transform: bgTransform }}");
    expect(heroBg).toContain("hero_ballroom_rtl_v4.jpg");

    const heroAssetPath = path.join(HOMEPAGE_PUBLIC_DIR, "hero_ballroom_rtl_v4.jpg");
    expect(fs.existsSync(heroAssetPath)).toBe(true);
    expect(fs.statSync(heroAssetPath).size).toBeGreaterThan(50000);
  });

  it("expands FeaturedEventCards to a 4-column Warm Ivory fold with eager priority images & min-h-[44px]", () => {
    const cardsFile = fs.readFileSync(
      path.join(WEB_SRC_DIR, "components/home/FeaturedEventCards.tsx"),
      "utf8"
    );

    expect(cardsFile).toContain('data-testid="featured-category-strip"');
    expect(cardsFile).toContain("bg-[#F7F3EB]");
    expect(cardsFile).toContain("grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5");
    expect(cardsFile).toContain("min-h-[44px]");
    expect(cardsFile).toContain("priority");
    expect(cardsFile).not.toContain("card_weddings_v2.jpg");

    const expectedSectors = [
      {
        titleAr: "حفلات الزفاف",
        image: "/images/homepage/card_weddings_v3.jpg",
        file: "card_weddings_v3.jpg",
        href: "/templates?category=wedding",
      },
      {
        titleAr: "المؤتمرات والشركات",
        image: "/images/homepage/card_conferences_v3.jpg",
        file: "card_conferences_v3.jpg",
        href: "/occasions/conferences",
      },
      {
        titleAr: "الأعياد والاحتفالات",
        image: "/images/homepage/card_anime_eid_v4.jpg",
        file: "card_anime_eid_v4.jpg",
        href: "/templates?category=occasions",
      },
      {
        titleAr: "حفلات التخرج",
        image: "/images/homepage/card_graduations_v2.jpg",
        file: "card_graduations_v2.jpg",
        href: "/occasions/graduations",
      },
    ];

    for (const sector of expectedSectors) {
      expect(cardsFile).toContain(sector.titleAr);
      expect(cardsFile).toContain(sector.image);
      expect(cardsFile).toContain(sector.href);
      const imgPath = path.join(HOMEPAGE_PUBLIC_DIR, sector.file);
      expect(fs.existsSync(imgPath), `Missing image asset: ${sector.file}`).toBe(true);
      expect(fs.statSync(imgPath).size).toBeGreaterThan(50000);
    }
  });

  it("updates RoyalMomentsAlbum to use card_weddings_v3.jpg", () => {
    const albumFile = fs.readFileSync(
      path.join(WEB_SRC_DIR, "components/invitation/RoyalMomentsAlbum.tsx"),
      "utf8"
    );

    expect(albumFile).toContain("/images/homepage/card_weddings_v3.jpg");
    expect(albumFile).not.toContain("card_weddings_v2.jpg");
  });

  it("renames System #7 on /product to المساعد الذكي / Smart AI Assistant without technical jargon", () => {
    const productPage = fs.readFileSync(
      path.join(WEB_SRC_DIR, "app/product/page.tsx"),
      "utf8"
    );

    expect(productPage).toContain('titleAr: "المساعد الذكي"');
    expect(productPage).toContain('titleEn: "Smart AI Assistant"');
    expect(productPage).not.toContain("مساعد الذكاء الاصطناعي التشغيلي");
    expect(productPage).not.toContain("Deterministic Fallback");
    expect(productPage).not.toContain("API للذكاء الحي");
    expect(productPage).not.toContain("AiCreditAudit");
    expect(productPage).not.toContain("Google Gemini API");
    expect(productPage).not.toContain("Dynamic LLM");
  });

  it("removes famous surnames from e/[slug]/page.tsx and page.tsx and aligns homepage sector links", () => {
    const publicEventPage = fs.readFileSync(
      path.join(WEB_SRC_DIR, "app/e/[slug]/page.tsx"),
      "utf8"
    );
    const homePage = fs.readFileSync(
      path.join(WEB_SRC_DIR, "app/page.tsx"),
      "utf8"
    );

    expect(publicEventPage).toContain("عائلة آل فهد وآل منصور الكرام");
    for (const content of [publicEventPage, homePage]) {
      expect(content).not.toContain("آل سعود");
      expect(content).not.toContain("Al-Saud");
      expect(content).not.toContain("Al Saud");
    }

    expect(homePage).toContain("/occasions/conferences");
    expect(homePage).toContain("/templates?category=occasions");
    expect(homePage).toContain("/occasions/graduations");
    expect(homePage).toContain("/templates?category=wedding");
  });
});
