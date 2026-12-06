"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import {
  OCCASION_WORLDS,
  resolveOccasionWorld,
  type OccasionWorldDefinition,
  type OccasionCardPreset,
} from "@sharrifna/shared";
import { InvitationOpeningExperience } from "@/components/invitation/InvitationOpeningExperience";
import { VideoReelGenerator } from "@/components/invitation/VideoReelGenerator";
import {
  Sparkles,
  Film,
  MailOpen,
  ArrowLeft,
  ArrowRight,
  Crown,
  GraduationCap,
  HeartHandshake,
  Cake,
  Baby,
} from "lucide-react";

const WORLD_ICON_MAP = {
  weddings: Crown,
  engagements: HeartHandshake,
  graduations: GraduationCap,
  birthdays: Cake,
  kids: Baby,
} as const;

export function OccasionWorldsExplorer({ embedded = false }: { embedded?: boolean }) {
  const { locale, direction } = useDirection();
  const isAr = locale === "ar";
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [activeWorldSlug, setActiveWorldSlug] = useState<OccasionWorldDefinition["slug"]>("weddings");
  const [selectedCardId, setSelectedCardId] = useState<string>(OCCASION_WORLDS[0]?.cards[0]?.id ?? "");
  const [stageMode, setStageMode] = useState<"card" | "video">("card");

  const activeWorld: OccasionWorldDefinition = useMemo(
    () => OCCASION_WORLDS.find((w) => w.slug === activeWorldSlug) ?? resolveOccasionWorld(activeWorldSlug),
    [activeWorldSlug]
  );

  const activeCard: OccasionCardPreset = useMemo(() => {
    return activeWorld.cards.find((c) => c.id === selectedCardId) ?? activeWorld.cards[0]!;
  }, [activeWorld, selectedCardId]);

  const handleSelectWorld = (world: OccasionWorldDefinition) => {
    setActiveWorldSlug(world.slug);
    setSelectedCardId(world.cards[0]?.id ?? "");
  };

  const createHref = `/events/new?world=${activeWorld.slug}&eventType=${activeWorld.eventType}&templateId=${activeCard.templateSlug}&title=${encodeURIComponent(
    isAr ? activeCard.sampleTitleAr : activeCard.sampleTitleEn
  )}&venue=${encodeURIComponent(isAr ? activeCard.sampleVenueAr : activeCard.sampleVenueEn)}`;

  return (
    <section
      id="occasion-worlds"
      className={embedded ? "relative py-6 sm:py-8 overflow-hidden" : "relative py-14 sm:py-20 bg-[#0B0A09] overflow-hidden"}
      dir={direction}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#BC9368]/15 border border-[#BC9368]/40 text-xs font-bold text-[#D5B490]">
              <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
              <span>{isAr ? "٥ عوالم مناسبات منفصلة ومتخصصة" : "5 Dedicated Luxury Occasion Worlds"}</span>
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#F5EFEA]">
              {isAr
                ? "اختر عالم مناسبتك واستعرض بطاقته التفاعلية وفيديو الـ AI"
                : "Choose your occasion world with bespoke cards & live motion reels"}
            </h2>
            <p className="text-sm text-[#D4D0CD]/85 leading-relaxed">
              {isAr
                ? "كل مناسبة لها عالمها المستقل، حركاتها الفريدة، جزيئاتها المتحركة، وكرت دعوة مخصص مع رابط جاهز للضيوف."
                : "Every celebration has its own world, unique animations, floating FX particles, and shareable guest invitation link."}
            </p>
          </div>

          <Link
            href="/occasions"
            className="inline-flex items-center gap-2 self-start md:self-auto px-4 py-2.5 rounded-xl border border-[#BC9368]/40 bg-[#171411] text-xs sm:text-sm font-bold text-[#E5E0DB] hover:border-[#BC9368] hover:text-white transition"
          >
            <span>{isAr ? "عرض جميع العوالم المستقلة" : "View All 5 Worlds"}</span>
            <ArrowIcon className="w-4 h-4 text-[#BC9368]" />
          </Link>
        </div>

        {/* 5 Separate World Tabs (Flex-wrap safe across mobile 390px, tablet 768px, desktop 1280px) */}
        <div className="flex flex-wrap gap-2.5" role="tablist" aria-label="Occasion Worlds">
          {OCCASION_WORLDS.map((world) => {
            const Icon = WORLD_ICON_MAP[world.slug] || Sparkles;
            const isActive = world.slug === activeWorld.slug;
            return (
              <button
                key={world.slug}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectWorld(world)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer border ${
                  isActive
                    ? "bg-[#BC9368] text-[#0C0A0A] border-[#F4E8DB] shadow-[0_6px_25px_rgba(188,147,104,0.4)] scale-[1.01]"
                    : "bg-[#151311] text-[#D4D0CD] border-white/10 hover:border-[#BC9368]/50 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{isAr ? world.nameAr : world.nameEn}</span>
              </button>
            );
          })}
        </div>

        {/* World Hero + Cards & Interactive Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Side: World Showcase Banner + 3 Dedicated Cards */}
          <div className="lg:col-span-6 min-w-0 space-y-5">
            {/* Banner Card */}
            <div
              className="relative rounded-3xl overflow-hidden border border-[#BC9368]/30 p-5 sm:p-6 min-h-[220px] flex flex-col justify-end shadow-2xl"
              style={{
                background: `linear-gradient(135deg, ${activeWorld.gradientFrom}, ${activeWorld.gradientTo})`,
              }}
            >
              <img
                src={activeWorld.heroImage}
                alt={isAr ? activeWorld.nameAr : activeWorld.nameEn}
                className="absolute inset-0 w-full h-full object-cover opacity-40"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/65 to-transparent" />

              <div className="relative z-10 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="px-3 py-1 rounded-full text-[11px] font-bold border"
                    style={{
                      color: activeWorld.accentColor,
                      borderColor: `${activeWorld.accentColor}66`,
                      backgroundColor: "rgba(0,0,0,0.55)",
                    }}
                  >
                    {isAr ? activeWorld.taglineAr : activeWorld.taglineEn}
                  </span>
                  <Link
                    href={`/occasions/${activeWorld.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-white hover:text-[#BC9368] transition underline underline-offset-4"
                  >
                    <span>{isAr ? `صفحة ${activeWorld.nameAr}` : `${activeWorld.nameEn} Page`}</span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <h3 className="text-2xl sm:text-3xl font-black text-white">
                  {isAr ? activeWorld.nameAr : activeWorld.nameEn}
                </h3>
                <p className="text-xs sm:text-sm text-[#E5E0DB]/90 leading-relaxed">
                  {isAr ? activeWorld.descriptionAr : activeWorld.descriptionEn}
                </p>
              </div>
            </div>

            {/* Cards List inside this Occasion World */}
            <div className="space-y-3">
              <div className="text-xs font-bold text-[#D5B490]">
                {isAr
                  ? `بطاقات وتصاميم ${activeWorld.nameAr} (اضغط لتجربة الحركة والفيديو):`
                  : `${activeWorld.nameEn} Signature Cards (Tap to preview):`}
              </div>

              <div className="grid grid-cols-1 gap-3">
                {activeWorld.cards.map((card) => {
                  const selected = card.id === activeCard.id;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => setSelectedCardId(card.id)}
                      className={`w-full text-start rounded-2xl p-4 border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                        selected
                          ? "bg-[#1C1814] border-[#BC9368] shadow-[0_0_25px_rgba(188,147,104,0.2)]"
                          : "bg-[#13110F] border-white/10 hover:border-[#BC9368]/45"
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm sm:text-base font-bold text-white">
                            {isAr ? card.titleAr : card.titleEn}
                          </span>
                          <span
                            className="text-[10px] px-2 py-0.5 rounded-full font-bold"
                            style={{
                              backgroundColor: `${card.accentColor}22`,
                              color: card.accentColor,
                            }}
                          >
                            {isAr ? card.badgeAr : card.badgeEn}
                          </span>
                        </div>
                        <p className="text-xs text-[#D4D0CD]/80">
                          {isAr ? card.subtitleAr : card.subtitleEn}
                        </p>
                        <div className="text-[11px] text-[#BC9368] font-medium pt-0.5">
                          🎬 {isAr ? card.videoEffectLabelAr : card.videoEffectLabelEn}
                        </div>
                      </div>

                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 border"
                        style={{
                          borderColor: card.accentColor,
                          backgroundColor: `${card.accentColor}15`,
                          color: card.accentColor,
                        }}
                      >
                        <Sparkles className="w-4 h-4" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Side: Live Interactive Opener + Live Video Reel Stage */}
          <div className="lg:col-span-6 min-w-0 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#161412] border border-[#BC9368]/25 rounded-2xl p-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setStageMode("card")}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    stageMode === "card"
                      ? "bg-[#BC9368] text-[#0C0A0A]"
                      : "text-[#D4D0CD] hover:text-white"
                  }`}
                >
                  <MailOpen className="w-3.5 h-3.5" />
                  <span>{isAr ? "بطاقة الدعوة التفاعلية" : "Interactive Card"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStageMode("video")}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    stageMode === "video"
                      ? "bg-[#BC9368] text-[#0C0A0A]"
                      : "text-[#D4D0CD] hover:text-white"
                  }`}
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>{isAr ? "فيديو الدعوة المتحرك" : "Animated Video Reel"}</span>
                </button>
              </div>
              <span className="text-[11px] font-bold px-2.5 text-[#D5B490]">
                {isAr ? activeCard.titleAr : activeCard.titleEn}
              </span>
            </div>

            {stageMode === "card" ? (
              <InvitationOpeningExperience
                key={`${activeCard.id}-${activeCard.particleMood}`}
                variant={activeCard.openerVariant}
                particleMood={activeCard.particleMood}
                coupleNames={isAr ? activeCard.sampleTitleAr : activeCard.sampleTitleEn}
                hostsText={isAr ? activeCard.sampleHostsAr : activeCard.sampleHostsEn}
                headline={isAr ? activeWorld.nameAr : activeWorld.nameEn}
                eventDate={activeCard.sampleDateStr}
                showScratchDateReveal={true}
              >
                <div
                  className="p-6 sm:p-8 text-center space-y-4 rounded-b-3xl border-t border-[#BC9368]/30"
                  style={{
                    background: `radial-gradient(circle at top, ${activeCard.secondaryColor}, ${activeCard.backgroundColor})`,
                  }}
                >
                  <div
                    className="inline-block px-3 py-1 rounded-full text-[11px] font-bold border"
                    style={{
                      color: activeCard.accentColor,
                      borderColor: `${activeCard.accentColor}55`,
                      backgroundColor: `${activeCard.accentColor}15`,
                    }}
                  >
                    {isAr ? activeCard.badgeAr : activeCard.badgeEn}
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-white font-arabic">
                    {isAr ? activeCard.sampleTitleAr : activeCard.sampleTitleEn}
                  </h3>
                  <p className="text-sm text-[#E5E0DB] leading-relaxed max-w-md mx-auto">
                    {isAr ? activeCard.sampleVerseAr : activeCard.sampleVerseEn}
                  </p>
                  <div className="pt-2 flex flex-wrap justify-center gap-2.5 text-xs text-[#D4D0CD]">
                    <span className="px-3 py-1.5 rounded-xl bg-black/45 border border-white/10">
                      📅 {activeCard.sampleDateStr}
                    </span>
                    <span className="px-3 py-1.5 rounded-xl bg-black/45 border border-white/10">
                      📍 {isAr ? activeCard.sampleVenueAr : activeCard.sampleVenueEn}
                    </span>
                  </div>
                </div>
              </InvitationOpeningExperience>
            ) : (
              <VideoReelGenerator
                title={isAr ? activeCard.sampleTitleAr : activeCard.sampleTitleEn}
                subtitle={isAr ? activeWorld.nameAr : activeWorld.nameEn}
                verse={isAr ? activeCard.sampleVerseAr : activeCard.sampleVerseEn}
                venue={isAr ? activeCard.sampleVenueAr : activeCard.sampleVenueEn}
                dateStr={activeCard.sampleDateStr}
                hostsText={isAr ? activeCard.sampleHostsAr : activeCard.sampleHostsEn}
                particleMood={activeCard.particleMood}
                accentColor={activeCard.accentColor}
                secondaryColor={activeCard.secondaryColor}
                backgroundColor={activeCard.backgroundColor}
                coverImageUrl={activeWorld.heroImage}
                locale={locale}
              />
            )}

            {/* Direct CTA */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href={createHref}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-[#BC9368] via-[#D5B490] to-[#977351] text-[#0C0A0A] font-black text-sm shadow-lg hover:brightness-105 transition"
              >
                <span>{isAr ? "صمّم دعوتك بهذه البطاقة وأصدر الرابط" : "Create & Issue Link With This Card"}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
              <Link
                href={`/occasions/${activeWorld.slug}`}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl border border-[#BC9368]/45 bg-[#181512] text-[#E5E0DB] hover:border-[#BC9368] hover:text-white text-sm font-bold transition"
              >
                <span>{isAr ? `تصفح ${activeWorld.nameAr}` : `Open ${activeWorld.nameEn}`}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
