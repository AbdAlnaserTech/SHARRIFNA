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
      className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 sm:pt-32 sm:pb-16 lg:pt-44 lg:pb-32 w-full flex flex-col justify-center min-h-[560px] sm:min-h-[600px] lg:min-h-[700px]"
      dir={direction}
    >
      <div className="w-full md:w-[75%] lg:w-[52%] xl:w-[48%] max-w-2xl text-start">
        {/* Luxury Serif Headline matching website_preview.jpg */}
        <h1 className="text-[clamp(2rem,8vw,2.5rem)] sm:text-5xl md:text-6xl lg:text-7xl font-serif font-normal tracking-tight text-[#FFFFFF] leading-[1.3] sm:leading-[1.2] lg:leading-[1.12] mb-6 select-none drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)]">
          {locale === "ar" ? (
            <>
              <span className="block font-arabic font-bold text-white mb-1">
                لحظات تُخلّد،
              </span>
              <span className="block font-arabic font-normal text-[#EAE3D9] italic">
                ومناسبات لا تُنسى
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
        <p className="text-base sm:text-lg lg:text-xl text-[#F2EEE9] leading-relaxed mb-6 sm:mb-8 lg:mb-10 max-w-xl font-normal drop-shadow-md">
          {locale === "ar"
            ? "المنصة الرائدة في المملكة لإدارة الفعاليات الفاخرة، الدعوات الذكية، وتجارب الضيوف الاستثنائية."
            : "The premier platform for luxury event management, smart invitations, and unforgettable guest experiences."}
        </p>

        {/* Primary CTA Button matching website_preview.jpg */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
          {/* Plan Your Event → */}
          <Link href="/signup" className="inline-block w-full sm:w-auto">
            <button
              type="button"
              className="w-full sm:w-auto px-8 sm:px-10 py-4 rounded-xl bg-[#EAE3D9] hover:bg-white text-[#1B1917] font-semibold text-base sm:text-lg shadow-[0_4px_30px_rgba(234,227,217,0.35)] hover:shadow-[0_6px_40px_rgba(255,255,255,0.5)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-200 cursor-pointer flex items-center justify-center gap-3 group border border-white/60"
            >
              <span>{locale === "ar" ? "خطط لمناسبتك الآن" : "Plan Your Event"}</span>
              <ArrowIcon className="w-5 h-5 transition-transform duration-200 group-hover:-translate-x-1.5 rtl:group-hover:-translate-x-1.5 ltr:group-hover:translate-x-1.5 text-[#1B1917]" />
            </button>
          </Link>

          {/* Secondary CTA: Live Interactive Demo */}
          {onOpenDemo && (
            <button
              type="button"
              onClick={onOpenDemo}
              className="w-full sm:w-auto px-6 py-4 rounded-xl bg-[#0C0A09]/70 hover:bg-[#1B1917] backdrop-blur-md border border-[#C9A77E]/40 hover:border-[#EAE3D9] text-[#FFFFFF] hover:text-[#EAE3D9] font-medium text-base shadow-[0_4px_20px_rgba(0,0,0,0.5)] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <div className="w-6 h-6 rounded-full border border-[#C9A77E] flex items-center justify-center bg-[#C9A77E]/20">
                <Play className="w-3 h-3 text-[#EAE3D9] fill-[#EAE3D9] ms-0.5" />
              </div>
              <span>{locale === "ar" ? "تجربة تفاعلية حية" : "Interactive Demo"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
