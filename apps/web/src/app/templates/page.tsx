"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { InvitationOpeningExperience } from "@/components/invitation/InvitationOpeningExperience";
import { InvitationRenderer } from "@/components/InvitationRenderer";
import { GALLERY_WEDDING_THEMES, type CanonicalWeddingTheme } from "@sharrifna/shared";
import {
  Sparkles,
  Check,
  ArrowLeft,
  ArrowRight,
  Eye,
  X,
} from "lucide-react";

type FilterCategory = "all" | "wax-sealed" | "illustrated" | "islamic" | "blossom" | "occasions";

function DualPhoneCard({
  item,
  locale,
  isRtl,
  onQuickPreview,
}: {
  item: CanonicalWeddingTheme;
  locale: string;
  isRtl: boolean;
  onQuickPreview: (item: CanonicalWeddingTheme) => void;
}) {
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const isBasicPlan = item.recommendedPlanCode === "B2C_BASIC";

  return (
    <div className="group bg-white rounded-2xl border border-stone-200/80 hover:border-emerald-600/40 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col">
      {/* Phone Stage Preview Container */}
      <Link
        href={`/templates/${item.slug}`}
        className="bg-[#FAF7F2] relative h-[250px] sm:h-[260px] flex items-center justify-center p-4 overflow-hidden select-none cursor-pointer"
      >
        {/* Left Phone (Opened Invitation View) */}
        <div className="w-[105px] h-[195px] bg-[#111827] rounded-[22px] p-[3px] shadow-[0_12px_24px_rgba(0,0,0,0.14)] -rotate-3 translate-x-2 translate-y-1 z-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:-rotate-4">
          <div className="w-full h-full bg-white rounded-[19px] overflow-hidden flex flex-col relative border border-stone-200/50">
            <div className="w-9 h-2.5 bg-black rounded-full mx-auto mt-1 z-20" />
            <div className="p-2 text-center mt-0.5 space-y-0.5">
              <div className="text-[6px] tracking-widest uppercase font-bold text-stone-400">
                {locale === "ar" ? "دعوة احتفال" : "INVITATION"}
              </div>
              <div className="font-serif text-[10px] font-bold text-stone-900 leading-tight line-clamp-1">
                {locale === "ar" ? item.sampleCoupleAr : item.sampleCoupleEn}
              </div>
              <div className="text-[6px] text-amber-700 font-semibold tracking-wide">
                {item.sampleDateStr}
              </div>
              <div className="text-[5.5px] bg-stone-100 text-stone-600 rounded px-1 py-0.5 inline-block font-medium">
                {locale === "ar" ? "تأكيد الحضور" : "CONFIRM RSVP"}
              </div>
            </div>

            <div className="mt-auto w-full h-[85px] relative overflow-hidden bg-stone-100">
              {item.artSvg && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.artSvg}
                  alt={locale === "ar" ? item.nameAr : item.nameEn}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-white/10" />
            </div>
          </div>
        </div>

        {/* Right Phone (Closed Opener View) */}
        <div className="w-[105px] h-[195px] bg-[#111827] rounded-[22px] p-[3px] shadow-[0_16px_32px_rgba(0,0,0,0.2)] rotate-3 -translate-x-2 -translate-y-1 z-10 transition-transform duration-300 group-hover:-translate-y-2 group-hover:rotate-4">
          <div className="w-full h-full rounded-[19px] overflow-hidden relative bg-white border border-stone-300/40">
            <div className="w-9 h-2.5 bg-black rounded-full mx-auto absolute top-1 left-1/2 -translate-x-1/2 z-20" />
            {item.coverSvg ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.coverSvg}
                alt={locale === "ar" ? item.nameAr : item.nameEn}
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className="w-full h-full flex flex-col items-center justify-center p-2.5"
                style={{ backgroundColor: item.palette.secondary }}
              >
                <span className="text-[9px] font-bold text-white text-center font-arabic">
                  {locale === "ar" ? item.sampleCoupleAr : item.sampleCoupleEn}
                </span>
              </div>
            )}
          </div>
        </div>
      </Link>

      {/* Card Info Details */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3 bg-white">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link href={`/templates/${item.slug}`}>
              <h3 className="text-base sm:text-lg font-bold text-stone-900 font-arabic group-hover:text-emerald-700 transition-colors">
                {locale === "ar" ? item.nameAr : item.nameEn}
              </h3>
            </Link>
            <p className="text-xs font-semibold text-emerald-700 mt-0.5">
              {locale === "ar" ? item.categoryLabelAr : item.categoryLabelEn}
            </p>
          </div>
          {item.badgeAr && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 shrink-0">
              {locale === "ar" ? item.badgeAr : item.badgeEn}
            </span>
          )}
        </div>

        <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
          {locale === "ar" ? item.descAr : item.descEn}
        </p>

        <div className="pt-2.5 border-t border-stone-100 space-y-2.5">
          <div className="text-[11px] text-stone-600 font-medium">
            <span className="font-extrabold text-stone-900">
              {isBasicPlan
                ? locale === "ar"
                  ? "ضمن باقة بيسك · 149 ر.س (شاملة الضريبة)"
                  : "In Basic · 149 SAR (VAT incl.)"
                : locale === "ar"
                ? "ضمن باقة برو · 449 ر.س (شاملة الضريبة)"
                : "In Pro · 449 SAR (VAT incl.)"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onQuickPreview(item)}
              className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-lg border border-stone-200 hover:border-emerald-600 text-stone-700 hover:text-emerald-800 cursor-pointer transition-colors"
            >
              <Eye className="w-3 h-3" />
              <span>{locale === "ar" ? "معاينة الدعوة" : "Preview"}</span>
            </button>
            <Link
              href={`/templates/${item.slug}`}
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 transition-colors"
            >
              <span>{locale === "ar" ? "شاهدوا التصميم" : "Details"}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function TemplatesContent() {
  const { locale, direction } = useDirection();
  const router = useRouter();
  const isRtl = direction === "rtl";
  const searchParams = useSearchParams();

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [previewingTemplate, setPreviewingTemplate] = useState<CanonicalWeddingTheme | null>(null);

  const queryCat = searchParams.get("category");
  useEffect(() => {
    if (!queryCat) {
      setSelectedCategory("all");
      return;
    }
    const normalized = queryCat.trim().toLowerCase();
    if (normalized === "all" || normalized === "wedding" || normalized === "weddings") {
      setSelectedCategory("all");
    } else if (normalized.includes("paint") || normalized.includes("illustrat") || normalized.includes("عالم")) {
      setSelectedCategory("illustrated");
    } else if (normalized.includes("seal") || normalized.includes("wax") || normalized.includes("ختم")) {
      setSelectedCategory("wax-sealed");
    } else if (normalized.includes("islam") || normalized.includes("إسلام")) {
      setSelectedCategory("islamic");
    } else if (normalized.includes("flower") || normalized.includes("blossom") || normalized.includes("زهر")) {
      setSelectedCategory("blossom");
    } else if (normalized.includes("occasion") || normalized.includes("gala") || normalized.includes("grad") || normalized.includes("celebrat")) {
      setSelectedCategory("occasions");
    } else {
      setSelectedCategory(normalized);
    }
  }, [queryCat]);

  // Dynamically derived filter counts from curated catalog (zero fabricated numbers)
  const categories = useMemo(() => {
    const countOf = (cat: FilterCategory) =>
      cat === "all"
        ? GALLERY_WEDDING_THEMES.length
        : GALLERY_WEDDING_THEMES.filter((t) => t.galleryCategory === cat).length;

    return [
      { id: "all" as const, labelAr: `الكل (${countOf("all")})`, labelEn: `All (${countOf("all")})` },
      { id: "wax-sealed" as const, labelAr: `مختومة بالحب (${countOf("wax-sealed")})`, labelEn: `Sealed with Love (${countOf("wax-sealed")})` },
      { id: "illustrated" as const, labelAr: `عوالم مرسومة (${countOf("illustrated")})`, labelEn: `Illustrated Worlds (${countOf("illustrated")})` },
      { id: "islamic" as const, labelAr: `تصاميم إسلامية (${countOf("islamic")})`, labelEn: `Islamic Heritage (${countOf("islamic")})` },
      { id: "blossom" as const, labelAr: `مجموعة الأزهار (${countOf("blossom")})`, labelEn: `Botanical Collection (${countOf("blossom")})` },
      { id: "occasions" as const, labelAr: `الاحتفالات والتخرج (${countOf("occasions")})`, labelEn: `Occasions & Honors (${countOf("occasions")})` },
    ];
  }, []);

  const filteredTemplates = useMemo(() => {
    if (selectedCategory === "all") return GALLERY_WEDDING_THEMES;
    return GALLERY_WEDDING_THEMES.filter((t) => t.galleryCategory === selectedCategory);
  }, [selectedCategory]);

  const handleUseTemplate = (theme: CanonicalWeddingTheme) => {
    try {
      localStorage.setItem("invailix_selected_template", theme.slug);
    } catch {}
    router.push(`/checkout?templateId=${encodeURIComponent(theme.slug)}&plan=${theme.recommendedPlanCode}`);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900 flex flex-col font-arabic" dir={direction}>
      {/* Top Official Brand Standard Banner */}
      <div className="bg-[#064E3B] text-[#ECFDF5] py-2 px-4 text-center text-xs font-bold flex items-center justify-center gap-2 select-none shadow-xs">
        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
        <span>
          {locale === "ar"
            ? "مكتبة تصاميم إنفايليكس المعتمدة — 8 تصاميم زفاف ملكية + قوالب مناسبات مشمولة في باقة B2C Pro (449 ر.س شاملة الضريبة)"
            : "INVAILIX Curated Suite — All 8 Luxury Wedding Themes Included in B2C Pro (449 SAR VAT incl.)"}
        </span>
      </div>

      <Navigation />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Page Title & Intro Callout */}
        <div className="text-center max-w-3xl mx-auto space-y-4 pt-2">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-stone-900 tracking-tight">
            {locale === "ar"
              ? "افتحوا كل تصميم وشاهدوا تماماً ما سيراه ضيوفكم."
              : "Open each design and see exactly what your guests will see."}
          </h1>

          {/* Approved Package Callout Box */}
          <div className="bg-[#ECFDF5]/80 border border-[#A7F3D0] rounded-2xl p-4 sm:p-5 text-center shadow-xs max-w-2xl mx-auto">
            <div className="flex items-center justify-center gap-1.5 text-sm sm:text-base font-bold text-[#065F46]">
              <Check className="w-4 h-4 stroke-[3]" />
              <span>
                {locale === "ar"
                  ? "باقة البرو (449 ر.س شاملة الضريبة) تفتح كافة القوالب الملكية الثمانية"
                  : "B2C Pro Plan (449 SAR VAT incl.) Unlocks All 8 Luxury Themes"}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#047857] mt-1.5 leading-relaxed">
              {locale === "ar"
                ? "اختاروا التصميم وبدّلوه بحرّية من استوديو التخصيص، مع رابط خاص لكل ضيف، خريطة موقع، وعدّ تنازلي، وتأكيد حضور فوري."
                : "Customize every section inside INVAILIX Studio with private guest links, maps, countdown, and instant RSVP."}
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-100 text-stone-600 text-xs font-medium border border-stone-200">
            <span>
              {locale === "ar"
                ? "متعددة اللغات: كل تصميم متوفر بالعربية والإنجليزية"
                : "Multilingual: Every design supports Arabic & English"}
            </span>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center justify-center flex-wrap gap-2 pt-2">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-[#065F46] text-white shadow-md shadow-[#065F46]/20 border border-[#065F46]"
                    : "bg-white text-stone-600 border border-stone-200 hover:border-emerald-600 hover:text-emerald-700"
                }`}
              >
                {locale === "ar" ? cat.labelAr : cat.labelEn}
              </button>
            );
          })}
        </div>

        {/* Dual-Phone Cards Grid or Empty State */}
        {filteredTemplates.length === 0 ? (
          <div className="rounded-3xl bg-white border border-stone-200 p-10 text-center space-y-4 max-w-lg mx-auto">
            <p className="text-sm font-bold text-stone-800">
              {locale === "ar"
                ? "لا توجد نماذج متوفرة في هذا التصنيف حالياً"
                : "No templates available in this category currently"}
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className="px-5 py-2.5 rounded-xl bg-[#065F46] text-white text-xs font-bold hover:bg-[#064E3B] cursor-pointer"
            >
              {locale === "ar" ? "استعراض كافة النماذج" : "Browse All Templates"}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
            {filteredTemplates.map((item) => (
              <DualPhoneCard
                key={item.slug}
                item={item}
                locale={locale}
                isRtl={isRtl}
                onQuickPreview={setPreviewingTemplate}
              />
            ))}
          </div>
        )}

        {/* Interactive Simulator Banner Callout */}
        <div className="mt-14 bg-gradient-to-r from-stone-900 to-[#181926] text-white rounded-3xl p-6 sm:p-8 border border-amber-400/30 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-right">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-400/10 text-amber-300 text-xs font-bold border border-amber-400/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{locale === "ar" ? "محاكي ثلاثي الأبعاد وصوت حي" : "3D Physics & Live Web Audio"}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold">
              {locale === "ar"
                ? "جرّبوا محاكي فتح الدعوة وصوت الأجراس والجسيمات الذهبية"
                : "Experience interactive opening chimes and gold stardust"}
            </h2>
            <p className="text-xs sm:text-sm text-stone-300 max-w-xl">
              {locale === "ar"
                ? "اضغطوا على «معاينة الدعوة» أو ادخلوا صفحة كل قالب لتجربة فتح الظرف التفاعلي والتمرير وتأكيد الحضور RSVP."
                : "Click Preview on any design above or open its detail simulator to test envelope physics, smooth scroll, and RSVP."}
            </p>
          </div>

          <Link
            href="/templates/silk-ribbon"
            className="px-6 py-3 rounded-xl bg-[#D8AE7F] text-[#0C0A0A] font-extrabold text-sm hover:bg-[#F4E8DB] transition-all shadow-lg shrink-0 flex items-center gap-2"
          >
            <span>{locale === "ar" ? "افتحوا محاكي شريط الحرير الآن" : "Launch Simulator"}</span>
            {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
          </Link>
        </div>
      </main>

      {/* Quick Mobile Opener & Invitation Preview Modal */}
      {previewingTemplate && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setPreviewingTemplate(null)}
        >
          <div
            className="w-full max-w-xl bg-[#161413] border border-[#BC9368]/50 rounded-3xl overflow-hidden shadow-2xl my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#5A5759]/30 flex items-center justify-between text-white">
              <div>
                <h3 className="font-bold text-base">
                  {locale === "ar" ? previewingTemplate.nameAr : previewingTemplate.nameEn}
                </h3>
                <p className="text-xs text-[#D5B490]">
                  {locale === "ar"
                    ? "حفل زفاف عبدالرحمن & نورة · قاعة ريتز كارلتون"
                    : `${previewingTemplate.sampleCoupleEn} · ${previewingTemplate.sampleVenueEn}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewingTemplate(null)}
                className="p-2 rounded-full hover:bg-white/10 text-[#D4D0CD] hover:text-white cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 max-h-[70vh] overflow-y-auto bg-[#0C0A0A]">
              <InvitationOpeningExperience
                variant={previewingTemplate.openerVariant || "ROYAL_ENVELOPE"}
                allowVariantSwitch={true}
                recipientName={locale === "ar" ? "ضيفنا الكريم" : "Honored Guest"}
                hostsText={locale === "ar" ? previewingTemplate.sampleHostsAr : previewingTemplate.sampleHostsEn}
                coupleNames={locale === "ar" ? "حفل زفاف عبدالرحمن & نورة" : previewingTemplate.sampleCoupleEn}
                coverImageUrl={previewingTemplate.coverSvg}
                eventDate="2026-11-20T20:00:00Z"
              >
                <InvitationRenderer
                  event={{
                    id: `preview-${previewingTemplate.slug}`,
                    name: locale === "ar" ? "حفل زفاف عبدالرحمن & نورة" : previewingTemplate.sampleCoupleEn,
                    slug: previewingTemplate.slug,
                    eventType: previewingTemplate.category,
                    accessModel: "INVITE_ONLY",
                    startDateTime: "2026-11-20T20:00:00Z",
                    venueName: locale === "ar" ? "قاعة ريتز كارلتون · الرياض" : previewingTemplate.sampleVenueEn,
                    venueAddress: locale === "ar" ? "الرياض، المملكة العربية السعودية" : "Riyadh, Saudi Arabia",
                  }}
                  brand={{
                    primaryColor: previewingTemplate.palette.primary,
                    secondaryColor: previewingTemplate.palette.secondary,
                    accentColor: previewingTemplate.palette.accent,
                    backgroundColor: previewingTemplate.palette.background,
                    textColor: previewingTemplate.palette.text,
                  }}
                  invitation={{
                    template: previewingTemplate,
                    layoutConfig: {
                      openerVariant: previewingTemplate.openerVariant,
                      weddingDetails: {
                        groomName: locale === "ar" ? previewingTemplate.sampleGroomAr : previewingTemplate.sampleGroomEn,
                        brideName: locale === "ar" ? previewingTemplate.sampleBrideAr : previewingTemplate.sampleBrideEn,
                        hostsText: locale === "ar" ? previewingTemplate.sampleHostsAr : previewingTemplate.sampleHostsEn,
                      },
                    },
                  }}
                  guest={{
                    id: "preview-guest",
                    name: locale === "ar" ? "الأستاذ عبدالله بن فهد" : "Abdullah Al-Fahad",
                    rsvpStatus: "PENDING",
                  }}
                  viewport="mobile"
                  previewMode={true}
                />
              </InvitationOpeningExperience>
            </div>

            <div className="px-5 py-4 border-t border-[#5A5759]/30 flex flex-wrap items-center justify-between gap-3 bg-[#1B1B1B]">
              <Link
                href={`/templates/${previewingTemplate.slug}`}
                className="text-xs font-bold text-[#D5B490] hover:underline"
              >
                {locale === "ar" ? "فتح المحاكي الكامل والباقات ←" : "Open Full Simulator →"}
              </Link>
              <button
                type="button"
                onClick={() => handleUseTemplate(previewingTemplate)}
                className="px-4 py-2 rounded-xl bg-[#065F46] hover:bg-[#064E3B] text-white font-bold text-xs cursor-pointer"
              >
                {locale === "ar" ? "اختيار القالب والمتابعة" : "Select & Continue"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default function TemplatesCatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center text-stone-500">
          Loading Gallery...
        </div>
      }
    >
      <TemplatesContent />
    </Suspense>
  );
}
