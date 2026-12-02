"use client";

import React from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardHeader, CardTitle, CardContent, Badge } from "@sharrifna/ui";
import { Shield, Lock, FileText, CheckCircle2, ArrowRight, ArrowLeft } from "lucide-react";

export default function PrivacyPolicyPage() {
  const { locale, direction } = useDirection();
  const BackArrow = direction === "rtl" ? ArrowRight : ArrowLeft;

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col selection:bg-[#BC9368]/30">
      <Navigation />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-12 space-y-10">
        {/* Breadcrumb / Back */}
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#D5B490] hover:text-[#FFFFFF] transition-colors"
          >
            <BackArrow className="w-3.5 h-3.5" />
            <span>{locale === "ar" ? "العودة للرئيسية" : "Back to Home"}</span>
          </Link>
        </div>

        {/* Page Header */}
        <div className="space-y-3 text-start">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#252322] border border-[#BC9368]/30">
            <Shield className="w-3.5 h-3.5 text-[#BC9368]" />
            <span className="text-xs font-semibold text-[#D5B490]">
              {locale === "ar" ? "نظام حماية البيانات الشخصية (PDPL)" : "Saudi PDPL Compliance"}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-[#FFFFFF] font-arabic">
            {locale === "ar" ? "سياسة الخصوصية وحماية البيانات" : "Privacy & Data Protection Policy"}
          </h1>

          <p className="text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
            {locale === "ar"
              ? "تلتزم منصة إنفايليكس (INVAILIX) بحماية خصوصية منظمي الفعاليات والضيوف والزوار وفقاً للأنظمة واللوائح المعتمدة في المملكة العربية السعودية، وعلى رأسها نظام حماية البيانات الشخصية ولائحته التنفيذية الصادرة عن الهيئة السعودية للبيانات والذكاء الاصطناعي (سدايا - SDAIA)."
              : "INVAILIX is committed to protecting the privacy of organizers, guests, and attendees in accordance with the laws of the Kingdom of Saudi Arabia, primarily the Personal Data Protection Law (PDPL) and its Executive Regulations overseen by the Saudi Data & AI Authority (SDAIA)."}
          </p>
          <div className="text-[11px] text-[#5A5759]">
            {locale === "ar" ? "آخر تحديث: نوفمبر 2026 | النسخة 2.0" : "Last Updated: November 2026 | Version 2.0"}
          </div>
        </div>

        {/* Policy Content Sections */}
        <div className="space-y-6 text-start">
          {/* Section 1 */}
          <Card variant="elevated" className="border-[#5A5759]/30 bg-[#252322]">
            <CardHeader>
              <CardTitle className="text-base text-[#BC9368] flex items-center gap-2">
                <Lock className="w-4 h-4" />
                <span>{locale === "ar" ? "1. البيانات التي نقوم بمعالجتها" : "1. Information We Collect and Process"}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
              <p>
                {locale === "ar"
                  ? "نقوم بجمع البيانات الشخصية الضرورية فقط لتقديم خدمات إدارة وتنظيم الفعاليات، وتشمل:"
                  : "We only collect personal data strictly necessary to orchestrate event operations, including:"}
              </p>
              <ul className="list-disc list-inside space-y-1.5 text-xs text-[#D4D0CD]/90 ps-2">
                <li>
                  <strong>{locale === "ar" ? "بيانات المنظمين:" : "Organizer Data:"}</strong>{" "}
                  {locale === "ar"
                    ? "الاسم، البريد الإلكتروني، رقم الهاتف، واسم المؤسسة أو الجهة المنظمة."
                    : "Name, business email, mobile number, organization name, and billing contact details."}
                </li>
                <li>
                  <strong>{locale === "ar" ? "بيانات الضيوف والمدعوين:" : "Guest & Attendee Data:"}</strong>{" "}
                  {locale === "ar"
                    ? "الاسم، رقم الجوال للتواصل، صفة المدعو (VIP أو عام)، قرار تأكيد الحضور (RSVP)، وعدد المرافقين."
                    : "Full name, contact mobile, guest classification, RSVP decision status, companion allocation, and dietary preferences where provided."}
                </li>
                <li>
                  <strong>{locale === "ar" ? "بيانات بطاقات الدخول والتذاكر:" : "Admission & Ticketing Data:"}</strong>{" "}
                  {locale === "ar"
                    ? "الرمز التعريفي الفريد المشفر (Token Hash)، تاريخ ووقت المسح عند البوابات، وسجل تفويج الدخول اللحظي."
                    : "Cryptographic token hashes, timestamped gate check-in logs, and anti-passback verification records."}
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Section 2 */}
          <Card variant="elevated" className="border-[#5A5759]/30 bg-[#252322]">
            <CardHeader>
              <CardTitle className="text-base text-[#BC9368] flex items-center gap-2">
                <FileText className="w-4 h-4" />
                <span>{locale === "ar" ? "2. الغرض من المعالجة والأساس النظامي" : "2. Purpose and Legal Basis for Processing"}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
              <p>
                {locale === "ar"
                  ? "تتم معالجة البيانات الشخصية استناداً إلى تنفيذ العقد المبرم مع المنظم، والمصلحة المشروعة في تنظيم تفويج الحضور وتأمين الفعاليات ومنع التكرار والتزوير في بطاقات الدخول."
                  : "We process personal data based on the performance of the service agreement with the event organizer and legitimate operational interests in attendee flow security, gate verification, and anti-fraud ticket validation."}
              </p>
              <p>
                {locale === "ar"
                  ? "لا نقوم على الإطلاق ببيع بيانات الضيوف أو المنظمين أو مشاركتها مع أطراف ثالثة لأغراض دعائية غير مصرح بها."
                  : "We never sell, broker, or monetize organizer or guest data, nor share it with third parties for unsolicited marketing."}
              </p>
            </CardContent>
          </Card>

          {/* Section 3 */}
          <Card variant="elevated" className="border-[#5A5759]/30 bg-[#252322]">
            <CardHeader>
              <CardTitle className="text-base text-[#BC9368] flex items-center gap-2">
                <Shield className="w-4 h-4" />
                <span>{locale === "ar" ? "3. أمن البيانات والتخزين السحابي داخل المملكة" : "3. Data Security and In-Kingdom Hosting"}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
              <p>
                {locale === "ar"
                  ? "تُخزن قواعد البيانات في مراكز بيانات سحابية متوافقة مع متطلبات الأمن السيبراني الصادرة عن الهيئة الوطنية للأمن السيبراني (NCA). تُشفر كافة الاتصالات عبر بروتوكول TLS 1.3 وتُشفر البيانات الساكنة وفق معيار AES-256."
                  : "Database assets are designated for hosting in cloud data centers conforming to National Cybersecurity Authority (NCA) standards. Communications are strictly protected by TLS 1.3 and static data is encrypted using AES-256."}
              </p>
              <p>
                {locale === "ar"
                  ? "روابط الدعوات الخاصة مشفرة برمز 256-bit CSPRNG مستقل، ولا يتم تخزين الرمز الصريح في قواعد البيانات لتأمين سرية حضور الضيوف."
                  : "Individual invitation links use high-entropy 256-bit CSPRNG tokens, and raw admission tokens are never stored in plaintext."}
              </p>
            </CardContent>
          </Card>

          {/* Section 4 */}
          <Card variant="elevated" className="border-[#5A5759]/30 bg-[#252322]">
            <CardHeader>
              <CardTitle className="text-base text-[#BC9368] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{locale === "ar" ? "4. حقوق صاحب البيانات الشخصية والتواصل" : "4. Data Subject Rights & Contact"}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
              <p>
                {locale === "ar"
                  ? "يحق لصاحب البيانات طلب الوصول إلى بياناته الشخصية، تصحيحها، تحديثها، أو إتلافها متى ما انتهى الغرض من جمعها، وذلك بالتواصل مع مسؤول حماية البيانات عبر:"
                  : "Data subjects have the right to request access, rectification, updating, or erasure of their personal data upon completion of the event lifecycle by contacting our Data Protection Officer at:"}
              </p>
              <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-xs font-mono text-[#D5B490]">
                privacy@invailix.com | dpo@invailix.com
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
