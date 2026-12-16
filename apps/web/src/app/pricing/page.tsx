"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { DEFAULT_PLANS, ENTITLEMENT_KEYS } from "@sharrifna/shared";
import { Button, Badge } from "@sharrifna/ui";
import { Check, CheckCircle2, Layers, Shield, ArrowRight, ArrowLeft, Building2, User } from "lucide-react";

export default function PricingPage() {
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [audienceType, setAudienceType] = useState<"B2C" | "B2B">("B2C");
  const [vatRegistered, setVatRegistered] = useState<boolean>(false);

  useEffect(() => {
    fetch("/api/v1/settings/tax", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.success && json?.data) {
          setVatRegistered(Boolean(json.data.vatRegistered));
        }
      })
      .catch(() => {});
  }, []);

  const plans = DEFAULT_PLANS.filter(
    (p) => p.audienceType === audienceType && !p.code.startsWith("CIRCLE_")
  );

  const formatPrice = (plan: (typeof DEFAULT_PLANS)[0]) => {
    if (plan.priceMinor === null) {
      return locale === "ar" ? "عرض مخصص" : "Custom";
    }
    const sar = plan.priceMinor / 100;
    return sar.toLocaleString();
  };

  const formatBillingCycle = (plan: (typeof DEFAULT_PLANS)[0]) => {
    if (plan.priceMinor === null) {
      return locale === "ar" ? "اتفاقية مخصصة" : "Tailored SLA";
    }
    if (plan.audienceType === "B2C") {
      return vatRegistered
        ? locale === "ar" ? "ريال / للمناسبة (شامل الضريبة 15%)" : "SAR / event (15% VAT incl.)"
        : locale === "ar" ? "ريال / للمناسبة" : "SAR / event";
    }
    return vatRegistered
      ? locale === "ar" ? "ريال / للفعالية (تضاف 15% ضريبة على الفاتورة)" : "SAR / event (+15% VAT on invoice)"
      : locale === "ar" ? "ريال / للفعالية" : "SAR / event";
  };

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col selection:bg-[#BC9368]/30">
      <Navigation />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-12 space-y-12">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#252322] border border-[#BC9368]/30">
            <Layers className="w-3.5 h-3.5 text-[#BC9368]" />
            <span className="text-xs font-semibold text-[#D5B490]">
              {locale === "ar" ? "باقات البيانات المعتمدة" : "Official Platform Catalog"}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold text-[#FFFFFF] font-arabic">
            {locale === "ar" ? "باقات تناسب أفرادك وفعاليات شركتك" : "Commercial Plans for Individuals & Enterprises"}
          </h1>

          <p className="text-sm sm:text-base text-[#D4D0CD] leading-relaxed">
            {locale === "ar"
              ? "أسعار بيانات معتمدة من قاعدة البيانات مباشرة (باقات الأفراد B2C لكل مناسبة شاملة ضريبة 15%، وباقات الشركات B2B لكل فعالية وتُضاف 15% ضريبة على الفاتورة. الاشتراكات الدورية الشهرية والسنوية تتطلب جدولة تجارية معتمدة)."
              : "Synchronized directly with platform plan entitlements. Approved prices are Per Event (B2C includes 15% VAT; B2B quotes net with 15% VAT on invoice). Recurring monthly/annual subscription price schedules are pending commercial approval."}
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

            {/* B2B Model Notice */}
            {audienceType === "B2B" && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#252322] border border-[#BC9368]/30 text-xs text-[#D5B490]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#BC9368] shrink-0" />
                <span>{locale === "ar" ? "تسعير معتمد لكل فعالية (PER_EVENT)" : "Approved model: Per Event (PER_EVENT)"}</span>
              </div>
            )}
          </div>
        </div>

          {/* Dynamic Plan Cards Grid */}
        {vatRegistered && (
          <div className="flex justify-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-950/40 border border-emerald-500/40 text-xs font-bold text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{locale === "ar" ? "الأسعار شاملة ضريبة القيمة المضافة" : "Prices include 15% VAT"}</span>
            </div>
          </div>
        )}
        <div className={`grid grid-cols-1 md:grid-cols-2 ${plans.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"} gap-6`}>
          {plans.map((plan) => {
            const isFeatured = audienceType === "B2C" ? plan.code === "B2C_PRO" : plan.code === "B2B_BUSINESS";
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
                    {locale === "ar" ? "الباقة الموصى بها" : "Recommended"}
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xl font-bold text-[#FFFFFF] font-arabic">
                      {plan.name}
                    </h3>
                    <Badge variant={isFeatured ? "gold" : "neutral"} className="text-[10px]">
                      {plan.billingModel}
                    </Badge>
                  </div>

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
                      <Check className={`w-3.5 h-3.5 ${hasWhatsapp ? "text-[#BC9368]" : "text-[#ABA49D]"}`} />
                      <span className={hasWhatsapp ? "text-[#FFFFFF]" : "text-[#ABA49D]"}>
                        {locale === "ar" ? "المراسلة عبر الواتساب المعتمد" : "Official WhatsApp delivery"}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className={`w-3.5 h-3.5 ${hasTickets ? "text-[#BC9368]" : "text-[#ABA49D]"}`} />
                      <span className={hasTickets ? "text-[#FFFFFF]" : "text-[#ABA49D]"}>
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
                  <Link href={plan.priceMinor === null ? "/contact?plan=B2B_ENTERPRISE" : `/checkout?plan=${plan.code}`}>
                    <Button
                      variant={isFeatured ? "primary" : "outline"}
                      className={`w-full text-xs font-bold py-2.5 rounded-xl ${
                        isFeatured
                          ? "bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A] shadow-md"
                          : "border-[#5A5759] hover:border-[#BC9368]"
                      }`}
                    >
                      {plan.priceMinor === null
                        ? locale === "ar" ? "طلب عرض سعر" : "Request Quote"
                        : locale === "ar" ? "شراء واختيار الباقة" : "Checkout Plan"}
                      <ArrowIcon className="w-3.5 h-3.5 ms-1" />
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Business Circle Subscriptions Callout when viewing B2B */}
        {audienceType === "B2B" && (
          <div className="rounded-3xl bg-gradient-to-r from-[#221D17] via-[#28221B] to-[#1A1612] border border-[#BC9368]/45 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#120F0C] border border-[#BC9368]/40 text-[11px] font-bold text-[#E5C794]">
                <Building2 className="w-3.5 h-3.5 text-[#BC9368]" />
                <span>{locale === "ar" ? "INVAILIX Business Circle — اشتراكات دائرة الأعمال" : "INVAILIX Business Circle Subscriptions"}</span>
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-white font-arabic">
                {locale === "ar"
                  ? "اشتراكات شهرية وسنوية للشركات والمؤسسات (توفير 17% سنوياً)"
                  : "Monthly & Annual Corporate Subscriptions (~17% Annual Savings)"}
              </h2>
              <p className="text-xs sm:text-sm text-[#D4D0CD]">
                {locale === "ar"
                  ? "Circle Starter من 799 ر.س/شهر (7,990 ر.س/سنة) • Circle Growth بـ 1,699 ر.س/شهر (16,990 ر.س/سنة) • Circle Enterprise حسب الاتفاق ويبدأ السنوي من 34,990 ر.س."
                  : "Circle Starter from 799 SAR/mo (7,990 SAR/yr) • Circle Growth at 1,699 SAR/mo (16,990 SAR/yr) • Circle Enterprise by custom agreement starting from 34,990 SAR/yr."}
              </p>
            </div>
            <Link href="/business-circle?tab=subscriptions" className="shrink-0">
              <Button className="bg-gradient-to-r from-[#BC9368] to-[#D5B490] text-[#0C0A0A] font-bold text-xs sm:text-sm px-6 py-3 h-auto rounded-xl shadow-lg">
                <span>{locale === "ar" ? "استعراض باقات دائرة الأعمال" : "Explore Business Circle Plans"}</span>
                <ArrowIcon className="w-4 h-4 ms-2" />
              </Button>
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
