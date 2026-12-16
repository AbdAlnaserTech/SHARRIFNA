"use client";

import React, { useState, useMemo, useEffect, use } from "react";
import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { useDirection } from "@/providers/DirectionProvider";
import {
  ALL_OCCASION_WORLDS,
  ALL_INTERACTIVE_STORYBOARDS,
  ANIME_STORYBOARDS,
  resolveExtendedOccasionWorld,
  resolveOccasionReelPreset,
  resolveAnimeStoryboard,
  type AnimeHeroSlug,
  type OccasionCardPreset,
} from "@sharrifna/shared";
import {
  OccasionOpenerPreviewCard,
  WorldRecommendedThemesStrip,
} from "@/components/home/OccasionWorldsExplorer";
import { InvitationOpeningExperience } from "@/components/invitation/InvitationOpeningExperience";
import { AnimeStoryInvitation } from "@/components/invitation/AnimeStoryInvitation";
import { VideoReelGenerator } from "@/components/invitation/VideoReelGenerator";
import { AmbientParticlesCanvas } from "@/components/invitation/AmbientParticlesCanvas";
import { AIConciergeDesigner } from "@/components/home/AIConciergeDesigner";
import {
  Sparkles,
  Film,
  MailOpen,
  ArrowLeft,
  ArrowRight,
  Wand2,
  Building2,
  Calendar,
  MapPin,
} from "lucide-react";

const DETAIL_KIDS_BALLOONS = [
  { id: "dkb-1", leftPct: "8%", topPct: "16%", color: "#38BDF8", size: 28, delay: "0s", duration: "5.1s" },
  { id: "dkb-2", leftPct: "22%", topPct: "52%", color: "#F472B6", size: 24, delay: "0.7s", duration: "5.8s" },
  { id: "dkb-3", leftPct: "74%", topPct: "14%", color: "#FBBF24", size: 30, delay: "0.4s", duration: "4.8s" },
  { id: "dkb-4", leftPct: "88%", topPct: "48%", color: "#34D399", size: 25, delay: "1.0s", duration: "5.4s" },
  { id: "dkb-5", leftPct: "58%", topPct: "22%", color: "#A78BFA", size: 22, delay: "1.4s", duration: "6.0s" },
] as const;

const DETAIL_EID_LANTERNS = [
  { id: "del-1", leftPct: "10%", height: 64, color: "#F59E0B", delay: "0s" },
  { id: "del-2", leftPct: "32%", height: 48, color: "#FDE68A", delay: "0.6s" },
  { id: "del-3", leftPct: "68%", height: 52, color: "#FBBF24", delay: "0.3s" },
  { id: "del-4", leftPct: "88%", height: 68, color: "#F59E0B", delay: "0.9s" },
] as const;

const DETAIL_SPARKLE_TRAILS = [
  { id: "dst-1", leftPct: "10%", topPct: "22%", size: 15, color: "#FDE68A", delay: "0ms" },
  { id: "dst-2", leftPct: "26%", topPct: "14%", size: 18, color: "#38BDF8", delay: "70ms" },
  { id: "dst-3", leftPct: "48%", topPct: "10%", size: 16, color: "#F472B6", delay: "130ms" },
  { id: "dst-4", leftPct: "72%", topPct: "16%", size: 18, color: "#FBBF24", delay: "50ms" },
  { id: "dst-5", leftPct: "90%", topPct: "28%", size: 15, color: "#34D399", delay: "160ms" },
  { id: "dst-6", leftPct: "18%", topPct: "72%", size: 14, color: "#FBBF24", delay: "110ms" },
  { id: "dst-7", leftPct: "54%", topPct: "80%", size: 16, color: "#38BDF8", delay: "190ms" },
  { id: "dst-8", leftPct: "84%", topPct: "74%", size: 17, color: "#FDE68A", delay: "220ms" },
] as const;

export default function OccasionWorldDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { locale, direction } = useDirection();
  const isAr = locale === "ar";
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const world = useMemo(() => resolveExtendedOccasionWorld(slug), [slug]);
  const [selectedCardId, setSelectedCardId] = useState<string>(world.cards[0]?.id ?? "");
  const [stageMode, setStageMode] = useState<"card" | "video">("card");
  const [customTitle, setCustomTitle] = useState("");
  const [customVenue, setCustomVenue] = useState("");
  const [customDate, setCustomDate] = useState("");
  const [sparkleTrailTick, setSparkleTrailTick] = useState(0);
  const [selectedAnimeSlug, setSelectedAnimeSlug] = useState<AnimeHeroSlug | null>(
    world.slug === "kids" ? "anime-sea-captain" : null
  );
  const [customAnimeCharacterUrl, setCustomAnimeCharacterUrl] = useState<string | null>(null);
  const [useAnimeReel, setUseAnimeReel] = useState(false);

  useEffect(() => {
    setSelectedCardId(world.cards[0]?.id ?? "");
    setSelectedAnimeSlug(world.slug === "kids" ? "anime-sea-captain" : null);
    setCustomAnimeCharacterUrl(null);
    setUseAnimeReel(false);
  }, [world]);

  useEffect(() => {
    if (selectedCardId === "kids-newborn") {
      setSelectedAnimeSlug("newborn-celestial-moon");
      setUseAnimeReel(false);
    }
  }, [selectedCardId]);

  const selectedAnimeStory = useMemo(
    () => (selectedAnimeSlug ? resolveAnimeStoryboard(selectedAnimeSlug) : null),
    [selectedAnimeSlug]
  );

  const activeCard: OccasionCardPreset = useMemo(() => {
    return world.cards.find((c) => c.id === selectedCardId) ?? world.cards[0]!;
  }, [world, selectedCardId]);

  const isKidsPlayful =
    world.slug === "kids" || activeCard.templateSlug === "anime-kids-balloons";
  const isEidLanterns =
    world.slug === "birthdays" || activeCard.templateSlug === "anime-eid-lanterns";

  const handleSelectCard = (cardId: string) => {
    setSelectedCardId(cardId);
    if (
      world.slug === "kids" ||
      world.slug === "birthdays" ||
      cardId === "kids-anime-balloons" ||
      cardId === "bday-anime-eid"
    ) {
      setSparkleTrailTick((t) => t + 1);
    }
  };

  const reelPreset = useMemo(
    () => resolveOccasionReelPreset(world, activeCard),
    [world, activeCard]
  );

  const effectiveTitle = customTitle.trim() || (isAr ? activeCard.sampleTitleAr : activeCard.sampleTitleEn);
  const effectiveVenue = customVenue.trim() || (isAr ? activeCard.sampleVenueAr : activeCard.sampleVenueEn);
  const effectiveDate = customDate.trim() || activeCard.sampleDateStr;
  const effectiveVerse = isAr ? activeCard.sampleVerseAr : activeCard.sampleVerseEn;
  const effectiveHosts = isAr ? activeCard.sampleHostsAr : activeCard.sampleHostsEn;

  const createHref = useMemo(() => {
    const qs = new URLSearchParams({
      world: world.slug,
      eventType: world.eventType,
      plan: world.recommendedPlanCode,
      templateId: activeCard.templateSlug,
      title: effectiveTitle,
      venue: effectiveVenue,
      dateHint: effectiveDate,
      color: activeCard.accentColor,
      secondaryColor: activeCard.secondaryColor,
      verse: effectiveVerse,
      opener: activeCard.openerVariant,
      hosts: effectiveHosts,
    }).toString();
    return `/events/new?${qs}`;
  }, [world, activeCard, effectiveTitle, effectiveVenue, effectiveDate, effectiveVerse, effectiveHosts]);

  return (
    <div
      className="min-h-screen bg-[#0C0A0A] text-[#F5EFEA] overflow-x-hidden"
      dir={direction}
    >
      <Navigation />

      <main className="pt-20 sm:pt-24">
        {/* Top World Switcher Strip */}
        <div className="border-b border-white/10 bg-[#12100E]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#D4D0CD] me-2">
              {isAr ? "انتقل بين العوالم:" : "Switch World:"}
            </span>
            {ALL_OCCASION_WORLDS.map((w) => {
              const current = w.slug === world.slug;
              return (
                <Link
                  key={w.slug}
                  href={`/occasions/${w.slug}`}
                  className={`min-h-[44px] inline-flex items-center px-3.5 py-2 rounded-full text-xs font-bold transition border ${
                    current
                      ? "bg-[#BC9368] text-[#0C0A0A] border-[#F4E8DB]"
                      : "bg-[#1A1715] text-[#D4D0CD] border-white/10 hover:border-[#BC9368]/50 hover:text-white"
                  }`}
                >
                  {isAr ? w.nameAr : w.nameEn}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Dedicated World Hero */}
        <section
          className="relative py-12 sm:py-16 overflow-hidden border-b border-[#BC9368]/20"
          style={{
            background: `linear-gradient(135deg, ${world.gradientFrom}, ${world.gradientTo})`,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activeCard.cardImage ?? world.heroImage}
            alt={isAr ? world.nameAr : world.nameEn}
            className="absolute inset-0 w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0C0A0A] via-[#0C0A0A]/75 to-black/50" />
          <AmbientParticlesCanvas
            particleMood={world.particleMood}
            accentColor={world.accentColor}
            density={40}
          />

          {/* Elevated Playful Floating Balloons for Kids World */}
          {isKidsPlayful && (
            <div
              data-testid="kids-floating-balloons-layer"
              className="pointer-events-none absolute inset-0 overflow-hidden"
              aria-hidden="true"
            >
              {DETAIL_KIDS_BALLOONS.map((b) => (
                <span
                  key={b.id}
                  className="world-balloon-drift absolute drop-shadow-[0_6px_14px_rgba(56,189,248,0.45)]"
                  style={{
                    left: b.leftPct,
                    top: b.topPct,
                    animationDelay: b.delay,
                    animationDuration: b.duration,
                  }}
                >
                  <svg width={b.size} height={b.size * 1.45} viewBox="0 0 24 36">
                    <ellipse cx="12" cy="11" rx="9" ry="10.5" fill={b.color} fillOpacity="0.92" />
                    <ellipse cx="9" cy="7.5" rx="2.4" ry="3.5" fill="#FFFFFF" fillOpacity="0.52" />
                    <path d="M12 22 Q14 28 11 35" fill="none" stroke="#F8FAFC" strokeWidth="1.2" strokeLinecap="round" />
                  </svg>
                </span>
              ))}
            </div>
          )}

          {/* Glowing Swaying Lanterns Shimmer for Eid & Celebrations World */}
          {isEidLanterns && (
            <div
              data-testid="eid-glowing-lanterns-layer"
              className="pointer-events-none absolute inset-0 overflow-hidden"
              aria-hidden="true"
            >
              {DETAIL_EID_LANTERNS.map((l) => (
                <span
                  key={l.id}
                  className="world-lantern-shimmer absolute top-0 origin-top"
                  style={{ left: l.leftPct, animationDelay: l.delay }}
                >
                  <svg width="30" height={l.height} viewBox="0 0 28 60">
                    <line x1="14" y1="0" x2="14" y2="20" stroke="#FDE68A" strokeWidth="1.3" strokeOpacity="0.75" />
                    <polygon points="14,18 22,26 19,44 9,44 6,26" fill={l.color} fillOpacity="0.34" stroke="#FDE68A" strokeWidth="1.4" />
                    <circle cx="14" cy="33" r="4.8" fill="#FEF08A" />
                    <polygon points="9,44 19,44 14,52" fill={l.color} fillOpacity="0.85" />
                  </svg>
                </span>
              ))}
            </div>
          )}

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl min-w-0">
              <div
                className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold border bg-black/65 backdrop-blur"
                style={{ color: world.accentColor, borderColor: `${world.accentColor}66` }}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>{isAr ? world.taglineAr : world.taglineEn}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight">
                {isAr ? world.nameAr : world.nameEn}
              </h1>

              <p className="text-sm sm:text-base text-[#E5E0DB] leading-relaxed">
                {isAr ? world.descriptionAr : world.descriptionEn}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <a
                href="#ai-concierge"
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#1A1613]/90 border border-[#BC9368]/50 text-[#E4D3C4] hover:border-[#BC9368] text-sm font-bold transition"
              >
                <Wand2 className="w-4 h-4 text-[#BC9368]" />
                <span>{isAr ? "صمّم هذه المناسبة بالـ AI" : "Design With AI"}</span>
              </a>
              <Link
                href={createHref}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#BC9368] via-[#D5B490] to-[#977351] text-[#0C0A0A] font-black text-sm shadow-xl hover:brightness-105 transition"
              >
                <span>{isAr ? "أنشئ المناسبة وأصدر الرابط" : "Create Event & Get Link"}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Dedicated Business Circle & AI Brand Kit Banner on /occasions/conferences */}
        {world.slug === "conferences" && (
          <section className="pt-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            <div
              data-testid="conferences-business-circle-banner"
              className="rounded-3xl border border-[#D4AF37]/50 bg-gradient-to-r from-[#1A1610] via-[#141923] to-[#12100E] p-5 sm:p-6 shadow-[0_14px_40px_rgba(212,175,55,0.16)] flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/50 flex items-center justify-center text-[#D4AF37] shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#FDE68A]">
                    <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>INVAILIX BUSINESS CIRCLE</span>
                  </div>
                  <h2 className="text-base sm:text-lg font-black text-white leading-snug">
                    {isAr
                      ? "للمؤسسات المتكررة: فعّل باقات INVAILIX Business Circle وAI Brand Kit"
                      : "For Recurring Organizations: Activate INVAILIX Business Circle & AI Brand Kit"}
                  </h2>
                  <p className="text-xs text-[#D4D0CD] leading-relaxed">
                    {isAr
                      ? "هوية شركتك وشعارها وألوانها تُحفظ وتُطبّق تلقائياً على جميع مؤتمراتك مع بطاقات التعارف المهني الذكية لكبار الشخصيات."
                      : "Save your organization logo and palette once for automatic application across every summit, plus VIP Smart Networking Cards."}
                  </p>
                </div>
              </div>
              <Link
                href="/business-circle"
                data-testid="conferences-business-circle-cta"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#E8C872] to-[#BC9368] text-[#0C0A0A] text-xs sm:text-sm font-black shadow-lg hover:brightness-105 transition shrink-0"
              >
                <span>{isAr ? "تفعيل Business Circle الآن" : "Open Business Circle"}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
            </div>
          </section>
        )}

        {/* Interactive Cards & Motion Reel Workspace for This Occasion */}
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Synced Wave-1 Themes + Curated Cards Picker */}
            <div className="lg:col-span-5 min-w-0 space-y-4">
              <WorldRecommendedThemesStrip
                world={world}
                activeCardTemplateSlug={activeCard.templateSlug}
                onSelectCardId={handleSelectCard}
              />

              <div className="space-y-1">
                <h2 className="text-xl sm:text-2xl font-black text-white">
                  {isAr ? `اختَر كرت الدعوة لـ ${world.nameAr}` : `Choose ${world.nameEn} Card`}
                </h2>
                <p className="text-xs sm:text-sm text-[#D4D0CD]">
                  {isAr
                    ? "اضغط على أي كرت لتشاهد فوراً حركة الفتح وجزيئات المناسبة وتولّد منه فيديو ريلز جاهز للمشاركة."
                    : "Tap any card design to preview its live opening choreography and generate an animated reel."}
                </p>
              </div>

              <div className="space-y-3">
                {world.cards.map((card) => {
                  const selected = card.id === activeCard.id;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => handleSelectCard(card.id)}
                      className={`min-h-[44px] w-full text-start p-4 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                        selected
                          ? "bg-[#1C1814] border-[#BC9368] shadow-[0_0_25px_rgba(188,147,104,0.2)]"
                          : "bg-[#141210] border-white/10 hover:border-[#BC9368]/45"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-base font-bold text-white">
                          {isAr ? card.titleAr : card.titleEn}
                        </span>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {card.inspirationTagEn && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/5 border border-white/15 text-[#E5E0DB]">
                              {isAr ? card.inspirationTagAr : card.inspirationTagEn}
                            </span>
                          )}
                          <span
                            className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-black/50"
                            style={{
                              color: card.accentColor,
                            }}
                          >
                            {isAr ? card.badgeAr : card.badgeEn}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-[#D4D0CD]">
                        {isAr ? card.subtitleAr : card.subtitleEn}
                      </p>
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#D5B490]">
                        <Film className="w-3.5 h-3.5 shrink-0" />
                        <span>{isAr ? card.videoEffectLabelAr : card.videoEffectLabelEn}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2">
                <Link
                  href={createHref}
                  className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-[#BC9368] via-[#D5B490] to-[#977351] text-[#0C0A0A] font-black text-sm shadow-lg hover:brightness-105 transition"
                >
                  <span>{isAr ? "اعتماد هذا الكرت وإنشاء رابط الدعوة" : "Launch This Card & Issue Guest Link"}</span>
                  <ArrowIcon className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Right: Live Personalizer + Interactive Opener + Video Reel Generator */}
            <div className="lg:col-span-7 min-w-0 space-y-4">
              {/* Instant Live Personalizer Strip */}
              <div className="bg-[#161412] border border-[#BC9368]/30 rounded-2xl p-3.5 sm:p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#D5B490] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
                    <span>
                      {isAr ? "تخصيص فوري للاسماء والقاعة والتاريخ" : "Live Card & Video Personalizer"}
                    </span>
                  </span>
                  {(customTitle || customVenue || customDate) && (
                    <button
                      type="button"
                      onClick={() => {
                        setCustomTitle("");
                        setCustomVenue("");
                        setCustomDate("");
                      }}
                      className="min-h-[44px] inline-flex items-center px-2 text-xs font-semibold text-[#D4D0CD] hover:text-white underline cursor-pointer"
                    >
                      {isAr ? "استعادة الافتراضي" : "Reset"}
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder={isAr ? activeCard.sampleTitleAr : activeCard.sampleTitleEn}
                    aria-label={isAr ? "اسم المناسبة أو أصحاب الفرح" : "Celebration Title"}
                    className="min-h-[44px] w-full rounded-xl bg-[#0C0A0A] border border-white/15 focus:border-[#BC9368] px-3 py-2 text-xs text-white placeholder:text-[#ABA49D] outline-none transition"
                  />
                  <input
                    type="text"
                    value={customVenue}
                    onChange={(e) => setCustomVenue(e.target.value)}
                    placeholder={isAr ? activeCard.sampleVenueAr : activeCard.sampleVenueEn}
                    aria-label={isAr ? "القاعة أو المكان" : "Venue"}
                    className="min-h-[44px] w-full rounded-xl bg-[#0C0A0A] border border-white/15 focus:border-[#BC9368] px-3 py-2 text-xs text-white placeholder:text-[#ABA49D] outline-none transition"
                  />
                  <input
                    type="text"
                    value={customDate}
                    onChange={(e) => setCustomDate(e.target.value)}
                    placeholder={activeCard.sampleDateStr}
                    aria-label={isAr ? "موعد المناسبة" : "Date & Time"}
                    className="min-h-[44px] w-full rounded-xl bg-[#0C0A0A] border border-white/15 focus:border-[#BC9368] px-3 py-2 text-xs text-white placeholder:text-[#ABA49D] outline-none transition"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#161412] border border-[#BC9368]/25 rounded-2xl p-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setStageMode("card")}
                    className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      stageMode === "card"
                        ? "bg-[#BC9368] text-[#0C0A0A]"
                        : "text-[#D4D0CD] hover:text-white"
                    }`}
                  >
                    <MailOpen className="w-3.5 h-3.5" />
                    <span>{isAr ? "الكرت التفاعلي المتحرك" : "Interactive Motion Card"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStageMode("video")}
                    className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      stageMode === "video"
                        ? "bg-[#BC9368] text-[#0C0A0A]"
                        : "text-[#D4D0CD] hover:text-white"
                    }`}
                  >
                    <Film className="w-3.5 h-3.5" />
                    <span>{isAr ? "توليد فيديو الدعوة (Reel)" : "Generate Video Reel"}</span>
                  </button>
                </div>
                <div className="flex items-center gap-2 flex-wrap px-2">
                  <span className="text-[11px] font-semibold text-[#D5B490]">
                    {isAr ? world.flair.labelAr : world.flair.labelEn}
                  </span>
                  <span
                    data-testid="active-cinema-preset-badge"
                    className="text-[11px] font-mono text-[#E5E0DB] bg-black/50 border border-white/10 px-2 py-0.5 rounded-md"
                  >
                    {reelPreset.cinemaTheme}
                  </span>
                </div>
              </div>

              {stageMode === "card" ? (
                <div
                  className="relative space-y-4"
                  onClick={() => {
                    if (isKidsPlayful || isEidLanterns) {
                      setSparkleTrailTick((t) => t + 1);
                    }
                  }}
                >
                  {(isKidsPlayful || isEidLanterns) && (
                    <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-2xl border border-[#38BDF8]/35 bg-[#12161E]/85 text-xs">
                      <span className="font-bold text-[#FDE68A] inline-flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#38BDF8]" />
                        <span>
                          {isKidsPlayful
                            ? isAr
                              ? "بالونات ونجوم متحركة عند فتح البطاقة!"
                              : "Playful floating balloons & star sparkle trails!"
                            : isAr
                            ? "توهج الفوانيس الذهبية وشرارات النجوم!"
                            : "Glowing lanterns shimmer & star sparkle trails!"}
                        </span>
                      </span>
                      <button
                        type="button"
                        data-testid="kids-eid-replay-sparkles-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSparkleTrailTick((t) => t + 1);
                        }}
                        className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#BC9368]/20 border border-[#BC9368]/50 text-[#FDE68A] font-bold hover:bg-[#BC9368]/30 transition cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>
                          {isKidsPlayful
                            ? isAr
                              ? "إطلاق البالونات والنجوم"
                              : "Launch Balloons & Stars"
                            : isAr
                            ? "إضاءة الفوانيس والنجوم"
                            : "Sparkle Lanterns"}
                        </span>
                      </button>
                    </div>
                  )}

                  {(isKidsPlayful || isEidLanterns) && sparkleTrailTick > 0 && (
                    <div
                      key={`detail-sparkle-${sparkleTrailTick}`}
                      data-testid="kids-eid-sparkle-trail"
                      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
                      aria-hidden="true"
                    >
                      {DETAIL_SPARKLE_TRAILS.map((node) => (
                        <span
                          key={node.id}
                          className="world-star-sparkle-trail absolute"
                          style={{
                            left: node.leftPct,
                            top: node.topPct,
                            animationDelay: node.delay,
                          }}
                        >
                          <svg width={node.size} height={node.size} viewBox="0 0 24 24">
                            <path d="M12 1 Q12 12 23 12 Q12 12 12 23 Q12 12 1 12 Q12 12 12 1 Z" fill={node.color} />
                          </svg>
                        </span>
                      ))}
                    </div>
                  )}

                  {(isKidsPlayful || isEidLanterns) && (
                    <div
                      data-testid="anime-storyboards-showcase-panel"
                      className="rounded-3xl border border-[#38BDF8]/35 bg-[#12161E]/90 p-3.5 sm:p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-bold text-[#FDE68A]">
                            {isAr
                              ? "عالم أبطال الأنمي القصصي (٩ مشاهد تفاعلية + بوستر ورقي)"
                              : "Interactive 9-Scene Anime Storyboards + Parchment Cards"}
                          </p>
                          <p className="text-[11px] text-[#D4D0CD]">
                            {isAr
                              ? "اختر بطلاً لمعاينة القصة المتحركة بأزرار المراحل التسع أو رفع صورة شخصية خاصة"
                              : "Select a hero to explore the 9-scene storyboard reel or upload a custom photo"}
                          </p>
                        </div>
                        {selectedAnimeStory && (
                          <button
                            type="button"
                            onClick={() => setSelectedAnimeSlug(null)}
                            className="min-h-[36px] px-3 py-1 rounded-xl border border-white/15 bg-black/40 text-[11px] font-bold text-[#D4D0CD] hover:text-white cursor-pointer"
                          >
                            {isAr ? "إخفاء معاينة الأنمي" : "Hide Anime Preview"}
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {ALL_INTERACTIVE_STORYBOARDS.map((story) => {
                          const isCurrent = selectedAnimeSlug === story.slug;
                          return (
                            <button
                              key={story.slug}
                              type="button"
                              data-testid={`occasion-anime-chip-${story.slug}`}
                              onClick={() => {
                                setSelectedAnimeSlug(story.slug);
                                setUseAnimeReel(false);
                              }}
                              className={`min-h-[38px] inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                                isCurrent
                                  ? "bg-[#BC9368] text-[#0C0A0A] border-[#FDE68A]"
                                  : "bg-[#1A1715] text-[#F5EFEA] border-white/10 hover:border-[#BC9368]/60"
                              }`}
                            >
                              <img
                                src={story.imagePath}
                                alt={isAr ? story.titleAr : story.titleEn}
                                className="w-5 h-5 rounded-full object-cover"
                              />
                              <span>{isAr ? story.titleAr : story.titleEn}</span>
                            </button>
                          );
                        })}
                      </div>

                      {selectedAnimeStory && (
                        <div className="pt-2 space-y-3">
                          <AnimeStoryInvitation
                            key={selectedAnimeStory.slug}
                            storyboard={selectedAnimeStory}
                            honoreeName={customTitle.trim() || (isAr ? selectedAnimeStory.sampleHonoreeAr : selectedAnimeStory.sampleHonoreeEn)}
                            dateStr={customDate.trim() || selectedAnimeStory.defaultDateStr}
                            venue={customVenue.trim() || (isAr ? selectedAnimeStory.defaultVenueAr : selectedAnimeStory.defaultVenueEn)}
                            hostsText={effectiveHosts}
                            customCharacterImageUrl={customAnimeCharacterUrl}
                            onCustomCharacterUpload={setCustomAnimeCharacterUrl}
                            onGenerateVideoClick={() => {
                              setUseAnimeReel(true);
                              setStageMode("video");
                            }}
                            locale={locale}
                          />
                          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                            <Link
                              href={`/templates/${selectedAnimeStory.slug}`}
                              className="min-h-[40px] inline-flex items-center gap-1.5 text-xs font-bold text-[#FDE68A] hover:underline"
                            >
                              <span>{isAr ? "فتح صفحة هذا القالب كاملة والمقارنة ←" : "Open Full Hero Template →"}</span>
                            </Link>
                            <Link
                              href={`/events/new?world=${world.slug}&eventType=${world.eventType}&templateId=${selectedAnimeStory.slug}`}
                              className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#BC9368] text-[#0C0A0A] text-xs font-extrabold hover:opacity-95 transition"
                            >
                              <span>{isAr ? "اعتمد هذا البطل لدعوتك" : "Use This Anime Hero"}</span>
                            </Link>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <OccasionOpenerPreviewCard
                    world={world}
                    card={activeCard}
                    displayTitle={effectiveTitle}
                    displayVenue={effectiveVenue}
                    displayDate={effectiveDate}
                    testIdPrefix="world-detail-opener"
                  />

                  <InvitationOpeningExperience
                    key={`${activeCard.id}-${activeCard.particleMood}`}
                    variant={activeCard.openerVariant}
                    particleMood={activeCard.particleMood}
                    coupleNames={effectiveTitle}
                    hostsText={effectiveHosts}
                    headline={isAr ? world.nameAr : world.nameEn}
                    eventDate={effectiveDate}
                    showScratchDateReveal={true}
                  >
                    <div
                      className="p-6 sm:p-8 text-center space-y-4 rounded-b-3xl border-t border-[#BC9368]/30"
                      style={{
                        background: `radial-gradient(circle at top, ${activeCard.secondaryColor}, ${activeCard.backgroundColor})`,
                      }}
                    >
                      <h3 className="text-2xl sm:text-3xl font-black text-white font-arabic">
                        {effectiveTitle}
                      </h3>
                      <p className="text-sm text-[#E5E0DB] leading-relaxed max-w-md mx-auto">
                        {effectiveVerse}
                      </p>
                      <div className="pt-2 flex flex-wrap justify-center gap-2.5 text-xs text-[#D4D0CD]">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/55 border border-white/15">
                          <Calendar className="w-3.5 h-3.5 text-[#BC9368]" />
                          <span>{effectiveDate}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/55 border border-white/15">
                          <MapPin className="w-3.5 h-3.5 text-[#BC9368]" />
                          <span>{effectiveVenue}</span>
                        </span>
                      </div>
                    </div>
                  </InvitationOpeningExperience>
                </div>
              ) : (
                <VideoReelGenerator
                  key={`${world.slug}-${activeCard.id}`}
                  title={effectiveTitle}
                  subtitle={isAr ? world.nameAr : world.nameEn}
                  verse={effectiveVerse}
                  venue={effectiveVenue}
                  dateStr={effectiveDate}
                  hostsText={effectiveHosts}
                  particleMood={activeCard.particleMood}
                  defaultCinemaTheme={
                    useAnimeReel && selectedAnimeStory ? "ANIME_STORY_ART" : reelPreset.cinemaTheme
                  }
                  defaultSoundtrack={
                    useAnimeReel && selectedAnimeStory ? "JOYFUL_CHIMES" : reelPreset.soundtrackMood
                  }
                  accentColor={
                    useAnimeReel && selectedAnimeStory
                      ? selectedAnimeStory.primaryHex
                      : activeCard.accentColor
                  }
                  secondaryColor={
                    useAnimeReel && selectedAnimeStory
                      ? selectedAnimeStory.secondaryHex
                      : activeCard.secondaryColor
                  }
                  backgroundColor={activeCard.backgroundColor}
                  coverImageUrl={
                    useAnimeReel && selectedAnimeStory
                      ? customAnimeCharacterUrl || selectedAnimeStory.imagePath
                      : activeCard.cardImage ?? world.heroImage
                  }
                  locale={locale}
                />
              )}
            </div>
          </div>
        </section>

        {/* Scoped AI Designer Concierge */}
        <AIConciergeDesigner
          initialWorldSlug={world.slug === "conferences" ? undefined : world.slug}
        />
      </main>

      <Footer />
      <style jsx>{`
        @keyframes worldBalloonDrift {
          0%, 100% {
            transform: translateY(0px) rotate(-4deg);
          }
          50% {
            transform: translateY(-18px) rotate(5deg);
          }
        }
        @keyframes worldLanternShimmer {
          0%, 100% {
            transform: rotate(-4deg);
            filter: drop-shadow(0 0 10px rgba(251, 191, 36, 0.45));
          }
          50% {
            transform: rotate(4deg);
            filter: drop-shadow(0 0 20px rgba(253, 230, 138, 0.9));
          }
        }
        @keyframes worldStarSparkleTrail {
          0% {
            opacity: 0;
            transform: scale(0.35) translateY(10px) rotate(0deg);
          }
          35% {
            opacity: 1;
            transform: scale(1.3) translateY(-8px) rotate(45deg);
          }
          100% {
            opacity: 0;
            transform: scale(0.55) translateY(-28px) rotate(95deg);
          }
        }
        .world-balloon-drift {
          animation: worldBalloonDrift 5s ease-in-out infinite;
        }
        .world-lantern-shimmer {
          animation: worldLanternShimmer 3.8s ease-in-out infinite;
        }
        .world-star-sparkle-trail {
          animation: worldStarSparkleTrail 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .world-balloon-drift,
          .world-lantern-shimmer,
          .world-star-sparkle-trail {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
