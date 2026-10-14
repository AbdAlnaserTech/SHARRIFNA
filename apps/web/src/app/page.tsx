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
      <section className="py-16 sm:py-20 bg-gradient-to-b from-[#0C0A0A] to-[#1B1B1B] relative border-b border-[#5A5759]/25 scroll-reveal">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#252322] border border-[#BC9368]/30 mb-4">
            <span className="text-xs font-semibold text-[#D5B490]">
              {locale === "ar" ? "معاينة حية لتجربة الضيوف والبطاقات" : "Live Guest Experience & Passes"}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#FFFFFF] mb-8 font-arabic">
            {locale === "ar" ? "تصاميم ذكية تتكيف مع طبيعة مناسبتك" : "Intelligent Formats Tailored to Your Occasion"}
          </h2>

          {/* Visual Event Invitation Preview */}
          <div className="w-full max-w-full rounded-3xl bg-[#252322] border border-[#BC9368]/30 shadow-[0_15px_50px_rgba(0,0,0,0.8)] overflow-hidden">
            {/* Window Bar */}
            <div className="px-4 sm:px-6 py-3 bg-[#0C0A0A] border-b border-[#5A5759]/30 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#BC9368]" />
                <div className="w-3 h-3 rounded-full bg-[#5A5759]" />
                <div className="w-3 h-3 rounded-full bg-[#252322]" />
                <span className="hidden sm:inline text-[11px] text-[#D4D0CD]/70 ms-2 font-mono">
                  {heroPreviewType === "wedding" ? "sharrifna.sa/e/layali-aluns" : "sharrifna.sa/e/tech-summit"}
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
            <div className="p-6 sm:p-12 text-center bg-gradient-to-b from-[#252322] to-[#1B1B1B] relative">
              <BrandLogo variant="icon" width={38} height={48} className="mx-auto mb-4" />
              {heroPreviewType === "wedding" ? (
                <div className="space-y-4">
                  <Badge variant="gold" className="text-xs">
                    {locale === "ar" ? "دعوة خاصة لكبار الشخصيات" : "VIP Invitation"}
                  </Badge>
                  <h3 className="text-xl sm:text-3xl font-bold text-[#FFFFFF] font-arabic">
                    {locale === "ar" ? "زفاف صاحب السمو الملكي" : "Royal Wedding Reception"}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#D5B490] font-arabic max-w-lg mx-auto">
                    {locale === "ar"
                      ? "«شَرِّفونا بحضوركم يكتمل سرورنا، وفي ليلة البهجة نلتقي بكم»"
                      : "Honored to invite you to celebrate this joyous occasion"}
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 text-xs text-[#D4D0CD] pt-2">
                    <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-[#BC9368]" /> 20 نوفمبر 2026</span>
                    <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-[#BC9368]" /> قاعة الخزامى الكبرى، الرياض</span>
                  </div>
                  <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                    <span className="px-5 py-2 rounded-xl bg-[#BC9368] text-[#0C0A0A] font-bold text-xs">
                      {locale === "ar" ? "تأكيد الحضور (RSVP)" : "Confirm RSVP"}
                    </span>
                    <span className="px-5 py-2 rounded-xl border border-[#5A5759] text-[#D4D0CD] text-xs">
                      {locale === "ar" ? "إضافة مرافق" : "+1 Companion"}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <Badge variant="gold" className="text-xs">
                    {locale === "ar" ? "بطاقة دخول رقمية معتمدة" : "Digital Access Pass"}
                  </Badge>
                  <h3 className="text-2xl sm:text-3xl font-bold text-[#FFFFFF] font-arabic">
                    {locale === "ar" ? "القمة السعودية للتقنية والابتكار" : "Saudi Tech Innovation Summit"}
                  </h3>
                  <div className="p-4 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/40 max-w-md mx-auto flex items-center justify-between">
                    <div className="text-start">
                      <span className="text-[11px] text-[#5A5759] block">{locale === "ar" ? "حامل التذكرة" : "Attendee"}</span>
                      <span className="text-sm font-bold text-[#FFFFFF]">م. عبد الناصر حسون</span>
                      <span className="text-xs text-[#BC9368] block mt-0.5">VIP Executive Access</span>
                    </div>
                    <div className="w-12 h-12 bg-[#252322] border border-[#BC9368]/50 rounded-lg flex items-center justify-center">
                      <QrCode className="w-7 h-7 text-[#BC9368]" />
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
      <section id="features" className="py-20 bg-[#1B1B1B] relative scroll-reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#252322] border border-[#BC9368]/30 mb-4">
            <span className="text-xs font-semibold text-[#D5B490]">
              {locale === "ar" ? "معالج المناسبات — ٧ خطوات متكاملة" : "Event Engine — 7 Integrated Steps"}
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-bold text-[#FFFFFF] mb-4 font-arabic">
            {locale === "ar" ? "خطوات إدارة وتدشين المناسبة" : "How SHARRIFNA Orchestrates Excellence"}
          </h2>
          <p className="text-sm sm:text-base text-[#D4D0CD] max-w-2xl mx-auto mb-16">
            {locale === "ar"
              ? "سبع خطوات ذكية في معالج شَرِّفنا تنقلك بسلاسة من اختيار النموذج إلى تنظيم الحضور والإطلاق المباشر."
              : "Seven intelligent steps in the SHARRIFNA wizard moving seamlessly from event scope to VIP execution."}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3.5 relative">
            {/* Step 1: نوع المناسبة */}
            <div className="rounded-2xl bg-[#252322] border border-[#5A5759]/30 p-5 flex flex-col items-center text-center hover:border-[#BC9368]/60 transition-all group">
              <div className="w-11 h-11 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 flex items-center justify-center mb-3 text-[#BC9368] group-hover:bg-[#BC9368] group-hover:text-[#0C0A0A] transition-all font-bold text-base">
                ١
              </div>
              <h3 className="text-sm font-bold text-[#FFFFFF] mb-1.5 font-arabic">
                {locale === "ar" ? "نوع المناسبة" : "Event Type"}
              </h3>
              <p className="text-[11px] text-[#D4D0CD] leading-relaxed">
                {locale === "ar"
                  ? "زفاف، مؤتمر، معرض، أو مأدبة خاصة."
                  : "Wedding, summit, expo, or private gala."}
              </p>
            </div>

            {/* Step 2: نموذج الوصول */}
            <div className="rounded-2xl bg-[#252322] border border-[#5A5759]/30 p-5 flex flex-col items-center text-center hover:border-[#BC9368]/60 transition-all group">
              <div className="w-11 h-11 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 flex items-center justify-center mb-3 text-[#BC9368] group-hover:bg-[#BC9368] group-hover:text-[#0C0A0A] transition-all font-bold text-base">
                ٢
              </div>
              <h3 className="text-sm font-bold text-[#FFFFFF] mb-1.5 font-arabic">
                {locale === "ar" ? "نموذج الوصول" : "Access Model"}
              </h3>
              <p className="text-[11px] text-[#D4D0CD] leading-relaxed">
                {locale === "ar"
                  ? "دعوة خاصة، تسجيل مسبق، أو تذاكر."
                  : "Private invite, open RSVP, or ticketing."}
              </p>
            </div>

            {/* Step 3: بيانات المناسبة */}
            <div className="rounded-2xl bg-[#252322] border border-[#5A5759]/30 p-5 flex flex-col items-center text-center hover:border-[#BC9368]/60 transition-all group">
              <div className="w-11 h-11 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 flex items-center justify-center mb-3 text-[#BC9368] group-hover:bg-[#BC9368] group-hover:text-[#0C0A0A] transition-all font-bold text-base">
                ٣
              </div>
              <h3 className="text-sm font-bold text-[#FFFFFF] mb-1.5 font-arabic">
                {locale === "ar" ? "بيانات المناسبة" : "Event Info"}
              </h3>
              <p className="text-[11px] text-[#D4D0CD] leading-relaxed">
                {locale === "ar"
                  ? "الموقع، التاريخ، التوقيت، وإرشادات الدخول."
                  : "Venue, dates, timings, and instructions."}
              </p>
            </div>

            {/* Step 4: جدول الأعمال */}
            <div className="rounded-2xl bg-[#252322] border border-[#5A5759]/30 p-5 flex flex-col items-center text-center hover:border-[#BC9368]/60 transition-all group">
              <div className="w-11 h-11 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 flex items-center justify-center mb-3 text-[#BC9368] group-hover:bg-[#BC9368] group-hover:text-[#0C0A0A] transition-all font-bold text-base">
                ٤
              </div>
              <h3 className="text-sm font-bold text-[#FFFFFF] mb-1.5 font-arabic">
                {locale === "ar" ? "جدول الأعمال" : "Schedule"}
              </h3>
              <p className="text-[11px] text-[#D4D0CD] leading-relaxed">
                {locale === "ar"
                  ? "ترتيب فقرات الحفل والمحطات الزمنية."
                  : "Timelines, sessions, and VIP protocol."}
              </p>
            </div>

            {/* Step 5: الهوية والدعوة */}
            <div className="rounded-2xl bg-[#252322] border border-[#5A5759]/30 p-5 flex flex-col items-center text-center hover:border-[#BC9368]/60 transition-all group">
              <div className="w-11 h-11 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 flex items-center justify-center mb-3 text-[#BC9368] group-hover:bg-[#BC9368] group-hover:text-[#0C0A0A] transition-all font-bold text-base">
                ٥
              </div>
              <h3 className="text-sm font-bold text-[#FFFFFF] mb-1.5 font-arabic">
                {locale === "ar" ? "الهوية والدعوة" : "Brand & Invite"}
              </h3>
              <p className="text-[11px] text-[#D4D0CD] leading-relaxed">
                {locale === "ar"
                  ? "توليد نصوص AI وتخصيص الألوان والخطوط."
                  : "AI text generation, luxury themes, and colors."}
              </p>
            </div>

            {/* Step 6: الضيوف والتذاكر */}
            <div className="rounded-2xl bg-[#252322] border border-[#5A5759]/30 p-5 flex flex-col items-center text-center hover:border-[#BC9368]/60 transition-all group">
              <div className="w-11 h-11 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 flex items-center justify-center mb-3 text-[#BC9368] group-hover:bg-[#BC9368] group-hover:text-[#0C0A0A] transition-all font-bold text-base">
                ٦
              </div>
              <h3 className="text-sm font-bold text-[#FFFFFF] mb-1.5 font-arabic">
                {locale === "ar" ? "الضيوف والتذاكر" : "Guests & Passes"}
              </h3>
              <p className="text-[11px] text-[#D4D0CD] leading-relaxed">
                {locale === "ar"
                  ? "إدارة القوائم، فئات التذاكر، ورموز QR."
                  : "Guest lists, ticket tiers, and QR passes."}
              </p>
            </div>

            {/* Step 7: المراجعة والنشر */}
            <div className="rounded-2xl bg-[#252322] border border-[#5A5759]/30 p-5 flex flex-col items-center text-center hover:border-[#BC9368]/60 transition-all group">
              <div className="w-11 h-11 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 flex items-center justify-center mb-3 text-[#BC9368] group-hover:bg-[#BC9368] group-hover:text-[#0C0A0A] transition-all font-bold text-base">
                ٧
              </div>
              <h3 className="text-sm font-bold text-[#FFFFFF] mb-1.5 font-arabic">
                {locale === "ar" ? "المراجعة والنشر" : "Review & Launch"}
              </h3>
              <p className="text-[11px] text-[#D4D0CD] leading-relaxed">
                {locale === "ar"
                  ? "معاينة شاملة وتدشين البث الفوري للدعوات."
                  : "Final validation and live launch distribution."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Luxury Invitation Designs Gallery */}
      <section className="py-20 bg-[#0C0A0A]/40 border-y border-[#5A5759]/30 scroll-reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#252322] border border-[#BC9368]/30 mb-4">
            <span className="text-xs font-semibold text-[#D5B490]">
              {locale === "ar" ? "نماذج معتمدة" : "Curated Designs"}
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-bold text-[#FFFFFF] mb-3 font-arabic">
            {locale === "ar" ? TEMPLATES_SECTION_TITLE_AR : "Exceptional Invitations for Unforgettable Moments"}
          </h2>
          <p className="text-sm text-[#D4D0CD] max-w-xl mx-auto mb-10">
            {locale === "ar"
              ? "مكتبة منتقاة بعناية من التصاميم الفاخرة المصممة لتعكس الهيبة والرقي في كل مناسبة."
              : "A curated suite of dark luxury templates crafted for weddings, corporate summits, exhibitions, and galas."}
          </p>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
            {[
              { id: "all", labelAr: "الكل", labelEn: "All" },
              { id: "wedding", labelAr: "أعراس ومناسبات خاصة", labelEn: "Weddings & Galas" },
              { id: "corporate", labelAr: "مؤتمرات وأعمال", labelEn: "Corporate & Summits" },
              { id: "exhibition", labelAr: "معارض ومنتديات", labelEn: "Exhibitions" },
              { id: "private", labelAr: "حفلات وتكريم", labelEn: "Banquets & VIP" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-[#BC9368] text-[#0C0A0A] font-bold shadow-[0_2px_12px_rgba(188,147,104,0.3)]"
                    : "bg-[#252322] text-[#D4D0CD] hover:text-[#FFFFFF] border border-[#5A5759]/30 hover:border-[#BC9368]/50"
                }`}
              >
                {locale === "ar" ? tab.labelAr : tab.labelEn}
              </button>
            ))}
          </div>

          {/* Luxury Vertical Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            <div
              onMouseMove={handleCardMouseMove}
              className="group rounded-2xl bg-[#252322] border border-[#5A5759]/40 hover:border-[#BC9368] overflow-hidden transition-all text-start flex flex-col justify-between shadow-lg luxury-spotlight-card"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-[#1B1B1B] text-[#BC9368] border border-[#BC9368]/30">
                    {locale === "ar" ? "نموذج ملكي" : "Royal Wedding"}
                  </span>
                  <Sparkles className="w-4 h-4 text-[#BC9368]" />
                </div>
                <h3 className="text-xl font-bold text-[#FFFFFF] mb-2 font-arabic">
                  {locale === "ar" ? "ليالي الأنس — زفاف فاخر" : "Layali Al-Uns Wedding"}
                </h3>
                <p className="text-xs text-[#D4D0CD] leading-relaxed mb-4">
                  {locale === "ar"
                    ? "أبيات شعرية ترحيبية، خلفية رخامية داكنة وتذهيب كلاسيكي، مع تفاصيل العائلة والقاعة."
                    : "Poetic welcome verse, dark marble textures, and companion management."}
                </p>
                <div className="p-3 rounded-xl bg-[#1B1B1B]/70 border border-[#5A5759]/20 text-[11px] text-[#D5B490] font-arabic">
                  {locale === "ar"
                    ? "«شَرِّفونا بحضوركم يكتمل سرورنا، وفي ليلة البهجة نلتقي بكم»"
                    : "A poetic invitation phrasing honoring honored guests."}
                </div>
              </div>
              <div className="p-4 bg-[#1B1B1B]/60 border-t border-[#5A5759]/30 flex items-center justify-between">
                <span className="text-xs text-[#D4D0CD]">{locale === "ar" ? "دعوات فردية + مرافقين" : "VIP Guests + Companions"}</span>
                <Link href="/events/new">
                  <Button size="sm" className="bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold text-xs">
                    {locale === "ar" ? "استخدم النموذج" : "Use Template"}
                  </Button>
                </Link>
              </div>
            </div>

            <div
              onMouseMove={handleCardMouseMove}
              className="group rounded-2xl bg-[#252322] border border-[#5A5759]/40 hover:border-[#BC9368] overflow-hidden transition-all text-start flex flex-col justify-between shadow-lg luxury-spotlight-card"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-[#1B1B1B] text-[#BC9368] border border-[#BC9368]/30">
                    {locale === "ar" ? "أعمال ومؤتمرات" : "Executive Summit"}
                  </span>
                  <Award className="w-4 h-4 text-[#BC9368]" />
                </div>
                <h3 className="text-xl font-bold text-[#FFFFFF] mb-2 font-arabic">
                  {locale === "ar" ? "قمة الابتكار التقني السنوية" : "Tech Innovation Summit"}
                </h3>
                <p className="text-xs text-[#D4D0CD] leading-relaxed mb-4">
                  {locale === "ar"
                    ? "فئات متعددة للمتحدثين والحضور، بطاقات دخول رقمية، وجدول جلسات تفاعلي."
                    : "Multi-tier tickets, interactive agenda schedules, speaker profiles, and fast check-in."}
                </p>
                <div className="p-3 rounded-xl bg-[#1B1B1B]/70 border border-[#5A5759]/20 text-[11px] text-[#D5B490]">
                  {locale === "ar"
                    ? "تكامل مباشر مع بوابات الدفع (مدى، Apple Pay) وفوترة إلكترونية معتمدة."
                    : "Integrated with Mada & Apple Pay with instant cryptographic QR pass."}
                </div>
              </div>
              <div className="p-4 bg-[#1B1B1B]/60 border-t border-[#5A5759]/30 flex items-center justify-between">
                <span className="text-xs text-[#D4D0CD]">{locale === "ar" ? "تذاكر مدفوعة ومجانية" : "Paid & Free Passes"}</span>
                <Link href="/events/new">
                  <Button size="sm" className="bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold text-xs">
                    {locale === "ar" ? "استخدم النموذج" : "Use Template"}
                  </Button>
                </Link>
              </div>
            </div>

            <div
              onMouseMove={handleCardMouseMove}
              className="group rounded-2xl bg-[#252322] border border-[#5A5759]/40 hover:border-[#BC9368] overflow-hidden transition-all text-start flex flex-col justify-between shadow-lg luxury-spotlight-card"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-[#1B1B1B] text-[#BC9368] border border-[#BC9368]/30">
                    {locale === "ar" ? "معارض وحفلات" : "Exhibitions & Gala"}
                  </span>
                  <Flame className="w-4 h-4 text-[#BC9368]" />
                </div>
                <h3 className="text-xl font-bold text-[#FFFFFF] mb-2 font-arabic">
                  {locale === "ar" ? "حفل التكريم والضيافة الكبرى" : "Honorary Gala & Banquet"}
                </h3>
                <p className="text-xs text-[#D4D0CD] leading-relaxed mb-4">
                  {locale === "ar"
                    ? "تصميم أنيق مستوحى من التراث السعودي العريق، مع خطوط ذهبية وأختام ملكية رقمية."
                    : "Heritage-inspired golden calligraphy, wax seal envelopes, and seamless guest arrival tracking."}
                </p>
                <div className="p-3 rounded-xl bg-[#1B1B1B]/70 border border-[#5A5759]/20 text-[11px] text-[#D5B490] font-arabic">
                  {locale === "ar"
                    ? "«يسرنا دعوتكم لحضور أمسية الاحتفاء والتميز، حضوركم تشريف لنا»"
                    : "VIP phrasing with digital wax seal animation."}
                </div>
              </div>
              <div className="p-4 bg-[#1B1B1B]/60 border-t border-[#5A5759]/30 flex items-center justify-between">
                <span className="text-xs text-[#D4D0CD]">{locale === "ar" ? "دعوات خاصة مقيدة" : "Restricted VIP List"}</span>
                <Link href="/events/new">
                  <Button size="sm" className="bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold text-xs">
                    {locale === "ar" ? "استخدم النموذج" : "Use Template"}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Social Media & Editorial Showcase Grid */}
      <section className="py-20 bg-[#1B1B1B] scroll-reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#252322] border border-[#BC9368]/30 mb-4">
              <span className="text-xs font-semibold text-[#D5B490]">
                {locale === "ar" ? "معرض الهوية الفاخرة" : "Visual & Social Showcase"}
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#FFFFFF] font-arabic">
              {locale === "ar" ? "إطلالة استثنائية على كافة المنصات" : "Editorial Excellence Across Every Touchpoint"}
            </h2>
            <p className="text-sm text-[#D4D0CD] max-w-xl mx-auto mt-2">
              {locale === "ar"
                ? "نماذج بصرية حية توثق هوية شَرِّفنا في تغطية مختلف الفعاليات والمناسبات الفاخرة."
                : "Real-world visual showcases highlighting the prestige and elegance of SHARRIFNA experiences."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                titleAr: "حفلات الزفاف الملكية",
                titleEn: "Royal Weddings",
                subtitleAr: "أناقة تليق بأهم ليالي العمر مع بطاقات دعوة مذهبة",
                tagAr: "مناسبة خاصة",
                icon: Heart,
              },
              {
                titleAr: "المؤتمرات الحكومية والتقنية",
                titleEn: "Government & Tech Summits",
                subtitleAr: "تنظيم رقمي رفيع المستوى بحضور كبار الشخصيات",
                tagAr: "أعمال",
                icon: Award,
              },
              {
                titleAr: "المعارض والملتقيات الثقافية",
                titleEn: "Cultural Exhibitions",
                subtitleAr: "إدارة تفويج ذكية وحجز إلكتروني مبسط للمشاركين",
                tagAr: "معارض",
                icon: Layers,
              },
              {
                titleAr: "بطاقات الدخول الرقمية الآمنة",
                titleEn: "Secure Digital Entry Passes",
                subtitleAr: "رمز دخول آمن وتحقق فوري عند البوابات لمنع تكرار الدخول",
                tagAr: "أمان فائق",
                icon: QrCode,
              },
              {
                titleAr: "المراسلات والواتساب الفوري",
                titleEn: "Instant VIP Messaging",
                subtitleAr: "إشعارات موثقة باسم المنصة ومتابعة حية للردود",
                tagAr: "تواصل ذكي",
                icon: Send,
              },
              {
                titleAr: "لوحة ذكاء الأعمال الميدانية",
                titleEn: "Live Event Intelligence",
                subtitleAr: "تحليلات لحظية لسرعة تدفق الحضور واكتمال المقاعد",
                tagAr: "بيانات حية",
                icon: BarChart3,
              },
            ].map((item, idx) => {
              const IconComp = item.icon;
              return (
                <div
                  key={idx}
                  onMouseMove={handleCardMouseMove}
                  className="rounded-2xl bg-[#252322] border border-[#5A5759]/30 hover:border-[#BC9368]/80 p-6 flex flex-col justify-between transition-all group hover:scale-[1.01] luxury-spotlight-card"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#1B1B1B] text-[#BC9368] border border-[#BC9368]/20">
                        {locale === "ar" ? item.tagAr : "Editorial"}
                      </span>
                      <IconComp className="w-4 h-4 text-[#BC9368]" />
                    </div>
                    <h3 className="text-lg font-bold text-[#FFFFFF] mb-2 font-arabic group-hover:text-[#D5B490] transition-colors">
                      {locale === "ar" ? item.titleAr : item.titleEn}
                    </h3>
                    <p className="text-xs text-[#D4D0CD] leading-relaxed">
                      {locale === "ar" ? item.subtitleAr : "Engineered for high-prestige events with unmatched attention to detail."}
                    </p>
                  </div>
                  <div className="pt-6 flex items-center justify-between border-t border-[#1B1B1B] mt-6">
                    <span className="text-[11px] text-[#BC9368] font-medium flex items-center gap-1">
                      {locale === "ar" ? "شَرِّفنا الفاخرة" : "SHARRIFNA Elite"}
                    </span>
                    <ArrowIcon className="w-3.5 h-3.5 text-[#D4D0CD] group-hover:text-[#BC9368] transition-colors" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Brand Collateral & Stationery Showcase */}
      <section className="py-20 bg-[#0C0A0A] border-y border-[#5A5759]/30 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="text-start space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#252322] border border-[#BC9368]/30">
                <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
                <span className="text-xs font-semibold text-[#D5B490]">
                  {locale === "ar" ? "الهوية البصرية والمطبوعات" : "Stationery & Brand Collateral"}
                </span>
              </div>

              <h2 className="text-3xl sm:text-5xl font-bold text-[#FFFFFF] leading-tight font-arabic">
                {locale === "ar" ? "فخامة تتجاوز الشاشات إلى الواقع" : "Elegance That Extends Beyond Screens"}
              </h2>

              <p className="text-sm sm:text-base text-[#D4D0CD] leading-relaxed">
                {locale === "ar"
                  ? "تحرص شَرِّفنا على تقديم هوية متناسقة تبدأ من الدعوة الرقمية الذكية وتمتد إلى مطبوعات المناسبة، بطاقات كبار الشخصيات المذهبة، ودفاتر التشريفات الفاخرة."
                  : "SHARRIFNA ensures seamless visual continuity from AI digital passes to luxury foiled VIP cards, physical credentials, and bespoke executive stationery."}
              </p>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                  <div className="text-[#BC9368] font-bold text-lg mb-1">١٠٠٪</div>
                  <div className="text-xs text-[#FFFFFF] font-semibold">{locale === "ar" ? "تذهيب رقائقي فاخر" : "Gold Foil Accent"}</div>
                  <div className="text-[11px] text-[#D4D0CD]/70">{locale === "ar" ? "للبطاقات والمغلفات" : "Cards & Envelopes"}</div>
                </div>

                <div className="p-4 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                  <div className="text-[#BC9368] font-bold text-lg mb-1">ختم رقمي</div>
                  <div className="text-xs text-[#FFFFFF] font-semibold">{locale === "ar" ? "أختام شمعية وتوقيع" : "Digital Wax Seals"}</div>
                  <div className="text-[11px] text-[#D4D0CD]/70">{locale === "ar" ? "مظهر جمالي ملكي" : "Decorative Luxury"}</div>
                </div>
              </div>

              <div className="pt-4">
                <Link href="/events/new">
                  <Button className="bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A] font-bold px-6 py-2.5 rounded-xl">
                    {locale === "ar" ? "صمّم بطاقتك الآن" : "Design Your Pass"}
                    <ArrowIcon className="w-4 h-4 ms-2" />
                  </Button>
                </Link>
              </div>
            </div>

            <div className="relative rounded-3xl bg-[#1B1B1B] border border-[#BC9368]/30 p-8 shadow-[0_10px_40px_rgba(0,0,0,0.8)] flex flex-col items-center justify-center min-h-[380px]">
              <div className="absolute top-4 start-4 text-xs font-mono text-[#BC9368]/60">
                SHARRIFNA // BRAND IDENTITY
              </div>
              <BrandLogo variant="stacked" width={180} height={210} />
              <div className="mt-6 text-center">
                <span className="text-xs font-semibold text-[#D5B490] tracking-widest uppercase">
                  Official Luxury Event Collateral
                </span>
                <p className="text-xs text-[#D4D0CD]/70 mt-1">
                  {locale === "ar" ? "دفاتر تشريفات، بطاقات أعمال مذهبة، وأختام ملكية" : "Notebooks, executive stationery, and royal seals"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Pricing Preview Section (Synchronized from DEFAULT_PLANS) */}
      <section className="py-20 bg-[#1B1B1B] scroll-reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#252322] border border-[#BC9368]/30 mb-4">
            <span className="text-xs font-semibold text-[#D5B490]">
              {locale === "ar" ? "باقات البيانات المعتمدة" : "Data-Driven Catalog"}
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-bold text-[#FFFFFF] mb-4 font-arabic">
            {locale === "ar" ? "باقات تناسب مناسباتك الخاصة وشركتك" : "Tailored Plans for Every Event Scale"}
          </h2>
          <p className="text-sm text-[#D4D0CD] max-w-xl mx-auto mb-10">
            {locale === "ar"
              ? "أسعار بيانات معتمدة تدعم المناسبة الواحدة أو الاشتراكات الشهرية والسنوية."
              : "Synchronized directly with platform plan entitlements. Supports single events, monthly, yearly, and custom tiers."}
          </p>

          {/* Audience Toggle */}
          <div className="inline-flex p-1 rounded-xl bg-[#252322] border border-[#5A5759]/40 mb-12">
            <button
              type="button"
              onClick={() => setPricingAudience("B2C")}
              className={`px-5 py-2 rounded-lg text-xs font-bold transition-all ${
                pricingAudience === "B2C" ? "bg-[#BC9368] text-[#0C0A0A]" : "text-[#D4D0CD]"
              }`}
            >
              {locale === "ar" ? "مناسبات خاصة (B2C)" : "Individuals (B2C)"}
            </button>
            <button
              type="button"
              onClick={() => setPricingAudience("B2B")}
              className={`px-5 py-2 rounded-lg text-xs font-bold transition-all ${
                pricingAudience === "B2B" ? "bg-[#BC9368] text-[#0C0A0A]" : "text-[#D4D0CD]"
              }`}
            >
              {locale === "ar" ? "شركات وأعمال (B2B)" : "Business (B2B)"}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-start">
            {displayPlans.map((plan) => {
              const isHighlight = plan.code.includes("PRO") || plan.code.includes("BUSINESS");
              const sarPrice = plan.priceMinor ? (plan.priceMinor / 100).toLocaleString() : (locale === "ar" ? "مخصص" : "Custom");
              const maxGuests = plan.entitlements[ENTITLEMENT_KEYS.MAX_GUESTS_PER_EVENT]?.value;
              const aiCredits = plan.entitlements[ENTITLEMENT_KEYS.AI_CREDITS_INCLUDED]?.value;

              return (
                <div
                  key={plan.code}
                  onMouseMove={handleCardMouseMove}
                  className={`rounded-2xl bg-[#252322] p-8 flex flex-col justify-between transition-all relative luxury-spotlight-card ${
                    isHighlight
                      ? "border-2 border-[#BC9368] shadow-[0_4px_30px_rgba(188,147,104,0.25)]"
                      : "border border-[#5A5759]/40 hover:border-[#BC9368]/60"
                  }`}
                >
                  {isHighlight && (
                    <div className="absolute -top-3.5 start-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#BC9368] text-[#0C0A0A] text-[10px] font-bold uppercase tracking-wider">
                      {locale === "ar" ? "الأكثر طلباً" : "Popular"}
                    </div>
                  )}

                  <div>
                    <span className="text-xs font-semibold text-[#BC9368] uppercase tracking-wider font-mono">
                      {plan.name}
                    </span>
                    <h3 className="text-2xl font-bold text-[#FFFFFF] mt-2 font-arabic">
                      {plan.name}
                    </h3>
                    <p className="text-xs text-[#D4D0CD]/80 mt-1 min-h-[32px]">
                      {plan.description}
                    </p>

                    <div className="mt-4 mb-6">
                      <span className="text-4xl font-bold text-[#FFFFFF]">{sarPrice}</span>
                      <span className="text-xs text-[#D4D0CD] ms-2">
                        {plan.priceMinor
                          ? plan.audienceType === "B2C"
                            ? locale === "ar" ? "ريال / للمناسبة" : "SAR / event"
                            : locale === "ar" ? "ريال / شهرياً" : "SAR / month"
                          : ""}
                      </span>
                    </div>

                    <ul className="space-y-3 text-xs text-[#D4D0CD]">
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#BC9368]" />
                        <span>{locale === "ar" ? "حتى" : "Up to"} {maxGuests} {locale === "ar" ? "مدعو" : "guests"}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#BC9368]" />
                        <span>{aiCredits} {locale === "ar" ? "رصيد ذكاء اصطناعي مشمول" : "AI Credits"}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#BC9368]" />
                        <span>{locale === "ar" ? "رمز دخول آمن ومسح عند البوابات" : "Secure QR gate pass"}</span>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-8">
                    <Link href="/events/new">
                      <Button
                        variant={isHighlight ? "primary" : "outline"}
                        className={`w-full text-xs font-bold ${
                          isHighlight
                            ? "bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A] shadow-md"
                            : "border-[#5A5759] hover:border-[#BC9368]"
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

          <div className="pt-10">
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
      <section className="py-20 bg-gradient-to-b from-[#1B1B1B] to-[#0C0A0A] border-t border-[#5A5759]/30 relative text-center scroll-reveal">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <BrandLogo variant="icon" width={56} height={70} className="mx-auto mb-6" />
          <h2 className="text-3xl sm:text-5xl font-bold text-[#FFFFFF] mb-4 font-arabic">
            {locale === "ar" ? "جاهز لتحويل مناسبتك القادمة إلى تجربة استثنائية؟" : "Ready to Elevate Your Next Event?"}
          </h2>
          <p className="text-sm sm:text-base text-[#D4D0CD] max-w-xl mx-auto mb-8 font-sans">
            {locale === "ar"
              ? "انضم إلى نخبة المنظمين وصناع المناسبات الفاخرة في المملكة مع منصة شَرِّفنا."
              : "Join leading organizers across the Kingdom delivering unforgettable hospitality and seamless digital experiences."}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/events/new">
              <Button size="lg" className="bg-gradient-to-r from-[#BC9368] to-[#977351] text-[#0C0A0A] font-bold text-base px-8 py-3.5 rounded-xl shadow-lg cursor-pointer">
                {locale === "ar" ? "ابدأ التصميم الآن" : "Start Designing Now"}
                <ArrowIcon className="w-4 h-4 ms-2" />
              </Button>
            </Link>
            <Link href="/templates">
              <Button variant="outline" size="lg" className="border-[#5A5759] hover:border-[#BC9368] text-base px-8 py-3.5 rounded-xl cursor-pointer">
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
