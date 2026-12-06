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
import { FeaturedEventCards } from "@/components/home/FeaturedEventCards";
import { FeatureStrip } from "@/components/home/FeatureStrip";
import { OccasionWorldsExplorer } from "@/components/home/OccasionWorldsExplorer";
import { InteractiveOpenersSpotlight } from "@/components/home/InteractiveOpenersSpotlight";
import { AIConciergeDesigner } from "@/components/home/AIConciergeDesigner";
import { SmartEventCalculator } from "@/components/home/SmartEventCalculator";
import { InteractiveDemoModal } from "@/components/home/InteractiveDemoModal";
import { TemplatePreviewModal, type TemplateItem } from "@/components/home/TemplatePreviewModal";
import { Button, Card, CardHeader, CardTitle, CardDescription, Badge } from "@sharrifna/ui";
import Image from "next/image";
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
  PartyPopper,
  GraduationCap,
  Cpu,
  Palette,
  Building2,
  Baby,
} from "lucide-react";

export default function HomePage() {
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [activeTab, setActiveTab] = useState<
    "all" | "wedding" | "private" | "newborn" | "birthday" | "graduation" | "children" | "corporate" | "exhibition"
  >("all");
  const [heroPreviewType, setHeroPreviewType] = useState<"wedding" | "summit">("wedding");
  const [pricingAudience, setPricingAudience] = useState<"B2C" | "B2B">("B2C");
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<TemplateItem | null>(null);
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

      {/* 2. Full-Width Cinematic Hero Section matching INVAILIX Dark Luxury */}
      <section className="relative overflow-hidden min-h-[460px] sm:min-h-[500px] lg:min-h-[540px] flex flex-col justify-center">
        <HeroBackgroundLayers />
        <HeroContent onOpenDemo={() => setDemoModalOpen(true)} />
      </section>

      {/* 3. Three Signature Luxury Event Categories matching website_preview.jpg */}
      <FeaturedEventCards
        onSelectCategory={(cat) => {
          setActiveTab(cat as any);
          const el = document.getElementById("templates-showcase");
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }}
      />

      {/* 3. Luxury 4-Item Operational Feature Strip (Matching Reference Visual Architecture) */}
      <FeatureStrip />

      {/* 3.5 Interactive 8-Style Cinema Openers Spotlight (Koroty / Zaffa Showcase) */}
      <InteractiveOpenersSpotlight />

      {/* 3a. 5 Separate Dedicated Occasion Worlds (Weddings, Engagements, Graduations, Birthdays, Kids) + Video Reel Generator */}
      <OccasionWorldsExplorer />

      {/* 3a-2. INVAILIX AI Design Concierge (Guided AI Invitation & Video Builder) */}
      <AIConciergeDesigner />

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
                  {heroPreviewType === "wedding" ? "invailix.sa/e/ahmed-sarah" : "invailix.sa/e/tech-summit"}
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
                      <span className="text-sm font-bold text-[#FFFFFF]">{locale === "ar" ? "عمر ونور" : "Omar & Noor"}</span>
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

      {/* 4. "How INVAILIX Works" — Approved 7-Step Event Wizard Engine */}
      <section id="features" className="py-12 sm:py-16 md:py-20 bg-[#1B1B1B] relative scroll-reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#252322] border border-[#BC9368]/30 mb-3 sm:mb-4">
            <span className="text-xs font-semibold text-[#D5B490]">
              {locale === "ar" ? "معالج المناسبات — ٧ خطوات متكاملة" : "Event Engine — 7 Integrated Steps"}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#FFFFFF] mb-3 font-arabic">
            {locale === "ar" ? "خطوات إدارة وتدشين المناسبة" : "How INVAILIX Orchestrates Excellence"}
          </h2>
          <p className="text-xs sm:text-sm md:text-base text-[#D4D0CD] max-w-2xl mx-auto mb-8 sm:mb-12 leading-relaxed">
            {locale === "ar"
              ? "سبع خطوات ذكية في معالج إنفايليكس تنقلك بسلاسة من اختيار النموذج إلى تنظيم الحضور والإطلاق المباشر."
              : "Seven intelligent steps in the INVAILIX wizard moving seamlessly from event scope to VIP execution."}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 sm:gap-3.5 relative">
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
            <div className="col-span-2 sm:col-span-3 lg:col-span-1 rounded-2xl bg-[#252322] border border-[#5A5759]/30 p-4 sm:p-5 flex flex-col items-center text-center hover:border-[#BC9368]/60 transition-all group">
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
              { id: "all", labelAr: "كافة النماذج", labelEn: "All Designs" },
              { id: "wedding", labelAr: "أعراس وخطوبة", labelEn: "Weddings" },
              { id: "private", labelAr: "مناسبات خاصة", labelEn: "Private Events" },
              { id: "newborn", labelAr: "إعلان مولود", labelEn: "Newborn Arrival" },
              { id: "birthday", labelAr: "أعياد ميلاد", labelEn: "Birthdays" },
              { id: "graduation", labelAr: "تخرج وتكريم", labelEn: "Graduation" },
              { id: "children", labelAr: "حفلات أطفال", labelEn: "Kids Parties" },
              { id: "corporate", labelAr: "مؤتمرات وشركات", labelEn: "Corporate & Tech" },
              { id: "exhibition", labelAr: "معارض وتدشين", labelEn: "Exhibitions" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-[#BC9368] text-[#0C0A0A] font-bold shadow-[0_2px_12px_rgba(188,147,104,0.3)]"
                    : "bg-[#252322] text-[#D4D0CD] hover:text-[#FFFFFF] border border-[#5A5759]/30 hover:border-[#BC9368]/50"
                }`}
              >
                {locale === "ar" ? tab.labelAr : tab.labelEn}
              </button>
            ))}
          </div>

          {/* Real Visual Invitation Showcase (Poster/Card-Style Artwork Gallery) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-start">
            {[
              {
                id: "wedding-1",
                category: "wedding",
                badgeAr: "زفاف فاخر",
                badgeEn: "Luxury Wedding",
                titleAr: "ليالي الأنس — زفاف أحمد وسارة",
                titleEn: "Layali Al-Uns — Ahmed & Sarah",
                descAr: "تصميم فاخر بأبيات شعرية ترحيبية، خلفية مخملية داكنة وتذهيب كلاسيكي أنيق.",
                descEn: "Bespoke luxury wedding suite with gilded borders, poetic verses, and companion RSVP.",
                heroCalligraphy: "زفاف أحمد وسارة",
                taglineAr: "شَرِّفونا بحضوركم يكتمل سرورنا وفي ليلة البهجة نلتقي بكم",
                dateAr: "١٥ شعبان ١٤٤٦ هـ",
                venueAr: "قصر الفرسان للاحتفالات — الرياض",
                sealLabel: "ختم ذهبي",
                guestSpec: "دعوات فردية + مرافقين",
                imageSrc: "/templates/wedding.jpg",
                icon: Heart,
                accentColor: "#BC9368",
              },
              {
                id: "engagement-1",
                category: "private",
                badgeAr: "عقد قران",
                badgeEn: "Nikah Ceremony",
                titleAr: "أمسية عقد قران مبارك — عمر ونور",
                titleEn: "Nikah Ceremony — Omar & Noor",
                descAr: "طابع إسلامي عريق بنقوش زمردية مذهبة وزخارف أندلسية دقيقة تعكس بهجة المناسبة.",
                descEn: "Intimate emerald and gold celebration with Arabic calligraphy and family seating.",
                heroCalligraphy: "عقد قران عمر ونور",
                taglineAr: "بارك الله لهما وبارك عليهما وجمع بينهما في خير ومحبة",
                dateAr: "٢٢ رجب ١٤٤٦ هـ",
                venueAr: "قاعة الضيافة الكبرى — جدة",
                sealLabel: "عقد مبارك",
                guestSpec: "عائلي خاص ومحدود",
                imageSrc: "/templates/engagement.jpg",
                icon: Sparkles,
                accentColor: "#34D399",
              },
              {
                id: "newborn-1",
                category: "newborn",
                badgeAr: "إعلان مولود",
                badgeEn: "Newborn Arrival",
                titleAr: "بشارة قدوم المولود — غيث وريما",
                titleEn: "Blessed Arrival — Ghaith & Reema",
                descAr: "تصميم فاخر رقيق بالذهب السماوي ونقوش الهلال للاحتفاء بالضيف الصغير واستقبال المهنئين.",
                descEn: "Celestial gold and navy newborn announcement celebrating the blessed arrival with guest RSVP.",
                heroCalligraphy: "بشارة قدوم مولود",
                taglineAr: "أهلاً بضيفٍ نوّر الدار بهجةً، بارك الله في الموهوب ورزقتم برّه",
                dateAr: "١٢ ربيع الأول ١٤٤٦ هـ",
                venueAr: "استقبال خاص — الرياض",
                sealLabel: "مبارك المولود",
                guestSpec: "عائلي وتبريكات خاصة",
                imageSrc: "/templates/newborn.jpg",
                icon: Baby,
                accentColor: "#E0C097",
              },
              {
                id: "birthday-1",
                category: "birthday",
                badgeAr: "ذكرى ميلاد",
                badgeEn: "Birthday Gala",
                titleAr: "احتفال ذكرى ميلاد مميز — ليان",
                titleEn: "VIP Birthday Celebration — Layan",
                descAr: "أجواء احتفالية براقة بخلفية ياقوتية داكنة مع بريق نجوم ذهبية ولمسات فاخرة تناسب كافة الأعمار.",
                descEn: "Starry sapphire night with golden confetti, commemorative badges, and guest RSVP.",
                heroCalligraphy: "ذكرى ميلاد ليان",
                taglineAr: "سنة حلوة حافلة بالبهجة والنجاح وتحقيق أسمى الأمنيات",
                dateAr: "٧ شوال ١٤٤٦ هـ",
                venueAr: "منتجع النرجس الفاخر — الرياض",
                sealLabel: "سنة حلوة",
                guestSpec: "حضور مميز وتأكيد RSVP",
                imageSrc: "/templates/birthday.jpg",
                icon: PartyPopper,
                accentColor: "#A78BFA",
              },
              {
                id: "graduation-1",
                category: "graduation",
                badgeAr: "تخرج وامتياز",
                badgeEn: "Graduation Honors",
                titleAr: "حفل تخرج دفعة 2026",
                titleEn: "Class of 2026 Graduation",
                descAr: "تصميم أكاديمي رفيع بوشاح التخرج وخاتم التميز الذهبي للاحتفاء بمسيرة الإنجاز العلمي.",
                descEn: "Prestigious honors ceremony template with gold laurel wreath, credentials, and seats.",
                heroCalligraphy: "حفل تخرج دفعة 2026",
                taglineAr: "بهمة تعانق السحاب نحتفي بمسيرة العلم وثمار الجد والاجتهاد",
                dateAr: "٢٠ شوال ١٤٤٦ هـ",
                venueAr: "قاعة المؤتمرات والاحتفالات الكبرى",
                sealLabel: "دفعة 2026",
                guestSpec: "عائلات الخريجين والضيوف",
                imageSrc: "/templates/graduation.jpg",
                icon: GraduationCap,
                accentColor: "#FB7185",
              },
              {
                id: "children-1",
                category: "children",
                badgeAr: "حفل أطفال",
                badgeEn: "Kids Wonderland",
                titleAr: "عالم البهجة — حفل أطفال استثنائي",
                titleEn: "Kids Wonderland Party",
                descAr: "تصميم مرح مبهج للأطفال والعائلات مع رسوم ذهبية وبطاقات أنشطة تفاعلية ومسابقات.",
                descEn: "Joyful whimsical universe with playful starry motifs, activities, and family passes.",
                heroCalligraphy: "عالم البهجة والمرح",
                taglineAr: "أهلاً بكم في يوم استثنائي حافل باللعب والحلويات والمفاجآت",
                dateAr: "١٤ ذو القعدة ١٤٤٦ هـ",
                venueAr: "مدينة الألعاب والاحتفالات — الرياض",
                sealLabel: "مرح وبهجة",
                guestSpec: "أطفال وعائلات مع أنشطة",
                imageSrc: "/templates/children.jpg",
                icon: Star,
                accentColor: "#38BDF8",
              },
              {
                id: "conference-1",
                category: "corporate",
                badgeAr: "مؤتمر تقني",
                badgeEn: "Tech Summit",
                titleAr: "مؤتمر الابتكار والتقنية السنوي",
                titleEn: "Innovation & Tech Summit",
                descAr: "هوية مؤسسية رقمية مع بطاقات دخول ذكية مشفرة وجدول جلسات تفاعلي للمتحدثين.",
                descEn: "Executive keynote credentials, multi-track agendas, and cryptographic QR gate passes.",
                heroCalligraphy: "مؤتمر الابتكار 2026",
                taglineAr: "تمكين قادة التقنية والتحول الرقمي في مستقبل المملكة",
                dateAr: "١٠ مارس ٢٠٢٥ م",
                venueAr: "مركز المعارض والمؤتمرات الدولي",
                sealLabel: "مؤتمر 2026",
                guestSpec: "تذاكر VIP ومسار سريع",
                imageSrc: "/templates/conference.jpg",
                icon: Cpu,
                accentColor: "#38BDF8",
              },
              {
                id: "exhibition-1",
                category: "exhibition",
                badgeAr: "معرض وتصميم",
                badgeEn: "Design Expo",
                titleAr: "معرض التصميم والإبداع المعاصر",
                titleEn: "Contemporary Design Expo",
                descAr: "طابع فني معاصر بهندسة بصرية مبسطة، وتنظيم فترات دخول الزوار وتفويج الأجنحة.",
                descEn: "Modern architectural gallery aesthetics with timed entry reservations and artist guides.",
                heroCalligraphy: "معرض التصميم 2026",
                taglineAr: "رحلة ملهمة تجمع بين أصالة التراث وحداثة الفنون التشكيلية",
                dateAr: "٥ مايو ٢٠٢٥ م",
                venueAr: "واجهة الرياض للمعارض والمؤتمرات",
                sealLabel: "جناح المعرض",
                guestSpec: "حجز مواعيد وتفويج ذكي",
                imageSrc: "/templates/exhibition.jpg",
                icon: Palette,
                accentColor: "#D5B490",
              },
              {
                id: "corporate-1",
                category: "corporate",
                badgeAr: "شركات وأعمال",
                badgeEn: "Corporate Gala",
                titleAr: "ملتقى قادة الأعمال السنوي — شركة أفق",
                titleEn: "Annual Leadership Gala — Ofuq",
                descAr: "دعوات رسمية حصرية لكبار التنفيذيين مع توثيق عبر الواتساب وتقارير حضور مباشرة.",
                descEn: "Executive board invitations with verified messaging and VIP arrival intelligence.",
                heroCalligraphy: "شركة أفق — ملتقى الشركاء",
                taglineAr: "نحتفي معاً بشركاء النجاح في مسيرة التميز والإنجاز المستمر",
                dateAr: "١٨ أبريل ٢٠٢٥ م",
                venueAr: "قاعة الاحتفالات الكبرى — الرياض",
                sealLabel: "ملتقى الشركاء",
                guestSpec: "دعوات رسمية مقيدة",
                imageSrc: "/templates/corporate.jpg",
                icon: Building2,
                accentColor: "#BC9368",
              },
            ]
              .filter((tpl) => activeTab === "all" || tpl.category === activeTab)
              .map((tpl) => (
                <div
                  key={tpl.id}
                  onMouseMove={handleCardMouseMove}
                  className="group rounded-2xl bg-[#252322] border border-[#5A5759]/40 hover:border-[#BC9368] overflow-hidden transition-all text-start flex flex-col justify-between shadow-xl luxury-spotlight-card"
                >
                  {/* Real Visual Invitation Poster Canvas with Actual Artwork */}
                  <div
                    onClick={() => setPreviewTemplate(tpl)}
                    className="relative aspect-[3/4] w-full overflow-hidden rounded-t-2xl bg-[#0C0A0A] cursor-pointer"
                  >
                    <Image
                      src={tpl.imageSrc}
                      alt={locale === "ar" ? tpl.titleAr : tpl.titleEn}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                    />

                    {/* Subtle Gradient Overlays for Readability & Luxury Depth */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0C0A0A] via-transparent to-black/40 pointer-events-none" />

                    {/* Top Category Badge with Lucide Icon (NO EMOJIS) */}
                    <div className="absolute top-3 inset-x-3 flex items-center justify-between z-10">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0C0A0A]/85 backdrop-blur-md text-[11px] font-semibold text-[#D5B490] border border-[#BC9368]/30 shadow-md">
                        <tpl.icon className="w-3.5 h-3.5 text-[#BC9368]" />
                        {locale === "ar" ? tpl.badgeAr : tpl.badgeEn}
                      </span>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-[#0C0A0A]/75 text-[#D4D0CD]/80 backdrop-blur-md border border-[#5A5759]/30">
                        PREVIEW
                      </span>
                    </div>

                    {/* Bottom Calligraphic Overlay & Wax Seal */}
                    <div className="absolute bottom-3 inset-x-3 z-10 flex items-end justify-between gap-2">
                      <div className="bg-[#0C0A0A]/85 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-[#5A5759]/30 text-start flex-1 min-w-0">
                        <div className="text-[11px] font-bold text-[#FFFFFF] font-arabic truncate">
                          {tpl.heroCalligraphy}
                        </div>
                        <div className="text-[9px] text-[#D5B490] font-arabic truncate mt-0.5">
                          {tpl.venueAr}
                        </div>
                      </div>

                      {/* Realistic 3D Wax Seal Stamp */}
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#D5B490] via-[#BC9368] to-[#977351] p-[1.5px] shadow-[0_4px_12px_rgba(188,147,104,0.4)] flex items-center justify-center shrink-0">
                        <div className="w-full h-full rounded-full bg-[#1B1B1B]/95 flex items-center justify-center text-[8px] font-bold text-[#D5B490] font-arabic px-1 text-center leading-none">
                          {tpl.sealLabel}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Content & Action Button */}
                  <div className="p-4 flex flex-col justify-between flex-1 bg-[#252322]">
                    <div>
                      <h3 className="text-sm font-bold text-[#FFFFFF] font-arabic mb-1 group-hover:text-[#D5B490] transition-colors">
                        {locale === "ar" ? tpl.titleAr : tpl.titleEn}
                      </h3>
                      <p className="text-[11px] text-[#D4D0CD] leading-relaxed mb-3 line-clamp-2">
                        {locale === "ar" ? tpl.descAr : tpl.descEn}
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-[#5A5759]/20 flex items-center justify-between">
                      <span className="text-[10px] text-[#BC9368] font-medium flex items-center gap-1 truncate max-w-[120px]">
                        ✓ {tpl.guestSpec}
                      </span>
                      <Button
                        size="sm"
                        onClick={() => setPreviewTemplate(tpl)}
                        className="bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold text-[11px] px-3.5 py-1.5 h-auto rounded-lg shadow-sm cursor-pointer"
                      >
                        {locale === "ar" ? "معاينة النموذج" : "Preview Design"}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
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
                    : "Signature luxury templates blending heritage and digital craftsmanship with foiling, poetry, and digital seals."}
                </p>

                <ul className="space-y-3 text-xs sm:text-sm text-[#D4D0CD]">
                  {[
                    locale === "ar" ? "قوالب رقمية تفاعلية مصممة بعناية فائقة" : "Finely crafted interactive digital templates",
                    locale === "ar" ? "خطوط عربية فاخرة وزخارف وتذهيب رقمي متقن" : "Bespoke Arabic calligraphy & gold foil accents",
                    locale === "ar" ? "أبيات شعرية وصياغات بلاغية مخصصة" : "Personalized poetic phrasing & ceremonial text",
                    locale === "ar" ? "مغلفات رقمية وأختام شمعية تحاكي الواقع" : "Realistic digital envelopes & luxury wax seals",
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
                  ? "تحرص إنفايليكس على تقديم هوية متناسقة تبدأ من الدعوة الرقمية الذكية وتمتد إلى مطبوعات المناسبة، بطاقات كبار الشخصيات المذهبة، ودفاتر التشريفات الفاخرة."
                  : "INVAILIX ensures seamless visual continuity from AI digital passes to luxury foiled VIP cards, physical credentials, and bespoke executive stationery."}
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
                  <div className="text-[11px] text-[#D4D0CD]/70">{locale === "ar" ? "مظهر جمالي فاخر" : "Decorative Luxury"}</div>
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
                INVAILIX // BRAND IDENTITY
              </div>
              <BrandLogo variant="stacked" width={110} height={130} />
              <div className="mt-4 text-center">
                <span className="text-[11px] font-semibold text-[#D5B490] tracking-widest uppercase">
                  Official Luxury Event Collateral
                </span>
                <p className="text-[10px] sm:text-xs text-[#D4D0CD]/70 mt-1">
                  {locale === "ar" ? "دفاتر تشريفات، بطاقات أعمال مذهبة، وأختام شمعية فاخرة" : "Notebooks, executive stationery, and luxury wax seals"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7c. Smart Event Guest & Package Estimator */}
      <SmartEventCalculator />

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
              ? "أسعار معتمدة لكل فعالية (باقات الأفراد شاملة ضريبة 15%، وباقات الشركات تُضاف 15% ضريبة على الفاتورة. الاشتراكات الدورية رهن الجدولة المعتمدة)."
              : "Approved Per-Event commercial model (B2C includes 15% VAT; B2B quotes net with 15% VAT on invoice). Recurring subscriptions remain pending commercial approval."}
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
                      {plan.audienceType === "B2C"
                        ? locale === "ar" ? "لكل مناسبة (شامل 15% ضريبة)" : "Per Event (15% VAT incl.)"
                        : locale === "ar" ? "لكل فعالية (+15% ضريبة)" : "Per Event (+15% VAT on invoice)"}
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
                            : locale === "ar" ? "ريال / للفعالية" : "SAR / event"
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
                        <span>{customBranding ? (locale === "ar" ? "هوية مخصصة بدون علامة مائية" : "Custom Branding, No Watermark") : (locale === "ar" ? "شعار إنفايليكس المعتمد" : "INVAILIX Standard Badge")}</span>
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
              ? "انضم إلى نخبة المنظمين وصناع المناسبات الفاخرة في المملكة مع منصة إنفايليكس."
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

      {/* Real Visual Template Preview Modal */}
      <TemplatePreviewModal template={previewTemplate} onClose={() => setPreviewTemplate(null)} />
    </div>
  );
}
