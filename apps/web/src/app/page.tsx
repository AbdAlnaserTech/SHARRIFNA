"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { BrandLogo } from "@/components/brand/BrandLogo";
import {
  HERO_TITLE_AR,
  HERO_DESC_AR,
  HERO_CTA_PRIMARY_AR,
  HERO_CTA_SECONDARY_AR,
  TEMPLATES_SECTION_TITLE_AR,
  DEFAULT_PLANS,
  ENTITLEMENT_KEYS,
} from "@sharrifna/shared";
import { HeroBackgroundLayers } from "@/components/home/HeroBackgroundLayers";
import { HeroContent } from "@/components/home/HeroContent";
import { FeatureStrip } from "@/components/home/FeatureStrip";
import { InteractiveDemoModal } from "@/components/home/InteractiveDemoModal";
import { Button, Card, CardHeader, CardTitle, CardDescription, Badge } from "@sharrifna/ui";
import {
  Sparkles,
  Calendar,
  Users,
  QrCode,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Send,
  BarChart3,
  Flame,
  Award,
  Layers,
  Clock,
  ChevronRight,
  Eye,
  Check,
  Star,
  Heart,
  MapPin,
  CheckCheck,
} from "lucide-react";

export default function HomePage() {
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [activeTab, setActiveTab] = useState<"all" | "wedding" | "corporate" | "exhibition" | "private">("all");
  const [heroPreviewType, setHeroPreviewType] = useState<"wedding" | "summit">("wedding");
  const [pricingAudience, setPricingAudience] = useState<"B2C" | "B2B">("B2C");
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const displayPlans = DEFAULT_PLANS.filter((p) => p.audienceType === pricingAudience).slice(0, 3);

  // Rhythmic Scroll Reveals via lightweight IntersectionObserver
  React.useEffect(() => {
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = document.querySelectorAll(".scroll-reveal");

    if (isReduced) {
      targets.forEach((el) => el.classList.add("is-revealed"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Skiper UI-inspired luxury spotlight hover tracking (GPU CSS variable driven)
  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty("--mouse-x", `${x}px`);
    e.currentTarget.style.setProperty("--mouse-y", `${y}px`);
  };

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col selection:bg-[#BC9368]/30 overflow-x-hidden">
      {/* 1. Header Navigation */}
      <Navigation />

      {/* 2. Full-Width Cinematic Hero Section (Luxury Venue, Floral Centerpieces, Independent Candle Flames, Bokeh & Gold Sweeps) */}
      <section className="relative overflow-hidden min-h-[640px] sm:min-h-[680px] lg:min-h-[720px] flex flex-col justify-between">
        <HeroBackgroundLayers />
        <HeroContent onOpenDemo={() => setDemoModalOpen(true)} />
      </section>

      {/* 3. Luxury 4-Item Operational Feature Strip (Matching Reference Visual Architecture) */}
      <FeatureStrip />

      {/* 3b. Interactive Guest Experience & Pass Studio Preview */}
      <section className="py-12 sm:py-16 md:py-20 bg-gradient-to-b from-[#0C0A0A] to-[#1B1B1B] relative border-b border-[#5A5759]/25 scroll-reveal">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#252322] border border-[#BC9368]/30 mb-3 sm:mb-4">
            <span className="text-xs font-semibold text-[#D5B490]">
              {locale === "ar" ? "معاينة حية لتجربة الضيوف والبطاقات" : "Live Guest Experience & Passes"}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-[#FFFFFF] mb-6 sm:mb-8 font-arabic">
            {locale === "ar" ? "تصاميم ذكية تتكيف مع طبيعة مناسبتك" : "Intelligent Formats Tailored to Your Occasion"}
          </h2>

          {/* Visual Event Invitation Preview */}
          <div className="w-full max-w-full rounded-2xl sm:rounded-3xl bg-[#252322] border border-[#BC9368]/30 shadow-[0_15px_50px_rgba(0,0,0,0.8)] overflow-hidden">
            {/* Window Bar */}
            <div className="px-4 sm:px-6 py-2.5 sm:py-3 bg-[#0C0A0A] border-b border-[#5A5759]/30 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#BC9368]" />
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#5A5759]" />
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#252322]" />
                <span className="hidden sm:inline text-[11px] text-[#D4D0CD]/70 ms-2 font-mono">
                  {heroPreviewType === "wedding" ? "sharrifna.sa/e/ahmed-sarah" : "sharrifna.sa/e/tech-summit"}
                </span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => setHeroPreviewType("wedding")}
                  className={`px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    heroPreviewType === "wedding" ? "bg-[#BC9368] text-[#0C0A0A]" : "text-[#D4D0CD]"
                  }`}
                >
                  {locale === "ar" ? "دعوة زفاف فاخرة" : "Wedding"}
                </button>
                <button
                  type="button"
                  onClick={() => setHeroPreviewType("summit")}
                  className={`px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    heroPreviewType === "summit" ? "bg-[#BC9368] text-[#0C0A0A]" : "text-[#D4D0CD]"
                  }`}
                >
                  {locale === "ar" ? "بطاقة مؤتمر ذكية" : "Summit Pass"}
                </button>
              </div>
            </div>

            {/* Preview Card Body */}
            <div className="p-5 sm:p-8 md:p-10 text-center bg-gradient-to-b from-[#252322] to-[#1B1B1B] relative">
              <BrandLogo variant="icon" width={38} height={48} className="mx-auto mb-3 sm:mb-4" />
              {heroPreviewType === "wedding" ? (
                <div className="space-y-3 sm:space-y-4">
                  <Badge variant="gold" className="text-xs">
                    {locale === "ar" ? "دعوة خاصة لكبار الشخصيات" : "VIP Invitation"}
                  </Badge>
                  <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-[#FFFFFF] font-arabic">
                    {locale === "ar" ? "زفاف أحمد وسارة" : "Ahmed & Sarah Wedding Reception"}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#D5B490] font-arabic max-w-lg mx-auto">
                    {locale === "ar"
                      ? "«شَرِّفونا بحضوركم يكتمل سرورنا، وفي ليلة البهجة نلتقي بكم»"
                      : "Honored to invite you to celebrate this joyous occasion"}
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 text-xs text-[#D4D0CD] pt-1 sm:pt-2">
                    <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-[#BC9368]" /> 20 نوفمبر 2026</span>
                    <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-[#BC9368]" /> قاعة الخزامى الكبرى، الرياض</span>
                  </div>
                  <div className="pt-3 sm:pt-4 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                    <span className="px-4 sm:px-5 py-2 rounded-xl bg-[#BC9368] text-[#0C0A0A] font-bold text-xs">
                      {locale === "ar" ? "تأكيد الحضور (RSVP)" : "Confirm RSVP"}
                    </span>
                    <span className="px-4 sm:px-5 py-2 rounded-xl border border-[#5A5759] text-[#D4D0CD] text-xs">
                      {locale === "ar" ? "إضافة مرافق" : "+1 Companion"}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 sm:space-y-4">
                  <Badge variant="gold" className="text-xs">
                    {locale === "ar" ? "بطاقة دخول رقمية معتمدة" : "Digital Access Pass"}
                  </Badge>
                  <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-[#FFFFFF] font-arabic">
                    {locale === "ar" ? "القمة السعودية للتقنية والابتكار" : "Saudi Tech Innovation Summit"}
                  </h3>
                  <div className="p-3.5 sm:p-4 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/40 max-w-md mx-auto flex items-center justify-between">
                    <div className="text-start">
                      <span className="text-[11px] text-[#5A5759] block">{locale === "ar" ? "حامل التذكرة" : "Attendee"}</span>
                      <span className="text-sm font-bold text-[#FFFFFF]">م. فيصل العمري</span>
                      <span className="text-xs text-[#BC9368] block mt-0.5">VIP Executive Access</span>
                    </div>
                    <div className="w-11 h-11 sm:w-12 sm:h-12 bg-[#252322] border border-[#BC9368]/50 rounded-lg flex items-center justify-center">
                      <QrCode className="w-6 h-6 sm:w-7 sm:h-7 text-[#BC9368]" />
                    </div>
                  </div>
                  <p className="text-xs text-[#D4D0CD]/70">
                    {locale === "ar" ? "رمز دخول آمن مع فحص فوري عند البوابات" : "Secure QR Entry with real-time gate validation"}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. "How SHARRIFNA Works" — Approved 7-Step Event Wizard Engine */}
      <section id="features" className="py-12 sm:py-16 md:py-20 bg-[#1B1B1B] relative scroll-reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#252322] border border-[#BC9368]/30 mb-3 sm:mb-4">
            <span className="text-xs font-semibold text-[#D5B490]">
              {locale === "ar" ? "معالج المناسبات — ٧ خطوات متكاملة" : "Event Engine — 7 Integrated Steps"}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#FFFFFF] mb-3 font-arabic">
            {locale === "ar" ? "خطوات إدارة وتدشين المناسبة" : "How SHARRIFNA Orchestrates Excellence"}
          </h2>
          <p className="text-xs sm:text-sm md:text-base text-[#D4D0CD] max-w-2xl mx-auto mb-8 sm:mb-12 leading-relaxed">
            {locale === "ar"
              ? "سبع خطوات ذكية في معالج شَرِّفنا تنقلك بسلاسة من اختيار النموذج إلى تنظيم الحضور والإطلاق المباشر."
              : "Seven intelligent steps in the SHARRIFNA wizard moving seamlessly from event scope to VIP execution."}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-3.5 relative">
            {/* Step 1: نوع المناسبة */}
            <div className="rounded-2xl bg-[#252322] border border-[#5A5759]/30 p-4 sm:p-5 flex flex-col items-center text-center hover:border-[#BC9368]/60 transition-all group">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 flex items-center justify-center mb-2.5 sm:mb-3 text-[#BC9368] group-hover:bg-[#BC9368] group-hover:text-[#0C0A0A] transition-all font-bold text-sm sm:text-base">
                ١
              </div>
              <h3 className="text-xs sm:text-sm font-bold text-[#FFFFFF] mb-1 font-arabic">
                {locale === "ar" ? "نوع المناسبة" : "Event Type"}
              </h3>
              <p className="text-[10px] sm:text-[11px] text-[#D4D0CD] leading-relaxed">
                {locale === "ar"
                  ? "زفاف، مؤتمر، معرض، أو مأدبة خاصة."
                  : "Wedding, summit, expo, or private gala."}
              </p>
            </div>

            {/* Step 2: طريقة الدعوة والتسجيل */}
            <div className="rounded-2xl bg-[#252322] border border-[#5A5759]/30 p-4 sm:p-5 flex flex-col items-center text-center hover:border-[#BC9368]/60 transition-all group">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 flex items-center justify-center mb-2.5 sm:mb-3 text-[#BC9368] group-hover:bg-[#BC9368] group-hover:text-[#0C0A0A] transition-all font-bold text-sm sm:text-base">
                ٢
              </div>
              <h3 className="text-xs sm:text-sm font-bold text-[#FFFFFF] mb-1 font-arabic">
                {locale === "ar" ? "طريقة الدعوة والتسجيل" : "Access Model"}
              </h3>
              <p className="text-[10px] sm:text-[11px] text-[#D4D0CD] leading-relaxed">
                {locale === "ar"
                  ? "دعوة خاصة، تسجيل مسبق، أو تذاكر."
                  : "Private invite, open RSVP, or ticketing."}
              </p>
            </div>

            {/* Step 3: بيانات المناسبة */}
            <div className="rounded-2xl bg-[#252322] border border-[#5A5759]/30 p-4 sm:p-5 flex flex-col items-center text-center hover:border-[#BC9368]/60 transition-all group">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 flex items-center justify-center mb-2.5 sm:mb-3 text-[#BC9368] group-hover:bg-[#BC9368] group-hover:text-[#0C0A0A] transition-all font-bold text-sm sm:text-base">
                ٣
              </div>
              <h3 className="text-xs sm:text-sm font-bold text-[#FFFFFF] mb-1 font-arabic">
                {locale === "ar" ? "بيانات المناسبة" : "Event Info"}
              </h3>
              <p className="text-[10px] sm:text-[11px] text-[#D4D0CD] leading-relaxed">
                {locale === "ar"
                  ? "الموقع، التاريخ، التوقيت، وإرشادات الدخول."
                  : "Venue, dates, timings, and instructions."}
              </p>
            </div>

            {/* Step 4: جدول الأعمال */}
            <div className="rounded-2xl bg-[#252322] border border-[#5A5759]/30 p-4 sm:p-5 flex flex-col items-center text-center hover:border-[#BC9368]/60 transition-all group">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 flex items-center justify-center mb-2.5 sm:mb-3 text-[#BC9368] group-hover:bg-[#BC9368] group-hover:text-[#0C0A0A] transition-all font-bold text-sm sm:text-base">
                ٤
              </div>
              <h3 className="text-xs sm:text-sm font-bold text-[#FFFFFF] mb-1 font-arabic">
                {locale === "ar" ? "جدول الأعمال" : "Schedule"}
              </h3>
              <p className="text-[10px] sm:text-[11px] text-[#D4D0CD] leading-relaxed">
                {locale === "ar"
                  ? "ترتيب فقرات الحفل والمحطات الزمنية."
                  : "Timelines, sessions, and VIP protocol."}
              </p>
            </div>

            {/* Step 5: الهوية والدعوة */}
            <div className="rounded-2xl bg-[#252322] border border-[#5A5759]/30 p-4 sm:p-5 flex flex-col items-center text-center hover:border-[#BC9368]/60 transition-all group">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 flex items-center justify-center mb-2.5 sm:mb-3 text-[#BC9368] group-hover:bg-[#BC9368] group-hover:text-[#0C0A0A] transition-all font-bold text-sm sm:text-base">
                ٥
              </div>
              <h3 className="text-xs sm:text-sm font-bold text-[#FFFFFF] mb-1 font-arabic">
                {locale === "ar" ? "الهوية والدعوة" : "Brand & Invite"}
              </h3>
              <p className="text-[10px] sm:text-[11px] text-[#D4D0CD] leading-relaxed">
                {locale === "ar"
                  ? "توليد نصوص AI وتخصيص الألوان والخطوط."
                  : "AI text generation, luxury themes, and colors."}
              </p>
            </div>

            {/* Step 6: الضيوف والتذاكر */}
            <div className="rounded-2xl bg-[#252322] border border-[#5A5759]/30 p-4 sm:p-5 flex flex-col items-center text-center hover:border-[#BC9368]/60 transition-all group">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 flex items-center justify-center mb-2.5 sm:mb-3 text-[#BC9368] group-hover:bg-[#BC9368] group-hover:text-[#0C0A0A] transition-all font-bold text-sm sm:text-base">
                ٦
              </div>
              <h3 className="text-xs sm:text-sm font-bold text-[#FFFFFF] mb-1 font-arabic">
                {locale === "ar" ? "الضيوف والتذاكر" : "Guests & Passes"}
              </h3>
              <p className="text-[10px] sm:text-[11px] text-[#D4D0CD] leading-relaxed">
                {locale === "ar"
                  ? "إدارة القوائم، فئات التذاكر، ورموز QR."
                  : "Guest lists, ticket tiers, and QR passes."}
              </p>
            </div>

            {/* Step 7: المراجعة والنشر */}
            <div className="rounded-2xl bg-[#252322] border border-[#5A5759]/30 p-4 sm:p-5 flex flex-col items-center text-center hover:border-[#BC9368]/60 transition-all group">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 flex items-center justify-center mb-2.5 sm:mb-3 text-[#BC9368] group-hover:bg-[#BC9368] group-hover:text-[#0C0A0A] transition-all font-bold text-sm sm:text-base">
                ٧
              </div>
              <h3 className="text-xs sm:text-sm font-bold text-[#FFFFFF] mb-1 font-arabic">
                {locale === "ar" ? "المراجعة والنشر" : "Review & Launch"}
              </h3>
              <p className="text-[10px] sm:text-[11px] text-[#D4D0CD] leading-relaxed">
                {locale === "ar"
                  ? "معاينة شاملة وتدشين البث الفوري للدعوات."
                  : "Final validation and live launch distribution."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Luxury Invitation Designs Gallery */}
      <section className="py-12 sm:py-16 md:py-20 bg-[#0C0A0A]/40 border-y border-[#5A5759]/30 scroll-reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#252322] border border-[#BC9368]/30 mb-4">
            <span className="text-xs font-semibold text-[#D5B490]">
              {locale === "ar" ? "نماذج معتمدة" : "Curated Designs"}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#FFFFFF] mb-3 font-arabic">
            {locale === "ar" ? TEMPLATES_SECTION_TITLE_AR : "Exceptional Invitations for Unforgettable Moments"}
          </h2>
          <p className="text-xs sm:text-sm text-[#D4D0CD] max-w-xl mx-auto mb-8 sm:mb-10 leading-relaxed">
            {locale === "ar"
              ? "مكتبة منتقاة بعناية من التصاميم الفاخرة المصممة لتعكس الهيبة والرقي في كل مناسبة."
              : "A curated suite of dark luxury templates crafted for weddings, corporate summits, exhibitions, and galas."}
          </p>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-8 sm:mb-10">
            {[
              { id: "all", labelAr: "الكل", labelEn: "All" },
              { id: "wedding", labelAr: "أعراس ومناسبات خاصة", labelEn: "Weddings & Galas" },
              { id: "corporate", labelAr: "مؤتمرات وأعمال", labelEn: "Corporate & Summits" },
              { id: "exhibition", labelAr: "معارض وتدشين", labelEn: "Exhibitions & Launches" },
              { id: "private", labelAr: "حفلات وتكريم", labelEn: "Banquets & VIP" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-[#BC9368] text-[#0C0A0A] font-bold shadow-[0_2px_12px_rgba(188,147,104,0.3)]"
                    : "bg-[#252322] text-[#D4D0CD] hover:text-[#FFFFFF] border border-[#5A5759]/30 hover:border-[#BC9368]/50"
                }`}
              >
                {locale === "ar" ? tab.labelAr : tab.labelEn}
              </button>
            ))}
          </div>

          {/* Diverse Template Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 text-start">
            {[
              {
                id: "wedding-1",
                category: "wedding",
                badgeAr: "زفاف فاخر",
                badgeEn: "Royal Wedding",
                titleAr: "ليالي الأنس — زفاف فاخر",
                titleEn: "Layali Al-Uns Wedding",
                descAr: "أبيات شعرية ترحيبية، خلفية رخامية داكنة وتذهيب كلاسيكي، مع تفاصيل العائلة وتأكيد الحضور.",
                descEn: "Poetic welcome verse, dark marble textures, family lineage, and companion RSVP.",
                quoteAr: "«شَرِّفونا بحضوركم يكتمل سرورنا، وفي ليلة البهجة نلتقي بكم»",
                guestAr: "دعوات فردية + مرافقين",
                guestEn: "VIP Guests + Companions",
                dateAr: "١٥ شعبان ١٤٤٦ هـ",
                venueAr: "قصر الفرسان للاحتفالات — الرياض",
                icon: Sparkles,
              },
              {
                id: "wedding-2",
                category: "wedding",
                badgeAr: "عقد قران",
                badgeEn: "Engagement & Nikah",
                titleAr: "حفل خطوبة وعقد قران مبارك",
                titleEn: "Engagement & Nikah Ceremony",
                descAr: "طابع عائلي حميم بنقوش إسلامية وزخارف مذهبة دقيقة، مع خريطة الوصول وبطاقة إلكترونية مخصصة.",
                descEn: "Intimate family gathering with delicate Islamic arabesques, venue maps, and digital pass.",
                quoteAr: "«بارك الله لهما وبارك عليهما وجمع بينهما في خير ومحبة»",
                guestAr: "عائلي خاص ومحدود",
                guestEn: "Private Family Circle",
                dateAr: "٢٢ رجب ١٤٤٦ هـ",
                venueAr: "قاعة الضيافة الكبرى — جدة",
                icon: Heart,
              },
              {
                id: "corporate-1",
                category: "corporate",
                badgeAr: "مؤتمر تقني",
                badgeEn: "Tech Summit",
                titleAr: "قمة الابتكار والتحول الرقمي",
                titleEn: "Digital Innovation Summit",
                descAr: "تنظيم فئات المتحدثين والحضور، بطاقات دخول سريعة مشفرة، وجدول جلسات تفاعلي محدث لحظياً.",
                descEn: "Multi-tier executive access, encrypted QR credentials, and dynamic keynote agendas.",
                quoteAr: "«تمكين قادة التحول وصناع التقنية في مستقبل المملكة الرقمي»",
                guestAr: "تذاكر VIP ومسار سريع",
                guestEn: "VIP Passes + Fast Track",
                dateAr: "١٠ مارس ٢٠٢٥ م",
                venueAr: "مركز الملك عبد العزيز الدولي للمؤتمرات",
                icon: Award,
              },
              {
                id: "corporate-2",
                category: "corporate",
                badgeAr: "ملتقى تنفيذي",
                badgeEn: "Executive Forum",
                titleAr: "منتدى قادة الاستثمار السنوي",
                titleEn: "Investment Leadership Forum",
                descAr: "دعوات رسمية مقيدة لكبار التنفيذيين مع رمز تحقق ثنائي وتأكيد الحضور التلقائي عبر الواتساب الموثق.",
                descEn: "Strict invitation-only access with WhatsApp confirmation and gate verification.",
                quoteAr: "«آفاق واعدة لاستثمارات الغد وبناء شراكات استراتيجية متقدمة»",
                guestAr: "حضور مقيد بالدعوة",
                guestEn: "Strictly By Invitation",
                dateAr: "١٨ أبريل ٢٠٢٥ م",
                venueAr: "فندق الريتز كارلتون — الرياض",
                icon: Layers,
              },
              {
                id: "exhibition-1",
                category: "exhibition",
                badgeAr: "معرض دولي",
                badgeEn: "Art & Design Expo",
                titleAr: "معرض الفنون والتصميم المعاصر",
                titleEn: "Art & Design Expo",
                descAr: "حجز فترات زمنية محددة لمنع الازدحام، تنظيم تفويج الزوار، وبطاقات رقمية تفاعلية بكتالوج المعرض.",
                descEn: "Timed entry slots, visitor flow orchestration, and interactive digital catalog access.",
                quoteAr: "«رحلة بصرية ملهمة تجمع بين أصالة التراث وحداثة الفن المعاصر»",
                guestAr: "حجز مواعيد وتفويج ذكي",
                guestEn: "Time Slots & Smart Flow",
                dateAr: "٥ مايو ٢٠٢٥ م",
                venueAr: "واجهة الرياض للمعارض والمؤتمرات",
                icon: Eye,
              },
              {
                id: "exhibition-2",
                category: "exhibition",
                badgeAr: "تدشين منتج",
                badgeEn: "Product Launch",
                titleAr: "حفل تدشين المنتج والابتكار",
                titleEn: "Product Launch & Unveiling",
                descAr: "واجهة إطلاق سينمائية، عروض حصرية للضيوف المعتمدين، وبطاقات دخول للمؤثرين والإعلاميين.",
                descEn: "Cinematic keynote reveal, media credentials, and verified attendee badges.",
                quoteAr: "«الكشف الرسمي عن الجيل القادم من الحلول والتقنيات الذكية»",
                guestAr: "إعلاميون وشركاء نجاح",
                guestEn: "Media & Industry Partners",
                dateAr: "١٢ يونيو ٢٠٢٥ م",
                venueAr: "برج المملكة — الرياض",
                icon: Flame,
              },
              {
                id: "private-1",
                category: "private",
                badgeAr: "تخرج وامتياز",
                badgeEn: "Graduation Gala",
                titleAr: "حفل تكريم خريجي الدراسات العليا",
                titleEn: "Postgraduate Honors Ceremony",
                descAr: "بطاقات تهنئة أنيقة، إحصاء مقاعد العائلات، وتخصيص أسماء الخريجين مع رمز دخول تشريفي.",
                descEn: "Family seat allocations, personalized graduate honors, and commemorative credentials.",
                quoteAr: "«بهمة تعانق السحاب نحتفي بمسيرة العلم وثمار الجد والاجتهاد»",
                guestAr: "عائلات الخريجين والضيوف",
                guestEn: "Graduates & Families",
                dateAr: "٢٠ شوال ١٤٤٦ هـ",
                venueAr: "قاعة الاحتفالات الكبرى — الرياض",
                icon: Star,
              },
              {
                id: "private-2",
                category: "private",
                badgeAr: "حفل سنوي",
                badgeEn: "Excellence Banquet",
                titleAr: "أمسية احتفاء بالتميز والضيافة",
                titleEn: "Hospitality & Excellence Banquet",
                descAr: "طابع ملكي داكن مع ختوم شمعية رقمية، وتخصيص الطاولات والمقاعد لكبار الشخصيات.",
                descEn: "Digital wax seals, custom VIP seating arrangements, and personalized welcome notes.",
                quoteAr: "«شكر وعرفان لشركاء المسيرة في أمسية تكريمية استثنائية»",
                guestAr: "كبار الشخصيات والتنفيذيين",
                guestEn: "VIP Honorees & Executives",
                dateAr: "٢٥ ذو القعدة ١٤٤٦ هـ",
                venueAr: "قصر الثقافة — الرياض",
                icon: Award,
              },
            ]
              .filter((tpl) => activeTab === "all" || tpl.category === activeTab)
              .map((tpl) => {
                const IconComp = tpl.icon;
                return (
                  <div
                    key={tpl.id}
                    onMouseMove={handleCardMouseMove}
                    className="group rounded-2xl bg-[#252322] border border-[#5A5759]/40 hover:border-[#BC9368] overflow-hidden transition-all text-start flex flex-col justify-between shadow-lg luxury-spotlight-card"
                  >
                    <div className="p-4 sm:p-5">
                      {/* Visual Invitation Preview Card */}
                      <div className="relative rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 p-3.5 mb-4 overflow-hidden flex flex-col justify-between min-h-[145px] shadow-inner group-hover:border-[#BC9368]/70 transition-colors">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#252322] text-[#BC9368] border border-[#BC9368]/30">
                            {locale === "ar" ? tpl.badgeAr : tpl.badgeEn}
                          </span>
                          <IconComp className="w-3.5 h-3.5 text-[#BC9368]" />
                        </div>
                        <div className="my-2 text-center">
                          <p className="text-[11px] text-[#D5B490] font-arabic font-medium leading-relaxed italic line-clamp-2">
                            {locale === "ar" ? tpl.quoteAr : tpl.descEn}
                          </p>
                        </div>
                        <div className="flex items-center justify-between text-[9px] text-[#D4D0CD]/70 pt-2 border-t border-[#5A5759]/20 font-arabic">
                          <span className="truncate max-w-[120px]">{locale === "ar" ? tpl.venueAr : "Riyadh, KSA"}</span>
                          <span>{locale === "ar" ? tpl.dateAr : "2025"}</span>
                        </div>
                      </div>

                      <h3 className="text-base font-bold text-[#FFFFFF] mb-1.5 font-arabic group-hover:text-[#D5B490] transition-colors">
                        {locale === "ar" ? tpl.titleAr : tpl.titleEn}
                      </h3>
                      <p className="text-[11px] text-[#D4D0CD] leading-relaxed line-clamp-2 mb-3">
                        {locale === "ar" ? tpl.descAr : tpl.descEn}
                      </p>
                    </div>

                    <div className="p-3.5 bg-[#1B1B1B]/70 border-t border-[#5A5759]/30 flex items-center justify-between">
                      <span className="text-[10px] text-[#D4D0CD] font-medium truncate max-w-[120px]">
                        {locale === "ar" ? tpl.guestAr : tpl.guestEn}
                      </span>
                      <Link href="/events/new">
                        <Button size="sm" className="bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold text-[11px] px-3 py-1.5 h-auto">
                          {locale === "ar" ? "استخدم النموذج" : "Use Template"}
                        </Button>
                      </Link>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </section>

      {/* 6. Core Product Hierarchy: Dual Pillars (Invitation Design & Guest Management) */}
      <section className="py-12 sm:py-16 md:py-20 bg-[#1B1B1B] scroll-reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10 sm:mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#252322] border border-[#BC9368]/30 mb-4">
              <span className="text-xs font-semibold text-[#D5B490]">
                {locale === "ar" ? "المنظومة المتكاملة" : "Core Product Architecture"}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#FFFFFF] font-arabic">
              {locale === "ar" ? "ركيزتان أساسيتان لإنجاح أي مناسبة فاخرة" : "Two Core Pillars Driving Every Luxury Event"}
            </h2>
            <p className="text-xs sm:text-sm text-[#D4D0CD] max-w-xl mx-auto mt-2 leading-relaxed">
              {locale === "ar"
                ? "تصميم دعوات يأسر الحضور بفخامته، وإدارة ضيوف ذكية تضمن انسيابية مطلقة من أول لحظة."
                : "Captivating luxury invitations paired with intelligent guest management, built for seamless host operations."}
            </p>
          </div>

          {/* Dual Core Pillars: Prominent 2-Card Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-10">
            {/* Pillar 1: Invitation Design */}
            <div
              onMouseMove={handleCardMouseMove}
              className="rounded-2xl bg-[#252322] border-2 border-[#BC9368]/60 hover:border-[#BC9368] p-6 sm:p-8 flex flex-col justify-between transition-all group luxury-spotlight-card shadow-[0_8px_30px_rgba(0,0,0,0.6)]"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#1B1B1B] text-[#BC9368] border border-[#BC9368]/40">
                    {locale === "ar" ? "الركيزة الأولى" : "Pillar 01"}
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 flex items-center justify-center text-[#BC9368] group-hover:bg-[#BC9368] group-hover:text-[#0C0A0A] transition-colors">
                    <Sparkles className="w-5 h-5" />
                  </div>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-[#FFFFFF] mb-3 font-arabic group-hover:text-[#D5B490] transition-colors">
                  {locale === "ar" ? "تصميم الدعوات الفاخرة" : "Bespoke Invitation Design"}
                </h3>
                <p className="text-xs sm:text-sm text-[#D4D0CD] leading-relaxed mb-6">
                  {locale === "ar"
                    ? "قوالب استثنائية مخصصة تجمع بين الهيبة والأصالة، بصياغات أدبية وتذهيب رقائقي وأختام رقمية تعكس مكانة مناسبتك."
                    : "Signature royal templates blending heritage and digital craftsmanship with foiling, poetry, and digital seals."}
                </p>

                <ul className="space-y-3 text-xs sm:text-sm text-[#D4D0CD]">
                  {[
                    locale === "ar" ? "قوالب رقمية تفاعلية مصممة بعناية فائقة" : "Finely crafted interactive digital templates",
                    locale === "ar" ? "خطوط عربية فاخرة وزخارف وتذهيب رقمي متقن" : "Bespoke Arabic calligraphy & gold foil accents",
                    locale === "ar" ? "أبيات شعرية وصياغات بلاغية مخصصة" : "Personalized poetic phrasing & ceremonial text",
                    locale === "ar" ? "مغلفات رقمية وأختام شمعية تحاكي الواقع" : "Realistic digital envelopes & royal wax seals",
                  ].map((feat, idx) => (
                    <li key={idx} className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#BC9368] shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6 sm:pt-8 mt-6 border-t border-[#5A5759]/20 flex items-center justify-between">
                <Link href="/events/new" className="w-full">
                  <Button className="w-full bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold text-xs sm:text-sm py-2.5 rounded-xl">
                    {locale === "ar" ? "صمّم دعوتك الآن" : "Design Invitation"}
                    <ArrowIcon className="w-4 h-4 ms-2" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* Pillar 2: Guest Management */}
            <div
              onMouseMove={handleCardMouseMove}
              className="rounded-2xl bg-[#252322] border-2 border-[#BC9368]/60 hover:border-[#BC9368] p-6 sm:p-8 flex flex-col justify-between transition-all group luxury-spotlight-card shadow-[0_8px_30px_rgba(0,0,0,0.6)]"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#1B1B1B] text-[#BC9368] border border-[#BC9368]/40">
                    {locale === "ar" ? "الركيزة الثانية" : "Pillar 02"}
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 flex items-center justify-center text-[#BC9368] group-hover:bg-[#BC9368] group-hover:text-[#0C0A0A] transition-colors">
                    <Users className="w-5 h-5" />
                  </div>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-[#FFFFFF] mb-3 font-arabic group-hover:text-[#D5B490] transition-colors">
                  {locale === "ar" ? "إدارة وتنظيم الضيوف الذكية" : "Intelligent Guest Management"}
                </h3>
                <p className="text-xs sm:text-sm text-[#D4D0CD] leading-relaxed mb-6">
                  {locale === "ar"
                    ? "نظام شامل للتحكم بقوائم المدعوين، ومتابعة تأكيدات الحضور اللحظية، وتوزيع المقاعد وإدارة المرافقين بكل دقة."
                    : "End-to-end guest roster control, real-time RSVP tracking, companion seating, and seamless capacity governance."}
                </p>

                <ul className="space-y-3 text-xs sm:text-sm text-[#D4D0CD]">
                  {[
                    locale === "ar" ? "إدارة القوائم وتصنيف الفئات (VIP، عائلة، أعمال)" : "Segmented lists (VIP, Family, Corporate)",
                    locale === "ar" ? "تتبع لحظي لتأكيد الحضور والاعتذار (RSVP)" : "Live RSVP response tracking & regrets",
                    locale === "ar" ? "احتساب دقيق للمرافقين والتحكم بالسعة" : "Companion quotas & dynamic venue limits",
                    locale === "ar" ? "إرسال موثق وتواصل ذكي عبر الواتساب" : "Verified WhatsApp notifications & direct follow-ups",
                  ].map((feat, idx) => (
                    <li key={idx} className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#BC9368] shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6 sm:pt-8 mt-6 border-t border-[#5A5759]/20 flex items-center justify-between">
                <Link href="/events/new" className="w-full">
                  <Button variant="outline" className="w-full border-[#5A5759] hover:border-[#BC9368] text-xs sm:text-sm py-2.5 rounded-xl text-[#FFFFFF]">
                    {locale === "ar" ? "استكشف نظام إدارة الضيوف" : "Explore Guest System"}
                    <ArrowIcon className="w-4 h-4 ms-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Operational Superpowers (Supporting Infrastructure) */}
          <div className="pt-4">
            <div className="text-center mb-6">
              <span className="text-xs font-semibold text-[#D5B490] uppercase tracking-wider">
                {locale === "ar" ? "القدرات التشغيلية الميدانية الداعمة" : "Supporting Operational Superpowers"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {[
                {
                  icon: QrCode,
                  titleAr: "بوابات الدخول والتحقق الرقمي",
                  titleEn: "Gate Verification & Access",
                  descAr: "رموز دخول آمنة مشفرة ومسح ميداني سريع يمنع تكرار الدخول.",
                },
                {
                  icon: Send,
                  titleAr: "المراسلات والواتساب الموثق",
                  titleEn: "Instant Verified Messaging",
                  descAr: "إشعارات موثقة باسم المنصة وتأكيد لحظي للردود بدون انقطاع.",
                },
                {
                  icon: BarChart3,
                  titleAr: "ذكاء الأعمال والإحصاءات الحية",
                  titleEn: "Live Event Intelligence",
                  descAr: "تحليلات لحظية لسرعة تدفق الحضور ونسب الحضور والمقاعد المتبقية.",
                },
                {
                  icon: ShieldCheck,
                  titleAr: "تخصيص الهوية والشعار المؤسسي",
                  titleEn: "Custom Branding & Domain",
                  descAr: "ربط دومين مخصص وهوية بصرية كاملة تبرز علامتك أو عائلتك.",
                },
              ].map((sub, sIdx) => {
                const SubIcon = sub.icon;
                return (
                  <div
                    key={sIdx}
                    onMouseMove={handleCardMouseMove}
                    className="p-4 sm:p-5 rounded-xl bg-[#252322] border border-[#5A5759]/30 hover:border-[#BC9368]/60 transition-all text-start luxury-spotlight-card"
                  >
                    <SubIcon className="w-5 h-5 text-[#BC9368] mb-3" />
                    <h4 className="text-sm font-bold text-[#FFFFFF] mb-1.5 font-arabic">
                      {locale === "ar" ? sub.titleAr : sub.titleEn}
                    </h4>
                    <p className="text-[11px] text-[#D4D0CD] leading-relaxed">
                      {sub.descAr}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Brand Collateral & Stationery Showcase */}
      <section className="py-10 sm:py-14 bg-[#0C0A0A] border-y border-[#5A5759]/30 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
            <div className="text-start space-y-4 sm:space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#252322] border border-[#BC9368]/30">
                <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
                <span className="text-xs font-semibold text-[#D5B490]">
                  {locale === "ar" ? "الهوية البصرية والمطبوعات" : "Stationery & Brand Collateral"}
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#FFFFFF] leading-tight font-arabic">
                {locale === "ar" ? "فخامة تتجاوز الشاشات إلى الواقع" : "Elegance That Extends Beyond Screens"}
              </h2>

              <p className="text-xs sm:text-sm text-[#D4D0CD] leading-relaxed max-w-xl">
                {locale === "ar"
                  ? "تحرص شَرِّفنا على تقديم هوية متناسقة تبدأ من الدعوة الرقمية الذكية وتمتد إلى مطبوعات المناسبة، بطاقات كبار الشخصيات المذهبة، ودفاتر التشريفات الفاخرة."
                  : "SHARRIFNA ensures seamless visual continuity from AI digital passes to luxury foiled VIP cards, physical credentials, and bespoke executive stationery."}
              </p>

              <div className="grid grid-cols-2 gap-3.5 pt-1">
                <div className="p-3.5 sm:p-4 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                  <div className="text-[#BC9368] font-bold text-base mb-1">{locale === "ar" ? "تذهيب فاخر" : "Gold Foil"}</div>
                  <div className="text-xs text-[#FFFFFF] font-semibold">{locale === "ar" ? "تذهيب رقائقي فاخر" : "Gold Foil Accent"}</div>
                  <div className="text-[11px] text-[#D4D0CD]/70">{locale === "ar" ? "للبطاقات والمغلفات" : "Cards & Envelopes"}</div>
                </div>

                <div className="p-3.5 sm:p-4 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                  <div className="text-[#BC9368] font-bold text-base mb-1">{locale === "ar" ? "ختم رقمي" : "Digital Seal"}</div>
                  <div className="text-xs text-[#FFFFFF] font-semibold">{locale === "ar" ? "أختام شمعية وتوقيع" : "Digital Wax Seals"}</div>
                  <div className="text-[11px] text-[#D4D0CD]/70">{locale === "ar" ? "مظهر جمالي ملكي" : "Decorative Luxury"}</div>
                </div>
              </div>

              <div className="pt-2">
                <Link href="/events/new">
                  <Button className="bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A] font-bold px-5 py-2 sm:px-6 sm:py-2.5 rounded-xl text-xs sm:text-sm">
                    {locale === "ar" ? "صمّم بطاقتك الآن" : "Design Your Pass"}
                    <ArrowIcon className="w-4 h-4 ms-2" />
                  </Button>
                </Link>
              </div>
            </div>

            <div className="relative rounded-2xl sm:rounded-3xl bg-[#1B1B1B] border border-[#BC9368]/30 p-6 sm:p-8 shadow-[0_10px_40px_rgba(0,0,0,0.8)] flex flex-col items-center justify-center min-h-[220px] sm:min-h-[260px]">
              <div className="absolute top-3.5 start-4 text-[10px] font-mono text-[#BC9368]/60">
                SHARRIFNA // BRAND IDENTITY
              </div>
              <BrandLogo variant="stacked" width={110} height={130} />
              <div className="mt-4 text-center">
                <span className="text-[11px] font-semibold text-[#D5B490] tracking-widest uppercase">
                  Official Luxury Event Collateral
                </span>
                <p className="text-[10px] sm:text-xs text-[#D4D0CD]/70 mt-1">
                  {locale === "ar" ? "دفاتر تشريفات، بطاقات أعمال مذهبة، وأختام ملكية" : "Notebooks, executive stationery, and royal seals"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Pricing Preview Section (Synchronized from DEFAULT_PLANS) */}
      <section className="py-12 sm:py-16 md:py-20 bg-[#1B1B1B] scroll-reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#252322] border border-[#BC9368]/30 mb-4">
            <span className="text-xs font-semibold text-[#D5B490]">
              {locale === "ar" ? "باقات البيانات المعتمدة" : "Data-Driven Catalog"}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#FFFFFF] mb-3 font-arabic">
            {locale === "ar" ? "باقات تناسب مناسباتك الخاصة وشركتك" : "Tailored Plans for Every Event Scale"}
          </h2>
          <p className="text-xs sm:text-sm text-[#D4D0CD] max-w-xl mx-auto mb-8 sm:mb-10 leading-relaxed">
            {locale === "ar"
              ? "أسعار بيانات معتمدة تدعم المناسبة الواحدة أو الاشتراكات الشهرية والسنوية."
              : "Synchronized directly with platform plan entitlements. Supports single events, monthly, yearly, and custom tiers."}
          </p>

          {/* Audience Toggle */}
          <div className="inline-flex p-1 rounded-xl bg-[#252322] border border-[#5A5759]/40 mb-10">
            <button
              type="button"
              onClick={() => setPricingAudience("B2C")}
              className={`px-4 sm:px-5 py-1.5 sm:py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                pricingAudience === "B2C" ? "bg-[#BC9368] text-[#0C0A0A]" : "text-[#D4D0CD]"
              }`}
            >
              {locale === "ar" ? "مناسبات خاصة (B2C)" : "Individuals (B2C)"}
            </button>
            <button
              type="button"
              onClick={() => setPricingAudience("B2B")}
              className={`px-4 sm:px-5 py-1.5 sm:py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                pricingAudience === "B2B" ? "bg-[#BC9368] text-[#0C0A0A]" : "text-[#D4D0CD]"
              }`}
            >
              {locale === "ar" ? "شركات وأعمال (B2B)" : "Business (B2B)"}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 text-start">
            {displayPlans.map((plan) => {
              const isRecommended =
                (pricingAudience === "B2C" && plan.code === "B2C_PRO") ||
                (pricingAudience === "B2B" && plan.code === "B2B_BUSINESS");
              const sarPrice = plan.priceMinor ? (plan.priceMinor / 100).toLocaleString() : (locale === "ar" ? "مخصص" : "Custom");
              const maxGuests = plan.entitlements[ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT]?.value;
              const aiCredits = plan.entitlements[ENTITLEMENT_KEYS.AI_CREDITS_INCLUDED]?.value;
              const teamLimit = plan.entitlements[ENTITLEMENT_KEYS.TEAM_MEMBERS_LIMIT]?.value;
              const hasWhatsApp = plan.entitlements[ENTITLEMENT_KEYS.WHATSAPP_MESSAGING]?.value;
              const customBranding = plan.entitlements[ENTITLEMENT_KEYS.CUSTOM_BRANDING]?.value;

              return (
                <div
                  key={plan.code}
                  onMouseMove={handleCardMouseMove}
                  className={`rounded-2xl bg-[#252322] p-5 sm:p-6 md:p-8 flex flex-col justify-between transition-all relative luxury-spotlight-card ${
                    isRecommended
                      ? "border-2 border-[#BC9368] shadow-[0_4px_30px_rgba(188,147,104,0.25)]"
                      : "border border-[#5A5759]/40 hover:border-[#BC9368]/60"
                  }`}
                >
                  {isRecommended && (
                    <div className="absolute -top-3.5 start-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-[#BC9368] text-[#0C0A0A] text-[10px] font-bold uppercase tracking-wider shadow-md">
                      {locale === "ar" ? "الباقة الموصى بها" : "Recommended"}
                    </div>
                  )}

                  <div>
                    <span className="text-[11px] font-semibold text-[#BC9368] uppercase tracking-wider font-mono">
                      {plan.billingModel === "PER_EVENT"
                        ? locale === "ar" ? "مناسبة واحدة" : "Per Event"
                        : locale === "ar" ? "اشتراك شهري" : "Monthly"}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-bold text-[#FFFFFF] mt-1 font-arabic">
                      {plan.name}
                    </h3>
                    <p className="text-xs text-[#D4D0CD]/80 mt-1 min-h-[32px] leading-relaxed">
                      {plan.description}
                    </p>

                    <div className="mt-4 mb-6">
                      <span className="text-3xl sm:text-4xl font-bold text-[#FFFFFF]">{sarPrice}</span>
                      <span className="text-xs text-[#D4D0CD] ms-2">
                        {plan.priceMinor
                          ? plan.audienceType === "B2C"
                            ? locale === "ar" ? "ريال / للمناسبة" : "SAR / event"
                            : locale === "ar" ? "ريال / شهرياً" : "SAR / month"
                          : ""}
                      </span>
                    </div>

                    <ul className="space-y-2.5 text-xs text-[#D4D0CD]">
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#BC9368] shrink-0" />
                        <span>{locale === "ar" ? `حتى ${maxGuests} مدعو` : `Up to ${maxGuests} guests`}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#BC9368] shrink-0" />
                        <span>{locale === "ar" ? `${aiCredits} رصيد ذكاء اصطناعي مشمول` : `${aiCredits} AI Credits Included`}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#BC9368] shrink-0" />
                        <span>{locale === "ar" ? `فريق عمل: حتى ${teamLimit} أفراد` : `Team Limit: ${teamLimit}`}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#BC9368] shrink-0" />
                        <span>{hasWhatsApp ? (locale === "ar" ? "إرسال وتأكيد عبر الواتساب" : "WhatsApp Messaging Included") : (locale === "ar" ? "إرسال عبر البريد الإلكتروني" : "Email Messaging Included")}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#BC9368] shrink-0" />
                        <span>{customBranding ? (locale === "ar" ? "هوية مخصصة بدون علامة مائية" : "Custom Branding, No Watermark") : (locale === "ar" ? "شعار شَرِّفنا المعتمد" : "SHARRIFNA Standard Badge")}</span>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-6 sm:pt-8 mt-4 border-t border-[#5A5759]/20">
                    <Link href="/events/new">
                      <Button
                        variant={isRecommended ? "primary" : "outline"}
                        className={`w-full text-xs font-bold py-2.5 rounded-xl ${
                          isRecommended
                            ? "bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A] shadow-md"
                            : "border-[#5A5759] hover:border-[#BC9368] text-[#FFFFFF]"
                        }`}
                      >
                        {locale === "ar" ? "اختر هذه الباقة" : "Select Plan"}
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-8 sm:pt-10">
            <Link
              href="/pricing"
              className="text-xs text-[#BC9368] hover:text-[#D5B490] font-bold inline-flex items-center gap-1.5"
            >
              <span>{locale === "ar" ? "استعرض كافة الباقات والاشتراكات التفصيلية" : "View Complete Catalog & Entitlements"}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 9. Final Call to Action Strip */}
      <section className="py-12 sm:py-16 bg-gradient-to-b from-[#1B1B1B] to-[#0C0A0A] border-t border-[#5A5759]/30 relative text-center scroll-reveal">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <BrandLogo variant="icon" width={48} height={60} className="mx-auto mb-5" />
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#FFFFFF] mb-3 font-arabic">
            {locale === "ar" ? "جاهز لتحويل مناسبتك القادمة إلى تجربة استثنائية؟" : "Ready to Elevate Your Next Event?"}
          </h2>
          <p className="text-xs sm:text-sm md:text-base text-[#D4D0CD] max-w-xl mx-auto mb-8 font-sans leading-relaxed">
            {locale === "ar"
              ? "انضم إلى نخبة المنظمين وصناع المناسبات الفاخرة في المملكة مع منصة شَرِّفنا."
              : "Join leading organizers across the Kingdom delivering unforgettable hospitality and seamless digital experiences."}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Link href="/events/new">
              <Button size="lg" className="w-full sm:w-auto bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A] font-bold text-sm sm:text-base px-7 py-3 rounded-xl shadow-lg cursor-pointer">
                {locale === "ar" ? "ابدأ التصميم الآن" : "Start Designing Now"}
                <ArrowIcon className="w-4 h-4 ms-2" />
              </Button>
            </Link>
            <Link href="/templates">
              <Button variant="outline" size="lg" className="w-full sm:w-auto border-[#5A5759] hover:border-[#BC9368] text-sm sm:text-base px-7 py-3 rounded-xl cursor-pointer text-[#FFFFFF]">
                {locale === "ar" ? "استعرض النماذج" : "Browse Templates"}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 14. Luxury Dark Footer */}
      <Footer />

      {/* Interactive Tour & Product Demo Modal */}
      <InteractiveDemoModal isOpen={demoModalOpen} onClose={() => setDemoModalOpen(false)} />
    </div>
  );
}
