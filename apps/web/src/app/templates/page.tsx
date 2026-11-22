"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Button } from "@sharrifna/ui";
import {
  Sparkles,
  Heart,
  Award,
  Layers,
  Flame,
  ArrowLeft,
  ArrowRight,
  Baby,
  GraduationCap,
  PartyPopper,
  AlertCircle,
  CheckCircle2,
  Eye,
  X,
  Smartphone,
} from "lucide-react";
import { InvitationOpeningExperience } from "@/components/invitation/InvitationOpeningExperience";
import { InvitationRenderer } from "@/components/InvitationRenderer";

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
      slug: "signature-elegance",
      titleAr: "ليالي الأنس الفاخرة",
      titleEn: "Layali Al-Uns Luxury Wedding",
      category: "WEDDING",
      eventType: "WEDDING",
      badgeAr: "الأكثر تميزاً",
      badgeEn: "Signature Luxury",
      poemAr: "«شَرِّفونا بحضوركم يكتمل سرورنا، وفي ليلة البهجة نلتقي بكم»",
      descAr: "دعوة زفاف فاخرة مع أبيات شعرية مؤتمتة، ختم شمعي رقمي، وإدارة دقيقة للمرافقين والطاولات.",
      descEn: "Bespoke wedding card with luxury Arabic calligraphy, wax seal animations, and companion reservations.",
      icon: Heart,
      isFullySupported: true,
    },
    {
      id: "tpl-5",
      slug: "engagement-serenade",
      titleAr: "فرحة العمر — زفاف كلاسيكي",
      titleEn: "Classic Elegance Wedding",
      category: "WEDDING",
      eventType: "WEDDING",
      badgeAr: "تراثي فاخر",
      badgeEn: "Classic Gold",
      poemAr: "«بارك الله لهما وبارك عليهما وجمع بينهما في خير»",
      descAr: "طابع تراثي مع نقوش نجدية وحجازية أصيلة وتذهيب رقمي عالي الجودة.",
      descEn: "Authentic Saudi heritage geometric motifs and gold foil rendering.",
      icon: Heart,
      isFullySupported: true,
    },
    {
      id: "tpl-celebration",
      slug: "celebration-joy",
      titleAr: "إكليل الفرح والبهجة — احتفالات ومناسبات خاصة",
      titleEn: "Celebration Joy & Family Banquets",
      category: "CELEBRATION",
      eventType: "PRIVATE",
      badgeAr: "احتفالات مميزة",
      badgeEn: "Celebration",
      poemAr: "«أهلاً بكم في ليلة الفرح والمسرات، تزدان بكم محافلنا وتكتمل أوقاتنا»",
      descAr: "تصميم احتفالي مفعم بالحياة والبهجة للمناسبات العائلية والأعياد واللقاءات الخاصة.",
      descEn: "Vibrant and celebratory design for family anniversaries, milestones, and private parties.",
      icon: PartyPopper,
      isFullySupported: true,
    },
    {
      id: "tpl-graduation",
      slug: "graduation-honors",
      titleAr: "تتويج الإنجاز والتميز — حفل تخرج وتفوق",
      titleEn: "Graduation Honors & Academic Excellence",
      category: "GRADUATION",
      eventType: "GRADUATION",
      badgeAr: "حفل تخرج",
      badgeEn: "Academic Honors",
      poemAr: "«حصاد السنين وفرحة الإنجاز تكتمل بوجودكم معنا في يوم التتويج»",
      descAr: "قالب مخصص لاحتفالات التخرج والتفوق الأكاديمي مع بطاقات تقدير وشعارات التميز.",
      descEn: "Specialized design for graduation ceremonies and academic honors with prestigious emblems.",
      icon: GraduationCap,
      isFullySupported: true,
    },
    {
      id: "tpl-newborn",
      slug: "newborn-blessing",
      titleAr: "بشارة قدوم المولود — غيث وريما",
      titleEn: "Newborn Arrival & Baby Reception",
      category: "NEWBORN",
      eventType: "NEWBORN",
      badgeAr: "بشارة مولود",
      badgeEn: "Newborn Arrival",
      poemAr: "«بورك لكم في الموهوب وشكرتم الواهب وبلغ أشده ورزقتم بره»",
      descAr: "دعوة وبشارة قدوم مولود بطابع فلكي مذهب فاخر مع بطاقة تهنئة وتأكيد حضور الأهل والأحباب.",
      descEn: "Bespoke newborn celebration announcement with golden celestial motifs and guest reception RSVP.",
      icon: Baby,
      isFullySupported: true,
    },
    {
      id: "tpl-2",
      slug: "tech-summit",
      titleAr: "قمة الابتكار والريادة السنوية",
      titleEn: "Annual Tech Innovation Summit",
      category: "CORPORATE",
      eventType: "CONFERENCE",
      badgeAr: "مؤتمرات",
      badgeEn: "Summit Pass",
      poemAr: "«ملتقى قادة المستقبل لصياغة الغد الرقمي برؤية طموحة»",
      descAr: "تذاكر رقمية متعددة الفئات، جدول تفاعلي للجلسات، وفوترة إلكترونية متوافقة مع الأنظمة.",
      descEn: "Executive ticket pass with agenda milestones, speaker badges, and QR gate verification.",
      icon: Award,
      isFullySupported: false,
      betaNoticeAr: "معاينة تجريبية — يتطلب تخصيص شارات وجداول المؤتمر يدوياً في الاستوديو.",
      betaNoticeEn: "Preview Beta — requires manual badge and agenda customization in studio.",
    },
    {
      id: "tpl-6",
      slug: "b2b-networking",
      titleAr: "ملتقى الأعمال والشراكات",
      titleEn: "B2B Executive Networking Gala",
      category: "CORPORATE",
      eventType: "CORPORATE",
      badgeAr: "شبكات أعمال",
      badgeEn: "Networking",
      poemAr: "«جسور التعاون وآفاق الفرص الاستثمارية الواعدة»",
      descAr: "بطاقات تعريفية للمشاركين مع رمز QR لتبادل جهات الاتصال ودخول القاعات الخاصة.",
      descEn: "Smart networking badges with fast gate clearance and VIP lounge access.",
      icon: Sparkles,
      isFullySupported: false,
      betaNoticeAr: "معاينة تجريبية — بوابات الأعمال وقاعات الشركاء تخضع للتخصيص اليدوي.",
      betaNoticeEn: "Preview Beta — B2B lounges and partnership gates require manual setup.",
    },
    {
      id: "tpl-3",
      slug: "heritage-art-forum",
      titleAr: "معرض الفنون والتراث الثقافي",
      titleEn: "Heritage & Cultural Art Forum",
      category: "EXHIBITION",
      eventType: "EXHIBITION",
      badgeAr: "معارض",
      badgeEn: "Exhibition",
      poemAr: "«أصالة الماضي تلتقي بآفاق المستقبل في أمسية فنية مبهرة»",
      descAr: "تسجيل فوري مجاني مع تنظيم تفويج الحضور ومسح فوري عند البوابات.",
      descEn: "High-capacity registration with smart crowd ingress scheduling.",
      icon: Layers,
      isFullySupported: false,
      betaNoticeAr: "معاينة تجريبية — إدارة أجنحة المعارض وتفويج الزوار متاحة كنموذج مخصص.",
      betaNoticeEn: "Preview Beta — booth mapping and crowd scheduling available as custom layout.",
    },
    {
      id: "tpl-4",
      slug: "diplomatic-banquet",
      titleAr: "حفل العشاء والتكريم الدبلوماسي",
      titleEn: "Diplomatic Honorary Banquet",
      category: "PRIVATE",
      eventType: "PRIVATE",
      badgeAr: "كبار الشخصيات",
      badgeEn: "VIP Protocol",
      poemAr: "«تقديراً لمسيرتكم العطاء وتكريماً لجهودكم الاستثنائية»",
      descAr: "دعوة مقيدة بروابط شخصية مشفرة، تتطلب تأكيد الحضور المسبق ومقاعد محددة.",
      descEn: "Strict tokenized access with custom protocol seating assignments.",
      icon: Flame,
      isFullySupported: true,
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
  const [previewingTemplate, setPreviewingTemplate] = useState<any | null>(null);
  const [rsvpToastMessage, setRsvpToastMessage] = useState<string | null>(null);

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

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10 sm:space-y-12">
        {/* Page Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 pt-4 sm:pt-6">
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
              className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredTemplates.map((tpl) => {
              const Icon = tpl.icon;
              return (
                <div
                  key={tpl.id}
                  className="group rounded-2xl bg-[#252322] border border-[#5A5759]/30 hover:border-[#BC9368] overflow-hidden transition-all flex flex-col justify-between shadow-xl"
                >
                  <div className="p-5 sm:p-6 space-y-4">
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

                    {/* Transparency Notice for Beta / Limited Support Templates */}
                    {!tpl.isFullySupported && tpl.betaNoticeAr && (
                      <div className="p-2.5 rounded-lg bg-amber-950/30 border border-amber-500/30 text-[11px] text-amber-300/90 flex items-start gap-1.5 leading-snug">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        <span>{locale === "ar" ? tpl.betaNoticeAr : tpl.betaNoticeEn}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-4 bg-[#1B1B1B]/70 border-t border-[#5A5759]/30 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs text-[#D4D0CD]/75">
                      {tpl.isFullySupported ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{locale === "ar" ? "جاهز للاستوديو" : "Ready for AI Studio"}</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                          <span className="text-amber-300/80">
                            {locale === "ar" ? "معاينة تجريبية" : "Preview Beta"}
                          </span>
                        </>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setPreviewingTemplate(tpl)}
                        className="border-[#BC9368]/50 text-[#D5B490] hover:text-white hover:border-[#BC9368] text-xs px-2.5 sm:px-3 bg-transparent cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 me-1 text-[#BC9368]" />
                        {locale === "ar" ? "معاينة الدعوة" : "Preview"}
                      </Button>
                      <Link
                        href={`/checkout?templateId=${tpl.slug || tpl.id}&category=${tpl.category}&eventType=${tpl.eventType}`}
                      >
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-[#5A5759] text-white hover:border-[#BC9368] text-xs font-medium"
                        >
                          {locale === "ar" ? "شراء القالب" : "Buy Template"}
                        </Button>
                      </Link>
                      <Link
                        href={`/checkout?templateId=${tpl.slug || tpl.id}&category=${tpl.category}&eventType=${tpl.eventType}${tpl.category === "WEDDING" ? "&plan=B2C_PRO" : ""}`}
                      >
                        <Button
                          size="sm"
                          className="bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A] font-bold text-xs hover:from-[#D5B490] hover:to-[#BC9368]"
                        >
                          {tpl.category === "WEDDING"
                            ? (locale === "ar" ? "حجز مع باقة الزفاف (449 ر.س)" : "Use with Wedding Pro (449 SAR)")
                            : (locale === "ar" ? "شراء مع الباقة" : "Buy with Plan")}
                          <ArrowIcon className="w-3.5 h-3.5 ms-1" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Mobile Guest Experience Preview Modal */}
        {previewingTemplate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4 overflow-y-auto">
            <div className="relative w-full max-w-lg bg-[#0C0A0A] border border-[#BC9368]/50 rounded-3xl shadow-[0_20px_70px_rgba(0,0,0,0.95)] overflow-hidden flex flex-col my-auto max-h-[92vh]">
              {/* Modal Header */}
              <div className="flex items-center justify-between px-5 py-3.5 bg-[#1B1B1B] border-b border-[#5A5759]/30">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[#BC9368]" />
                  <span className="text-xs font-bold text-white">
                    {locale === "ar"
                      ? `تجربة معاينة الضيف — ${previewingTemplate.titleAr}`
                      : `Guest Experience Preview — ${previewingTemplate.titleEn}`}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setPreviewingTemplate(null);
                    setRsvpToastMessage(null);
                  }}
                  className="p-1 rounded-full text-[#D4D0CD] hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Toast Message if RSVP clicked */}
              {rsvpToastMessage && (
                <div className="mx-4 mt-3 p-3 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 text-xs text-center animate-fadeIn flex items-center justify-between">
                  <span>{rsvpToastMessage}</span>
                  <button onClick={() => setRsvpToastMessage(null)} className="text-emerald-400 font-bold ml-2">×</button>
                </div>
              )}

              {/* Modal Body: Scrollable Mobile Viewport */}
              <div className="flex-1 overflow-y-auto p-3 sm:p-5 flex flex-col items-center">
                {/* Simulated Smartphone Shell */}
                <div className="w-full max-w-[390px] rounded-[36px] bg-[#161413] border-4 border-[#25221F] shadow-2xl overflow-hidden relative">
                  {/* Smartphone Top Notch / Dynamic Island */}
                  <div className="w-full bg-[#161413] pt-2 pb-1 flex justify-center items-center z-30">
                    <div className="w-24 h-4 bg-black rounded-full border border-[#5A5759]/30 flex items-center justify-end px-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#BC9368]/50" />
                    </div>
                  </div>

                  {/* Inside Screen Content: Luxury Animated Opener */}
                  <div className="min-h-[560px] bg-[#1B1B1B]">
                    <InvitationOpeningExperience
                      variant="ROYAL_ENVELOPE"
                      allowVariantSwitch={true}
                      recipientName={locale === "ar" ? "سعادة الأستاذ سلطان التميمي" : "Mr. Sultan Al-Tamimi"}
                      hostsText={locale === "ar" ? "عائلة الحسون وعائلة آل سعود الكرام" : "The Hassoun & Al-Saud Families"}
                      headline={
                        previewingTemplate.category === "WEDDING"
                          ? locale === "ar"
                            ? "حفل زفاف عبدالرحمن & نورة"
                            : "Wedding of Abdulrahman & Noura"
                          : locale === "ar"
                          ? previewingTemplate.titleAr
                          : previewingTemplate.titleEn
                      }
                      eventDate="2026-12-15T19:00:00Z"
                    >
                      <InvitationRenderer
                        event={{
                          id: "preview_event",
                          name:
                            previewingTemplate.category === "WEDDING"
                              ? locale === "ar"
                                ? "حفل زفاف عبدالرحمن & نورة"
                                : "Wedding of Abdulrahman & Noura"
                              : locale === "ar"
                              ? previewingTemplate.titleAr
                              : previewingTemplate.titleEn,
                          slug: previewingTemplate.slug || "preview-event",
                          eventType: previewingTemplate.eventType || "WEDDING",
                          accessModel: "PRIVATE_INVITATION",
                          startDateTime: "2026-12-15T19:00:00Z",
                          endDateTime: "2026-12-15T23:30:00Z",
                          venueName:
                            locale === "ar"
                              ? "قاعة ريتز كارلتون الفاخرة — الرياض"
                              : "The Ritz-Carlton Grand Hall - Riyadh",
                          venueAddress:
                            locale === "ar"
                              ? "طريق مكة المكرمة، الهدا، الرياض"
                              : "Makkah Road, Al-Hada, Riyadh",
                          schedules: [
                            {
                              title: locale === "ar" ? "استقبال الضيوف والترحيب" : "Guest Arrival & Welcome",
                              startTime: "8:00 PM",
                              description: locale === "ar" ? "تقديم القهوة السعودية والبخور" : "Saudi Coffee & Welcome Protocol",
                            },
                            {
                              title: locale === "ar" ? "مراسم الزفة والاحتفال" : "Royal Zaffa & Entrance",
                              startTime: "9:30 PM",
                              description: locale === "ar" ? "دخول العروسين وبدء الاحتفال" : "Grand entrance of the couple",
                            },
                            {
                              title: locale === "ar" ? "مأدبة العشاء الملكية" : "Gala Dinner Banquet",
                              startTime: "10:30 PM",
                              description: locale === "ar" ? "مأدبة العشاء الفاخرة لجميع الضيوف" : "Grand banquet served",
                            },
                          ],
                        }}
                        brand={{
                          primaryColor: "#BC9368",
                          secondaryColor: "#252322",
                          accentColor: "#D5B490",
                          backgroundColor: "#1B1B1B",
                          textColor: "#FFFFFF",
                        }}
                        invitation={{
                          headline:
                            previewingTemplate.category === "WEDDING"
                              ? locale === "ar"
                                ? "حفل زفاف عبدالرحمن & نورة"
                                : "Wedding of Abdulrahman & Noura"
                              : locale === "ar"
                              ? previewingTemplate.titleAr
                              : previewingTemplate.titleEn,
                          subheadline: previewingTemplate.poemAr,
                          body:
                            locale === "ar"
                              ? "يتشرف الداعيان بدعوتكم الكريمة لمشاركتنا فرحة العمر والاحتفال بهذه الليلة المباركة، وبحضوركم تكتمل مسراتنا."
                              : "We cordially invite you to join us in celebrating this joyous union. Your presence completes our delight.",
                          template: {
                            id: previewingTemplate.id,
                            slug: previewingTemplate.slug,
                            nameAr: previewingTemplate.titleAr,
                            nameEn: previewingTemplate.titleEn,
                            category: previewingTemplate.category,
                          },
                          sectionConfig: [
                            { key: "hero", visible: true, order: 1 },
                            { key: "countdown", visible: true, order: 2 },
                            { key: "message", visible: true, order: 3 },
                            { key: "details", visible: true, order: 4 },
                            { key: "calendar", visible: true, order: 5 },
                            { key: "schedule", visible: true, order: 6 },
                            { key: "hosts", visible: true, order: 7 },
                            { key: "dressCode", visible: true, order: 8 },
                            { key: "location", visible: true, order: 9 },
                            { key: "notes", visible: true, order: 10 },
                            { key: "cta", visible: true, order: 11 },
                          ],
                        }}
                        guest={{
                          id: "guest_preview",
                          name: locale === "ar" ? "سعادة الأستاذ سلطان التميمي" : "Mr. Sultan Al-Tamimi",
                          rsvpStatus: "PENDING",
                          companionsConfirmed: 1,
                        }}
                        viewport="mobile"
                        previewMode={false}
                        onRsvpClick={() => {
                          setRsvpToastMessage(
                            locale === "ar"
                              ? "محاكاة ناجحة! عند اعتماد هذا القالب، سيتمكن ضيفك من تأكيد حضوره، وإضافة مرافقيه، واستلام تصريح الدخول الرقمي فوراً."
                              : "Interactive Simulation: Your guest can RSVP, specify companions, and receive their digital pass instantly!"
                          );
                        }}
                      />
                    </InvitationOpeningExperience>
                  </div>
                </div>
              </div>

              {/* Sticky Modal Bottom CTA */}
              <div className="p-4 bg-[#1B1B1B] border-t border-[#5A5759]/30 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-xs text-[#D4D0CD] text-center sm:text-start">
                  <span className="font-semibold text-white block">
                    {locale === "ar" ? "أعجبك هذا التصميم؟" : "Like this design?"}
                  </span>
                  <span className="text-[11px] text-[#5A5759]">
                    {locale === "ar"
                      ? "افتحه مباشرة في الاستوديو لتعديل الأسماء والنصوص والتفاصيل كاملة."
                      : "Open directly in AI Studio to customize couple names, texts, and dates."}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setPreviewingTemplate(null);
                      setRsvpToastMessage(null);
                    }}
                    className="flex-1 sm:flex-none border-[#5A5759] text-xs text-[#D4D0CD]"
                  >
                    {locale === "ar" ? "إغلاق" : "Close"}
                  </Button>
                  <Link
                    href={`/checkout?templateId=${previewingTemplate.slug || previewingTemplate.id}&category=${previewingTemplate.category}&eventType=${previewingTemplate.eventType}`}
                    className="flex-1 sm:flex-none"
                  >
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full border-[#BC9368]/60 text-[#D5B490] hover:text-white text-xs"
                    >
                      {locale === "ar" ? "شراء القالب مباشرة" : "Buy Template"}
                    </Button>
                  </Link>
                  {previewingTemplate.category === "WEDDING" && (
                    <Link
                      href={`/checkout?templateId=${previewingTemplate.slug || previewingTemplate.id}&category=${previewingTemplate.category}&eventType=${previewingTemplate.eventType}&plan=B2C_PRO`}
                      className="flex-1 sm:flex-none"
                    >
                      <Button
                        size="sm"
                        className="w-full bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A] font-bold text-xs hover:from-[#D5B490] hover:to-[#BC9368]"
                      >
                        {locale === "ar" ? "شراء مع باقة الزفاف (449 ر.س)" : "Buy with Wedding Pro (449 SAR)"}
                        <ArrowIcon className="w-3.5 h-3.5 ms-1" />
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </div>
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
