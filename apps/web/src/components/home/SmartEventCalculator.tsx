"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { DEFAULT_PLANS, ENTITLEMENT_KEYS } from "@sharrifna/shared";
import {
  Calculator,
  Users,
  Sparkles,
  Check,
  ArrowLeft,
  ArrowRight,
  Film,
  QrCode,
  MessageSquare,
} from "lucide-react";

const GUEST_TIERS = [50, 100, 150, 250, 400, 800, 1200];

export function SmartEventCalculator() {
  const { locale, direction } = useDirection();
  const isAr = locale === "ar";
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [guestCount, setGuestCount] = useState<number>(150);
  const [needVideoReel, setNeedVideoReel] = useState<boolean>(true);
  const [needWhatsApp, setNeedWhatsApp] = useState<boolean>(true);
  const [needGateQr, setNeedGateQr] = useState<boolean>(false);

  const recommendedPlan = useMemo(() => {
    const b2cPlans = DEFAULT_PLANS.filter((p) => p.audienceType === "B2C");
    const matched = b2cPlans.find((plan) => {
      const cap = Number(plan.entitlements[ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT]?.value ?? 0);
      const hasWa = Boolean(plan.entitlements[ENTITLEMENT_KEYS.WHATSAPP_MESSAGING]?.value);
      const hasPremium = Boolean(plan.entitlements[ENTITLEMENT_KEYS.PREMIUM_TEMPLATES]?.value);
      const hasTicketsOrExport = Boolean(plan.entitlements[ENTITLEMENT_KEYS.EXPORT_REPORTS]?.value);

      if (cap < guestCount) return false;
      if (needWhatsApp && !hasWa) return false;
      if (needVideoReel && !hasPremium) return false;
      if (needGateQr && plan.code !== "B2C_PRO" && plan.code !== "B2C_LUXURY" && !hasTicketsOrExport) return false;
      return true;
    });

    return matched ?? b2cPlans[b2cPlans.length - 1] ?? DEFAULT_PLANS[2]!;
  }, [guestCount, needVideoReel, needWhatsApp, needGateQr]);

  const priceSar = Math.round((recommendedPlan.priceMinor || 0) / 100);
  const maxGuests = Number(recommendedPlan.entitlements[ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT]?.value ?? 150);
  const aiCredits = Number(recommendedPlan.entitlements[ENTITLEMENT_KEYS.AI_CREDITS_INCLUDED]?.value ?? 20);

  const stepGuests = (delta: number) => {
    const idx = GUEST_TIERS.indexOf(guestCount);
    if (idx === -1) {
      setGuestCount(150);
      return;
    }
    const nextIdx = Math.max(0, Math.min(GUEST_TIERS.length - 1, idx + delta));
    setGuestCount(GUEST_TIERS[nextIdx] ?? 150);
  };

  return (
    <section
      id="event-calculator"
      className="py-14 sm:py-18 bg-[#12100E] border-y border-[#BC9368]/20 overflow-hidden"
      dir={direction}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Interactive Configurator Controls */}
          <div className="lg:col-span-7 space-y-6 min-w-0">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#BC9368]/15 border border-[#BC9368]/40 text-xs font-bold text-[#D5B490]">
                <Calculator className="w-3.5 h-3.5 text-[#BC9368]" />
                <span>{isAr ? "حاسبة الباقة والميزانية الذكية" : "Smart Package & Guest Estimator"}</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                {isAr
                  ? "محتار أي باقة تناسب عدد ضيوفك؟ احسبها في ٣ ثوانٍ"
                  : "Not sure which plan fits your guest list? Match it in 3 seconds"}
              </h2>
              <p className="text-xs sm:text-sm text-[#D4D0CD]/80">
                {isAr
                  ? "حدد العدد التقديري للضيوف والمزايا المطلوبة لنرشح لك الباقة المعتمدة الأنسب بدون أي تكاليف خفية."
                  : "Adjust expected guests and desired features to see the exact recommended official INVAILIX tier."}
              </p>
            </div>

            {/* Guest Count Stepper */}
            <div className="rounded-2xl border border-white/10 bg-[#181512] p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm font-bold text-[#E5E0DB] flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#BC9368]" />
                  <span>{isAr ? "عدد الضيوف المتوقع:" : "Expected Guest Count:"}</span>
                </span>
                <span className="text-lg sm:text-xl font-black text-[#D5B490]">
                  {guestCount} {isAr ? "ضيف" : "Guests"}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepGuests(-1)}
                  disabled={guestCount <= GUEST_TIERS[0]!}
                  className="px-3.5 py-2 rounded-xl border border-white/15 bg-[#0C0A0A] text-white font-bold hover:border-[#BC9368] disabled:opacity-40 cursor-pointer"
                >
                  −
                </button>
                <div className="flex flex-wrap gap-1.5 flex-1 justify-center">
                  {GUEST_TIERS.map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setGuestCount(tier)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                        guestCount === tier
                          ? "bg-[#BC9368] text-[#0C0A0A]"
                          : "bg-black/40 text-[#D4D0CD] border border-white/10 hover:border-[#BC9368]/50"
                      }`}
                    >
                      {tier}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => stepGuests(1)}
                  disabled={guestCount >= GUEST_TIERS[GUEST_TIERS.length - 1]!}
                  className="px-3.5 py-2 rounded-xl border border-white/15 bg-[#0C0A0A] text-white font-bold hover:border-[#BC9368] disabled:opacity-40 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            {/* Feature Checkboxes */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setNeedVideoReel((v) => !v)}
                className={`text-start rounded-2xl p-3.5 border transition cursor-pointer space-y-1.5 ${
                  needVideoReel
                    ? "bg-[#BC9368]/15 border-[#BC9368] text-white"
                    : "bg-[#181512] border-white/10 text-[#D4D0CD]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <Film className="w-4 h-4 text-[#BC9368]" />
                  {needVideoReel && <Check className="w-4 h-4 text-emerald-400" />}
                </div>
                <div className="text-xs font-bold">{isAr ? "فيديو دعوة + فتحات ملكية" : "Video Reels & Openers"}</div>
              </button>

              <button
                type="button"
                onClick={() => setNeedWhatsApp((v) => !v)}
                className={`text-start rounded-2xl p-3.5 border transition cursor-pointer space-y-1.5 ${
                  needWhatsApp
                    ? "bg-[#BC9368]/15 border-[#BC9368] text-white"
                    : "bg-[#181512] border-white/10 text-[#D4D0CD]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <MessageSquare className="w-4 h-4 text-[#BC9368]" />
                  {needWhatsApp && <Check className="w-4 h-4 text-emerald-400" />}
                </div>
                <div className="text-xs font-bold">{isAr ? "دعوات واتساب بالاسم" : "WhatsApp Named Links"}</div>
              </button>

              <button
                type="button"
                onClick={() => setNeedGateQr((v) => !v)}
                className={`text-start rounded-2xl p-3.5 border transition cursor-pointer space-y-1.5 ${
                  needGateQr
                    ? "bg-[#BC9368]/15 border-[#BC9368] text-white"
                    : "bg-[#181512] border-white/10 text-[#D4D0CD]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <QrCode className="w-4 h-4 text-[#BC9368]" />
                  {needGateQr && <Check className="w-4 h-4 text-emerald-400" />}
                </div>
                <div className="text-xs font-bold">{isAr ? "بوابات QR + فريق تنظيم" : "Gate QR + Team Access"}</div>
              </button>
            </div>
          </div>

          {/* Right: Live Recommended Tier Summary Panel */}
          <div className="lg:col-span-5 min-w-0">
            <div className="rounded-3xl border-2 border-[#BC9368]/60 bg-gradient-to-b from-[#231C15] to-[#12100E] p-6 sm:p-7 shadow-[0_20px_60px_rgba(0,0,0,0.7)] space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-[#BC9368] text-[#0C0A0A] text-xs font-black">
                  {isAr ? "الباقة المثالية لمناسبتك" : "Best Match Plan"}
                </span>
                <span className="text-xs font-mono text-[#D5B490]">{recommendedPlan.code}</span>
              </div>

              <div className="space-y-1">
                <h3 className="text-2xl sm:text-3xl font-black text-white">
                  {recommendedPlan.name}
                </h3>
                <p className="text-xs sm:text-sm text-[#D4D0CD]">
                  {recommendedPlan.description}
                </p>
              </div>

              <div className="py-3 border-y border-white/10 flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-black text-[#D5B490]">
                  {priceSar}
                </span>
                <span className="text-sm font-bold text-[#E5E0DB]">
                  {isAr ? "ر.س / للمناسبة (شاملة الضريبة)" : "SAR / per event (VAT incl.)"}
                </span>
              </div>

              <ul className="space-y-2 text-xs sm:text-sm text-[#E5E0DB]">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{isAr ? `تتسع حتى ${maxGuests} ضيف مع رابط خاص لكل ضيف` : `Up to ${maxGuests} guests with personalized links`}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#BC9368] shrink-0" />
                  <span>{isAr ? `${aiCredits} رصيد ذكاء اصطناعي AI + مولّد الفيديو` : `${aiCredits} AI designer credits + live video reel`}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{isAr ? "بطاقات خدش الموعد + الفتحات السينمائية السبعة" : "Scratch-to-reveal date + 7 cinematic openers"}</span>
                </li>
              </ul>

              <div className="flex flex-col gap-2.5 pt-2">
                <Link
                  href={`/checkout?plan=${recommendedPlan.code}`}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-gradient-to-r from-[#BC9368] via-[#D5B490] to-[#977351] text-[#0C0A0A] font-black text-sm shadow-lg hover:brightness-105 transition"
                >
                  <span>{isAr ? "اختيار هذه الباقة والبدء الآن" : "Select Plan & Get Started"}</span>
                  <ArrowIcon className="w-4 h-4" />
                </Link>
                <Link
                  href={`/events/new?plan=${recommendedPlan.code}`}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[#BC9368]/40 bg-black/40 text-xs font-bold text-[#E5E0DB] hover:border-[#BC9368] transition"
                >
                  <span>{isAr ? "صمّم مجاناً قبل الدفع أولاً" : "Design & Preview Free First"}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
