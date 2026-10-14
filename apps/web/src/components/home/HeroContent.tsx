"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Play } from "lucide-react";
import { useDirection } from "@/providers/DirectionProvider";

interface HeroContentProps {
  onOpenDemo?: () => void;
}

export const HeroContent: React.FC<HeroContentProps> = ({ onOpenDemo }) => {
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <div
      className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 sm:pt-16 sm:pb-16 lg:pt-16 lg:pb-24 w-full flex flex-col justify-end md:justify-center min-h-[640px] sm:min-h-[680px] lg:min-h-[720px]"
      dir="ltr"
    >
      <div
        className="w-full md:w-[48%] lg:w-[44%] xl:w-[42%] max-w-lg lg:max-w-xl text-start"
        dir="rtl"
      >
        {/* Official Hero Headline (Exact Phrasing: Line 1 White, Line 2 Champagne Gold) */}
        <h1 className="text-3xl sm:text-4xl md:text-4xl lg:text-5xl xl:text-6xl font-extrabold tracking-tight text-[#FFFFFF] leading-[1.2] sm:leading-[1.18] mb-4 sm:mb-6 font-arabic select-none drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)]">
          {locale === "ar" ? (
            <>
              <span className="block overflow-hidden py-1">
                <span className="block text-[#FFFFFF] drop-shadow-sm hero-line-reveal-1">
                  من أول دعوة
                </span>
              </span>
              <span className="block overflow-hidden py-1 mt-0.5 sm:mt-1.5">
                <span className="block headline-gold-shimmer hero-line-reveal-2">
                  إلى آخر ضيف
                </span>
              </span>
            </>
          ) : (
            <>
              <span className="block overflow-hidden py-1">
                <span className="block text-[#FFFFFF] hero-line-reveal-1">
                  From the First Invite
                </span>
              </span>
              <span className="block overflow-hidden py-1 mt-0.5 sm:mt-1.5">
                <span className="block headline-gold-shimmer hero-line-reveal-2">
                  To the Last Guest
                </span>
              </span>
            </>
          )}
        </h1>

        {/* 3. Official Hero Description */}
        <p className="text-sm sm:text-base md:text-sm lg:text-base xl:text-lg text-[#D4D0CD] leading-relaxed mb-6 sm:mb-8 lg:mb-10 max-w-lg font-normal font-sans drop-shadow-md hero-fade-reveal">
          {locale === "ar"
            ? "صمّم دعوات استثنائية بالذكاء الاصطناعي، وأدر تجربة مناسبتك وضيوفك بكل سهولة."
            : "Design extraordinary AI invitations, and seamlessly orchestrate your event experience and guest journey."}
        </p>

        {/* 4. Dual Hero Action Buttons (Primary Gold Pill + Secondary Glass Play Pill) */}
        <div
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4 lg:gap-5 w-full sm:w-auto hero-fade-reveal"
          style={{ animationDelay: "0.7s" }}
        >
          {/* Primary CTA: ابدأ التصميم الآن */}
          <Link href="/events/new" className="inline-block w-full sm:w-auto">
            <button
              type="button"
              className="w-full sm:w-auto px-7 sm:px-8 py-3.5 sm:py-4 rounded-full bg-gradient-to-r from-[#BC9368] via-[#D5B490] to-[#BC9368] text-[#0C0A0A] font-bold text-sm sm:text-base lg:text-lg shadow-[0_4px_25px_rgba(188,147,104,0.4)] hover:shadow-[0_6px_35px_rgba(213,180,144,0.65)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-200 cursor-pointer flex items-center justify-center gap-2.5 sm:gap-3 group border border-[#E4D3C4]/40"
            >
              <span>{locale === "ar" ? "ابدأ التصميم الآن" : "Start Designing Now"}</span>
              <ArrowIcon className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-200 group-hover:-translate-x-1 rtl:group-hover:-translate-x-1 ltr:group-hover:translate-x-1 text-[#0C0A0A]" />
            </button>
          </Link>

          {/* Secondary CTA: مشاهدة العرض التوضيحي */}
          <button
            type="button"
            onClick={onOpenDemo}
            className="w-full sm:w-auto px-6 sm:px-7 py-3.5 sm:py-4 rounded-full bg-[#0C0A0A]/60 hover:bg-[#252322]/90 backdrop-blur-md border border-[#BC9368]/40 hover:border-[#D5B490] text-[#FFFFFF] hover:text-[#D5B490] font-semibold text-sm sm:text-base lg:text-lg shadow-[0_4px_20px_rgba(0,0,0,0.6)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-200 cursor-pointer flex items-center justify-center gap-2.5 sm:gap-3 group"
          >
            <span>{locale === "ar" ? "مشاهدة العرض التوضيحي" : "Watch Live Demo"}</span>
            <div className="w-6 h-6 rounded-full border border-[#BC9368]/70 flex items-center justify-center group-hover:border-[#D5B490] group-hover:scale-110 transition-all bg-[#BC9368]/15">
              <Play className="w-3 h-3 text-[#D5B490] fill-[#D5B490] ms-0.5" />
            </div>
          </button>
        </div>

        {/* 5. Mobile Trust Micro-Indicators */}
        <div className="flex sm:hidden items-center justify-start gap-3.5 pt-4 text-[11px] text-[#D5B490]/85 font-arabic flex-wrap">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#BC9368]" />
            {locale === "ar" ? "بطاقات ذكية" : "Smart Passes"}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#BC9368]" />
            {locale === "ar" ? "تأكيد فوري (RSVP)" : "Instant RSVP"}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#BC9368]" />
            {locale === "ar" ? "بوابات دخول آمنة" : "Secure Gates"}
          </span>
        </div>
      </div>
    </div>
  );
};
