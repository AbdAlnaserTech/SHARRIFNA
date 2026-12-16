"use client";

import React from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardHeader, CardTitle, CardContent } from "@sharrifna/ui";
import { FileCheck, ShieldAlert, Scale, CreditCard, ArrowRight, ArrowLeft } from "lucide-react";

export default function TermsOfServicePage() {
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
            <Scale className="w-3.5 h-3.5 text-[#BC9368]" />
            <span className="text-xs font-semibold text-[#D5B490]">
              {locale === "ar" ? "الاتفاقية التجارية والقانونية" : "Commercial & Legal Terms"}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-[#FFFFFF] font-arabic">
            {locale === "ar" ? "شروط وأحكام استخدام منصة إنفايليكس" : "Terms of Service Agreement"}
          </h1>

          <p className="text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
            {locale === "ar"
              ? "تحكم هذه الاتفاقية استخدامك لمنصة إنفايليكس (INVAILIX) لإدارة الفعاليات والمناسبات. يمثل إنشاء حساب أو شراء أي باقة موافقة صريحة وغير مشروطة على هذه الشروط الخاضعة للأنظمة المعمول بها في المملكة العربية السعودية."
              : "This agreement governs your access and use of the INVAILIX EventTech platform. Creating an account or purchasing any service package constitutes full agreement to these terms under the laws of the Kingdom of Saudi Arabia."}
          </p>
          <div className="text-[11px] text-[#ABA49D]">
            {locale === "ar" ? "الإصدار المعتمد: نوفمبر 2026 | الرياض، المملكة العربية السعودية" : "Official Version: November 2026 | Riyadh, Saudi Arabia"}
          </div>
        </div>

        <div className="space-y-6 text-start">
          {/* Section 1 */}
          <Card variant="elevated" className="border-[#5A5759]/30 bg-[#252322]">
            <CardHeader>
              <CardTitle className="text-base text-[#BC9368] flex items-center gap-2">
                <FileCheck className="w-4 h-4" />
                <span>{locale === "ar" ? "1. طبيعة المنصة ونطاق الخدمة" : "1. Nature of the Platform & Scope"}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
              <p>
                {locale === "ar"
                  ? "إنفايليكس هي منصة تقنية سحابية (SaaS) متخصصة في إدارة وتنسيق الفعاليات، تشمل: استوديو الدعوات الرقمية، إدارة الضيوف وتأكيد الحضور (RSVP)، محركات التسجيل، إدارة التذاكر، مخططات المقاعد والطاولات، وبوابات مسح بطاقات الدخول (QR)."
                  : "INVAILIX is an enterprise SaaS platform for event lifecycle operations, including digital invitations, tokenized RSVP management, attendee registration engines, ticketing inventory locks, table and numbered seat mapping, and multi-gate QR validation."}
              </p>
              <p>
                {locale === "ar"
                  ? "المنصة لا تقدم خدمات حجز رحلات الطيران أو الإقامة الفندقية أو شباك التذاكر التجاري اليومي للسينما، وتقتصر على الفعاليات المصرحة والمستقلة."
                  : "The platform explicitly does not provide airline bookings, hotel room blocks, or everyday commercial cinema box-office retail ticketing, focusing strictly on organized events and independent productions."}
              </p>
            </CardContent>
          </Card>

          {/* Section 2 */}
          <Card variant="elevated" className="border-[#5A5759]/30 bg-[#252322]">
            <CardHeader>
              <CardTitle className="text-base text-[#BC9368] flex items-center gap-2">
                <CreditCard className="w-4 h-4" />
                <span>{locale === "ar" ? "2. نماذج التسعير والفوترة المعتمدة" : "2. Pricing Models & Billing Policy"}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
              <p>
                {locale === "ar"
                  ? "توفر المنصة باقات لكل فعالية (PER_EVENT) للأفراد والشركات، بالإضافة إلى باقات دائرة الأعمال (INVAILIX Business Circle) بالاشتراك الشهري أو السنوي المتجدد للمؤسسات. الأسعار المعتمدة للأفراد شاملة ضريبة القيمة المضافة 15% عند التسجيل الضريبي، وتُفصّل قيمة الاشتراك والضريبة والإجمالي في الفاتورة الإلكترونية."
                  : "INVAILIX offers both Per-Event (PER_EVENT) licenses for individuals and organizations, plus monthly/annual INVAILIX Business Circle subscriptions for corporate hosts. Electronic tax invoices itemize pre-tax amount, 15% VAT (when registered), and gross total."}
              </p>
              <p>
                {locale === "ar"
                  ? "شراء الباقة يمنح صلاحيات وتراخيص استخدام للفعالية المحددة وفق السقف الرقمي للضيوف المشمول بالباقة، ولا يمكن تحويل رصيد الباقة غير المستغل لفعاليات أخرى."
                  : "Purchasing a package authorizes event capacity and features up to the defined guest and seat tier. Unused allocations cannot be rolled over to separate unlinked events."}
              </p>
            </CardContent>
          </Card>

          {/* Section 3 */}
          <Card variant="elevated" className="border-[#5A5759]/30 bg-[#252322]">
            <CardHeader>
              <CardTitle className="text-base text-[#BC9368] flex items-center gap-2">
                <ShieldAlert className="w-4 h-4" />
                <span>{locale === "ar" ? "3. التزامات المنظم والامتثال النظامي" : "3. Organizer Compliance & Legal Licensure"}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
              <p>
                {locale === "ar"
                  ? "يتحمل المنظم المسؤولية الكاملة عن استخراج كافة التصاريح والتراخيص النظامية للفعالية من الجهات الحكومية المختصة (مثل الهيئة العامة للترفيه GEA، وزارة الثقافة، أو الهيئة العامة لتنظيم الإعلام) قبل نشر الفعالية أو بيع تذاكرها."
                  : "The organizer is solely responsible for securing all required government permits and approvals (such as GEA, Ministry of Culture, or General Authority for Media Regulation) prior to publishing events or issuing paid admissions."}
              </p>
              <p>
                {locale === "ar"
                  ? "يُحظر منعاً باتاً استخدام المنصة لأي أغراض تخالف الأنظمة والآداب العامة، أو إرسال رسائل احتيالية أو بيع تذاكر وهمية."
                  : "It is strictly prohibited to utilize INVAILIX for unauthorized events, deceptive promotions, fraudulent admissions, or spam campaigns."}
              </p>
            </CardContent>
          </Card>

          {/* Section 4 */}
          <Card variant="elevated" className="border-[#5A5759]/30 bg-[#252322]">
            <CardHeader>
              <CardTitle className="text-base text-[#BC9368] flex items-center gap-2">
                <Scale className="w-4 h-4" />
                <span>{locale === "ar" ? "4. الاختصاص القضائي وفض النزاعات" : "4. Governing Law & Dispute Resolution"}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
              <p>
                {locale === "ar"
                  ? "تخضع هذه الشروط وتفسر وفقاً لأنظمة المملكة العربية السعودية. وفي حال نشوء أي خلاف أو نزاع يتم حله ودياً، وفي حال تعذر ذلك يكون الاختصاص القضائي الحصري للمحاكم المختصة في مدينة الرياض."
                  : "This Agreement shall be governed by and construed in accordance with the laws of the Kingdom of Saudi Arabia. Any dispute that cannot be resolved amicably shall be submitted to the exclusive jurisdiction of the competent courts in Riyadh."}
              </p>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
