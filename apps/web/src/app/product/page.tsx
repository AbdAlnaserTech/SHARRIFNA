"use client";

import React from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { SmartEventCalculator } from "@/components/home/SmartEventCalculator";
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
  Film,
  Wand2,
  CheckCircle2,
  Clock,
  Key,
  ShieldCheck,
  Database,
  ArrowRight,
  ArrowLeft,
  ExternalLink,
} from "lucide-react";

interface CoreSystem {
  num: number;
  titleAr: string;
  titleEn: string;
  icon: React.ComponentType<{ className?: string }>;
  descAr: string;
  descEn: string;
  statusAr: string;
  statusEn: string;
  statusVariant: "success" | "warning" | "gold";
  externalReqAr: string;
  externalReqEn: string;
  packagesAr: string;
  packagesEn: string;
  storageAr: string;
  storageEn: string;
  actionUrl: string;
  actionTextAr: string;
  actionTextEn: string;
}

export default function ProductOverviewPage() {
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;
  const BackArrow = direction === "rtl" ? ArrowRight : ArrowLeft;

  const systems: CoreSystem[] = [
    {
      num: 1,
      titleAr: "استوديو الدعوات الرقمية الفاخرة",
      titleEn: "Luxury Invitation Studio",
      icon: Sparkles,
      descAr: "محرر بصري متكامل لتصميم الدعوات الرقمية بجماليات الذهب الداكن (#BC9368)، تخصيص الخطوط والألوان، المعاينة المتجاوبة للهواتف، وتصدير الدعوات.",
      descEn: "WYSIWYG dark luxury invitation studio with gold accents, typographic styling, responsive mobile preview, and multi-format exports.",
      statusAr: "يعمل ومختبر بالكامل",
      statusEn: "Operational & Tested",
      statusVariant: "success",
      externalReqAr: "جاهز داخلياً (تخزين الصور المتقدم يتطلب S3/R2)",
      externalReqEn: "Fully local; Cloud assets require Cloudflare R2 / S3",
      packagesAr: "جميع الباقات (القوالب المميزة: الأساسية فما فوق)",
      packagesEn: "All plans (Premium templates in Basic+)",
      storageAr: "جداول EventInvitation + Dynamic Layers في PostgreSQL",
      storageEn: "EventInvitation & Dynamic Layers in PostgreSQL",
      actionUrl: "/templates",
      actionTextAr: "استعراض الاستوديو والقوالب",
      actionTextEn: "Explore Studio & Templates",
    },
    {
      num: 2,
      titleAr: "إدارة الضيوف وتأكيد الحضور (RSVP & VIP)",
      titleEn: "Guest, RSVP & VIP Management",
      icon: Users,
      descAr: "روابط دعوة مشفرة ومستقلة 256-bit CSPRNG لكل ضيف، تتبع عدد المرافقين، تسجيل الحضور أو الاعتذار الفوري، وقوائم تصنيف كبار الشخصيات.",
      descEn: "Cryptographically unique 256-bit CSPRNG guest invitation links, companion limits, real-time accept/decline tracking, and VIP tagging.",
      statusAr: "يعمل ومختبر بالكامل",
      statusEn: "Operational & Tested",
      statusVariant: "success",
      externalReqAr: "الإرسال التلقائي عبر الرسائل يتطلب حساب مزود (Unifonic / Twilio)",
      externalReqEn: "Auto-dispatch requires provider account (Unifonic / Twilio)",
      packagesAr: "جميع الباقات (سعة الضيوف تتدرج من 50 حتى 1,500+)",
      packagesEn: "All plans (Capacity scales 50 to 1,500+)",
      storageAr: "جداول Guest + GuestRsvp مع فهرسة مشفرة للرموز",
      storageEn: "Guest & GuestRsvp tables with encrypted token index",
      actionUrl: "/dashboard",
      actionTextAr: "إدارة المدعوين والـ RSVP",
      actionTextEn: "Manage Guests & RSVP",
    },
    {
      num: 3,
      titleAr: "محرك التسجيل المخصص (Custom Registration)",
      titleEn: "Custom Registration Engine",
      icon: ClipboardList,
      descAr: "بناء نماذج تسجيل عامة مع حقول مخصصة وإلزامية، ضبط سقف السعة الاستيعابية، منع التسجيل المكرر، وحفظ مباشر في قاعدة بيانات PostgreSQL.",
      descEn: "Dynamic registration form builder with validation rules, capacity enforcement, duplicate protection, and direct PostgreSQL persistence.",
      statusAr: "يعمل ومختبر بالكامل",
      statusEn: "Operational & Tested",
      statusVariant: "success",
      externalReqAr: "مكتفٍ ذاتياً داخل البنية التحتية",
      externalReqEn: "Self-contained within platform infrastructure",
      packagesAr: "الأساسية والمتقدمة والنخبة وباقات الأعمال",
      packagesEn: "Basic, Pro, Luxury & B2B Tiers",
      storageAr: "جداول RegistrationField + RegistrationResponse",
      storageEn: "RegistrationField & RegistrationResponse tables",
      actionUrl: "/events/new",
      actionTextAr: "إنشاء نموذج تسجيل فعاليات",
      actionTextEn: "Create Registration Form",
    },
    {
      num: 4,
      titleAr: "منظومة التذاكر المجانية والمدفوعة",
      titleEn: "Free & Paid Ticketing Commerce",
      icon: Ticket,
      descAr: "فئات تذاكر متعددة مع قفل سعة لمدة 15 دقيقة، حساب خادمي دقيق للضريبة (15%)، محاكاة ساندبوكس مدمجة، وجاهزية للربط الحي مع ميسر وشهادات مدى.",
      descEn: "Tiered ticketing engine with 15-minute locks, 15% server-calculated VAT, sandbox simulation, and production Moyasar gateway readiness.",
      statusAr: "جاهز تجريبياً — يتطلب حساب تاجر للإنتاج",
      statusEn: "Sandbox Ready — Merchant Account for Live",
      statusVariant: "warning",
      externalReqAr: "مفاتيح بوابة Moyasar الرسمية (Publishable + Secret Keys)",
      externalReqEn: "Official Moyasar API Keys (Publishable + Secret Keys)",
      packagesAr: "المتقدمة (Pro)، النخبة (Luxury)، وباقات الأعمال (B2B)",
      packagesEn: "Pro, Luxury, and B2B Plans",
      storageAr: "جداول TicketTier + Order + OrderItem + PaymentAudit",
      storageEn: "TicketTier, Order, OrderItem & PaymentAudit tables",
      actionUrl: "/pricing",
      actionTextAr: "استعراض الباقات والاشتراكات",
      actionTextEn: "Explore Pricing & Plans",
    },
    {
      num: 5,
      titleAr: "بوابات التحضير ومسح الرمز (Multi-Gate QR)",
      titleEn: "Multi-Gate QR Check-In Terminal",
      icon: QrCode,
      descAr: "نظام تحضير يعمل من متصفح أي هاتف ذكي، تجزئة خادمية SHA-256، كشف فوري لبطاقات الفعاليات الأخرى، ومنع تكرار الدخول (Anti-Passback).",
      descEn: "Web-based gate terminal operating on any mobile camera, server-side SHA-256 token hashing, cross-event rejection, and sub-second anti-passback.",
      statusAr: "يعمل ومختبر بالكامل",
      statusEn: "Operational & Tested",
      statusVariant: "success",
      externalReqAr: "كاميرا هاتف أو قارئ باركود هاردوير USB/BT",
      externalReqEn: "Mobile browser camera or hardware USB/BT scanner",
      packagesAr: "جميع الباقات (بوابات متعددة متزامنة في الباقات المتقدمة)",
      packagesEn: "All plans (Multi-gate concurrent in Pro+)",
      storageAr: "جداول AdmissionPass + GateCheckInAudit مع قفل ذري",
      storageEn: "AdmissionPass & GateCheckInAudit tables with atomic locks",
      actionUrl: "/events/new",
      actionTextAr: "تجربة بوابات التحضير والمسح",
      actionTextEn: "Try Gate QR Terminal",
    },
    {
      num: 6,
      titleAr: "إدارة الطاولات والمقاعد المرقمة (Seating OS)",
      titleEn: "Banquet Tables & Numbered Seating",
      icon: LayoutGrid,
      descAr: "مخططات SVG تفاعلية لطاولات الولائم والمسارح والمدرجات، حجز ذري يمنع بيع المقعد مرتين، وتثبيت التذكرة على المقعد بعد الدفع.",
      descEn: "Interactive SVG floor plans for banquet halls and auditoriums with atomic seat locks that guarantee zero double-bookings.",
      statusAr: "يعمل ومختبر بالكامل",
      statusEn: "Operational & Tested",
      statusVariant: "success",
      externalReqAr: "مكتفٍ ذاتياً — لا يحتاج خدمات خارجية",
      externalReqEn: "Self-contained — No external vendor needed",
      packagesAr: "المتقدمة والنخبة وباقات الأعمال",
      packagesEn: "Pro, Luxury & B2B Tiers",
      storageAr: "جداول VenueMap + VenueTable + VenueSeat",
      storageEn: "VenueMap, VenueTable & VenueSeat tables",
      actionUrl: "/events/new",
      actionTextAr: "تخطيط الطاولات والمقاعد",
      actionTextEn: "Plan Tables & Seating",
    },
    {
      num: 7,
      titleAr: "مساعد الذكاء الاصطناعي التشغيلي",
      titleEn: "Operational AI Intelligence",
      icon: Bot,
      descAr: "مساعد ذكي معزول لصياغة نصوص الدعوات، اقتراح الهويات البصرية، إدارة مسارات الجداول الزمنية، مع وضع محلي حتمي (Deterministic Fallback) في حال غياب المفتاح.",
      descEn: "Scoped AI assistants for invitation copywriting, visual styling, schedule planning, featuring a local deterministic fallback when keys are absent.",
      statusAr: "توليد مفعّل — يتطلب مفتاح API للذكاء الحي",
      statusEn: "Active — Live API Key for Dynamic LLM",
      statusVariant: "gold",
      externalReqAr: "مفتاح Google Gemini API للإنتاج (يتوفر خيار حتمي داخلياً)",
      externalReqEn: "Google Gemini API Key for live LLM (local fallback active)",
      packagesAr: "جميع الباقات (رصيد الذكاء الاصطناعي يتدرج من 5 إلى 150+)",
      packagesEn: "All plans (AI credits 5 to 150+)",
      storageAr: "جدول AiCreditAudit + حصة المنظمة المستقلة",
      storageEn: "AiCreditAudit table & isolated organization quota",
      actionUrl: "/templates",
      actionTextAr: "تجربة مساعد الذكاء الاصطناعي",
      actionTextEn: "Try AI Copywriting Assistant",
    },
    {
      num: 8,
      titleAr: "التقارير والتحليلات وسجلات التدقيق",
      titleEn: "Analytics, Reports & Audit Ledger",
      icon: BarChart3,
      descAr: "لوحة مؤشرات لحظية لمعدلات الحضور وبيع التذاكر، فصل إيرادات المحاكاة عن الإيرادات الحقيقية، وتصدير كامل للبيانات بصيغة CSV تدعم العربية UTF-8.",
      descEn: "Real-time attendance and revenue analytics, strict separation of simulated vs settled revenue, immutable audit trails, and UTF-8 CSV exports.",
      statusAr: "يعمل ومختبر بالكامل",
      statusEn: "Operational & Tested",
      statusVariant: "success",
      externalReqAr: "مكتفٍ ذاتياً داخل منصة إنفايليكس",
      externalReqEn: "Self-contained within the INVAILIX platform",
      packagesAr: "الأساسية والمتقدمة والنخبة وباقات الأعمال",
      packagesEn: "Basic, Pro, Luxury & B2B Tiers",
      storageAr: "سجلات AuditLog غير قابلة للتعديل + مؤشرات مجمعة",
      storageEn: "Immutable AuditLog entries & aggregated metrics",
      actionUrl: "/analyst",
      actionTextAr: "استعراض بوابة المحلل والتدقيق",
      actionTextEn: "Open Analyst BI & Audit Center",
    },
    {
      num: 9,
      titleAr: "مولّد الفيديو المتحرك (2-Slide Reels) والفتحات السينمائية",
      titleEn: "Animated Video Reels & Tactile Openers",
      icon: Film,
      descAr: "محرك توليد فيديو داخل المتصفح بمشهدين قصصيين وإطار اللؤلؤ الزجاجي + ٧ فتحات سينمائية (ستائر الحرير، الخدش الذهبي، بوابات القصر) + بطاقات خدش الموعد.",
      descEn: "In-browser 2-slide pearl-gold video reel renderer, 7 interactive opening animations, and HTML5 canvas scratch-to-reveal date cards.",
      statusAr: "يعمل مباشرة في المتصفح (WebM)",
      statusEn: "Live Browser WebM Engine",
      statusVariant: "success",
      externalReqAr: "مكتفٍ ذاتياً بالكامل داخل المتصفح — صفر تكاليف خارجية",
      externalReqEn: "100% client-side zero external vendor dependency",
      packagesAr: "جميع الباقات التفاعلية وعوالم المناسبات الخمسة",
      packagesEn: "All Interactive Packages & 5 Occasion Worlds",
      storageAr: "تنزيل مباشر بصيغة WebM + إعدادات القالب بالاستوديو",
      storageEn: "Direct WebM export + live Studio sync",
      actionUrl: "/occasions",
      actionTextAr: "جرّب مولّد الفيديو الآن",
      actionTextEn: "Try Live Video Reel Studio",
    },
    {
      num: 10,
      titleAr: "العوالم الخمسة ومهندس التصميم بالذكاء الاصطناعي (AI Concierge)",
      titleEn: "5 Separate Occasion Worlds & AI Designer Concierge",
      icon: Wand2,
      descAr: "عوالم منفصلة للزفاف والخطوبة والتخرج وأعياد الميلاد وحفلات الأولاد، مع مساعد AI تفاعلي يحلل طلبك العربي أو الإنجليزي ويصمّم الدعوة والفيديو فورياً.",
      descEn: "5 separated celebration worlds paired with a live conversational AI Concierge that generates cards, copy, and pre-filled events.",
      statusAr: "يعمل ومختبر بالكامل",
      statusEn: "Operational & Tested",
      statusVariant: "gold",
      externalReqAr: "يدعم Gemini AI مع محرك محلي ذكي مضمون 100%",
      externalReqEn: "Gemini AI optional with guaranteed smart local engine",
      packagesAr: "مشمول للتجربة الفورية وجميع الباقات",
      packagesEn: "Included for instant preview across all tiers",
      storageAr: "نقطة /api/v1/ai/concierge + سجل قوالب العوالم",
      storageEn: "/api/v1/ai/concierge & curated worlds registry",
      actionUrl: "/#ai-concierge",
      actionTextAr: "تحدّث مع مهندس الـ AI الآن",
      actionTextEn: "Launch AI Concierge Now",
    },
  ];

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col selection:bg-[#BC9368]/30">
      <Navigation />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-12 space-y-12">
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
              {locale === "ar" ? "الأنظمة العشرة المتكاملة للمنصة" : "Ten Integrated Platform Systems"}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold text-[#FFFFFF] font-arabic">
            {locale === "ar" ? "منظومة إنفايليكس لإدارة الفعاليات" : "The INVAILIX Core Architecture"}
          </h1>

          <p className="text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
            {locale === "ar"
              ? "بنية تشغيلية شاملة تضم 10 أنظمة مترابطة تدير رحلة المناسبة كاملة: من مولّد الفيديو التفاعلي والذكاء الاصطناعي وبطاقات الخدش، إلى الروابط المشفرة وبوابات المسح QR والتقارير."
              : "An enterprise-grade architecture comprising ten interconnected engines covering the full celebration lifecycle: from AI Design Concierge, 2-slide video reels and scratch cards, to QR check-in gates and analytics."}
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
                className="border-[#5A5759]/30 bg-[#252322] hover:border-[#BC9368]/60 transition-all p-4 flex flex-col justify-between"
              >
                <div>
                  <CardHeader className="p-0 mb-3">
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-10 h-10 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/40 flex items-center justify-center text-[#BC9368]">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={sys.statusVariant}
                          className="text-[10px] font-medium"
                        >
                          {locale === "ar" ? sys.statusAr : sys.statusEn}
                        </Badge>
                        <Badge variant="neutral" className="text-[10px] border border-[#BC9368]/40 text-[#D5B490]">
                          {locale === "ar" ? `النظام #${sys.num}` : `System #${sys.num}`}
                        </Badge>
                      </div>
                    </div>
                    <CardTitle className="text-base text-[#FFFFFF] font-arabic">
                      {locale === "ar" ? sys.titleAr : sys.titleEn}
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="p-0 text-xs text-[#D4D0CD] leading-relaxed space-y-3">
                    <p>{locale === "ar" ? sys.descAr : sys.descEn}</p>

                    <div className="pt-2 border-t border-[#5A5759]/20 space-y-1.5 text-[11px]">
                      <div className="flex items-start gap-2">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#BC9368] shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[#D5B490] font-medium">
                            {locale === "ar" ? "شمول الباقات: " : "Plan Inclusion: "}
                          </span>
                          <span className="text-[#FFFFFF]">{locale === "ar" ? sys.packagesAr : sys.packagesEn}</span>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <Key className="w-3.5 h-3.5 text-[#BC9368] shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[#D5B490] font-medium">
                            {locale === "ar" ? "متطلبات الربط: " : "External Setup: "}
                          </span>
                          <span className="text-[#FFFFFF]">{locale === "ar" ? sys.externalReqAr : sys.externalReqEn}</span>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <Database className="w-3.5 h-3.5 text-[#BC9368] shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[#D5B490] font-medium">
                            {locale === "ar" ? "حفظ البيانات: " : "Data Storage: "}
                          </span>
                          <span className="text-[#D4D0CD]">{locale === "ar" ? sys.storageAr : sys.storageEn}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </div>

                <div className="pt-4 mt-4 border-t border-[#5A5759]/20 flex items-center justify-between">
                  <Link href={sys.actionUrl} className="w-full">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full justify-between border-[#BC9368]/40 hover:border-[#BC9368] text-[#D5B490] hover:text-[#FFFFFF] text-xs h-9"
                    >
                      <span>{locale === "ar" ? sys.actionTextAr : sys.actionTextEn}</span>
                      <ArrowIcon className="w-3.5 h-3.5 ms-2 text-[#BC9368]" />
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Embedded Smart Package Calculator inside Services Hub */}
        <div className="rounded-3xl overflow-hidden border border-[#BC9368]/30">
          <SmartEventCalculator />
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
          <div className="flex items-center gap-3 shrink-0">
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
