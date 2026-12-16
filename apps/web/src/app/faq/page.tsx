"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardHeader, CardTitle, CardContent } from "@sharrifna/ui";
import { HelpCircle, ChevronDown, ChevronUp, ArrowRight, ArrowLeft } from "lucide-react";

export default function FAQPage() {
  const { locale, direction } = useDirection();
  const BackArrow = direction === "rtl" ? ArrowRight : ArrowLeft;

  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faqs = [
    {
      qAr: "كيف يعمل نموذج التسعير في إنفايليكس، وهل الأسعار تشمل ضريبة القيمة المضافة؟",
      qEn: "How does the INVAILIX pricing model work, and is VAT included?",
      aAr: "تعتمد المنصة نموذج التسعير لكل مناسبة (PER_EVENT) بباقات أفراد تبدأ من 49 ريال وحتى 899 ريال، بالإضافة إلى باقات دائرة الأعمال (INVAILIX Business Circle) بالاشتراك الشهري والسنوي للشركات (Starter بـ 799 ر.س شهرياً / 7,990 سنوياً، وGrowth بـ 1,699 ر.س شهرياً / 16,990 سنوياً، وEnterprise حسب الاتفاق بدءاً من 34,990 ر.س سنوياً)، مع توضيح ضريبة القيمة المضافة 15% في الفاتورة الإلكترونية عند التسجيل الضريبي.",
      aEn: "INVAILIX offers both Per-Event (PER_EVENT) packages starting from SAR 49 to SAR 899 and monthly/annual Business Circle subscriptions (Starter SAR 799/mo or SAR 7,990/yr, Growth SAR 1,699/mo or SAR 16,990/yr, and Enterprise custom agreements starting from SAR 34,990/yr) with itemized 15% VAT breakdown when tax-registered.",
    },
    {
      qAr: "هل تتطلب بوابات التحضير ومسح التذاكر أجهزة خاصة؟",
      qEn: "Does the gate check-in system require specialized scanner hardware?",
      aAr: "لا تتطلب المنصة أجهزة خاصة. تعمل واجهة 'بوابة التحضير' (Gate Terminal) مباشرة من متصفح أي هاتف ذكي (كاميرا الموبايل) أو عبر أجهزة القارئ الليزري العادية (USB Barcode Scanners)، مع تحقق خادمي مشفر يمنع تكرار الدخول (Anti-Passback) في أجزاء من الثانية.",
      aEn: "No dedicated hardware is required. The Gate Terminal operates in any modern smartphone browser using the device camera or standard USB handheld barcode readers, executing server-side SHA-256 verification and anti-passback controls in sub-second time.",
    },
    {
      qAr: "كيف تضمن المنصة منع بيع المقعد الواحد مرتين في الفعاليات ذات المقاعد المرقمة؟",
      qEn: "How does INVAILIX prevent double-booking for numbered seating events?",
      aAr: "تطبق المنظومة محرك حجز ذري (Atomic Seating Engine) مع قفل مؤقت مدته 15 دقيقة فور اختيار المشتري للمقعد. إذا لم تكتمل عملية الدفع المؤكدة عبر بوابة الدفع، يتم تحرير المقعد تلقائياً للمشترين الآخرين. لا يتم تأكيد ربط التذكرة بالمقعد إلا بعد وصول إشعار الدفع البنكي النهائي المعتمد.",
      aEn: "The platform implements an atomic seating engine that locks selected seats for 15 minutes in PostgreSQL. If verified payment is not completed before expiration, the lock is safely released. Permanent ticket-to-seat binding only commits upon authoritative payment settlement.",
    },
    {
      qAr: "هل يمكن استخدام المنصة لحفلات الزفاف والمناسبات العائلية؟",
      qEn: "Can INVAILIX be used for private family weddings and banquets?",
      aAr: "نعم، قطاع الأفراد والمناسبات الخاصة هو أحد الركائز السبع الأساسية في إنفايليكس. يتضمن استوديو دعوات مذهب، إدارة قوائم الضيوف والمرافقين، روابط VIP مشفرة، تأكيد الحضور (RSVP)، توزيع الضيوف على طاولات القاعة، واستخراج تصاريح الدخول بالباركود.",
      aEn: "Yes, Private & Social celebrations are a core focus. The platform provides a dark luxury gold invitation studio, VIP companion tracking, tokenized RSVP links, banquet table seating arrangements, and digital QR arrival badges.",
    },
    {
      qAr: "ما هي بوابات الدفع المدعومة لشراء الباقات والتذاكر؟",
      qEn: "What payment gateways are supported for platform plans and tickets?",
      aAr: "المنصة متكاملة مع شبكة الدفع السعودية (مدى، فيزا، ماستركارد، وApple Pay) عبر شريك الدفع المعتمد ميسر (Moyasar) المتوافق مع متطلبات البنك المركزي السعودي (ساما).",
      aEn: "INVAILIX integrates with the Saudi national payment scheme (mada, Visa, Mastercard, and Apple Pay) through our authorized payment infrastructure partner Moyasar, compliant with Saudi Central Bank (SAMA) standards.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col selection:bg-[#BC9368]/30">
      <Navigation />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-12 space-y-10">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#D5B490] hover:text-[#FFFFFF] transition-colors"
          >
            <BackArrow className="w-3.5 h-3.5" />
            <span>{locale === "ar" ? "العودة للرئيسية" : "Back to Home"}</span>
          </Link>
        </div>

        <div className="space-y-3 text-start">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#252322] border border-[#BC9368]/30">
            <HelpCircle className="w-3.5 h-3.5 text-[#BC9368]" />
            <span className="text-xs font-semibold text-[#D5B490]">
              {locale === "ar" ? "إجابات معتمدة" : "Verified Answers"}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-[#FFFFFF] font-arabic">
            {locale === "ar" ? "الأسئلة الشائعة حول المنظومة" : "Frequently Asked Questions"}
          </h1>

          <p className="text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
            {locale === "ar"
              ? "إجابات مفصلة وموثقة حول باقات الأسعار، إجراءات الأمان، نماذج الدخول، وإدارة بوابات التحضير في إنفايليكس."
              : "Detailed explanations of pricing packages, security controls, access models, and operational gate scanning on INVAILIX."}
          </p>
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-3 text-start">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-[#252322] border border-[#5A5759]/30 overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full p-5 flex items-center justify-between text-start cursor-pointer hover:bg-[#2F2C2B] transition-colors"
                >
                  <span className="text-sm sm:text-base font-bold text-[#FFFFFF] font-arabic pe-4">
                    {locale === "ar" ? faq.qAr : faq.qEn}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#BC9368] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#ABA49D] shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-[#D4D0CD] leading-relaxed border-t border-[#1B1B1B]">
                    {locale === "ar" ? faq.aAr : faq.aEn}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="p-6 rounded-2xl bg-[#252322] border border-[#BC9368]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-start">
          <div>
            <h3 className="text-sm font-bold text-[#FFFFFF]">{locale === "ar" ? "هل لديك استفسار آخر؟" : "Have more questions?"}</h3>
            <p className="text-xs text-[#D4D0CD] mt-0.5">
              {locale === "ar" ? "فريق العمليات متواجد للإجابة على استفساراتكم ومساعدتكم في تخصيص الفعالية." : "Our operations team is available to assist you."}
            </p>
          </div>
          <Link href="/contact">
            <button className="px-4 py-2 rounded-xl bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold text-xs cursor-pointer transition-colors">
              {locale === "ar" ? "تواصل معنا" : "Contact Us"}
            </button>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
