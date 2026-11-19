"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Play, Sparkles } from "lucide-react";
import { useDirection } from "@/providers/DirectionProvider";

interface HeroContentProps {
  onOpenDemo?: () => void;
}

export const HeroContent: React.FC<HeroContentProps> = ({ onOpenDemo }) => {
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <div
      className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-14 sm:pt-32 sm:pb-20 lg:pt-40 lg:pb-28 w-full flex flex-col justify-center min-h-[520px] sm:min-h-[600px] lg:min-h-[680px]"
      dir={direction}
    >
      <div className="w-full md:w-[64%] lg:w-[54%] xl:w-[48%] max-w-2xl text-start">
        {/* Luxury Monogram Badge */}
        <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-[#1B1917]/85 border border-[#C9A77E]/40 text-[#C9A77E] text-[11px] sm:text-xs font-semibold mb-4 sm:mb-6 backdrop-blur-md shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-[#C9A77E] shrink-0" />
          <span>
            {locale === "ar"
              ? "المنصة الرائدة للفعاليات الفاخرة وإدارة الضيوف"
              : "Saudi Arabia's Premier Luxury EventTech Platform"}
          </span>
        </div>

        {/* Luxury Serif Headline matching approved brand identity & copy */}
        <h1 className="text-[28px] xs:text-[34px] sm:text-5xl md:text-6xl lg:text-7xl font-serif font-normal tracking-tight text-[#FFFFFF] leading-[1.18] sm:leading-[1.12] mb-4 sm:mb-6 select-none drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)]">
          {locale === "ar" ? (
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
              <span className="block text-white">
                Moments Made
              </span>
              <span className="block text-[#EAE3D9] italic">
                Unforgettable
              </span>
            </>
          )}
        </h1>

        {/* Supporting Subtitle */}
        <p className="text-sm sm:text-base lg:text-lg text-[#D4D0CD] leading-relaxed mb-6 sm:mb-8 max-w-xl font-normal drop-shadow-md">
          {locale === "ar"
            ? "صمّم دعوتك بالذكاء الاصطناعي، وأدر ضيوفك وتفاصيل مناسبتك بكل سهولة."
            : "The premier platform for luxury event management, smart invitations, and unforgettable guest experiences."}
        </p>

        {/* CTA Buttons: Clear Hierarchy for Mobile & Tablet */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
          {/* Primary CTA: Plan Your Event → */}
          <Link href="/signup" className="inline-block w-full sm:w-auto">
            <button
              type="button"
              className="w-full sm:w-auto px-7 sm:px-9 py-3.5 sm:py-4 rounded-xl bg-[#EAE3D9] hover:bg-white text-[#1B1917] font-bold text-sm sm:text-base shadow-[0_4px_25px_rgba(234,227,217,0.35)] hover:shadow-[0_6px_35px_rgba(255,255,255,0.5)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-200 cursor-pointer flex items-center justify-center gap-2.5 group border border-white/60"
            >
              <span>{locale === "ar" ? "خطط لمناسبتك الآن" : "Plan Your Event"}</span>
              <ArrowIcon className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-200 group-hover:-translate-x-1.5 rtl:group-hover:-translate-x-1.5 ltr:group-hover:translate-x-1.5 text-[#1B1917]" />
            </button>
          </Link>

          {/* Secondary CTA: Live Interactive Demo */}
          {onOpenDemo && (
            <button
              type="button"
              onClick={onOpenDemo}
              className="w-full sm:w-auto px-5 sm:px-6 py-3.5 sm:py-4 rounded-xl bg-[#0C0A09]/75 hover:bg-[#1B1917] backdrop-blur-md border border-[#C9A77E]/40 hover:border-[#EAE3D9] text-[#FFFFFF] hover:text-[#EAE3D9] font-medium text-sm sm:text-base shadow-[0_4px_20px_rgba(0,0,0,0.5)] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full border border-[#C9A77E] flex items-center justify-center bg-[#C9A77E]/20">
                <Play className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#EAE3D9] fill-[#EAE3D9] ms-0.5" />
              </div>
              <span>{locale === "ar" ? "تجربة تفاعلية حية" : "Interactive Demo"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
