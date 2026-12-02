"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Sparkles,
  QrCode,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  MessageCircle,
  MailOpen,
  Smartphone,
  ShieldCheck,
  Building2,
  Heart,
} from "lucide-react";
import { useDirection } from "@/providers/DirectionProvider";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { InvitationOpeningExperience } from "@/components/invitation/InvitationOpeningExperience";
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
  const isAr = locale === "ar";
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [activeTab, setActiveTab] = useState<"whatsapp" | "card" | "pass">("whatsapp");
  const [guestMode, setGuestMode] = useState<"personal" | "corporate">("personal");
  const [guestName, setGuestName] = useState<string>(isAr ? "نورة السبيعي" : "Noura Al-Subaie");

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const displayName = guestName.trim() || (isAr ? "ضيفنا الكريم" : "Honored Guest");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn overflow-y-auto"
      dir={direction}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl rounded-3xl bg-[#181614] border border-[#BC9368]/45 shadow-[0_25px_70px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col my-auto max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-[#100E0D] shrink-0">
          <div className="flex items-center gap-3">
            <BrandLogo variant="icon" width={26} height={32} />
            <div>
              <h3 className="text-sm sm:text-base font-black text-white">
                {isAr ? "التجربة التفاعلية الحية لـ INVAILIX" : "INVAILIX Live Interactive Experience"}
              </h3>
              <p className="text-[11px] text-[#D5B490]">
                {isAr
                  ? "جرّب رحلة الضيف كاملة: رسالة واتساب مخصصة ← فتح الدعوة وخدش الموعد ← تذكرة QR"
                  : "Test the complete guest journey: Named WhatsApp preview -> Interactive Opener -> QR Pass"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#252322] border border-white/15 flex items-center justify-center text-[#D4D0CD] hover:text-white hover:border-[#BC9368] transition cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Stage Pills */}
        <div className="px-5 pt-4 flex flex-wrap gap-2 bg-[#141210] border-b border-white/10 pb-3 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("whatsapp")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === "whatsapp"
                ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                : "bg-[#1F1C19] text-[#D4D0CD] border border-white/10 hover:text-white"
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>{isAr ? "١. رسالة واتساب المخصصة" : "1. Named WhatsApp Preview"}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("card")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === "card"
                ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                : "bg-[#1F1C19] text-[#D4D0CD] border border-white/10 hover:text-white"
            }`}
          >
            <MailOpen className="w-3.5 h-3.5" />
            <span>{isAr ? "٢. فتح الدعوة وخدش الموعد" : "2. Interactive Opener & Scratch"}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("pass")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === "pass"
                ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                : "bg-[#1F1C19] text-[#D4D0CD] border border-white/10 hover:text-white"
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>{isAr ? "٣. تذكرة QR ومحفظة الدخول" : "3. QR Pass & Wallet Ready"}</span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5">
          {activeTab === "whatsapp" && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <div className="md:col-span-6 space-y-4">
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-[#D5B490]">
                    {isAr ? "نوع المناسبة للمعاينة:" : "Occasion Mode:"}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setGuestMode("personal")}
                      className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer transition ${
                        guestMode === "personal"
                          ? "bg-[#BC9368]/15 border-[#BC9368] text-white"
                          : "bg-[#1F1C19] border-white/10 text-[#D4D0CD]"
                      }`}
                    >
                      <Heart className="w-4 h-4 text-[#BC9368]" />
                      <span>{isAr ? "دعوة خاصة / زفاف" : "Private / Wedding"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setGuestMode("corporate")}
                      className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer transition ${
                        guestMode === "corporate"
                          ? "bg-[#BC9368]/15 border-[#BC9368] text-white"
                          : "bg-[#1F1C19] border-white/10 text-[#D4D0CD]"
                      }`}
                    >
                      <Building2 className="w-4 h-4 text-[#BC9368]" />
                      <span>{isAr ? "دعوة شركات ومؤتمرات" : "Corporate Summit"}</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="demo-guest-name" className="block text-xs font-bold text-[#D5B490]">
                    {isAr ? "جرّب كتابة اسمك أو اسم أي ضيف:" : "Type any guest name to personalize live:"}
                  </label>
                  <input
                    id="demo-guest-name"
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={isAr ? "أدخل اسم الضيف..." : "Enter guest name..."}
                    className="w-full rounded-xl border border-[#BC9368]/40 bg-[#0E0D0C] px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#BC9368]"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab("card")}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A] text-xs sm:text-sm font-black shadow-lg hover:brightness-105 cursor-pointer"
                >
                  <span>{isAr ? `افتح بطاقة "${displayName}" التفاعلية ←` : `Open Live Card for "${displayName}"`}</span>
                </button>
              </div>

              {/* Realistic WhatsApp Business Preview Bubble */}
              <div className="md:col-span-6 rounded-2xl border border-emerald-500/30 bg-[#0B141A] p-4 space-y-3 shadow-xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-2 text-xs text-emerald-300 font-bold">
                  <span className="flex items-center gap-1.5">
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp Business VIP Preview</span>
                  </span>
                  <span className="text-[10px] text-[#8696A0]">✓✓</span>
                </div>

                <div className="rounded-xl bg-[#005C4B] p-3.5 text-xs sm:text-sm text-white space-y-2 leading-relaxed shadow">
                  <div className="font-black text-[#FDE68A]">
                    {guestMode === "corporate"
                      ? isAr
                        ? `سعادة / ${displayName} المحترم`
                        : `Dear ${displayName},`
                      : isAr
                      ? `مرحباً بضيفنا الكريم / ${displayName} ✨`
                      : `Warmest Greetings / ${displayName} ✨`}
                  </div>
                  <p>
                    {guestMode === "corporate"
                      ? isAr
                        ? "يتشرف فريق قمة إنفايليكس بدعوتكم لحضور الملتقى التنفيذي السنوي. يمكنكم فتح دعوتكم التفاعلية واستلام تذكرة الدخول VIP عبر الرابط:"
                        : "You are cordially invited to the Annual Executive Forum. Open your bespoke invite & VIP QR pass below:"
                      : isAr
                      ? "بأجمل مشاعر البهجة يسرّنا دعوتكم لحضور ليلة العمر ومشاركتنا الفرحة! اضغط الرابط لاستعراض الفيديو وكشف الموعد وتأكيد الحضور:"
                      : "With heartfelt joy, we invite you to share our magical celebration! Tap below for the animated video invite & RSVP:"}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("card")}
                    className="w-full text-start px-3 py-2 rounded-lg bg-black/25 text-sky-300 underline font-mono text-[11px] cursor-pointer hover:bg-black/40"
                  >
                    https://invailix.com/e/royal-gala/invite/{guestName ? "vip-personalized" : "demo"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "card" && (
            <InvitationOpeningExperience
              variant="SILK_CURTAINS"
              particleMood="GOLD_DUST"
              recipientName={displayName}
              coupleNames={guestMode === "corporate" ? "قمة إنفايليكس للابتكار" : "زفاف ليلى & عمر"}
              hostsText={guestMode === "corporate" ? "مجلس الإدارة التنفيذي" : "عائلتا آل فهد وآل منصور"}
              eventDate="2026-12-25T20:00:00Z"
              showScratchDateReveal={true}
            >
              <div className="p-6 text-center space-y-3 bg-gradient-to-b from-[#231B14] to-[#0E0D0C]">
                <div className="text-xs font-bold text-[#BC9368]">
                  {isAr ? `دعوة خاصة باسم: ${displayName}` : `Exclusively For: ${displayName}`}
                </div>
                <h4 className="text-2xl font-black text-white">
                  {guestMode === "corporate" ? "INVAILIX Executive Summit" : "زفاف ليلى & عمر"}
                </h4>
                <p className="text-xs sm:text-sm text-[#E5E0DB] max-w-md mx-auto">
                  {guestMode === "corporate"
                    ? "مركز الملك عبدالله المالي — القاعة الرئيسية | الساعة ٧:٠٠ مساءً"
                    : "قاعة الخزامى الملكية — الرياض | الساعة ٨:٠٠ مساءً"}
                </p>
              </div>
            </InvitationOpeningExperience>
          )}

          {activeTab === "pass" && (
            <div className="max-w-md mx-auto rounded-3xl border-2 border-[#BC9368]/60 bg-gradient-to-b from-[#231B14] to-[#0E0D0C] p-6 text-center space-y-4 shadow-2xl">
              <div className="flex items-center justify-between text-[11px] text-[#D5B490] font-bold">
                <span>VIP ADMISSION PASS</span>
                <span className="text-emerald-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>SHA-256 Verified</span>
                </span>
              </div>

              <div className="space-y-1">
                <div className="text-xs text-[#A8A29E]">{isAr ? "صاحب التذكرة" : "Guest Holder"}</div>
                <div className="text-xl font-black text-white">{displayName}</div>
                <div className="text-xs font-semibold text-[#BC9368]">
                  {isAr ? "بوابة كبار الشخصيات (Gate A) • طاولة ٤" : "VIP Gate A • Table 4"}
                </div>
              </div>

              {/* Clean Vector QR Matrix Preview */}
              <div className="w-40 h-40 mx-auto rounded-2xl bg-white p-3 flex items-center justify-center shadow-lg">
                <QrCode className="w-32 h-32 text-[#0C0A0A]" />
              </div>

              {/* Multi-Format Pass Delivery Formats */}
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-[11px] font-bold">
                <span className="px-3 py-1 rounded-full bg-black/50 border border-white/15 text-white">
                  PDF Ready
                </span>
                <span className="px-3 py-1 rounded-full bg-black/50 border border-white/15 text-white">
                  HD Image
                </span>
                <span className="px-3 py-1 rounded-full bg-black/50 border border-white/15 text-white">
                  Apple Wallet Ready
                </span>
                <span className="px-3 py-1 rounded-full bg-black/50 border border-white/15 text-white">
                  Google Wallet Ready
                </span>
              </div>

              <div className="text-[11px] text-emerald-400 flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isAr ? "تحضير فوري في أقل من ٢٥٠ مللي ثانية عند البوابة" : "Sub-250ms instant gate verification"}</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer Action */}
        <div className="px-5 py-4 border-t border-white/10 bg-[#100E0D] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <span className="text-[11px] text-[#A8A29E] flex items-center gap-1.5">
            <Smartphone className="w-3.5 h-3.5 text-[#BC9368]" />
            <span>{isAr ? "يعمل بكفاءة تامة على جميع الجوالات والتابلت" : "Seamless across iOS, Android & Desktop"}</span>
          </span>
          <Link href="/events/new" onClick={onClose}>
            <button
              type="button"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A] font-black text-xs hover:brightness-105 cursor-pointer flex items-center gap-1.5"
            >
              <span>{isAr ? "ابدأ إنشاء مناسبتك الحقيقية الآن" : "Create Your Real Event Now"}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
};
