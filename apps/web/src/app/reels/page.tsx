"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { VideoReelGenerator } from "@/components/invitation/VideoReelGenerator";
import type { CinemaThemeId, SoundtrackMood } from "@/components/invitation/cinema-reel-renderer";
import {
  GALLERY_WEDDING_THEMES,
  resolveThemeMediaUrl,
  resolveThemeReelPreset,
} from "@sharrifna/shared";
import {
  Film,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Smartphone,
  Wand2,
  CheckCircle2,
} from "lucide-react";

const COUTURE_REEL_SUITES: Array<{
  slug: string;
  cinemaTheme: CinemaThemeId;
  soundtrack: SoundtrackMood;
}> = [
  { slug: "crimson-opera-curtains", cinemaTheme: "CRIMSON_OPERA", soundtrack: "ROYAL_ZAFFA" },
  { slug: "blush-olive-silk", cinemaTheme: "BLUSH_OLIVE", soundtrack: "ROMANTIC_HARP" },
  { slug: "plum-silk-hydrangea", cinemaTheme: "PLUM_HYDRANGEA", soundtrack: "DREAM_STRINGS" },
  { slug: "pearl-swan-sanctuary", cinemaTheme: "PEARL_SWAN", soundtrack: "ROMANTIC_HARP" },
  { slug: "blush-villa-gatefold", cinemaTheme: "BLUSH_GATEFOLD", soundtrack: "DREAM_STRINGS" },
  { slug: "baroque-amber-atelier", cinemaTheme: "BAROQUE_AMBER", soundtrack: "OUD_MAQAM" },
];

export default function CoutureReelsStudioPage() {
  const { locale, direction } = useDirection();
  const isAr = locale === "ar";
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const suites = useMemo(
    () =>
      COUTURE_REEL_SUITES.map((spec) => {
        const theme = GALLERY_WEDDING_THEMES.find((t) => t.slug === spec.slug) || GALLERY_WEDDING_THEMES[0]!;
        return { ...spec, theme };
      }),
    []
  );

  const [selectedSlug, setSelectedSlug] = useState<string>(COUTURE_REEL_SUITES[0]!.slug);
  const activeSuite = useMemo(
    () => suites.find((s) => s.slug === selectedSlug) || suites[0]!,
    [suites, selectedSlug]
  );

  const [customNames, setCustomNames] = useState<string>("");
  const [customDate, setCustomDate] = useState<string>("");
  const [customTime, setCustomTime] = useState<string>("08:30 م");
  const [customVenue, setCustomVenue] = useState<string>("");
  const [customEtiquette, setCustomEtiquette] = useState<string>(
    "نرجو عدم اصطحاب الأطفال — اللبس: فستان سهرة مناسب"
  );

  const activeTheme = activeSuite.theme;
  const preset = resolveThemeReelPreset(activeTheme);

  return (
    <div
      data-testid="couture-reels-studio-page"
      className="min-h-screen bg-[#110F0E] text-[#FFFFFF] flex flex-col font-arabic"
      dir={direction}
    >
      <Navigation />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-16 space-y-8">
        {/* Top Hero Banner */}
        <section className="rounded-3xl bg-gradient-to-b from-[#1F1915] via-[#171310] to-[#120F0D] border border-[#BC9368]/45 p-6 sm:p-8 shadow-2xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#BC9368]/15 border border-[#BC9368]/45 text-[#F5DFB0] text-xs font-bold">
                <Film className="w-3.5 h-3.5 text-[#BC9368]" />
                <span>
                  {isAr
                    ? "استوديو ريلز الدعوات التفاعلية — INVAILIX Couture Reels"
                    : "INVAILIX Couture Smartphone Scroll Reels Studio"}
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">
                {isAr
                  ? "صمّم وحمّل فيديو ريلز احترافي لدعوتك (فك الشريطة والختم + تمرير الهاتف + الموسيقى)"
                  : "Create & Export Luxury Smartphone Unseal-and-Scroll Invitation Reels"}
              </h1>
              <p className="text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
                {isAr
                  ? "اختر أحد عروض الريلز الستة المستوحاة من أرقى دعوات الكوتور العالمية: لمسة فك الشريطة أو الختم الشمعي ثلاثي الأبعاد، تمرير سلس عبر جدول الأمسية ولوحة ألوان اللبس وتأكيد الحضور داخل إطار آيفون أنيق، جاهز للتنزيل الفوري بصيغة MP4 ومشاركته على واتساب وإنستغرام وتيك توك."
                  : "Pick any of our 6 Couture Reels featuring 3D ribbon/wax-seal unsealing, smooth smartphone scrolling across timeline, dress-code palette & RSVP, and instant HD MP4 download."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href={`/templates/${activeTheme.slug}`}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition-colors shadow-lg"
              >
                <Smartphone className="w-4 h-4" />
                <span>{isAr ? "فتح الدعوة التفاعلية لهذا التصميم" : "Open Interactive Invitation"}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
              <Link
                href="/templates?category=video-couture"
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#221E1B] hover:bg-[#2C2622] border border-[#BC9368]/40 text-[#F5DFB0] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <span>{isAr ? "تصفح كافة القوالب" : "All Templates"}</span>
              </Link>
            </div>
          </div>

          {/* 6 Couture Reel Selector Cards with Live Looping Video Thumbnails */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
            {suites.map((item) => {
              const isSelected = item.slug === activeTheme.slug;
              const vidSrc = resolveThemeMediaUrl(item.theme.heroVideoUrl) || item.theme.heroVideoUrl || undefined;
              const posterSrc = resolveThemeMediaUrl(item.theme.coverSvg) || item.theme.coverSvg || undefined;
              return (
                <button
                  key={item.slug}
                  type="button"
                  data-testid={`select-couture-reel-${item.slug}`}
                  onClick={() => setSelectedSlug(item.slug)}
                  className={`group text-start rounded-2xl overflow-hidden border transition-all cursor-pointer flex flex-col ${
                    isSelected
                      ? "border-[#FDE68A] ring-2 ring-[#BC9368]/60 bg-[#26201B] -translate-y-0.5 shadow-xl"
                      : "border-[#5A5759]/45 bg-[#1B1816] hover:border-[#BC9368]/75"
                  }`}
                >
                  <div className="relative aspect-[3/4] w-full bg-[#0C0A09] overflow-hidden">
                    {vidSrc && (
                      <video
                        src={vidSrc}
                        poster={posterSrc}
                        preload="metadata"
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    )}
                    <div className="absolute inset-x-0 top-0 p-2 flex items-center justify-between bg-gradient-to-b from-black/75 to-transparent">
                      <span className="px-2 py-0.5 rounded-full bg-black/70 border border-[#BC9368]/50 text-[9.5px] font-bold text-[#F5DFB0]">
                        {isAr ? "ريلز 9:16" : "9:16 Reel"}
                      </span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-[#FDE68A]" />}
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/90 via-black/55 to-transparent">
                      <div className="text-xs font-extrabold text-white line-clamp-1">
                        {isAr ? item.theme.nameAr : item.theme.nameEn}
                      </div>
                      <div className="text-[10px] text-[#D5B490] line-clamp-1">
                        {isAr ? item.theme.openerStyleLabelAr : item.theme.openerStyleLabelEn}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Main Studio Workspace: Quick Customizer (Left/Right) + Live 30fps Couture Reel Studio */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Quick Customization Form */}
          <div className="lg:col-span-5 rounded-3xl bg-[#1A1715] border border-[#BC9368]/35 p-5 sm:p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#5A5759]/30 pb-3">
              <div className="flex items-center gap-2">
                <Wand2 className="w-4 h-4 text-[#BC9368]" />
                <h2 className="text-base font-extrabold text-white">
                  {isAr ? "بيانات الريلز المباشرة" : "Live Reel Details"}
                </h2>
              </div>
              <span className="text-[11px] font-bold text-[#D5B490]">
                {isAr ? activeTheme.nameAr : activeTheme.nameEn}
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="text-[#D4D0CD] font-semibold">
                  {isAr ? "أسماء العروسين أو عنوان المناسبة" : "Couple or Event Title"}
                </span>
                <input
                  type="text"
                  data-testid="reels-studio-names-input"
                  value={customNames}
                  onChange={(e) => setCustomNames(e.target.value)}
                  placeholder={isAr ? activeTheme.sampleCoupleAr : activeTheme.sampleCoupleEn}
                  className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#110F0E] border border-[#5A5759]/50 text-white placeholder:text-[#8E8780] focus:border-[#BC9368] focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-[#D4D0CD] font-semibold">
                    {isAr ? "التاريخ المعروض في الريلز" : "Displayed Date"}
                  </span>
                  <input
                    type="text"
                    value={customDate}
                    onChange={(e) => setCustomDate(e.target.value)}
                    placeholder={activeTheme.sampleDateStr}
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[#110F0E] border border-[#5A5759]/50 text-white placeholder:text-[#8E8780] focus:border-[#BC9368] focus:outline-none"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[#D4D0CD] font-semibold">
                    {isAr ? "وقت الزفة / الاستقبال" : "Main Time"}
                  </span>
                  <input
                    type="text"
                    value={customTime}
                    onChange={(e) => setCustomTime(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[#110F0E] border border-[#5A5759]/50 text-white focus:border-[#BC9368] focus:outline-none"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-[#D4D0CD] font-semibold">
                  {isAr ? "القاعة / الفندق / المدينة" : "Venue & City"}
                </span>
                <input
                  type="text"
                  value={customVenue}
                  onChange={(e) => setCustomVenue(e.target.value)}
                  placeholder={isAr ? activeTheme.sampleVenueAr : activeTheme.sampleVenueEn}
                  className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#110F0E] border border-[#5A5759]/50 text-white placeholder:text-[#8E8780] focus:border-[#BC9368] focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[#D4D0CD] font-semibold">
                  {isAr ? "ملاحظة الضيوف والبروتوكول" : "Guest Etiquette Note"}
                </span>
                <input
                  type="text"
                  value={customEtiquette}
                  onChange={(e) => setCustomEtiquette(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#110F0E] border border-[#5A5759]/50 text-white focus:border-[#BC9368] focus:outline-none"
                />
              </label>
            </div>

            <div className="rounded-2xl bg-[#131110] border border-[#BC9368]/25 p-3.5 space-y-2 text-[11px] text-[#D4D0CD]">
              <div className="font-bold text-[#F5DFB0] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
                <span>{isAr ? "مشاهد الريلز الأربعة في هذا القالب:" : "4 Couture Reel Acts Included:"}</span>
              </div>
              <ul className="space-y-1 list-disc ps-4">
                <li>
                  {isAr
                    ? "المشهد ١: نقرة تفاعلية وفك الشريطة الحريرية أو الختم الشمعي وفتح الستائر/الأبواب ثلاثية الأبعاد."
                    : "Act 1: Animated touch ripple untying the 3D ribbon bow or breaking the sculpted wax seal."}
                </li>
                <li>
                  {isAr
                    ? "المشهد ٢: ظهور الأسماء المزخرفة والمشهد السينمائي (الثريا، البجع، الحرير، أو الإطار الباروكي)."
                    : "Act 2: Hero reveal with bespoke chandelier, gliding swans, liquid silk, or Baroque oval frame."}
                </li>
                <li>
                  {isAr
                    ? "المشهد ٣: تمرير عمودي سلس يعرض بطاقة الموعد والقاعة وجدول الأمسية ولوحة ألوان اللبس (5 ألوان)."
                    : "Act 3: Smooth vertical smartphone scroll across Date Plaque, Evening Timeline & 5 Dress-Code swatches."}
                </li>
                <li>
                  {isAr
                    ? "المشهد ٤: بطاقة تأكيد الحضور (RSVP) التفاعلية مع علامة التأكيد وإصدار تصريح الدخول QR."
                    : "Act 4: Interactive Guest RSVP confirmation checkmark & VIP QR pass."}
                </li>
              </ul>
            </div>

            <div className="pt-1 flex flex-col sm:flex-row gap-2.5">
              <Link
                href={`/events/new?templateId=${encodeURIComponent(activeTheme.slug)}`}
                className="min-h-[44px] flex-1 rounded-xl bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 hover:opacity-95 transition"
              >
                <span>{isAr ? "اعتماد هذا القالب وإنشاء المناسبة" : "Use Template & Create Event"}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Live 30fps Interactive Reel Studio & HD MP4 Exporter */}
          <div className="lg:col-span-7">
            <VideoReelGenerator
              key={activeTheme.slug}
              title={
                customNames.trim() ||
                (isAr ? activeTheme.sampleCoupleAr : activeTheme.sampleCoupleEn)
              }
              subtitle={isAr ? activeTheme.nameAr : activeTheme.nameEn}
              verse={isAr ? activeTheme.poemAr || activeTheme.descAr : activeTheme.poemEn || activeTheme.descEn}
              venue={
                customVenue.trim() ||
                (isAr ? activeTheme.sampleVenueAr : activeTheme.sampleVenueEn)
              }
              dateStr={customDate.trim() || activeTheme.sampleDateStr}
              timeStr={customTime.trim() || "08:30 م"}
              hostsText={isAr ? activeTheme.sampleHostsAr : activeTheme.sampleHostsEn}
              etiquetteText={customEtiquette}
              particleMood="ROSE_PETALS"
              defaultAspect="9:16"
              defaultCinemaTheme={preset.cinemaTheme}
              defaultSoundtrack={activeSuite.soundtrack}
              accentColor={activeTheme.palette.primary}
              secondaryColor={activeTheme.palette.secondary}
              backgroundColor={activeTheme.palette.background}
              coverImageUrl={activeTheme.artSvg || activeTheme.coverSvg}
              locale={isAr ? "ar" : "en"}
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
