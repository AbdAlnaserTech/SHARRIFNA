"use client";

import React from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from "@sharrifna/ui";
import { Sparkles, Shield, Award, Heart, Building2, Ticket, CheckCircle2, ArrowRight, ArrowLeft } from "lucide-react";

export default function AboutPage() {
  const { locale, direction } = useDirection();
  const BackArrow = direction === "rtl" ? ArrowRight : ArrowLeft;

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col selection:bg-[#BC9368]/30">
      <Navigation />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-12 space-y-12">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#D5B490] hover:text-[#FFFFFF] transition-colors"
          >
            <BackArrow className="w-3.5 h-3.5" />
            <span>{locale === "ar" ? "العودة للرئيسية" : "Back to Home"}</span>
          </Link>
        </div>

        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#252322] border border-[#BC9368]/30">
            <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
            <span className="text-xs font-semibold text-[#D5B490]">
              {locale === "ar" ? "منظومة تقنية سعودية فاخرة" : "Saudi Luxury EventTech OS"}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold text-[#FFFFFF] font-arabic leading-tight">
            {locale === "ar"
              ? "إنفايليكس: المنظومة المتكاملة لإدارة المناسبات والفعاليات الكبرى"
              : "INVAILIX: The Premium Operating System for Live & Private Events"}
          </h1>

          <p className="text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
            {locale === "ar"
              ? "انطلقت إنفايليكس من قلب الرياض لإعادة تعريف صناعة إدارة الفعاليات والمناسبات في المملكة العربية السعودية، عبر دمج أصالة الضيافة السعودية مع أحدث تقنيات الويب المشفرة، محركات الحجز الذرية، واستوديو الدعوات الرقمية الفاخر."
              : "Founded in Riyadh, INVAILIX redefines live event management in Saudi Arabia, uniting authentic Arabian hospitality with cryptographic access security, atomic inventory locks, and a bespoke invitation studio."}
          </p>
        </div>

        {/* Core Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-start">
          <Card variant="elevated" className="border-[#5A5759]/30 bg-[#252322]">
            <CardHeader>
              <div className="w-10 h-10 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/40 flex items-center justify-center text-[#BC9368] mb-2">
                <Heart className="w-5 h-5" />
              </div>
              <CardTitle className="text-base text-[#FFFFFF]">
                {locale === "ar" ? "أصالة الضيافة والخصوصية" : "Hospitality & Discretion"}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[#D4D0CD] leading-relaxed">
              {locale === "ar"
                ? "دعوات مخصصة بالاسم لكل ضيف، روابط VIP مشفرة ومستقلة، وتتبع دقيق للمرافقين والاعتذارات بما يحفظ هيبة المناسبة وسريتها."
                : "Tokenized guest invitations, confidential VIP links, and precise companion tracking engineered for private galas and high-profile attendees."}
            </CardContent>
          </Card>

          <Card variant="elevated" className="border-[#5A5759]/30 bg-[#252322]">
            <CardHeader>
              <div className="w-10 h-10 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/40 flex items-center justify-center text-[#BC9368] mb-2">
                <Shield className="w-5 h-5" />
              </div>
              <CardTitle className="text-base text-[#FFFFFF]">
                {locale === "ar" ? "الأمان والتحقق البنكي" : "Bank-Grade Gate Security"}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[#D4D0CD] leading-relaxed">
              {locale === "ar"
                ? "توليد عشوائي مشفر لرموز الدخول، منع التكرار اللحظي (Anti-Passback) عند البوابات، وتكامل آمن مع بوابة ميسر وشهادات مدى المعتمدة."
                : "Cryptographic 256-bit admission tokens, instant race-condition prevention at gates, and SAMA-compliant mada payment infrastructure."}
            </CardContent>
          </Card>

          <Card variant="elevated" className="border-[#5A5759]/30 bg-[#252322]">
            <CardHeader>
              <div className="w-10 h-10 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/40 flex items-center justify-center text-[#BC9368] mb-2">
                <Ticket className="w-5 h-5" />
              </div>
              <CardTitle className="text-base text-[#FFFFFF]">
                {locale === "ar" ? "إدارة المقاعد والمدرجات" : "Reserved Seating Precision"}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[#D4D0CD] leading-relaxed">
              {locale === "ar"
                ? "مخططات تفاعلية للمسارح، القاعات، وطاولات الولائم، مع حجز ذري يمنع بيع المقعد الواحد مرتين حتى في أعلى فترات التزاحم."
                : "Interactive SVG floor plans for banquets, auditoriums, and theatre halls with atomic 15-minute locks that guarantee zero double-bookings."}
            </CardContent>
          </Card>
        </div>

        {/* Seven Sectors Section */}
        <div className="p-8 rounded-3xl bg-[#252322] border border-[#BC9368]/40 space-y-6 text-start">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#FFFFFF] font-arabic">
                {locale === "ar" ? "القطاعات السبعة المعتمدة" : "The Seven Target Sectors"}
              </h2>
              <p className="text-xs text-[#D4D0CD] mt-1">
                {locale === "ar"
                  ? "تخدم المنظومة كافة الفعاليات المصرحة في السوق السعودي بنماذج دخول تشغيلية مخصصة."
                  : "Serving all authorized live event categories in Saudi Arabia with purpose-built access models."}
              </p>
            </div>
            <Link href="/events/new">
              <Button size="sm" className="bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold text-xs">
                {locale === "ar" ? "ابدأ مناسبتك الآن" : "Launch Your Event"}
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
              <div className="text-[#BC9368] font-bold">1. {locale === "ar" ? "المناسبات الخاصة" : "Private & Weddings"}</div>
              <div className="text-[11px] text-[#D4D0CD] mt-0.5">{locale === "ar" ? "أعراس، خطوبات، بشارات" : "Weddings & Social"}</div>
            </div>
            <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
              <div className="text-[#BC9368] font-bold">2. {locale === "ar" ? "الشركات والمؤسسات" : "Corporate"}</div>
              <div className="text-[11px] text-[#D4D0CD] mt-0.5">{locale === "ar" ? "إطلاق منتجات، تدشين" : "Townhalls & Launches"}</div>
            </div>
            <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
              <div className="text-[#BC9368] font-bold">3. {locale === "ar" ? "المؤتمرات والمعارض" : "Conferences & Expos"}</div>
              <div className="text-[11px] text-[#D4D0CD] mt-0.5">{locale === "ar" ? "منتديات دولية ومعارض" : "Summits & Trade Shows"}</div>
            </div>
            <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
              <div className="text-[#BC9368] font-bold">4. {locale === "ar" ? "السياحة والضيافة" : "Hospitality"}</div>
              <div className="text-[11px] text-[#D4D0CD] mt-0.5">{locale === "ar" ? "استقبالات وتجارب زوار" : "Gala Showcases"}</div>
            </div>
            <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
              <div className="text-[#BC9368] font-bold">5. {locale === "ar" ? "المهرجانات والترفيه" : "Festivals"}</div>
              <div className="text-[11px] text-[#D4D0CD] mt-0.5">{locale === "ar" ? "كرنفالات وتفويج جماهيري" : "Live Shows & Crowds"}</div>
            </div>
            <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
              <div className="text-[#BC9368] font-bold">6. {locale === "ar" ? "قطاع السينما" : "Cinema Events"}</div>
              <div className="text-[11px] text-[#D4D0CD] mt-0.5">{locale === "ar" ? "عروض أولى وسجادة حمراء" : "Premieres & Screenings"}</div>
            </div>
            <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 col-span-2">
              <div className="text-[#BC9368] font-bold">7. {locale === "ar" ? "المسرح والفنون الأدائية" : "Theatre & Arts"}</div>
              <div className="text-[11px] text-[#D4D0CD] mt-0.5">{locale === "ar" ? "مسرحيات، أمسيات موسيقية، وتوزيع مقاعد مرقمة" : "Plays, Concerts, and Reserved Seating"}</div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
