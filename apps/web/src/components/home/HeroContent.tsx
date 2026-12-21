"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Building2, Crown, Film, MailOpen } from "lucide-react";
import { useDirection } from "@/providers/DirectionProvider";
import { usePrefersReducedMotion } from "@/components/motion/CinematicMotionEngine";

interface HeroContentProps {
  onOpenDemo?: () => void;
}

export const HeroContent: React.FC<HeroContentProps> = () => {
  const { locale, direction } = useDirection();
  const isAr = locale === "ar";
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;
  const reducedMotion = usePrefersReducedMotion();
  const [primaryMagnet, setPrimaryMagnet] = useState({ x: 0, y: 0 });
  const [secondaryMagnet, setSecondaryMagnet] = useState({ x: 0, y: 0 });

  const handleMagneticMove = (
    event: React.MouseEvent<HTMLButtonElement>,
    setter: React.Dispatch<React.SetStateAction<{ x: number; y: number }>>
  ) => {
    if (reducedMotion || typeof window === "undefined" || window.innerWidth < 1024) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = ((event.clientX - rect.left) / rect.width - 0.5) * 8;
    const dy = ((event.clientY - rect.top) / rect.height - 0.5) * 6;
    setter({ x: dx, y: dy });
  };

  return (
    <div
      className="relative z-10 max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-12 pt-24 pb-12 sm:pt-32 sm:pb-16 md:pt-36 md:pb-20 lg:pt-40 lg:pb-24 xl:pt-44 xl:pb-28 w-full"
      dir={direction}
    >
      <div className="max-w-xl lg:max-w-2xl xl:max-w-[660px] text-start space-y-5 sm:space-y-6">
        {/* Single Refined Trust Monogram Pill */}
        <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-[#1B1917]/80 border border-[#C9A77E]/45 text-[#E4D3C4] text-[11px] sm:text-xs font-semibold backdrop-blur-md shadow-sm foil-border-pulse">
          <Crown className="w-3.5 h-3.5 text-[#C9A77E] shrink-0" />
          <span>
            {isAr
              ? "المنصة الرائدة للفعاليات الفاخرة وإدارة الضيوف"
              : "Saudi Arabia's Premier Luxury EventTech Platform"}
          </span>
        </div>

        {/* Luxury Editorial Headline Preserving Approved Copy with Masked Reveal */}
        <h1 className="text-[32px] sm:text-5xl md:text-[52px] lg:text-[58px] xl:text-[64px] 2xl:text-[72px] font-serif font-normal tracking-tight text-[#FFFFFF] leading-[1.16] sm:leading-[1.1] select-none drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)]">
          {isAr ? (
            <>
              <span className="block overflow-hidden pb-1">
                <span className="block font-amiri font-bold text-white mb-1 sm:mb-2 hero-line-reveal-1">
                  من أول دعوة
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span className="block font-amiri font-normal text-[#EAE3D9] hero-line-reveal-2">
                  إلى تجربة استثنائية
                </span>
              </span>
            </>
          ) : (
            <>
              <span className="block overflow-hidden pb-1">
                <span className="block text-white hero-line-reveal-1">Moments Made</span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span className="block text-[#EAE3D9] hero-line-reveal-2">Unforgettable</span>
              </span>
            </>
          )}
        </h1>

        {/* Clean Supporting Subtitle */}
        <p className="text-sm sm:text-base md:text-lg xl:text-xl text-[#F5EFE6] leading-relaxed max-w-md xl:max-w-xl font-normal drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] hero-fade-desc">
          {isAr
            ? "صمّم دعوتك بالذكاء الاصطناعي، وأدر ضيوفك وتفاصيل مناسبتك بكل سهولة."
            : "The premier platform for luxury event management, smart invitations, and unforgettable guest experiences."}
        </p>

        {/* Focused 2-Button Pill Hierarchy with Magnetic + Specular Shimmer Sweep */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto pt-1">
          <Link href="/e/invailix-royal-wedding" className="inline-block w-full sm:w-auto hero-cta-primary-reveal">
            <button
              type="button"
              data-testid="hero-live-wedding-cta"
              onMouseMove={(e) => handleMagneticMove(e, setPrimaryMagnet)}
              onMouseLeave={() => setPrimaryMagnet({ x: 0, y: 0 })}
              style={
                reducedMotion
                  ? undefined
                  : {
                      transform: `translate3d(${primaryMagnet.x}px, ${primaryMagnet.y}px, 0)`,
                    }
              }
              className="luxury-glow-sweep w-full sm:w-auto whitespace-nowrap min-h-[48px] px-7 sm:px-8 py-3 rounded-full bg-gradient-to-r from-[#EFE3D0] to-[#D8C19F] hover:from-[#F8EFE2] hover:to-[#E5CFAF] text-[#17120D] font-extrabold text-sm sm:text-base shadow-[0_6px_28px_rgba(0,0,0,0.45)] hover:shadow-[0_10px_32px_rgba(213,180,144,0.35)] active:translate-y-0 transition-all duration-200 cursor-pointer flex items-center justify-center gap-2.5 group border border-[#F5E9D8]"
            >
              <MailOpen className="w-4 h-4 text-[#8C6436] shrink-0" />
              <span>{isAr ? "شاهد دعوة زفاف حية" : "View Live Wedding Invite"}</span>
              <ArrowIcon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 transition-transform duration-200 group-hover:-translate-x-1 rtl:group-hover:-translate-x-1 ltr:group-hover:translate-x-1 text-[#17120D]" />
            </button>
          </Link>

          <Link href="/signup" className="inline-block w-full sm:w-auto hero-cta-secondary-reveal">
            <button
              type="button"
              data-testid="hero-design-free-cta"
              onMouseMove={(e) => handleMagneticMove(e, setSecondaryMagnet)}
              onMouseLeave={() => setSecondaryMagnet({ x: 0, y: 0 })}
              style={
                reducedMotion
                  ? undefined
                  : {
                      transform: `translate3d(${secondaryMagnet.x}px, ${secondaryMagnet.y}px, 0)`,
                    }
              }
              className="luxury-glow-sweep w-full sm:w-auto whitespace-nowrap min-h-[48px] px-6 sm:px-7 py-3 rounded-full bg-[#0C0A09]/70 hover:bg-[#1B1917] backdrop-blur-md border border-[#EAE3D9]/45 hover:border-[#EAE3D9] text-[#FFFFFF] font-bold text-sm sm:text-base shadow-[0_4px_20px_rgba(0,0,0,0.45)] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{isAr ? "صمّم دعوتك مجاناً" : "Design Your Invite Free"}</span>
              <ArrowIcon className="w-4 h-4 text-[#D5B490] shrink-0" />
            </button>
          </Link>
        </div>

        {/* Subtle Quick Pill Links to Business Circle & Couture Reels Studio */}
        <div className="pt-1 hero-cta-secondary-reveal flex flex-wrap items-center gap-2">
          <Link
            href="/reels"
            data-testid="hero-couture-reels-pill"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#241B13]/85 hover:bg-[#312419] border border-[#DFC07A]/55 hover:border-[#FDE68A] text-xs font-bold text-[#F5DFB0] hover:text-[#FFFFFF] backdrop-blur-md transition-all group shadow"
          >
            <Film className="w-3.5 h-3.5 text-[#FDE68A] shrink-0" />
            <span>
              {isAr ? "جديد: استوديو ريلز الدعوات التفاعلية ✦" : "New: Couture Invitation Reels Studio ✦"}
            </span>
            <ArrowIcon className="w-3.5 h-3.5 text-[#FDE68A] transition-transform duration-200 group-hover:-translate-x-0.5 rtl:group-hover:-translate-x-0.5 ltr:group-hover:translate-x-0.5" />
          </Link>

          <Link
            href="/business-circle"
            data-testid="hero-business-circle-pill"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#161310]/75 hover:bg-[#221D17] border border-[#BC9368]/35 hover:border-[#E5C9A3]/75 text-xs font-semibold text-[#E8D5BC] hover:text-[#FFFFFF] backdrop-blur-md transition-all group"
          >
            <Building2 className="w-3.5 h-3.5 text-[#D5B490] shrink-0" />
            <span>
              {isAr ? "جديد: دائرة الأعمال والشركات ✦" : "New: INVAILIX Business Circle ✦"}
            </span>
            <ArrowIcon className="w-3.5 h-3.5 text-[#D5B490] transition-transform duration-200 group-hover:-translate-x-0.5 rtl:group-hover:-translate-x-0.5 ltr:group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
