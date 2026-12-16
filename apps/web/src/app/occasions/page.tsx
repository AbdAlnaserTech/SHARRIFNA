"use client";

import React, { useState } from "react";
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
import { ArrowLeft, ArrowRight, Sparkles, Film, Wand2, Building2 } from "lucide-react";

const KIDS_FLOATING_BALLOONS = [
  { id: "kb-1", leftPct: "10%", topPct: "18%", color: "#38BDF8", size: 22, delay: "0s", duration: "4.6s" },
  { id: "kb-2", leftPct: "26%", topPct: "44%", color: "#F472B6", size: 20, delay: "0.7s", duration: "5.2s" },
  { id: "kb-3", leftPct: "72%", topPct: "16%", color: "#FBBF24", size: 24, delay: "0.3s", duration: "4.9s" },
  { id: "kb-4", leftPct: "86%", topPct: "46%", color: "#34D399", size: 19, delay: "1.1s", duration: "5.4s" },
] as const;

const EID_GLOWING_LANTERNS = [
  { id: "el-1", leftPct: "14%", height: 52, color: "#F59E0B", delay: "0s" },
  { id: "el-2", leftPct: "50%", height: 42, color: "#FDE68A", delay: "0.8s" },
  { id: "el-3", leftPct: "84%", height: 56, color: "#FBBF24", delay: "0.4s" },
] as const;

const SPARKLE_TRAIL_NODES = [
  { id: "st-1", leftPct: "12%", topPct: "20%", size: 12, color: "#FDE68A", delay: "0ms" },
  { id: "st-2", leftPct: "28%", topPct: "12%", size: 15, color: "#38BDF8", delay: "80ms" },
  { id: "st-3", leftPct: "52%", topPct: "16%", size: 14, color: "#F472B6", delay: "140ms" },
  { id: "st-4", leftPct: "76%", topPct: "14%", size: 16, color: "#FBBF24", delay: "60ms" },
  { id: "st-5", leftPct: "88%", topPct: "32%", size: 13, color: "#34D399", delay: "180ms" },
  { id: "st-6", leftPct: "18%", topPct: "74%", size: 14, color: "#FBBF24", delay: "120ms" },
  { id: "st-7", leftPct: "82%", topPct: "76%", size: 15, color: "#FDE68A", delay: "200ms" },
] as const;

export default function OccasionsHubPage() {
  const { locale, direction } = useDirection();
  const isAr = locale === "ar";
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;
  const [sparklePulseBySlug, setSparklePulseBySlug] = useState<Record<string, number>>({});

  const triggerCardSparkle = (slug: string) => {
    setSparklePulseBySlug((prev) => ({ ...prev, [slug]: (prev[slug] ?? 0) + 1 }));
  };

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

                      {/* Lively floating pastel balloons for Kids Anime world */}
                      {world.slug === "kids" && (
                        <div
                          data-testid="kids-playful-balloons-overlay"
                          className="pointer-events-none absolute inset-0 overflow-hidden"
                          aria-hidden="true"
                        >
                          {KIDS_FLOATING_BALLOONS.map((b) => (
                            <span
                              key={b.id}
                              className="occasions-balloon-float absolute drop-shadow-[0_4px_10px_rgba(56,189,248,0.45)]"
                              style={{
                                left: b.leftPct,
                                top: b.topPct,
                                animationDelay: b.delay,
                                animationDuration: b.duration,
                              }}
                            >
                              <svg width={b.size} height={b.size * 1.45} viewBox="0 0 24 36">
                                <ellipse cx="12" cy="11" rx="9" ry="10.5" fill={b.color} fillOpacity="0.9" />
                                <ellipse cx="9" cy="7.5" rx="2.4" ry="3.5" fill="#FFFFFF" fillOpacity="0.5" />
                                <path d="M12 22 Q14 28 11 35" fill="none" stroke="#F8FAFC" strokeWidth="1.2" strokeLinecap="round" />
                              </svg>
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Glowing swaying Eid lanterns shimmer for Birthdays & Eid world */}
                      {world.slug === "birthdays" && (
                        <div
                          data-testid="eid-glowing-lanterns-overlay"
                          className="pointer-events-none absolute inset-0 overflow-hidden"
                          aria-hidden="true"
                        >
                          {EID_GLOWING_LANTERNS.map((l) => (
                            <span
                              key={l.id}
                              className="occasions-lantern-sway absolute top-0 origin-top"
                              style={{ left: l.leftPct, animationDelay: l.delay }}
                            >
                              <svg width="26" height={l.height} viewBox="0 0 28 60">
                                <line x1="14" y1="0" x2="14" y2="20" stroke="#FDE68A" strokeWidth="1.3" strokeOpacity="0.7" />
                                <polygon points="14,18 22,26 19,44 9,44 6,26" fill={l.color} fillOpacity="0.32" stroke="#FDE68A" strokeWidth="1.4" />
                                <circle cx="14" cy="33" r="4.5" fill="#FEF08A" />
                                <polygon points="9,44 19,44 14,52" fill={l.color} fillOpacity="0.8" />
                              </svg>
                            </span>
                          ))}
                        </div>
                      )}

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

                        {/* Interactive Tactile Opener Preview Card with Star Sparkle Trails for Kids/Eid */}
                        <div
                          className="relative"
                          onClick={() => {
                            if (world.slug === "kids" || world.slug === "birthdays") {
                              triggerCardSparkle(world.slug);
                            }
                          }}
                        >
                          {(world.slug === "kids" || world.slug === "birthdays") &&
                            (sparklePulseBySlug[world.slug] ?? 0) > 0 && (
                              <div
                                key={`sparkle-${world.slug}-${sparklePulseBySlug[world.slug]}`}
                                data-testid={`kids-eid-sparkle-trail-${world.slug}`}
                                className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
                                aria-hidden="true"
                              >
                                {SPARKLE_TRAIL_NODES.map((node) => (
                                  <span
                                    key={node.id}
                                    className="occasions-star-sparkle-trail absolute"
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
                          <OccasionOpenerPreviewCard
                            world={world}
                            card={world.cards[0]!}
                            compact
                            testIdPrefix="occasions-hub-opener"
                          />
                        </div>

                        {world.slug === "conferences" && (
                          <Link
                            href="/business-circle"
                            data-testid="hub-conferences-business-circle-link"
                            className="min-h-[44px] flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#D4AF37]/12 border border-[#D4AF37]/45 text-[11px] font-bold text-[#FDE68A] hover:bg-[#D4AF37]/20 transition"
                          >
                            <span className="inline-flex items-center gap-1.5 min-w-0">
                              <Building2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                              <span className="truncate">
                                {isAr
                                  ? "باقات Business Circle وAI Brand Kit للمؤسسات"
                                  : "Business Circle & AI Brand Kit for Teams"}
                              </span>
                            </span>
                            <ArrowIcon className="w-3.5 h-3.5 shrink-0" />
                          </Link>
                        )}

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
      <style jsx>{`
        @keyframes occasionsBalloonFloat {
          0%, 100% {
            transform: translateY(0px) rotate(-3deg);
          }
          50% {
            transform: translateY(-14px) rotate(4deg);
          }
        }
        @keyframes occasionsLanternSway {
          0%, 100% {
            transform: rotate(-4deg);
            filter: drop-shadow(0 0 8px rgba(251, 191, 36, 0.45));
          }
          50% {
            transform: rotate(4deg);
            filter: drop-shadow(0 0 16px rgba(253, 230, 138, 0.85));
          }
        }
        @keyframes occasionsStarSparkleTrail {
          0% {
            opacity: 0;
            transform: scale(0.4) translateY(8px) rotate(0deg);
          }
          35% {
            opacity: 1;
            transform: scale(1.25) translateY(-6px) rotate(45deg);
          }
          100% {
            opacity: 0;
            transform: scale(0.6) translateY(-22px) rotate(90deg);
          }
        }
        .occasions-balloon-float {
          animation: occasionsBalloonFloat 4.8s ease-in-out infinite;
        }
        .occasions-lantern-sway {
          animation: occasionsLanternSway 3.6s ease-in-out infinite;
        }
        .occasions-star-sparkle-trail {
          animation: occasionsStarSparkleTrail 1.15s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .occasions-balloon-float,
          .occasions-lantern-sway,
          .occasions-star-sparkle-trail {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
