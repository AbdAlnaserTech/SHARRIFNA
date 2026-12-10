"use client";

import React from "react";
import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { useDirection } from "@/providers/DirectionProvider";
import {
  ALL_OCCASION_WORLDS,
  getOccasionRecommendedThemes,
} from "@sharrifna/shared";
import { AIConciergeDesigner } from "@/components/home/AIConciergeDesigner";
import { OccasionOpenerPreviewCard } from "@/components/home/OccasionWorldsExplorer";
import { AmbientParticlesCanvas } from "@/components/invitation/AmbientParticlesCanvas";
import { ArrowLeft, ArrowRight, Sparkles, Film, Wand2 } from "lucide-react";

export default function OccasionsHubPage() {
  const { locale, direction } = useDirection();
  const isAr = locale === "ar";
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <div
      className="min-h-screen bg-[#0C0A0A] text-[#F5EFEA] overflow-x-hidden"
      dir={direction}
    >
      <Navigation />

      <main className="pt-20 sm:pt-24">
        {/* Hero Header with Floating Gold Stardust */}
        <section className="relative overflow-hidden py-12 sm:py-16 border-b border-[#BC9368]/20 bg-[radial-gradient(ellipse_at_top,_rgba(188,147,104,0.16),transparent_65%)]">
          <AmbientParticlesCanvas particleMood="GOLD_DUST" accentColor="#BC9368" density={34} />
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#BC9368]/15 border border-[#BC9368]/40 text-xs font-bold text-[#E4D3C4]">
              <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
              <span>{isAr ? "منظومة INVAILIX — ٦ عوالم مستقلة" : "INVAILIX 6 Dedicated Occasion Worlds"}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight">
              {isAr
                ? "لكل مناسبة عالمها الفريد، فيديوهاتها التفاعلية، وبطاقاتها المخصصة"
                : "Every celebration deserves its own world, animated reel & smart link"}
            </h1>

            <p className="text-sm sm:text-base text-[#D4D0CD] max-w-2xl mx-auto leading-relaxed">
              {isAr
                ? "اضغط على أي بطاقة معاينة أدناه لاختبار حركة فتحها واحتفاليتها الفورية، أو ادخل العالم لتوليد فيديو الريلز بالذكاء الاصطناعي."
                : "Tap any preview card below to experience its live opening celebration flair, or enter a world to generate your instant motion reel."}
            </p>
          </div>
        </section>

        {/* 5 Separated World Portals Grid */}
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ALL_OCCASION_WORLDS.map((world) => {
                const recommendedThemes = getOccasionRecommendedThemes(world).slice(0, 3);
                return (
                  <article
                    key={world.slug}
                    data-testid={`occasion-world-card-${world.slug}`}
                    className="group relative rounded-3xl overflow-hidden border border-[#BC9368]/25 bg-[#141210] hover:border-[#BC9368]/70 transition-all duration-300 shadow-2xl flex flex-col justify-between min-w-0"
                  >
                    {/* Hero Strip */}
                    <div className="relative h-44 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={world.heroImage}
                        alt={isAr ? world.nameAr : world.nameEn}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 motion-reduce:transform-none"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#141210] via-black/45 to-transparent" />
                      <span
                        className="absolute top-3.5 start-3.5 px-3 py-1 rounded-full text-[11px] font-bold border backdrop-blur-md"
                        style={{
                          color: world.accentColor,
                          borderColor: `${world.accentColor}66`,
                          backgroundColor: "rgba(12,10,10,0.8)",
                        }}
                      >
                        {isAr ? `${world.cards.length} تصاميم + فيديو AI` : `${world.cards.length} Cards + Video Reel`}
                      </span>
                    </div>

                    <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-3">
                        <div className="space-y-1.5">
                          <h2 className="text-2xl font-black text-white">
                            <Link
                              href={`/occasions/${world.slug}`}
                              className="hover:text-[#D5B490] transition inline-flex items-center gap-2"
                            >
                              <span>{isAr ? world.nameAr : world.nameEn}</span>
                            </Link>
                          </h2>
                          <p className="text-xs font-semibold" style={{ color: world.accentColor }}>
                            {isAr ? world.taglineAr : world.taglineEn}
                          </p>
                          <p className="text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
                            {isAr ? world.descriptionAr : world.descriptionEn}
                          </p>
                        </div>

                        {/* Interactive Tactile Opener Preview Card */}
                        <OccasionOpenerPreviewCard
                          world={world}
                          card={world.cards[0]!}
                          compact
                          testIdPrefix="occasions-hub-opener"
                        />

                        {/* Synced Wave-1 Luxury Themes */}
                        <div className="space-y-1.5 pt-1">
                          <div className="text-[11px] font-bold text-[#D5B490]">
                            {isAr ? "ثيمات مقترحة:" : "Synced Luxury Themes:"}
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {recommendedThemes.map((theme) => (
                              <Link
                                key={theme.slug}
                                href={`/templates/${theme.slug}`}
                                className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1B1815] border border-white/15 hover:border-[#BC9368] text-xs font-bold text-[#F5EFEA] transition"
                              >
                                <span
                                  className="w-2.5 h-2.5 rounded-full border border-white/40 shrink-0"
                                  style={{ backgroundColor: theme.palette.primary }}
                                />
                                <span>{isAr ? theme.nameAr : theme.nameEn}</span>
                              </Link>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                        <span className="inline-flex items-center gap-1.5 text-[#D4D0CD]">
                          <Film className="w-3.5 h-3.5 text-[#BC9368]" />
                          <span>{isAr ? world.flair.labelAr : world.flair.labelEn}</span>
                        </span>
                        <Link
                          href={`/occasions/${world.slug}`}
                          data-testid={`enter-world-link-${world.slug}`}
                          className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#BC9368] text-[#0C0A0A] font-extrabold hover:brightness-105 transition"
                        >
                          <span>{isAr ? "ادخل العالم الآن" : "Enter World"}</span>
                          <ArrowIcon className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}

              {/* AI Custom Concierge Portal Card spanning full width cleanly under the 6-world 3-col grid */}
              <a
                href="#ai-concierge"
                className="group relative md:col-span-2 lg:col-span-3 rounded-3xl overflow-hidden border border-[#BC9368]/45 bg-gradient-to-br from-[#231B13] via-[#15120F] to-[#0C0A0A] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-2xl hover:border-[#E4D3C4] transition min-w-0"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#BC9368]/20 border border-[#BC9368]/50 flex items-center justify-center text-[#D5B490]">
                    <Wand2 className="w-6 h-6" />
                  </div>
                  <span className="inline-block text-xs font-bold text-[#D5B490]">
                    INVAILIX AI CONCIERGE
                  </span>
                  <h2 className="text-2xl font-black text-white">
                    {isAr ? "محتار؟ صمّم بالذكاء الاصطناعي فوراً" : "Not sure? Let AI design it for you"}
                  </h2>
                  <p className="text-sm text-[#D4D0CD] leading-relaxed">
                    {isAr
                      ? "اكتب اسم المناسبة أو اطلب مساعدة الـ AI ليقترح لك الكلمات والتصميم ويولّد لك الكرت والفيديو ورابط الدعوة."
                      : "Tell our AI assistant what you are celebrating and get a custom animated invitation card, video reel, and link in seconds."}
                  </p>
                </div>

                <div className="min-h-[44px] inline-flex items-center gap-2 text-sm font-black text-[#D5B490]">
                  <span>{isAr ? "جرّب مهندس الذكاء الاصطناعي بالأسفل" : "Try AI Designer Below"}</span>
                  <ArrowIcon className="w-4 h-4" />
                </div>
              </a>
            </div>
          </div>
        </section>

        {/* Full AI Concierge Studio Section */}
        <AIConciergeDesigner />
      </main>

      <Footer />
    </div>
  );
}
