"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Button, Badge } from "@sharrifna/ui";
import {
  Sparkles,
  Heart,
  Award,
  Layers,
  Flame,
  ArrowLeft,
  ArrowRight,
  Eye,
  Check,
  Baby,
  GraduationCap,
  PartyPopper,
} from "lucide-react";

function TemplatesContent() {
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;
  const searchParams = useSearchParams();

  const categories = [
    { id: "ALL", ar: "كافة النماذج", en: "All Templates" },
    { id: "WEDDING", ar: "أعراس وزفاف", en: "Weddings" },
    { id: "CELEBRATION", ar: "احتفالات ومناسبات خاصة", en: "Celebrations" },
    { id: "GRADUATION", ar: "حفلات التخرج", en: "Graduations" },
    { id: "NEWBORN", ar: "إعلان واستقبال مولود", en: "Newborn & Reception" },
    { id: "CORPORATE", ar: "مؤتمرات وأعمال", en: "Corporate & Summits" },
    { id: "EXHIBITION", ar: "معارض ومنتديات", en: "Exhibitions" },
    { id: "PRIVATE", ar: "مناسبات خاصة وتكريم", en: "Private Banquets" },
  ];

  const templates = [
    {
      id: "tpl-1",
      titleAr: "ليالي الأنس الفاخرة",
      titleEn: "Layali Al-Uns Luxury Wedding",
      category: "WEDDING",
      badgeAr: "الأكثر تميزاً",
      badgeEn: "Signature Luxury",
      poemAr: "«شَرِّفونا بحضوركم يكتمل سرورنا، وفي ليلة البهجة نلتقي بكم»",
      descAr: "دعوة زفاف فاخرة مع أبيات شعرية مؤتمتة، ختم شمعي رقمي، وإدارة دقيقة للمرافقين والطاولات.",
      descEn: "Bespoke wedding card with luxury Arabic calligraphy, wax seal animations, and companion reservations.",
      icon: Heart,
    },
    {
      id: "tpl-5",
      titleAr: "فرحة العمر — زفاف كلاسيكي",
      titleEn: "Classic Elegance Wedding",
      category: "WEDDING",
      badgeAr: "تراثي فاخر",
      badgeEn: "Classic Gold",
      poemAr: "«بارك الله لهما وبارك عليهما وجمع بينهما في خير»",
      descAr: "طابع تراثي مع نقوش نجدية وحجازية أصيلة وتذهيب رقمي عالي الجودة.",
      descEn: "Authentic Saudi heritage geometric motifs and gold foil rendering.",
      icon: Heart,
    },
    {
      id: "tpl-celebration",
      titleAr: "إكليل الفرح والبهجة — احتفالات ومناسبات خاصة",
      titleEn: "Celebration Joy & Family Banquets",
      category: "CELEBRATION",
      badgeAr: "احتفالات مميزة",
      badgeEn: "Celebration",
      poemAr: "«أهلاً بكم في ليلة الفرح والمسرات، تزدان بكم محافلنا وتكتمل أوقاتنا»",
      descAr: "تصميم احتفالي مفعم بالحياة والبهجة للمناسبات العائلية والأعياد واللقاءات الخاصة.",
      descEn: "Vibrant and celebratory design for family anniversaries, milestones, and private parties.",
      icon: PartyPopper,
    },
    {
      id: "tpl-graduation",
      titleAr: "تتويج الإنجاز والتميز — حفل تخرج وتفوق",
      titleEn: "Graduation Honors & Academic Excellence",
      category: "GRADUATION",
      badgeAr: "حفل تخرج",
      badgeEn: "Academic Honors",
      poemAr: "«حصاد السنين وفرحة الإنجاز تكتمل بوجودكم معنا في يوم التتويج»",
      descAr: "قالب مخصص لاحتفالات التخرج والتفوق الأكاديمي مع بطاقات تقدير وشعارات التميز.",
      descEn: "Specialized design for graduation ceremonies and academic honors with prestigious emblems.",
      icon: GraduationCap,
    },
    {
      id: "tpl-newborn",
      titleAr: "بشارة قدوم المولود — غيث وريما",
      titleEn: "Newborn Arrival & Baby Reception",
      category: "NEWBORN",
      badgeAr: "بشارة مولود",
      badgeEn: "Newborn Arrival",
      poemAr: "«بورك لكم في الموهوب وشكرتم الواهب وبلغ أشده ورزقتم بره»",
      descAr: "دعوة وبشارة قدوم مولود بطابع فلكي مذهب فاخر مع بطاقة تهنئة وتأكيد حضور الأهل والأحباب.",
      descEn: "Bespoke newborn celebration announcement with golden celestial motifs and guest reception RSVP.",
      icon: Baby,
    },
    {
      id: "tpl-2",
      titleAr: "قمة الابتكار والريادة السنوية",
      titleEn: "Annual Tech Innovation Summit",
      category: "CORPORATE",
      badgeAr: "مؤتمرات",
      badgeEn: "Summit Pass",
      poemAr: "«ملتقى قادة المستقبل لصياغة الغد الرقمي برؤية طموحة»",
      descAr: "تذاكر رقمية متعددة الفئات، جدول تفاعلي للجلسات، وفوترة إلكترونية متوافقة مع الأنظمة.",
      descEn: "Executive ticket pass with agenda milestones, speaker badges, and QR gate verification.",
      icon: Award,
    },
    {
      id: "tpl-6",
      titleAr: "ملتقى الأعمال والشراكات",
      titleEn: "B2B Executive Networking Gala",
      category: "CORPORATE",
      badgeAr: "شبكات أعمال",
      badgeEn: "Networking",
      poemAr: "«جسور التعاون وآفاق الفرص الاستثمارية الواعدة»",
      descAr: "بطاقات تعريفية للمشاركين مع رمز QR لتبادل جهات الاتصال ودخول القاعات الخاصة.",
      descEn: "Smart networking badges with fast gate clearance and VIP lounge access.",
      icon: Sparkles,
    },
    {
      id: "tpl-3",
      titleAr: "معرض الفنون والتراث الثقافي",
      titleEn: "Heritage & Cultural Art Forum",
      category: "EXHIBITION",
      badgeAr: "معارض",
      badgeEn: "Exhibition",
      poemAr: "«أصالة الماضي تلتقي بآفاق المستقبل في أمسية فنية مبهرة»",
      descAr: "تسجيل فوري مجاني مع تنظيم تفويج الحضور ومسح فوري عند البوابات.",
      descEn: "High-capacity registration with smart crowd ingress scheduling.",
      icon: Layers,
    },
    {
      id: "tpl-4",
      titleAr: "حفل العشاء والتكريم الدبلوماسي",
      titleEn: "Diplomatic Honorary Banquet",
      category: "PRIVATE",
      badgeAr: "كبار الشخصيات",
      badgeEn: "VIP Protocol",
      poemAr: "«تقديراً لمسيرتكم العطاء وتكريماً لجهودكم الاستثنائية»",
      descAr: "دعوة مقيدة بروابط شخصية مشفرة، تتطلب تأكيد الحضور المسبق ومقاعد محددة.",
      descEn: "Strict tokenized access with custom protocol seating assignments.",
      icon: Flame,
    },
  ];

  // Resolve initial category from URL query parameters
  const queryCategory = searchParams.get("category");
  const normalizedQueryCategory = useMemo(() => {
    if (!queryCategory) return "ALL";
    const cleaned = queryCategory.trim().toLowerCase();
    if (cleaned === "wedding" || cleaned === "weddings") return "WEDDING";
    if (cleaned === "celebration" || cleaned === "celebrations") return "CELEBRATION";
    if (cleaned === "graduation" || cleaned === "graduations") return "GRADUATION";
    if (cleaned === "newborn" || cleaned === "baby") return "NEWBORN";
    if (cleaned === "corporate" || cleaned === "business") return "CORPORATE";
    if (cleaned === "exhibition" || cleaned === "forum") return "EXHIBITION";
    if (cleaned === "private" || cleaned === "gala") return "PRIVATE";
    return cleaned.toUpperCase();
  }, [queryCategory]);

  const [selectedCategory, setSelectedCategory] = useState<string>(normalizedQueryCategory);

  useEffect(() => {
    setSelectedCategory(normalizedQueryCategory);
  }, [normalizedQueryCategory]);

  const filteredTemplates =
    selectedCategory === "ALL"
      ? templates
      : templates.filter((t) => t.category === selectedCategory);

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col selection:bg-[#BC9368]/30">
      <Navigation />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Page Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#252322] border border-[#BC9368]/30">
            <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
            <span className="text-xs font-semibold text-[#D5B490]">
              {locale === "ar" ? "معرض التصاميم المعتمدة" : "Curated Template Library"}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold text-[#FFFFFF] font-arabic">
            {locale === "ar" ? "دعوات فاخرة تصنع هيبة مناسبتك" : "Luxury Templates Crafted for Prestige"}
          </h1>

          <p className="text-sm sm:text-base text-[#D4D0CD] leading-relaxed">
            {locale === "ar"
              ? "استعرض تشكيلة من أحدث النماذج الرقمية الفاخرة المجهزة بكافة محركات الذكاء الاصطناعي وإدارة الضيوف."
              : "Browse bespoke invitations and event pass templates powered by AI and enterprise gate intelligence."}
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-5 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                selectedCategory === cat.id
                  ? "bg-[#BC9368] text-[#0C0A0A] font-bold shadow-[0_2px_15px_rgba(188,147,104,0.35)]"
                  : "bg-[#252322] text-[#D4D0CD] hover:text-[#FFFFFF] border border-[#5A5759]/30 hover:border-[#BC9368]/50"
              }`}
            >
              {locale === "ar" ? cat.ar : cat.en}
            </button>
          ))}
        </div>

        {/* Empty State when no templates match the selected category */}
        {filteredTemplates.length === 0 ? (
          <div className="text-center py-16 px-6 bg-[#252322] border border-[#5A5759]/30 rounded-3xl max-w-2xl mx-auto space-y-5 my-8 shadow-xl">
            <div className="w-16 h-16 rounded-full bg-[#1B1B1B] border border-[#BC9368]/40 mx-auto flex items-center justify-center text-[#BC9368]">
              <Layers className="w-8 h-8 opacity-80" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-white font-arabic">
                {locale === "ar"
                  ? "لا توجد نماذج متوفرة في هذا التصنيف حالياً"
                  : "No templates available in this category currently"}
              </h3>
              <p className="text-sm text-[#D4D0CD] max-w-md mx-auto leading-relaxed">
                {locale === "ar"
                  ? "يمكنك استعراض النماذج في التصنيفات الأخرى أو البدء بإنشاء وتخصيص بطاقتك الخاصة مباشرة من استوديو الدعوات."
                  : "You can explore designs in other categories or start designing your bespoke invitation directly in the studio."}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
              <button
                onClick={() => setSelectedCategory("ALL")}
                className="px-5 py-2.5 rounded-xl bg-[#BC9368] text-[#0C0A0A] font-bold text-xs hover:bg-[#D5B490] transition-colors cursor-pointer shadow-md"
              >
                {locale === "ar" ? "استعراض كافة النماذج" : "Browse All Templates"}
              </button>
              <Link href="/events/new">
                <Button
                  size="sm"
                  variant="outline"
                  className="border-[#5A5759] text-white hover:border-[#BC9368] text-xs"
                >
                  {locale === "ar" ? "إنشاء مناسبة جديدة" : "Create New Event"}
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          /* Templates Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredTemplates.map((tpl) => {
              const Icon = tpl.icon;
              return (
                <div
                  key={tpl.id}
                  className="group rounded-2xl bg-[#252322] border border-[#5A5759]/30 hover:border-[#BC9368] overflow-hidden transition-all flex flex-col justify-between shadow-xl"
                >
                  <div className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold px-2.5 py-1 rounded bg-[#1B1B1B] text-[#BC9368] border border-[#BC9368]/30">
                        {locale === "ar" ? tpl.badgeAr : tpl.badgeEn}
                      </span>
                      <Icon className="w-4 h-4 text-[#BC9368]" />
                    </div>

                    <h3 className="text-xl font-bold text-[#FFFFFF] font-arabic group-hover:text-[#D5B490] transition-colors">
                      {locale === "ar" ? tpl.titleAr : tpl.titleEn}
                    </h3>

                    <div className="p-3.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/20 text-xs text-[#D5B490] font-arabic leading-relaxed">
                      {tpl.poemAr}
                    </div>

                    <p className="text-xs text-[#D4D0CD] leading-relaxed">
                      {locale === "ar" ? tpl.descAr : tpl.descEn}
                    </p>
                  </div>

                  <div className="p-4 bg-[#1B1B1B]/70 border-t border-[#5A5759]/30 flex items-center justify-between">
                    <span className="text-xs text-[#D4D0CD]/70">
                      {locale === "ar" ? "جاهز للتخصيص الفوري" : "Ready for AI Studio"}
                    </span>
                    <Link href={`/events/new?category=${tpl.category}`}>
                      <Button
                        size="sm"
                        className="bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A] font-bold text-xs"
                      >
                        {locale === "ar" ? "استخدم هذا النموذج" : "Use Template"}
                        <ArrowIcon className="w-3.5 h-3.5 ms-1" />
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function TemplatesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#1B1B1B]" />}>
      <TemplatesContent />
    </Suspense>
  );
}
