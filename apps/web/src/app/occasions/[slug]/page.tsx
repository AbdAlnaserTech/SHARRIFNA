"use client";

import React, { useState, useMemo, useEffect, use } from "react";
import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { useDirection } from "@/providers/DirectionProvider";
import {
  ALL_OCCASION_WORLDS,
  resolveExtendedOccasionWorld,
  resolveOccasionReelPreset,
  type OccasionCardPreset,
} from "@sharrifna/shared";
import {
  OccasionOpenerPreviewCard,
  WorldRecommendedThemesStrip,
} from "@/components/home/OccasionWorldsExplorer";
import { InvitationOpeningExperience } from "@/components/invitation/InvitationOpeningExperience";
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
} from "lucide-react";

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

  useEffect(() => {
    setSelectedCardId(world.cards[0]?.id ?? "");
  }, [world]);

  const activeCard: OccasionCardPreset = useMemo(() => {
    return world.cards.find((c) => c.id === selectedCardId) ?? world.cards[0]!;
  }, [world, selectedCardId]);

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

        {/* Interactive Cards & Motion Reel Workspace for This Occasion */}
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Synced Wave-1 Themes + Curated Cards Picker */}
            <div className="lg:col-span-5 min-w-0 space-y-4">
              <WorldRecommendedThemesStrip
                world={world}
                activeCardTemplateSlug={activeCard.templateSlug}
                onSelectCardId={setSelectedCardId}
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
                      onClick={() => setSelectedCardId(card.id)}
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
                      <div className="text-[11px] font-semibold text-[#D5B490]">
                        ✨ {isAr ? card.videoEffectLabelAr : card.videoEffectLabelEn}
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
                <div className="space-y-4">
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
                        <span className="px-3 py-1.5 rounded-xl bg-black/55 border border-white/15">
                          📅 {effectiveDate}
                        </span>
                        <span className="px-3 py-1.5 rounded-xl bg-black/55 border border-white/15">
                          📍 {effectiveVenue}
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
                  defaultCinemaTheme={reelPreset.cinemaTheme}
                  defaultSoundtrack={reelPreset.soundtrackMood}
                  accentColor={activeCard.accentColor}
                  secondaryColor={activeCard.secondaryColor}
                  backgroundColor={activeCard.backgroundColor}
                  coverImageUrl={activeCard.cardImage ?? world.heroImage}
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
    </div>
  );
}
