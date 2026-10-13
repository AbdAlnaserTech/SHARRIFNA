"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { DEFAULT_PLANS, ENTITLEMENT_KEYS } from "@sharrifna/shared";
import { Button, Badge } from "@sharrifna/ui";
import { Check, Sparkles, Shield, ArrowRight, ArrowLeft, Building2, User } from "lucide-react";

export default function PricingPage() {
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [audienceType, setAudienceType] = useState<"B2C" | "B2B">("B2C");
  const [b2bCycle, setB2bCycle] = useState<"MONTHLY" | "YEARLY">("MONTHLY");

  const plans = DEFAULT_PLANS.filter((p) => p.audienceType === audienceType);

  const formatPrice = (plan: (typeof DEFAULT_PLANS)[0]) => {
    if (plan.priceMinor === null) {
      return locale === "ar" ? "مخصص" : "Custom";
    }
    const sar = plan.priceMinor / 100;
    if (audienceType === "B2B" && b2bCycle === "YEARLY") {
      // 20% discount on annual billing
      const annualSar = Math.round(sar * 12 * 0.8);
      return annualSar.toLocaleString();
    }
    return sar.toLocaleString();
  };

  const formatBillingCycle = (plan: (typeof DEFAULT_PLANS)[0]) => {
    if (plan.priceMinor === null) {
      return locale === "ar" ? "اتفاقية مخصصة" : "Tailored SLA";
    }
    if (plan.audienceType === "B2C") {
      return locale === "ar" ? "ريال / للمناسبة" : "SAR / event";
    }
    if (b2bCycle === "YEARLY") {
      return locale === "ar" ? "ريال / سنوياً (خصم ٢٠٪)" : "SAR / year (-20%)";
    }
    return locale === "ar" ? "ريال / شهرياً" : "SAR / month";
  };

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col selection:bg-[#BC9368]/30">
      <Navigation />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#252322] border border-[#BC9368]/30">
            <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
            <span className="text-xs font-semibold text-[#D5B490]">
              {locale === "ar" ? "باقات البيانات المعتمدة" : "Official Platform Catalog"}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold text-[#FFFFFF] font-arabic">
            {locale === "ar" ? "باقات تناسب أفرادك وفعاليات شركتك" : "Commercial Plans for Individuals & Enterprises"}
          </h1>

          <p className="text-sm sm:text-base text-[#D4D0CD] leading-relaxed">
            {locale === "ar"
              ? "أسعار بيانات معتمدة من قاعدة البيانات مباشرة، تدعم المناسبات الفردية واشتراكات الشركات الشهرية والسنوية."
              : "Synchronized directly with platform plan entitlements. Supports single-event passes, monthly, yearly, and custom enterprise tiers."}
          </p>

          {/* Audience Switcher (B2C vs B2B) */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <div className="inline-flex p-1 rounded-2xl bg-[#252322] border border-[#5A5759]/40 shadow-inner">
              <button
                type="button"
                onClick={() => setAudienceType("B2C")}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  audienceType === "B2C"
                    ? "bg-[#BC9368] text-[#0C0A0A] shadow-[0_2px_15px_rgba(188,147,104,0.35)]"
                    : "text-[#D4D0CD] hover:text-[#FFFFFF]"
                }`}
              >
                <User className="w-4 h-4" />
                <span>{locale === "ar" ? "مناسبات خاصة وأفراد (B2C)" : "Individuals & Events (B2C)"}</span>
              </button>
              <button
                type="button"
                onClick={() => setAudienceType("B2B")}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  audienceType === "B2B"
                    ? "bg-[#BC9368] text-[#0C0A0A] shadow-[0_2px_15px_rgba(188,147,104,0.35)]"
                    : "text-[#D4D0CD] hover:text-[#FFFFFF]"
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>{locale === "ar" ? "شركات ومؤسسات (B2B)" : "Business & Agencies (B2B)"}</span>
              </button>
            </div>

            {/* B2B Billing Cycle Toggle */}
            {audienceType === "B2B" && (
              <div className="inline-flex p-1 rounded-xl bg-[#252322] border border-[#5A5759]/30 text-xs">
                <button
                  type="button"
                  onClick={() => setB2bCycle("MONTHLY")}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    b2bCycle === "MONTHLY" ? "bg-[#1B1B1B] text-[#D5B490] font-bold" : "text-[#D4D0CD]"
                  }`}
                >
                  {locale === "ar" ? "شهري" : "Monthly"}
                </button>
                <button
                  type="button"
                  onClick={() => setB2bCycle("YEARLY")}
                  className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 ${
                    b2bCycle === "YEARLY" ? "bg-[#1B1B1B] text-[#D5B490] font-bold" : "text-[#D4D0CD]"
                  }`}
                >
                  <span>{locale === "ar" ? "سنوي" : "Yearly"}</span>
                  <span className="text-[10px] px-1 rounded bg-[#BC9368] text-[#0C0A0A] font-bold">٢٠٪-</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Plan Cards Grid */}
        <div className={`grid grid-cols-1 md:grid-cols-2 ${plans.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"} gap-6`}>
          {plans.map((plan) => {
            const isFeatured = plan.code.includes("PRO") || plan.code.includes("BUSINESS");
            const maxGuests = plan.entitlements[ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT]?.value;
            const aiCredits = plan.entitlements[ENTITLEMENT_KEYS.AI_CREDITS_INCLUDED]?.value;
            const hasWhatsapp = plan.entitlements[ENTITLEMENT_KEYS.WHATSAPP_MESSAGING]?.value;
            const hasTickets = plan.entitlements[ENTITLEMENT_KEYS.PAID_TICKETS]?.value;

            return (
              <div
                key={plan.code}
                className={`rounded-2xl bg-[#252322] p-6 flex flex-col justify-between transition-all relative ${
                  isFeatured
                    ? "border-2 border-[#BC9368] shadow-[0_4px_30px_rgba(188,147,104,0.25)]"
                    : "border border-[#5A5759]/30 hover:border-[#BC9368]/50"
                }`}
              >
                {isFeatured && (
                  <div className="absolute -top-3 start-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#BC9368] text-[#0C0A0A] text-[10px] font-bold uppercase tracking-wider">
                    {locale === "ar" ? "الأكثر طلباً" : "Recommended"}
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-[#BC9368] uppercase tracking-wider font-mono">
                      {plan.name}
                    </span>
                    <Badge variant={isFeatured ? "gold" : "neutral"} className="text-[10px]">
                      {plan.billingModel}
                    </Badge>
                  </div>

                  <h3 className="text-xl font-bold text-[#FFFFFF] font-arabic mb-1">
                    {plan.name}
                  </h3>
                  <p className="text-xs text-[#D4D0CD]/80 min-h-[32px] leading-relaxed mb-4">
                    {plan.description}
                  </p>

                  <div className="mt-2 mb-6">
                    <span className="text-3xl font-bold text-[#FFFFFF]">{formatPrice(plan)}</span>
                    <span className="text-[11px] text-[#D4D0CD] ms-1.5">{formatBillingCycle(plan)}</span>
                  </div>

                  <ul className="space-y-2.5 text-xs text-[#D4D0CD] border-t border-[#1B1B1B] pt-4">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#BC9368]" />
                      <span>
                        {maxGuests === 99999
                          ? locale === "ar" ? "عدد ضيوف غير محدود" : "Unlimited guests"
                          : `${locale === "ar" ? "حتى" : "Up to"} ${maxGuests} ${locale === "ar" ? "مدعو" : "guests"}`}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#BC9368]" />
                      <span>{aiCredits} {locale === "ar" ? "رصيد ذكاء اصطناعي مشمول" : "AI Credits included"}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className={`w-3.5 h-3.5 ${hasWhatsapp ? "text-[#BC9368]" : "text-[#5A5759]"}`} />
                      <span className={hasWhatsapp ? "text-[#FFFFFF]" : "text-[#5A5759]"}>
                        {locale === "ar" ? "المراسلة عبر الواتساب المعتمد" : "Official WhatsApp delivery"}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className={`w-3.5 h-3.5 ${hasTickets ? "text-[#BC9368]" : "text-[#5A5759]"}`} />
                      <span className={hasTickets ? "text-[#FFFFFF]" : "text-[#5A5759]"}>
                        {locale === "ar" ? "بيع التذاكر والمدفوعات الإلكترونية" : "Paid ticket commerce"}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#BC9368]" />
                      <span>{locale === "ar" ? "رمز دخول آمن ومسح فوري بالبوابات" : "Secure QR gate entry pass"}</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-6">
                  <Link href={plan.priceMinor === null ? "/contact" : "/events/new"}>
                    <Button
                      variant={isFeatured ? "primary" : "outline"}
                      className={`w-full text-xs font-bold py-2.5 rounded-xl ${
                        isFeatured
                          ? "bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A] shadow-md"
                          : "border-[#5A5759] hover:border-[#BC9368]"
                      }`}
                    >
                      {plan.priceMinor === null
                        ? locale === "ar" ? "طلب عرض سعر خاص" : "Contact Sales"
                        : locale === "ar" ? "ابدأ بهذه الباقة" : "Select Plan"}
                      <ArrowIcon className="w-3.5 h-3.5 ms-1" />
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
}
