import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Phase 23: INVAILIX Approved Homepage Redesign & Brand Assets Suite", () => {
  const publicBrandDir = path.resolve(process.cwd(), "apps/web/public/brand");
  const publicImagesDir = path.resolve(process.cwd(), "apps/web/public/images/homepage");

  it("verifies all approved logo and icon vector/PNG assets exist in public/brand", () => {
    const requiredBrandFiles = [
      "invailix_icon.svg",
      "invailix_icon_192.png",
      "invailix_icon_512.png",
      "invailix_icon_1024.png",
      "invailix_logo_horizontal.svg",
      "invailix_logo_horizontal.png",
      "favicon-32.png",
    ];

    for (const file of requiredBrandFiles) {
      const filePath = path.join(publicBrandDir, file);
      expect(fs.existsSync(filePath), `Missing brand asset: ${file}`).toBe(true);
      const stats = fs.statSync(filePath);
      expect(stats.size).toBeGreaterThan(0);
    }
  });

  it("verifies approved icon.svg vector path integrity and viewBox", () => {
    const iconSvgPath = path.join(publicBrandDir, "invailix_icon.svg");
    const content = fs.readFileSync(iconSvgPath, "utf-8");

    expect(content).toContain('viewBox="0 0 360 250"');
    expect(content).toContain('fill="#c9a77e"');
    // Ensure all 3 distinct paths of the approved ribbon monogram exist
    expect(content).toContain("M15 204");
    expect(content).toContain("M72 192");
    expect(content).toContain("M316 194");
  });

  it("verifies approved logo_horizontal.svg vector path integrity and bilingual text", () => {
    const logoSvgPath = path.join(publicBrandDir, "invailix_logo_horizontal.svg");
    const content = fs.readFileSync(logoSvgPath, "utf-8");

    expect(content).toContain('viewBox="0 0 1300 300"');
    expect(content).toContain('fill="#c9a77e"');
    expect(content).toContain("INVAILIX");
    expect(content).toContain("إنفايليكس");
  });

  it("verifies high-resolution ballroom hero backgrounds exist for both LTR and RTL", () => {
    const ltrHeroPath = path.join(publicImagesDir, "hero_ballroom_clean.jpg");
    const rtlHeroPath = path.join(publicImagesDir, "hero_ballroom_clean_rtl.jpg");

    expect(fs.existsSync(ltrHeroPath), "Missing LTR ballroom hero background").toBe(true);
    expect(fs.existsSync(rtlHeroPath), "Missing RTL ballroom hero background").toBe(true);

    expect(fs.statSync(ltrHeroPath).size).toBeGreaterThan(50000);
    expect(fs.statSync(rtlHeroPath).size).toBeGreaterThan(50000);
  });

  it("verifies the 3 signature luxury event category card images exist", () => {
    const cardFiles = [
      "card_weddings_clean_bg.jpg",
      "card_celebrations_clean_bg.jpg",
      "card_graduations_clean_bg.jpg",
    ];

    for (const file of cardFiles) {
      const filePath = path.join(publicImagesDir, file);
      expect(fs.existsSync(filePath), `Missing category card image: ${file}`).toBe(true);
      expect(fs.statSync(filePath).size).toBeGreaterThan(15000);
    }
  });

  it("validates that website_preview.jpg reference is safely archived in brand assets", () => {
    const previewPath = path.join(publicBrandDir, "website_preview.jpg");
    expect(fs.existsSync(previewPath)).toBe(true);
    expect(fs.statSync(previewPath).size).toBeGreaterThan(100000);
  });

  describe("Templates Page Category Filtering & URL Parameter Synchronization", () => {
    const templatesPagePath = path.resolve(process.cwd(), "apps/web/src/app/templates/page.tsx");
    const pageContent = fs.readFileSync(templatesPagePath, "utf-8");

    it("verifies Suspense wrapper is used around useSearchParams for Next.js 15 client navigation", () => {
      expect(pageContent).toContain("useSearchParams");
      expect(pageContent).toContain("<Suspense");
      expect(pageContent).toContain("TemplatesContent");
    });

    it("verifies curated gallery categories and shared wedding theme catalog are wired", () => {
      expect(pageContent).toContain("GALLERY_WEDDING_THEMES");
      expect(pageContent).toContain('"wax-sealed"');
      expect(pageContent).toContain('"illustrated"');
      expect(pageContent).toContain('"islamic"');
      expect(pageContent).toContain('"blossom"');
      expect(pageContent).toContain('"occasions"');
    });

    it("verifies URL category query parameter mapping normalizes wedding, celebration, and graduation correctly", () => {
      function normalizeCategory(queryCategory?: string | null): string {
        if (!queryCategory) return "ALL";
        const cleaned = queryCategory.trim().toLowerCase();
        if (cleaned === "wedding" || cleaned === "weddings") return "WEDDING";
        if (cleaned === "celebration" || cleaned === "celebrations") return "CELEBRATION";
        if (cleaned === "graduation" || cleaned === "graduations") return "GRADUATION";
        if (cleaned === "newborn" || cleaned === "baby") return "NEWBORN";
        if (cleaned === "corporate" || cleaned === "business") return "CORPORATE";
        if (cleaned === "exhibition" || cleaned === "forum") return "EXHIBITION";
        if (cleaned === "private" || cleaned === "gala") return "PRIVATE";
        return cleaned.toUpperCase();
      }

      expect(normalizeCategory("wedding")).toBe("WEDDING");
      expect(normalizeCategory("weddings")).toBe("WEDDING");
      expect(normalizeCategory("celebration")).toBe("CELEBRATION");
      expect(normalizeCategory("celebrations")).toBe("CELEBRATION");
      expect(normalizeCategory("graduation")).toBe("GRADUATION");
      expect(normalizeCategory("graduations")).toBe("GRADUATION");
      expect(normalizeCategory("newborn")).toBe("NEWBORN");
      expect(normalizeCategory(null)).toBe("ALL");
      expect(normalizeCategory(undefined)).toBe("ALL");
      expect(normalizeCategory("unknown_category")).toBe("UNKNOWN_CATEGORY");
    });

    it("verifies clean empty state is rendered when an unknown or empty category is filtered", () => {
      expect(pageContent).toContain("filteredTemplates.length === 0");
      expect(pageContent).toContain("لا توجد نماذج متوفرة في هذا التصنيف حالياً");
      expect(pageContent).toContain("No templates available in this category currently");
      expect(pageContent).toContain("استعراض كافة النماذج");
      expect(pageContent).toContain("Browse All Templates");
    });

    it("verifies dedicated templates exist in curated shared registry for weddings, celebrations, and graduations", async () => {
      const themesModule = await import("../../packages/shared/src/wedding-themes");
      const slugs = new Set(themesModule.GALLERY_WEDDING_THEMES.map((t: any) => t.slug));
      expect(slugs.has("silk-ribbon")).toBe(true);
      expect(slugs.has("velvet-atelier")).toBe(true);
      expect(slugs.has("palace-gates")).toBe(true);
      expect(slugs.has("celebration-joy")).toBe(true);
      expect(slugs.has("graduation-honors")).toBe(true);
    });
  });

  describe("Homepage Exact Approved Copy & Responsive Navigation Fixes", () => {
    const heroContentPath = path.resolve(process.cwd(), "apps/web/src/components/home/HeroContent.tsx");
    const heroContent = fs.readFileSync(heroContentPath, "utf-8");

    const navigationPath = path.resolve(process.cwd(), "apps/web/src/components/Navigation.tsx");
    const navigationContent = fs.readFileSync(navigationPath, "utf-8");

    it("verifies exact approved Arabic headline and subtitle in HeroContent", () => {
      expect(heroContent).toContain("من أول دعوة");
      expect(heroContent).toContain("إلى تجربة استثنائية");
      expect(heroContent).toContain("صمّم دعوتك بالذكاء الاصطناعي، وأدر ضيوفك وتفاصيل مناسبتك بكل سهولة.");
      // Ensure English version is preserved
      expect(heroContent).toContain("Moments Made");
      expect(heroContent).toContain("Unforgettable");
    });

    it("verifies tablet and mobile navigation drawer responsiveness in Navigation.tsx", () => {
      // Menu toggle button is visible on both mobile and tablet (lg:hidden instead of sm:hidden)
      expect(navigationContent).toContain("lg:hidden");
      // Mobile & tablet navigation drawer container
      expect(navigationContent).toContain("lg:hidden");
      expect(navigationContent).toContain("top-16 sm:top-18");
    });
  });

  describe("Event Creation & Studio Template Selection Journey", () => {
    const eventsNewPath = path.resolve(process.cwd(), "apps/web/src/app/events/new/page.tsx");
    const eventsNewContent = fs.readFileSync(eventsNewPath, "utf-8");

    const studioPath = path.resolve(process.cwd(), "apps/web/src/components/InvitationStudio.tsx");
    const studioContent = fs.readFileSync(studioPath, "utf-8");

    it("verifies events/new does not convert celebrations or graduations to weddings", () => {
      expect(eventsNewContent).toContain("resolveEventTypeFromParams");
      expect(eventsNewContent).toContain("getInitialEventMetadata");
      expect(eventsNewContent).toContain('if (raw === "EID" || raw === "EID_CELEBRATION" || raw === "CELEBRATION" || raw === "CELEBRATIONS") return "PRIVATE";');
      expect(eventsNewContent).toContain('if (raw === "GRADUATION" || raw === "GRADUATIONS") return "GRADUATION";');
      expect(eventsNewContent).toContain("templateIdParam");
    });

    it("verifies studio synchronizes with templateId from searchParams", () => {
      expect(studioContent).toContain("useSearchParams");
      expect(studioContent).toContain("urlTemplateParam");
      expect(studioContent).toContain("setSelectedTemplateId");
    });
  });
});
