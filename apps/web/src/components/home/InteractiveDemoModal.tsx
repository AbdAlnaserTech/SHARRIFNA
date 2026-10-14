"use client";

import React, { useState, useEffect } from "react";
import { X, Sparkles, Users, QrCode, BarChart3, CheckCircle2, ArrowLeft, ArrowRight } from "lucide-react";
import { useDirection } from "@/providers/DirectionProvider";
import { BrandLogo } from "@/components/brand/BrandLogo";
import Link from "next/link";

interface InteractiveDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InteractiveDemoModal: React.FC<InteractiveDemoModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;
  const [activeStep, setActiveStep] = useState<number>(0);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    // Lock body scroll
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const demoSteps = [
    {
      titleAr: "١. الصياغة والتصميم بالذكاء الاصطناعي",
      titleEn: "1. AI Phrasing & Creative Studio",
      descAr: "صياغة أبيات شعرية راقية وعبارات ترحيبية تتناسب مع مكانة ضيوفك.",
      descEn: "Generate poetic phrasing and luxury layouts aligned with guest distinction.",
      preview: (
        <div className="p-6 rounded-2xl bg-[#1B1B1B] border border-[#BC9368]/30 space-y-4 text-start">
          <div className="flex items-center justify-between border-b border-[#5A5759]/30 pb-3">
            <span className="text-xs text-[#D5B490] font-semibold">بوابة الذكاء الاصطناعي (Gemini 2.5 Flash)</span>
            <span className="text-[11px] px-2 py-0.5 rounded bg-[#BC9368]/20 text-[#D5B490]">صياغة ملكية</span>
          </div>
          <div className="p-4 rounded-xl bg-[#252322] border border-[#BC9368]/20 text-sm text-[#FFFFFF] font-arabic leading-relaxed">
            «شَرِّفونا بحضوركم يكتمل سرورنا، وفي ليلة البهجة والفخامة نلتقي بكم لنحتفل سوياً بأجمل اللحظات»
          </div>
          <div className="flex items-center gap-2 text-xs text-[#D4D0CD]">
            <CheckCircle2 className="w-4 h-4 text-[#BC9368]" />
            <span>تم التحقق من سلامة النص وملاءمته لبروتوكول الضيافة السعودي.</span>
          </div>
        </div>
      ),
    },
    {
      titleAr: "٢. إدارة الضيوف والتأكيدات اللحظية",
      titleEn: "2. Guest List & Instant RSVP",
      descAr: "روابط دعوة مشفرة لكل ضيف مع تتبع حي ومباشر للموافقات والاعتذارات والمرافقين.",
      descEn: "Encrypted invite tokens with live attendee metrics and companion limits.",
      preview: (
        <div className="p-6 rounded-2xl bg-[#1B1B1B] border border-[#BC9368]/30 space-y-4 text-start">
          <div className="flex items-center justify-between border-b border-[#5A5759]/30 pb-3">
            <span className="text-xs text-[#D5B490] font-semibold">تأكيدات الحضور (Live RSVP)</span>
            <span className="text-xs font-bold text-[#FFFFFF]">94% نسبة التأكيد</span>
          </div>
          <div className="space-y-2">
            {[
              { name: "صاحب السمو الملكي الأمير سلطان", status: "مؤكد", companions: "+2", time: "منذ 5 دقائق" },
              { name: "معالي المهندس خالد الفالح", status: "مؤكد", companions: "+1", time: "منذ 18 دقيقة" },
              { name: "سعادة الدكتور عبد الرحمن الشهري", status: "معتذر", companions: "-", time: "منذ ساعة" },
            ].map((g, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-[#252322] text-xs">
                <span className="text-[#FFFFFF] font-bold">{g.name}</span>
                <div className="flex items-center gap-3">
                  <span className="text-[#D4D0CD]">{g.companions}</span>
                  <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${g.status === "مؤكد" ? "bg-emerald-900/40 text-emerald-300 border border-emerald-500/30" : "bg-red-900/40 text-red-300 border border-red-500/30"}`}>
                    {g.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      titleAr: "٣. بوابات الدخول السريع (QR Check-in)",
      titleEn: "3. Fast Gate Check-in & Passes",
      descAr: "فحص فوري خلال أقل من 250ms عند بوابات القاعة لمنع تكرار الدخول وضمان الانسيابية.",
      descEn: "Sub-250ms cryptographic QR validation at venue gates with duplicate prevention.",
      preview: (
        <div className="p-6 rounded-2xl bg-[#1B1B1B] border border-[#BC9368]/30 space-y-4 text-start">
          <div className="flex items-center justify-between border-b border-[#5A5759]/30 pb-3">
            <span className="text-xs text-[#D5B490] font-semibold">بوابة الدخول الرئيسية (Gate A)</span>
            <span className="text-xs font-bold text-emerald-400">● ماسح متصل ومباشر</span>
          </div>
          <div className="p-4 rounded-xl bg-[#252322] border border-emerald-500/40 flex items-center justify-between">
            <div className="text-start">
              <span className="text-[11px] text-emerald-400 font-bold block">✓ مصرح بالدخول (VALID)</span>
              <span className="text-sm font-bold text-[#FFFFFF] mt-0.5 block">م. ناصر حسون — VIP Guest</span>
              <span className="text-xs text-[#D4D0CD] block mt-0.5">طاولة رقم 4 (جناح كبار الشخصيات)</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-[#1B1B1B] border border-emerald-500/50 flex items-center justify-center">
              <QrCode className="w-7 h-7 text-emerald-400" />
            </div>
          </div>
        </div>
      ),
    },
  ];

  const currentStep = demoSteps[activeStep] ?? demoSteps[0]!;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0C0A0A]/85 backdrop-blur-lg animate-fadeIn"
    >
      <div className="relative w-full max-w-2xl rounded-3xl bg-[#1B1B1B] border border-[#BC9368]/40 shadow-[0_20px_70px_rgba(0,0,0,0.9)] overflow-hidden">
        {/* Header Bar */}
        <div className="px-6 py-4 bg-[#0C0A0A] border-b border-[#5A5759]/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandLogo variant="icon" width={24} height={32} />
            <h2 id="demo-modal-title" className="text-sm font-bold text-[#FFFFFF] font-arabic">
              {locale === "ar" ? "شَرِّفنا — العرض التوضيحي للمنصة" : "SHARRIFNA Interactive Tour"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-[#5A5759]/40 flex items-center justify-center text-[#D4D0CD] hover:text-[#FFFFFF] hover:border-[#BC9368] transition-all cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Selector Tabs */}
        <div className="px-6 pt-5 flex items-center gap-2 border-b border-[#5A5759]/20 pb-4 overflow-x-auto">
          {demoSteps.map((step, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveStep(idx)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeStep === idx
                  ? "bg-[#BC9368] text-[#0C0A0A] shadow-[0_2px_12px_rgba(188,147,104,0.3)]"
                  : "bg-[#252322] text-[#D4D0CD] hover:text-[#FFFFFF] border border-[#5A5759]/30"
              }`}
            >
              {locale === "ar" ? step.titleAr : step.titleEn}
            </button>
          ))}
        </div>

        {/* Step Content */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="text-start">
            <h3 className="text-lg sm:text-xl font-bold text-[#FFFFFF] mb-1 font-arabic">
              {locale === "ar" ? currentStep.titleAr : currentStep.titleEn}
            </h3>
            <p className="text-xs sm:text-sm text-[#D4D0CD]">
              {locale === "ar" ? currentStep.descAr : currentStep.descEn}
            </p>
          </div>

          {/* Interactive Step Preview */}
          {currentStep.preview}

          {/* Modal Footer Controls */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#5A5759]/20">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                disabled={activeStep === 0}
                onClick={() => setActiveStep((prev) => Math.max(0, prev - 1))}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#252322] text-[#D4D0CD] hover:text-[#FFFFFF] disabled:opacity-30 disabled:cursor-not-allowed border border-[#5A5759]/30 transition-all cursor-pointer"
              >
                {locale === "ar" ? "السابق" : "Previous"}
              </button>
              <button
                type="button"
                disabled={activeStep === demoSteps.length - 1}
                onClick={() => setActiveStep((prev) => Math.min(demoSteps.length - 1, prev + 1))}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#252322] text-[#D4D0CD] hover:text-[#FFFFFF] disabled:opacity-30 disabled:cursor-not-allowed border border-[#5A5759]/30 transition-all cursor-pointer"
              >
                {locale === "ar" ? "التالي" : "Next"}
              </button>
            </div>

            <Link href="/events/new" onClick={onClose} className="w-full sm:w-auto">
              <button
                type="button"
                className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A] font-bold text-xs shadow-[0_2px_15px_rgba(188,147,104,0.4)] hover:shadow-[0_4px_20px_rgba(188,147,104,0.6)] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>{locale === "ar" ? "ابدأ التصميم الآن" : "Start Designing Now"}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
