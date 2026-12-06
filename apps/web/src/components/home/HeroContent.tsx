"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Play, Sparkles, CheckCircle2, Ticket, Users, Calendar, Film, QrCode } from "lucide-react";
import { useDirection } from "@/providers/DirectionProvider";
import { OCCASION_WORLDS } from "@sharrifna/shared";

interface HeroContentProps {
  onOpenDemo?: () => void;
}

export const HeroContent: React.FC<HeroContentProps> = ({ onOpenDemo }) => {
  const { locale, direction } = useDirection();
  const isAr = locale === "ar";
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  // Cycle the background preview phone softly across the 5 Dedicated Occasion Worlds
  const [worldIdx, setWorldIdx] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setWorldIdx((i) => (i + 1) % OCCASION_WORLDS.length);
    }, 3200);
    return () => clearInterval(timer);
  }, []);

  const rotatingWorld = OCCASION_WORLDS[worldIdx] || OCCASION_WORLDS[0]!;
  const rotatingCard = rotatingWorld.cards[0]!;

  return (
    <div
      className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-10 sm:pt-28 sm:pb-12 lg:pt-28 lg:pb-14 w-full"
      dir={direction}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Start Column: Headline, Copy & CTAs */}
        <div className="lg:col-span-7 text-start space-y-5 min-w-0">
          {/* Luxury Monogram Badge */}
          <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-[#1B1917]/85 border border-[#C9A77E]/40 text-[#C9A77E] text-[11px] sm:text-xs font-semibold backdrop-blur-md shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#C9A77E] shrink-0" />
            <span>
              {isAr
                ? "المنصة الرائدة للفعاليات الفاخرة وإدارة الضيوف"
                : "Saudi Arabia's Premier Luxury EventTech Platform"}
            </span>
          </div>

          {/* Luxury Serif Headline matching approved brand identity & copy */}
          <h1 className="text-[28px] xs:text-[34px] sm:text-5xl md:text-[52px] lg:text-6xl font-serif font-normal tracking-tight text-[#FFFFFF] leading-[1.18] sm:leading-[1.12] select-none drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)]">
            {isAr ? (
              <>
                <span className="block font-arabic font-bold text-white mb-1 sm:mb-2">
                  من أول دعوة
                </span>
                <span className="block font-arabic font-normal text-[#EAE3D9] italic">
                  إلى تجربة استثنائية
                </span>
              </>
            ) : (
              <>
                <span className="block text-white">Moments Made</span>
                <span className="block text-[#EAE3D9] italic">Unforgettable</span>
              </>
            )}
          </h1>

          {/* Supporting Subtitle */}
          <p className="text-sm sm:text-base lg:text-lg text-[#D4D0CD] leading-relaxed max-w-xl font-normal drop-shadow-md">
            {isAr
              ? "صمّم دعوتك بالذكاء الاصطناعي، وأدر ضيوفك وتفاصيل مناسبتك بكل سهولة."
              : "The premier platform for luxury event management, smart invitations, and unforgettable guest experiences."}
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
            <Link href="/signup" className="inline-block w-full sm:w-auto">
              <button
                type="button"
                className="w-full sm:w-auto whitespace-nowrap px-7 sm:px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#EAD8BE] to-[#C9A77E] hover:from-[#F4E8D6] hover:to-[#D5B490] text-[#0C0A09] font-bold text-sm sm:text-base shadow-[0_4px_25px_rgba(201,167,126,0.3)] hover:shadow-[0_6px_30px_rgba(201,167,126,0.45)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-200 cursor-pointer flex items-center justify-center gap-2.5 group border border-[#EAD8BE]/60"
              >
                <span>{isAr ? "خطط لمناسبتك الآن" : "Plan Your Event"}</span>
                <ArrowIcon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 transition-transform duration-200 group-hover:-translate-x-1 rtl:group-hover:-translate-x-1 ltr:group-hover:translate-x-1 text-[#0C0A09]" />
              </button>
            </Link>

            {onOpenDemo && (
              <button
                type="button"
                onClick={onOpenDemo}
                className="w-full sm:w-auto whitespace-nowrap px-6 py-3.5 rounded-xl bg-[#0C0A09]/80 hover:bg-[#1B1917] backdrop-blur-md border border-[#C9A77E]/45 hover:border-[#EAE3D9] text-[#FFFFFF] hover:text-[#EAE3D9] font-medium text-sm sm:text-base shadow-[0_4px_20px_rgba(0,0,0,0.5)] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full border border-[#C9A77E] flex items-center justify-center bg-[#C9A77E]/20 shrink-0">
                  <Play className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#EAE3D9] fill-[#EAE3D9] ms-0.5" />
                </div>
                <span>{isAr ? "تجربة تفاعلية حية" : "Interactive Demo"}</span>
              </button>
            )}

            <Link href="/e/invailix-royal-wedding" className="inline-block w-full sm:w-auto">
              <button
                type="button"
                data-testid="hero-live-wedding-cta"
                className="w-full sm:w-auto whitespace-nowrap px-5 py-3.5 rounded-xl bg-[#2A191E]/85 hover:bg-[#3A2027] backdrop-blur-md border border-rose-400/45 text-[#FFE4E6] font-bold text-sm shadow-[0_4px_20px_rgba(244,63,94,0.2)] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#FB7185] shrink-0" />
                <span>{isAr ? "مشاهدة زفاف حي مباشر" : "Live Wedding Invite"}</span>
              </button>
            </Link>
          </div>

          {/* Micro Trust Badges matching multi-channel pass delivery */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1 text-[11px] sm:text-xs text-[#D5B490]/95">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 border border-[#BC9368]/30">
              <Sparkles className="w-3 h-3 text-[#BC9368]" />
              <span>{isAr ? "ذكاء اصطناعي فوري للتصميم" : "Live AI Designer"}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 border border-[#BC9368]/30">
              <Film className="w-3 h-3 text-[#BC9368]" />
              <span>{isAr ? "توليد فيديو ريلز + بطاقات خدش" : "Video Reels + Scratch Reveal"}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 border border-[#BC9368]/30">
              <QrCode className="w-3 h-3 text-[#BC9368]" />
              <span>{isAr ? "تذاكر QR · PDF · بوابات" : "QR Passes · PDF · Gate Check-in"}</span>
            </span>
          </div>
        </div>

        {/* End Column: Dual Tilted Live Showcase Phones + Floating Notification Pills (Never overlaps hero text!) */}
        <div className="lg:col-span-5 min-w-0 flex flex-col items-center justify-center">
          <div className="relative w-full max-w-[360px] mx-auto pt-3 pb-4">
            {/* Ambient Circular Glow */}
            <div className="pointer-events-none absolute inset-4 rounded-full bg-[#BC9368]/20 blur-3xl" />

            <div className="relative flex items-center justify-center">
              {/* Background Phone: Rotating Live Invitation World Card */}
              <div className="hidden sm:flex w-[165px] h-[300px] rounded-[26px] border border-[#BC9368]/45 bg-[#12100E] p-2 shadow-2xl -rotate-6 -me-10 -translate-y-3 flex-col justify-between relative overflow-hidden">
                <img
                  src={rotatingWorld.heroImage}
                  alt={isAr ? rotatingWorld.nameAr : rotatingWorld.nameEn}
                  className="absolute inset-0 w-full h-full object-cover opacity-35 transition-opacity duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/75 to-black/35" />

                <div className="relative z-10 flex items-center justify-between px-1.5 pt-1">
                  <span
                    className="text-[8px] font-bold px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: `${rotatingWorld.accentColor}25`, color: rotatingWorld.accentColor }}
                  >
                    {isAr ? rotatingWorld.nameAr : rotatingWorld.nameEn}
                  </span>
                </div>

                <div className="relative z-10 text-center px-2 space-y-1.5 my-auto">
                  <div className="w-8 h-8 rounded-full border border-[#BC9368]/60 bg-black/60 mx-auto flex items-center justify-center">
                    <Sparkles className="w-3.5 h-3.5 text-[#D5B490]" />
                  </div>
                  <div className="text-xs font-black text-white leading-snug line-clamp-2 font-arabic">
                    {isAr ? rotatingCard.sampleTitleAr : rotatingCard.sampleTitleEn}
                  </div>
                  <div className="text-[9px] text-[#D5B490]">
                    {rotatingCard.sampleDateStr}
                  </div>
                </div>

                <div className="relative z-10 text-center pb-1">
                  <span className="inline-block px-2.5 py-1 rounded-full bg-[#BC9368] text-[#0C0A0A] text-[8px] font-black">
                    {isAr ? "افتح الدعوة التفاعلية" : "Tap to Open"}
                  </span>
                </div>
              </div>

              {/* Front Phone: Live Host Command Center Card */}
              <div className="relative z-10 w-[210px] sm:w-[205px] rounded-[28px] border-2 border-[#BC9368]/65 bg-[#151311]/95 backdrop-blur-xl p-3.5 shadow-[0_24px_60px_rgba(0,0,0,0.85)] space-y-3">
                <div className="w-12 h-1.5 rounded-full bg-white/15 mx-auto" />

                <div className="space-y-1 text-center">
                  <div className="text-[9px] uppercase tracking-widest text-[#BC9368] font-bold">
                    INVAILIX LIVE
                  </div>
                  <div className="text-xs font-black text-white font-arabic">
                    {isAr ? "زفاف فيصل & نورة" : "Faisal & Noura Gala"}
                  </div>
                </div>

                {/* Live Guest Acceptance Bar */}
                <div className="rounded-xl bg-black/50 border border-white/10 p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-[#D4D0CD]">{isAr ? "تأكيد الحضور" : "Confirmed RSVP"}</span>
                    <span className="font-black text-emerald-400">186 / 240</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-[#BC9368] to-emerald-400" />
                  </div>
                </div>

                {/* Quick Feature Tiles */}
                <div className="grid grid-cols-2 gap-1.5 text-[10px] font-bold">
                  <div className="rounded-lg bg-[#1F1B17] border border-[#BC9368]/25 p-2 flex items-center gap-1.5 text-[#E5E0DB]">
                    <Users className="w-3 h-3 text-[#BC9368]" />
                    <span>{isAr ? "الضيوف" : "Guests"}</span>
                  </div>
                  <div className="rounded-lg bg-[#1F1B17] border border-[#BC9368]/25 p-2 flex items-center gap-1.5 text-[#E5E0DB]">
                    <Calendar className="w-3 h-3 text-[#BC9368]" />
                    <span>{isAr ? "١٩ يوم" : "19 Days"}</span>
                  </div>
                  <div className="rounded-lg bg-[#1F1B17] border border-[#BC9368]/25 p-2 flex items-center gap-1.5 text-[#E5E0DB]">
                    <Film className="w-3 h-3 text-[#BC9368]" />
                    <span>{isAr ? "فيديو AI" : "AI Reel"}</span>
                  </div>
                  <div className="rounded-lg bg-[#1F1B17] border border-[#BC9368]/25 p-2 flex items-center gap-1.5 text-[#E5E0DB]">
                    <QrCode className="w-3 h-3 text-[#BC9368]" />
                    <span>{isAr ? "البوابة" : "Gate QR"}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Clean Non-Overlapping Live Activity Status Chips Below Mockup */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[10px]">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#181512]/90 border border-emerald-500/35 text-emerald-300 shadow-lg backdrop-blur">
                <CheckCircle2 className="w-3 h-3 shrink-0" />
                <span>{isAr ? "سارة أكّدت حضورها • ٢ مرافقين" : "Sarah confirmed +2 guests"}</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#181512]/90 border border-[#BC9368]/45 text-[#E4D3C4] shadow-lg backdrop-blur">
                <Ticket className="w-3 h-3 text-[#BC9368] shrink-0" />
                <span>{isAr ? "وصلت تذكرة الدخول VIP" : "VIP Pass Delivered"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
