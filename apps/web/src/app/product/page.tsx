"use client";

import React from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Card, CardHeader, CardTitle, CardContent, Button, Badge } from "@sharrifna/ui";
import {
  Sparkles,
  Users,
  ClipboardList,
  Ticket,
  QrCode,
  LayoutGrid,
  Bot,
  BarChart3,
  Check,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";

export default function ProductOverviewPage() {
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;
  const BackArrow = direction === "rtl" ? ArrowRight : ArrowLeft;

  const systems = [
    {
      num: 1,
      titleAr: "استوديو الدعوات الرقمية الفاخرة",
      titleEn: "Luxury Invitation Studio",
      icon: Sparkles,
      descAr: "محرر بصري متكامل لتصميم الدعوات الرقمية بجماليات الذهب الداكن (#BC9368)، تخصيص الخطوط والألوان، المعاينة المتجاوبة للهواتف، وتصدير الدعوات.",
      descEn: "WYSIWYG dark luxury invitation studio with gold accents, typographic styling, responsive mobile preview, and multi-format exports.",
    },
    {
      num: 2,
      titleAr: "إدارة الضيوف وتأكيد الحضور (RSVP & VIP)",
      titleEn: "Guest, RSVP & VIP Management",
      icon: Users,
      descAr: "روابط دعوة مشفرة ومستقلة 256-bit CSPRNG لكل ضيف، تتبع عدد المرافقين، تسجيل الحضور أو الاعتذار الفوري، وقوائم تصنيف كبار الشخصيات.",
      descEn: "Cryptographically unique 256-bit CSPRNG guest invitation links, companion limits, real-time accept/decline tracking, and VIP tagging.",
    },
    {
      num: 3,
      titleAr: "محرك التسجيل المخصص (Custom Registration)",
      titleEn: "Custom Registration Engine",
      icon: ClipboardList,
      descAr: "بناء نماذج تسجيل عامة مع حقول مخصصة وإلزامية، ضبط سقف السعة الاستيعابية، منع التسجيل المكرر، وحفظ مباشر في قاعدة بيانات PostgreSQL.",
      descEn: "Dynamic registration form builder with validation rules, capacity enforcement, duplicate protection, and direct PostgreSQL persistence.",
    },
    {
      num: 4,
      titleAr: "منظومة التذاكر المجانية والمدفوعة",
      titleEn: "Free & Paid Ticketing Commerce",
      icon: Ticket,
      descAr: "فئات تذاكر متعددة مع قفل سعة لمدة 15 دقيقة، تكامل آمن مع بوابة ميسر وشهادات مدى، وإصدار فوري لبطاقة الدخول الرقمية بعد تسوية الدفع.",
      descEn: "Tiered ticketing engine with 15-minute inventory locks, verified Moyasar mada payments, and instant digital pass issuance.",
    },
    {
      num: 5,
      titleAr: "بوابات التحضير ومسح الرمز (Multi-Gate QR)",
      titleEn: "Multi-Gate QR Check-In Terminal",
      icon: QrCode,
      descAr: "نظام تحضير يعمل من متصفح أي هاتف ذكي، تجزئة خادمية SHA-256، كشف فوري لبطاقات الفعاليات الأخرى، ومنع تكرار الدخول (Anti-Passback).",
      descEn: "Web-based gate terminal operating on any mobile camera, server-side SHA-256 token hashing, cross-event rejection, and sub-second anti-passback.",
    },
    {
      num: 6,
      titleAr: "إدارة الطاولات والمقاعد المرقمة (Seating OS)",
      titleEn: "Banquet Tables & Numbered Seating",
      icon: LayoutGrid,
      descAr: "مخططات SVG تفاعلية لطاولات الولائم والمسارح والمدرجات، حجز ذري يمنع بيع المقعد مرتين، وتثبيت التذكرة على المقعد بعد الدفع.",
      descEn: "Interactive SVG floor plans for banquet halls and auditoriums with atomic seat locks that guarantee zero double-bookings.",
    },
    {
      num: 7,
      titleAr: "مساعد الذكاء الاصطناعي التشغيلي",
      titleEn: "Operational AI Intelligence",
      icon: Bot,
      descAr: "مساعد ذكي معزول لصياغة نصوص الدعوات، اقتراح الهويات البصرية، تلخيص استفسارات الحضور، وإدارة مخاطر الفعالية مع حماية تامة لبيانات المنظمات.",
      descEn: "Scoped AI assistants for invitation copywriting, visual styling, attendee Q&A, and operational risk mitigation with multi-tenant data boundaries.",
    },
    {
      num: 8,
      titleAr: "التقارير والتحليلات وسجلات التدقيق",
      titleEn: "Analytics, Reports & Audit Ledger",
      icon: BarChart3,
      descAr: "لوحة مؤشرات لحظية لمعدلات الحضور وبيع التذاكر، فصل إيرادات المحاكاة عن الإيرادات الحقيقية، وتصدير كامل للبيانات بصيغة CSV تدعم العربية UTF-8.",
      descEn: "Real-time attendance and revenue analytics, strict separation of simulated vs settled revenue, immutable audit trails, and UTF-8 CSV exports.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col selection:bg-[#BC9368]/30">
      <Navigation />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#D5B490] hover:text-[#FFFFFF] transition-colors"
          >
            <BackArrow className="w-3.5 h-3.5" />
            <span>{locale === "ar" ? "العودة للرئيسية" : "Back to Home"}</span>
          </Link>
        </div>

        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#252322] border border-[#BC9368]/30">
            <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
            <span className="text-xs font-semibold text-[#D5B490]">
              {locale === "ar" ? "الأنظمة الثمانية الأساسية" : "Eight Core Systems"}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold text-[#FFFFFF] font-arabic">
            {locale === "ar" ? "منظومة إنفايليكس لإدارة الفعاليات" : "The INVAILIX Core Architecture"}
          </h1>

          <p className="text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
            {locale === "ar"
              ? "بنية تحتية متكاملة تضم 8 أنظمة مترابطة تغطي دورة حياة الفعالية بالكامل: من تصميم بطاقة الدعوة وحتى مسح بطاقة الدخول عند البوابات وتحليل تقارير الحضور."
              : "An integrated event operations suite comprising eight robust systems covering the complete event lifecycle: from bespoke invitation design to high-throughput gate scanning and financial reporting."}
          </p>
        </div>

        {/* Systems Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-start">
          {systems.map((sys) => {
            const Icon = sys.icon;
            return (
              <Card
                key={sys.num}
                variant="elevated"
                className="border-[#5A5759]/30 bg-[#252322] hover:border-[#BC9368]/60 transition-all p-2"
              >
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-10 h-10 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/40 flex items-center justify-center text-[#BC9368]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <Badge variant="gold" className="text-[10px]">
                      {locale === "ar" ? `النظام #${sys.num}` : `System #${sys.num}`}
                    </Badge>
                  </div>
                  <CardTitle className="text-base text-[#FFFFFF] font-arabic">
                    {locale === "ar" ? sys.titleAr : sys.titleEn}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-[#D4D0CD] leading-relaxed">
                  {locale === "ar" ? sys.descAr : sys.descEn}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* CTA */}
        <div className="p-8 rounded-3xl bg-[#252322] border border-[#BC9368]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-6 text-start">
          <div>
            <h3 className="text-lg font-bold text-[#FFFFFF] font-arabic">
              {locale === "ar" ? "جاهز لإطلاق وتأمين فعاليتك القادمة؟" : "Ready to orchestrate your event?"}
            </h3>
            <p className="text-xs text-[#D4D0CD] mt-1">
              {locale === "ar"
                ? "اختر الباقة المناسبة لمناسبتك وابدأ بإعداد الدعوات وإدارة المقاعد في دقائق."
                : "Select the appropriate package and launch your event in minutes."}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/pricing">
              <Button variant="outline" size="sm" className="border-[#BC9368]/50 text-xs text-[#D5B490]">
                {locale === "ar" ? "استعراض الباقات" : "View Packages"}
              </Button>
            </Link>
            <Link href="/events/new">
              <Button size="sm" className="bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold text-xs">
                {locale === "ar" ? "إنشاء فعالية جديدة" : "Create Event"}
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
