"use client";

import React from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardHeader, CardTitle, CardContent } from "@sharrifna/ui";
import { RefreshCcw, ShieldCheck, AlertCircle, Ban, ArrowRight, ArrowLeft } from "lucide-react";

export default function RefundPolicyPage() {
  const { locale, direction } = useDirection();
  const BackArrow = direction === "rtl" ? ArrowRight : ArrowLeft;

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col selection:bg-[#BC9368]/30">
      <Navigation />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-12 space-y-10">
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
            <RefreshCcw className="w-3.5 h-3.5 text-[#BC9368]" />
            <span className="text-xs font-semibold text-[#D5B490]">
              {locale === "ar" ? "السياسة المالية المعتمدة" : "Financial & Settlement Terms"}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-[#FFFFFF] font-arabic">
            {locale === "ar" ? "سياسة الاسترجاع وإلغاء التذاكر والباقات" : "Refund & Cancellation Policy"}
          </h1>

          <p className="text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
            {locale === "ar"
              ? "توضح هذه الوثيقة السياسات المعتمدة لفصل وتسوية المدفوعات في منصة إنفايليكس، بما يميز بوضوح بين باقات خدمات المنصة المشتراة من قبل المنظمين، وبين تذاكر الفعاليات المشتراة من قبل الحضور."
              : "This document establishes the verified policies governing payments and refunds on INVAILIX, maintaining strict legal and operational separation between platform service packages purchased by organizers and event tickets purchased by attendees."}
          </p>
        </div>

        <div className="space-y-6 text-start">
          {/* Section 1: Platform Service Packages */}
          <Card variant="elevated" className="border-[#5A5759]/30 bg-[#252322]">
            <CardHeader>
              <CardTitle className="text-base text-[#BC9368] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                <span>{locale === "ar" ? "1. باقات خدمات المنصة (باقات الأفراد والشركات)" : "1. Platform Service Packages (B2C & B2B)"}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
              <p>
                {locale === "ar"
                  ? "تخضع باقات إنفايليكس المشتراة لتنظيم الفعاليات (SAR 49 إلى SAR 899 للأفراد، و SAR 499 إلى SAR 3,499 للشركات) لشروط الإلغاء التالية:"
                  : "INVAILIX event packages (SAR 49 to SAR 899 for B2C, and SAR 499 to SAR 3,499 for B2B) are subject to the following refund guidelines:"}
              </p>
              <ul className="list-disc list-inside space-y-1.5 text-xs text-[#D4D0CD]/90 ps-2">
                <li>
                  {locale === "ar"
                    ? "يحق للمنظم استرداد قيمة الباقة بالكامل خلال 48 ساعة من تاريخ الشراء شريطة ألا تكون الفعالية قد نُشرت أو أُصدرت لها روابط دعوات أو تذاكر فعلية."
                    : "Organizers may request a full refund within 48 hours of purchase, provided the event has not been published and no digital passes or tokens have been issued."}
                </li>
                <li>
                  {locale === "ar"
                    ? "تعتبر الباقة غير قابلة للاسترجاع بمجرد نشر الفعالية، أو إرسال أول دعوة مشفرة، أو إصدار أول تذكرة دخول."
                    : "Packages become strictly non-refundable once an event is published, invitation tokens are generated, or admission credentials are created."}
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Section 2: Attendee Event Tickets */}
          <Card variant="elevated" className="border-[#5A5759]/30 bg-[#252322]">
            <CardHeader>
              <CardTitle className="text-base text-[#BC9368] flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>{locale === "ar" ? "2. تذاكر الفعاليات المشتراة من الحضور (Attendee Tickets)" : "2. Attendee Event Tickets"}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
              <p>
                {locale === "ar"
                  ? "تخضع تذاكر الفعاليات المباعة للجمهور للسياسة الخاصة التي يحددها ويعتمدها المنظم لكل فعالية. توفر منصة إنفايليكس البنية التقنية لإدارة الإلغاء والاسترجاع وفق القواعد التالية:"
                  : "Tickets purchased by attendees are governed by the specific event cancellation policy set by the organizer. INVAILIX provides the underlying technical and cryptographic refund enforcement under strict rules:"}
              </p>
              <ul className="list-disc list-inside space-y-1.5 text-xs text-[#D4D0CD]/90 ps-2">
                <li>
                  {locale === "ar"
                    ? "عند اعتماد استرجاع التذكرة، يتم إبطال رمز QR فورياً وتغيير حالة التذكرة إلى REVOKED في قاعدة البيانات لمنع استخدامها عند البوابات."
                    : "Upon refund confirmation, the QR credential is immediately revoked, transitioning the ticket record to REVOKED to reject gate admission."}
                </li>
                <li>
                  {locale === "ar"
                    ? "إذا كانت التذكرة مرتبطة بمقعد مرقم، يتم تحرير المقعد إلى حالة AVAILABLE فقط إذا تم الاسترجاع قبل بدء الفعالية."
                    : "If linked to a numbered seat, the seat is released back to AVAILABLE only if refunded prior to active event check-in operations."}
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Section 3: Safe Post-Checkin Safeguards */}
          <Card variant="elevated" className="border-[#5A5759]/30 bg-[#252322]">
            <CardHeader>
              <CardTitle className="text-base text-[#BC9368] flex items-center gap-2">
                <Ban className="w-4 h-4" />
                <span>{locale === "ar" ? "3. حظر إعادة بيع المقاعد المشغولة أثناء الفعالية" : "3. Non-Resale of Seated Check-Ins"}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
              <p>
                {locale === "ar"
                  ? "التزاماً بضوابط السلامة ومنع التزاحم، لا تسمح المنصة بنظام بيع المقاعد التي سبق تسجيل دخول صاحبها (CHECKED_IN) حتى في حال صدور تسوية مالية لاحقة، لمنع بيع نفس المقعد الفعلي مرتين في الفعالية الجارية."
                  : "To preserve venue safety and prevent physical conflicts, seats where attendance has already been checked in at the gate cannot be released for resale during active events, even if a subsequent financial settlement is processed."}
              </p>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
