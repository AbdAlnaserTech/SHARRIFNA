"use client";

import React, { useState, useEffect } from "react";
import { useDirection } from "@/providers/DirectionProvider";
import { Sparkles, ArrowRight, ArrowLeft, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { BrandLogo } from "../brand/BrandLogo";

export type OpenerVariant = "ROYAL_ENVELOPE" | "PALACE_DOORS";

export interface InvitationOpeningExperienceProps {
  variant?: OpenerVariant;
  recipientName?: string;
  hostsText?: string;
  headline?: string;
  eventDate?: string;
  children: React.ReactNode;
  allowVariantSwitch?: boolean;
  defaultOpened?: boolean;
  onOpen?: () => void;
  onSkip?: () => void;
}

export function InvitationOpeningExperience({
  variant: initialVariant = "ROYAL_ENVELOPE",
  recipientName,
  hostsText,
  headline,
  eventDate,
  children,
  allowVariantSwitch = true,
  defaultOpened = false,
  onOpen,
  onSkip,
}: InvitationOpeningExperienceProps) {
  const { locale, direction } = useDirection();
  const [variant, setVariant] = useState<OpenerVariant>(initialVariant);
  const [isOpening, setIsOpening] = useState(false);
  const [isOpened, setIsOpened] = useState(defaultOpened);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Check for prefers-reduced-motion
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      setReducedMotion(true);
      setIsOpened(true);
    }

    const handleChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      if (e.matches) setIsOpened(true);
    };

    mediaQuery.addEventListener?.("change", handleChange);
    return () => mediaQuery.removeEventListener?.("change", handleChange);
  }, []);

  const handleOpen = () => {
    if (isOpened || isOpening) return;
    if (reducedMotion) {
      setIsOpened(true);
      onOpen?.();
      return;
    }

    setIsOpening(true);
    // Smooth transition: allow envelope/doors animation to complete
    setTimeout(() => {
      setIsOpened(true);
      setIsOpening(false);
      onOpen?.();
    }, 1100);
  };

  const handleSkip = () => {
    setIsOpening(false);
    setIsOpened(true);
    onSkip?.();
  };

  const handleReplay = () => {
    setIsOpened(false);
    setIsOpening(false);
  };

  // If already opened, render the invitation with a subtle replay badge
  if (isOpened) {
    return (
      <div className="relative w-full transition-opacity duration-700 animate-fadeIn">
        {/* Replay Opener Bar */}
        <div className="w-full flex items-center justify-between px-4 py-2 bg-[#1B1B1B]/80 border-b border-[#BC9368]/20 backdrop-blur-sm text-xs">
          <div className="flex items-center gap-2 text-[#D5B490]">
            <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
            <span className="text-[11px] font-semibold">
              {locale === "ar" ? "دعوة إنفايليكس الملكية المعتمدة" : "INVAILIX Royal Invitation"}
            </span>
          </div>
          <button
            onClick={handleReplay}
            className="flex items-center gap-1 text-[11px] text-[#D4D0CD] hover:text-[#BC9368] transition-colors px-2 py-0.5 rounded-lg border border-[#5A5759]/40 hover:border-[#BC9368]/50"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{locale === "ar" ? "إعادة فتح الدعوة" : "Replay Opener"}</span>
          </button>
        </div>

        {children}
      </div>
    );
  }

  return (
    <div
      className="relative min-h-[580px] w-full max-w-xl mx-auto rounded-3xl overflow-hidden bg-[#0C0A0A] border border-[#BC9368]/40 shadow-[0_15px_50px_rgba(0,0,0,0.85)] flex flex-col items-center justify-between p-6 select-none"
      style={{ perspective: "1200px" }}
      dir={direction}
    >
      {/* Background Ambient Glow */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#BC9368]/15 via-transparent to-black" />

      {/* Top Floating Controls Bar */}
      <div className="w-full z-20 flex items-center justify-between">
        {allowVariantSwitch ? (
          <div className="flex items-center bg-[#1B1B1B]/90 border border-[#5A5759]/40 rounded-full p-1 text-[10px]">
            <button
              onClick={() => setVariant("ROYAL_ENVELOPE")}
              className={`px-3 py-1 rounded-full font-semibold transition-all ${
                variant === "ROYAL_ENVELOPE"
                  ? "bg-[#BC9368] text-[#0C0A0A] shadow-md"
                  : "text-[#D4D0CD] hover:text-white"
              }`}
            >
              {locale === "ar" ? "الظرف المذهب" : "Royal Envelope"}
            </button>
            <button
              onClick={() => setVariant("PALACE_DOORS")}
              className={`px-3 py-1 rounded-full font-semibold transition-all ${
                variant === "PALACE_DOORS"
                  ? "bg-[#BC9368] text-[#0C0A0A] shadow-md"
                  : "text-[#D4D0CD] hover:text-white"
              }`}
            >
              {locale === "ar" ? "بوابة القصر" : "Palace Doors"}
            </button>
          </div>
        ) : (
          <div className="text-[10px] text-[#BC9368] tracking-widest uppercase font-mono">
            INVAILIX BESPOKE EXPERIENCE
          </div>
        )}

        <button
          onClick={handleSkip}
          className="text-xs px-3.5 py-1.5 rounded-full bg-[#1B1B1B]/90 border border-[#BC9368]/40 text-[#D5B490] hover:text-white hover:border-[#BC9368] transition-all cursor-pointer font-medium shadow-sm"
        >
          {locale === "ar" ? "تخطي الافتتاحية" : "Skip Opener"}
        </button>
      </div>

      {/* Central Visual Stage */}
      <div className="w-full flex-1 flex flex-col items-center justify-center my-6 z-10">
        {variant === "ROYAL_ENVELOPE" ? (
          /* ========================================================
             VARIANT A: ROYAL GOLD ENVELOPE (الظرف الملكي المذهب)
             ======================================================== */
          <div
            onClick={handleOpen}
            className={`relative w-full max-w-[340px] aspect-[4/3] rounded-2xl bg-[#161413] border-2 border-[#BC9368]/60 shadow-[0_20px_50px_rgba(0,0,0,0.9)] cursor-pointer group transition-transform duration-500 hover:scale-[1.02] ${
              isOpening ? "animate-envelope-open" : ""
            }`}
          >
            {/* Geometric Gold Trim Borders */}
            <div className="absolute inset-2 rounded-xl border border-[#BC9368]/20 pointer-events-none" />

            {/* Envelope Flap (Top triangular fold) */}
            <div
              className={`absolute top-0 left-0 right-0 h-1/2 origin-top transition-transform duration-700 ease-in-out z-10 ${
                isOpening ? "-rotate-x-180" : "rotate-x-0"
              }`}
              style={{
                transformStyle: "preserve-3d",
                clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                background: "linear-gradient(180deg, #25221F 0%, #161413 100%)",
                borderBottom: "1px solid rgba(188,147,104,0.4)",
              }}
            />

            {/* Recipient Ribbon Header */}
            <div className="absolute top-4 inset-x-4 text-center z-0">
              <span className="text-[10px] tracking-wider text-[#BC9368] uppercase font-semibold">
                {locale === "ar" ? "دعوة حضور خاصة ومميزة" : "Official Invitation"}
              </span>
              {recipientName && (
                <h4 className="text-sm font-bold text-white mt-1 drop-shadow-sm font-arabic">
                  {recipientName}
                </h4>
              )}
            </div>

            {/* Inner Card Preview peeking out */}
            <div
              className={`absolute inset-x-4 bottom-4 top-14 rounded-xl bg-gradient-to-b from-[#211E1B] to-[#121110] border border-[#BC9368]/40 p-4 flex flex-col items-center justify-center text-center transition-all duration-700 ${
                isOpening ? "-translate-y-10 shadow-2xl" : "translate-y-0"
              }`}
            >
              <div className="w-10 h-10 rounded-full border border-[#BC9368]/50 flex items-center justify-center mb-2 bg-[#0C0A0A]">
                <BrandLogo variant="icon" width={22} height={28} />
              </div>

              <div className="text-[11px] text-[#D5B490] font-arabic line-clamp-1">
                {headline || (locale === "ar" ? "حفل زفاف مبارك وميمون" : "Bespoke Celebration")}
              </div>

              {hostsText && (
                <div className="text-[9px] text-[#D4D0CD]/75 mt-1 line-clamp-1">
                  {hostsText}
                </div>
              )}
            </div>

            {/* Wax Seal Medallion in Center */}
            <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
              <div
                className={`w-18 h-18 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-[#977351] via-[#BC9368] to-[#E4D3C4] p-1 shadow-[0_6px_25px_rgba(188,147,104,0.6)] flex items-center justify-center transition-all duration-500 ${
                  isOpening ? "scale-0 opacity-0" : "scale-100 group-hover:scale-110 animate-pulse"
                }`}
              >
                <div className="w-full h-full rounded-full bg-[#161413] border border-[#BC9368] flex flex-col items-center justify-center p-2 text-center shadow-inner">
                  <div className="w-5 h-5 rounded-full border border-[#BC9368]/60 flex items-center justify-center">
                    <Sparkles className="w-3 h-3 text-[#BC9368]" />
                  </div>
                  <span className="text-[8px] font-bold text-[#D5B490] mt-1 font-arabic">
                    {locale === "ar" ? "ختم شَرِّفْنا" : "SEAL"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ========================================================
             VARIANT B: ANDALUSIAN PALACE DOORS (بوابة القصر الأندلسية)
             ======================================================== */
          <div
            onClick={handleOpen}
            className={`relative w-full max-w-[340px] aspect-[4/5] rounded-3xl overflow-hidden bg-[#161413] border-2 border-[#BC9368]/60 shadow-[0_20px_50px_rgba(0,0,0,0.9)] cursor-pointer group transition-transform duration-500 hover:scale-[1.02]`}
            style={{ perspective: "1000px" }}
          >
            {/* Background Inner Room preview */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#1E1B18] to-[#0A0A0A] flex flex-col items-center justify-center p-6 text-center">
              <div className="w-12 h-12 rounded-full border border-[#BC9368] flex items-center justify-center mb-3 bg-[#0C0A0A]/80 shadow-lg">
                <BrandLogo variant="icon" width={26} height={32} />
              </div>
              <h3 className="text-base font-bold text-white font-arabic">
                {headline || (locale === "ar" ? "أهلاً ومرحباً بكم" : "Welcome to the Celebration")}
              </h3>
              <p className="text-xs text-[#D5B490] mt-1">
                {locale === "ar" ? "شرفتمونا بحضوركم الكريم" : "Honored by your gracious presence"}
              </p>
            </div>

            {/* Left Door Leaf */}
            <div
              className={`absolute top-0 bottom-0 left-0 w-1/2 origin-left bg-gradient-to-r from-[#2A2622] to-[#1B1917] border-r border-[#BC9368]/60 z-10 transition-transform duration-900 ease-out p-3 flex flex-col justify-between ${
                isOpening ? "-rotate-y-85 opacity-30" : "rotate-y-0"
              }`}
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* Islamic Arched Filigree Graphic */}
              <div className="w-full h-full rounded-tl-2xl border border-[#BC9368]/30 p-2 flex flex-col justify-center items-end relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_right,_var(--tw-gradient-stops))] from-[#BC9368]/15 via-transparent to-transparent pointer-events-none" />
                {/* Left Door Ring Handle */}
                <div className="w-6 h-10 rounded-full border-2 border-[#BC9368] shadow-md my-auto mr-0.5 bg-[#0C0A0A] flex items-center justify-center">
                  <div className="w-2 h-4 rounded-full bg-[#BC9368]/60" />
                </div>
              </div>
            </div>

            {/* Right Door Leaf */}
            <div
              className={`absolute top-0 bottom-0 right-0 w-1/2 origin-right bg-gradient-to-l from-[#2A2622] to-[#1B1917] border-l border-[#BC9368]/60 z-10 transition-transform duration-900 ease-out p-3 flex flex-col justify-between ${
                isOpening ? "rotate-y-85 opacity-30" : "rotate-y-0"
              }`}
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* Islamic Arched Filigree Graphic */}
              <div className="w-full h-full rounded-tr-2xl border border-[#BC9368]/30 p-2 flex flex-col justify-center items-start relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_left,_var(--tw-gradient-stops))] from-[#BC9368]/15 via-transparent to-transparent pointer-events-none" />
                {/* Right Door Ring Handle */}
                <div className="w-6 h-10 rounded-full border-2 border-[#BC9368] shadow-md my-auto ml-0.5 bg-[#0C0A0A] flex items-center justify-center">
                  <div className="w-2 h-4 rounded-full bg-[#BC9368]/60" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Prompt with Pulsing Gold Button */}
        <div className="text-center space-y-2 mt-5">
          <button
            onClick={handleOpen}
            disabled={isOpening}
            className="group relative inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#BC9368] via-[#D5B490] to-[#977351] text-[#0C0A0A] font-bold text-xs sm:text-sm shadow-[0_4px_25px_rgba(188,147,104,0.45)] hover:shadow-[0_6px_30px_rgba(188,147,104,0.7)] transition-all transform hover:-translate-y-0.5 cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4 text-[#0C0A0A]" />
            <span>
              {isOpening
                ? locale === "ar"
                  ? "جارٍ فتح الدعوة..."
                  : "Opening invitation..."
                : variant === "ROYAL_ENVELOPE"
                ? locale === "ar"
                  ? "اضغط لفض الختم وفتح الدعوة"
                  : "Tap to unseal invitation"
                : locale === "ar"
                ? "اضغط لفتح البوابة الملكية"
                : "Tap to open palace doors"}
            </span>
          </button>

          <p className="text-[11px] text-[#D4D0CD]/60 font-arabic">
            {locale === "ar"
              ? "تجربة تفاعلية مصممة لإبهار ضيوفك من اللحظة الأولى"
              : "An immersive opening crafted to enchant your guests"}
          </p>
        </div>
      </div>

      {/* Footer Branding */}
      <div className="w-full flex items-center justify-center gap-2 z-10 pt-2 border-t border-[#5A5759]/20 text-[10px] text-[#5A5759]">
        <span>INVAILIX LUXURY INVITATION SYSTEM</span>
        <span>•</span>
        <span>{locale === "ar" ? "مدعوم بالذكاء الاصطناعي" : "AI Powered"}</span>
      </div>
    </div>
  );
}
