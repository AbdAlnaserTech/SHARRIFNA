"use client";

import React, { useState, useMemo, use } from "react";
import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { useDirection } from "@/providers/DirectionProvider";
import {
  OCCASION_WORLDS,
  resolveOccasionWorld,
  type OccasionCardPreset,
} from "@sharrifna/shared";
import { InvitationOpeningExperience } from "@/components/invitation/InvitationOpeningExperience";
import { VideoReelGenerator } from "@/components/invitation/VideoReelGenerator";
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

  const world = useMemo(() => resolveOccasionWorld(slug), [slug]);
  const [selectedCardId, setSelectedCardId] = useState<string>(world.cards[0]?.id ?? "");
  const [stageMode, setStageMode] = useState<"card" | "video">("card");

  const activeCard: OccasionCardPreset = useMemo(() => {
    return world.cards.find((c) => c.id === selectedCardId) ?? world.cards[0]!;
  }, [world, selectedCardId]);

  const createHref = `/events/new?world=${world.slug}&eventType=${world.eventType}&templateId=${activeCard.templateSlug}&title=${encodeURIComponent(
    isAr ? activeCard.sampleTitleAr : activeCard.sampleTitleEn
  )}&venue=${encodeURIComponent(isAr ? activeCard.sampleVenueAr : activeCard.sampleVenueEn)}`;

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
            <span className="text-[11px] font-bold text-[#A8A29E] me-2">
              {isAr ? "انتقل بين العوالم:" : "Switch World:"}
            </span>
            {OCCASION_WORLDS.map((w) => {
              const current = w.slug === world.slug;
              return (
                <Link
                  key={w.slug}
                  href={`/occasions/${w.slug}`}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition border ${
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
          <img
            src={world.heroImage}
            alt={isAr ? world.nameAr : world.nameEn}
            className="absolute inset-0 w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0C0A0A] via-[#0C0A0A]/75 to-black/50" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div
                className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold border bg-black/50 backdrop-blur"
                style={{ color: world.accentColor, borderColor: `${world.accentColor}66` }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isAr ? world.taglineAr : world.taglineEn}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight">
                {isAr ? world.nameAr : world.nameEn}
              </h1>

              <p className="text-sm sm:text-base text-[#E5E0DB]/90 leading-relaxed">
                {isAr ? world.descriptionAr : world.descriptionEn}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <a
                href="#ai-concierge"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#1A1613]/90 border border-[#BC9368]/50 text-[#E4D3C4] hover:border-[#BC9368] text-sm font-bold transition"
              >
                <Wand2 className="w-4 h-4 text-[#BC9368]" />
                <span>{isAr ? "صمّم هذه المناسبة بالـ AI" : "Design With AI"}</span>
              </a>
              <Link
                href={createHref}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#BC9368] via-[#D5B490] to-[#977351] text-[#0C0A0A] font-black text-sm shadow-xl hover:brightness-105 transition"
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
            {/* Left: Curated Cards Picker */}
            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-xl sm:text-2xl font-black text-white">
                {isAr ? `اختَر كرت الدعوة لـ ${world.nameAr}` : `Choose ${world.nameEn} Card`}
              </h2>
              <p className="text-xs sm:text-sm text-[#D4D0CD]/80">
                {isAr
                  ? "اضغط على أي كرت لتشاهد فوراً حركة الفتح وجزيئات المناسبة وتولّد منه فيديو ريلز جاهز للمشاركة."
                  : "Tap any card design to preview its live opening choreography and generate an animated reel."}
              </p>

              <div className="space-y-3">
                {world.cards.map((card) => {
                  const selected = card.id === activeCard.id;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => setSelectedCardId(card.id)}
                      className={`w-full text-start p-4 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                        selected
                          ? "bg-[#1C1814] border-[#BC9368] shadow-[0_0_25px_rgba(188,147,104,0.2)]"
                          : "bg-[#141210] border-white/10 hover:border-[#BC9368]/45"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-base font-bold text-white">
                          {isAr ? card.titleAr : card.titleEn}
                        </span>
                        <span
                          className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                          style={{
                            color: card.accentColor,
                            backgroundColor: `${card.accentColor}22`,
                          }}
                        >
                          {isAr ? card.badgeAr : card.badgeEn}
                        </span>
                      </div>
                      <p className="text-xs text-[#D4D0CD]/80">
                        {isAr ? card.subtitleAr : card.subtitleEn}
                      </p>
                      <div className="text-[11px] font-semibold text-[#BC9368]">
                        ✨ {isAr ? card.videoEffectLabelAr : card.videoEffectLabelEn}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2">
                <Link
                  href={createHref}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-[#BC9368] via-[#D5B490] to-[#977351] text-[#0C0A0A] font-black text-sm shadow-lg hover:brightness-105 transition"
                >
                  <span>{isAr ? "اعتماد هذا الكرت وإنشاء رابط الدعوة" : "Launch This Card & Issue Guest Link"}</span>
                  <ArrowIcon className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Right: Live Opener + Video Reel Generator */}
            <div className="lg:col-span-7 space-y-4">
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
                    <span>{isAr ? "الكرت التفاعلي المتحرك" : "Interactive Motion Card"}</span>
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
                    <span>{isAr ? "توليد فيديو الدعوة (Reel)" : "Generate Video Reel"}</span>
                  </button>
                </div>
                <span className="text-[11px] font-mono text-[#BC9368] px-2">
                  {activeCard.particleMood}
                </span>
              </div>

              {stageMode === "card" ? (
                <InvitationOpeningExperience
                  key={`${activeCard.id}-${activeCard.particleMood}`}
                  variant={activeCard.openerVariant}
                  particleMood={activeCard.particleMood}
                  coupleNames={isAr ? activeCard.sampleTitleAr : activeCard.sampleTitleEn}
                  hostsText={isAr ? activeCard.sampleHostsAr : activeCard.sampleHostsEn}
                  headline={isAr ? world.nameAr : world.nameEn}
                  eventDate={activeCard.sampleDateStr}
                  showScratchDateReveal={true}
                >
                  <div
                    className="p-6 sm:p-8 text-center space-y-4 rounded-b-3xl border-t border-[#BC9368]/30"
                    style={{
                      background: `radial-gradient(circle at top, ${activeCard.secondaryColor}, ${activeCard.backgroundColor})`,
                    }}
                  >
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
                  subtitle={isAr ? world.nameAr : world.nameEn}
                  verse={isAr ? activeCard.sampleVerseAr : activeCard.sampleVerseEn}
                  venue={isAr ? activeCard.sampleVenueAr : activeCard.sampleVenueEn}
                  dateStr={activeCard.sampleDateStr}
                  hostsText={isAr ? activeCard.sampleHostsAr : activeCard.sampleHostsEn}
                  particleMood={activeCard.particleMood}
                  accentColor={activeCard.accentColor}
                  secondaryColor={activeCard.secondaryColor}
                  backgroundColor={activeCard.backgroundColor}
                  coverImageUrl={world.heroImage}
                  locale={locale}
                />
              )}
            </div>
          </div>
        </section>

        {/* Scoped AI Designer Concierge */}
        <AIConciergeDesigner initialWorldSlug={world.slug} />
      </main>

      <Footer />
    </div>
  );
}
