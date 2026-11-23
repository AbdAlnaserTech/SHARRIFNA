"use client";

import React, { useState, useEffect, useMemo, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Button, Badge } from "@sharrifna/ui";
import {
  Sparkles,
  Heart,
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  Share2,
  RotateCcw,
  Smartphone,
  Tablet,
  ArrowRight,
  ArrowLeft,
  Eye,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
  X,
  Volume2,
  VolumeX,
  Check,
  Copy,
  QrCode,
} from "lucide-react";
import { AddToCalendar } from "@/components/invitation/AddToCalendar";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { ScrollRevealSection } from "@/components/invitation/ScrollRevealSection";

// Curated Template Catalog Metadata
const TEMPLATE_CATALOG: Record<
  string,
  {
    id: string;
    slug: string;
    titleAr: string;
    titleEn: string;
    category: "WEDDING" | "CELEBRATION" | "GRADUATION" | "NEWBORN" | "CORPORATE" | "PRIVATE";
    categoryTitleAr: string;
    categoryTitleEn: string;
    badgeAr: string;
    badgeEn: string;
    taglineAr: string;
    taglineEn: string;
    poemAr: string;
    poemEn: string;
    descAr: string;
    descEn: string;
    groomNameAr: string;
    brideNameAr: string;
    groomNameEn: string;
    brideNameEn: string;
    hostsAr: string;
    hostsEn: string;
    venueAr: string;
    venueEn: string;
    cityAr: string;
    cityEn: string;
    eventDate: string;
    hijriDateAr: string;
    openerType: "ROYAL_ENVELOPE" | "PALACE_DOORS" | "SILK_RIBBON";
    themeColor: string;
    accentColor: string;
    secondaryColor: string;
    bgImage?: string;
    coverPreviewImg?: string;
    openedPreviewImg?: string;
    suitePreviewImg?: string;
    isFullySupported: boolean;
  }
> = {
  "signature-elegance": {
    id: "tpl-1",
    slug: "signature-elegance",
    titleAr: "ليوان الأنس الفاخر — زفاف ملكي",
    titleEn: "Layali Al-Uns Royal Luxury Wedding",
    category: "WEDDING",
    categoryTitleAr: "مختومة بالحب • أختام ملكية",
    categoryTitleEn: "Sealed with Love • Royal Wax Seal",
    badgeAr: "الأكثر تميزاً وطلباً",
    badgeEn: "Signature Luxury",
    taglineAr: "الظرف الملكي المغلق مع ختم شمعي ثلاثي الأبعاد ينفتح بلمسة تفاعلية",
    taglineEn: "Royal sealed envelope with 3D wax seal that breaks open with interactive touch",
    poemAr: "«شَرِّفونا بحضوركم يكتمل سرورنا، وفي ليلة البهجة نلتقي بكم»",
    poemEn: "Honored by your distinguished presence as our joy becomes complete.",
    descAr:
      "تصميم مستوحى من فخامة القصور الملكية: ظرف فاخر بختم شمعي أحمر مذهب ينكسر تفاعلياً ليكشف عن بطاقة الزفاف المزخرفة بنقوش هندسية دقيقة، مع أبيات الترحيب وعداد تنازلي حي وتأكيد حضور ذكي وإصدار فوري لتصريح الدخول الرقمي.",
    descEn:
      "Inspired by royal palaces: an opulent envelope sealed with custom gold-dusted wax, revealing a masterfully crafted wedding invitation with live countdown, map coordinates, and instant QR gate passes.",
    groomNameAr: "عبد الله بن فهد",
    brideNameAr: "نورة بنت عبد العزيز",
    groomNameEn: "Abdullah bin Fahad",
    brideNameEn: "Noura bint Abdulaziz",
    hostsAr: "عائلة آل فهد وعائلة آل عبدالعزيز الكرام",
    hostsEn: "The Al-Fahad & Al-Abdulaziz Families",
    venueAr: "قاعة الخزامى الكبرى — فندق الريتز كارلتون",
    venueEn: "Al-Khozama Grand Ballroom — The Ritz-Carlton",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2026-11-28T19:30:00",
    hijriDateAr: "السبت، 19 جمادى الأولى 1448 هـ",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#BC9368",
    accentColor: "#D5B490",
    secondaryColor: "#252322",
    coverPreviewImg: "/branding/wedding_templates/01_template_1_envelope_cover.png",
    openedPreviewImg: "/branding/wedding_templates/03_template_1_envelope_opened.png",
    suitePreviewImg: "/branding/wedding_templates/template_1_envelope_suite.png",
    isFullySupported: true,
  },
  "palace-gates": {
    id: "tpl-2",
    slug: "palace-gates",
    titleAr: "محراب القصر الملكي — بوابات أندلسية",
    titleEn: "Mihrab Palace Royal Wedding Gates",
    category: "WEDDING",
    categoryTitleAr: "قصور وتراث إسلامي",
    categoryTitleEn: "Islamic Palaces & Heritage Gates",
    badgeAr: "طابع تراثي مهيب",
    badgeEn: "Palatial Heritage",
    taglineAr: "بوابات قصر ذهبية مطروقة تنفتح بحركة سينمائية ثلاثية الأبعاد",
    taglineEn: "Gilded ornamental palace gates swinging open with cinematic 3D motion",
    poemAr: "«بارك الله لهما وبارك عليهما وجمع بينهما في خير ومسرة»",
    poemEn: "May Allah bless their sacred union with everlasting joy and prosperity.",
    descAr:
      "تحفة بصرية تستحضر مهابة القصور العربية: بوابات قصر ذهبية ذات نقوش إسلامية وزخارف هندسية بديعة تنفتح لتكشف عن بهو القصر ونافورة المياه الرخامية، مع خطوط عربية فاخرة وجدول منظم لمراسم الزفة والاحتفال.",
    descEn:
      "A palatial masterpiece: massive handcrafted golden gates with arabesque carvings swinging open to reveal the wedding courtyard fountain and grand ballroom itinerary.",
    groomNameAr: "سلطان بن عبد الرحمن",
    brideNameAr: "ريم بنت عبد الله",
    groomNameEn: "Sultan bin Abdulrahman",
    brideNameEn: "Reem bint Abdullah",
    hostsAr: "أسرتا العروسين الكريمتان",
    hostsEn: "The Bride & Groom Families",
    venueAr: "قصر الثريا للمناسبات الكبرى",
    venueEn: "Al-Thuraya Grand Royal Palace",
    cityAr: "جدة، المملكة العربية السعودية",
    cityEn: "Jeddah, Saudi Arabia",
    eventDate: "2026-12-15T20:00:00",
    hijriDateAr: "الخميس، 6 رجب 1448 هـ",
    openerType: "PALACE_DOORS",
    themeColor: "#E5C396",
    accentColor: "#C28D4E",
    secondaryColor: "#181926",
    suitePreviewImg: "/branding/wedding_templates/template_2_gate_suite.png",
    isFullySupported: true,
  },
  "classic-luxe": {
    id: "tpl-3",
    slug: "classic-luxe",
    titleAr: "الكلاسيك الهادئ وشريط الحرير",
    titleEn: "Calm Classic Luxe & Silk Ribbon",
    category: "WEDDING",
    categoryTitleAr: "كلاسيك وشريط حريري",
    categoryTitleEn: "Classic Monogram & Silk",
    badgeAr: "مينيمال راقٍ",
    badgeEn: "Minimalist Luxe",
    taglineAr: "تصميم أنيق هادئ مع شريط حريري ذهبي ينحل بسلاسة",
    taglineEn: "Understated luxury featuring a golden silk ribbon that unfurls smoothly",
    poemAr: "«فرحتنا تكتمل بلقياكم، شرفونا بحضوركم الغالي»",
    poemEn: "Our celebration is elevated by your esteemed presence.",
    descAr:
      "تصميم مينيمالي هادئ يركز على نقاء الخطوط والتايبوجرافي الملكي، شريط حريري ذهبي ينحل بلمسة ناعمة كاشفاً عن تفاصيل الأمسية بمحاذاة خلفيات عاجية متدرجة وتذهيب رقمي متقن.",
    descEn:
      "Clean, modern minimalism focused on exquisite Arabic calligraphy, soft ivory backgrounds, and delicate gold typography with an animated ribbon reveal.",
    groomNameAr: "فيصل بن خالد",
    brideNameAr: "دلال بنت منصور",
    groomNameEn: "Faisal bin Khalid",
    brideNameEn: "Dalal bint Mansour",
    hostsAr: "عائلة آل خالد وعائلة آل منصور",
    hostsEn: "The Al-Khalid & Al-Mansour Families",
    venueAr: "قاعة نيشان للاحتفالات الخاصة",
    venueEn: "Nishan Luxury Banquet Hall",
    cityAr: "الخبر، المملكة العربية السعودية",
    cityEn: "Al Khobar, Saudi Arabia",
    eventDate: "2026-12-25T19:00:00",
    hijriDateAr: "الجمعة، 16 رجب 1448 هـ",
    openerType: "SILK_RIBBON",
    themeColor: "#D8AE7F",
    accentColor: "#F4E8DB",
    secondaryColor: "#141520",
    suitePreviewImg: "/branding/wedding_templates/template_3_classic_suite.png",
    isFullySupported: true,
  },
  "celebration-joy": {
    id: "tpl-celebration",
    slug: "celebration-joy",
    titleAr: "إكليل الفرح والبهجة — احتفالات ومناسبات خاصة",
    titleEn: "Celebration Joy & Family Banquets",
    category: "CELEBRATION",
    categoryTitleAr: "عوالم مرسومة واحتفالات",
    categoryTitleEn: "Vibrant Celebrations & Galas",
    badgeAr: "احتفالات مميزة",
    badgeEn: "Joyous Milestone",
    taglineAr: "طابع بهيج مفعم بالحياة والإضاءات الساطعة للمناسبات العائلية",
    taglineEn: "Vibrant design filled with celebratory spotlights and joyful graphics",
    poemAr: "«أهلاً بكم في ليلة الفرح والمسرات، تزدان بكم محافلنا وتكتمل أوقاتنا»",
    poemEn: "Welcome to a night of joy and celebration, honored by your presence.",
    descAr:
      "تصميم احتفالي مفعم بالحياة والبهجة للمناسبات العائلية واللقاءات الخاصة، مجهز ببطاقات دخول رقمية وجدول للفعاليات ورسائل تهنئة تفاعلية.",
    descEn:
      "Vibrant and celebratory design for family anniversaries, milestones, and private parties with digital passes.",
    groomNameAr: "عائلة آل فهد",
    brideNameAr: "ضيوف الحفل الكرام",
    groomNameEn: "The Al-Fahad Family",
    brideNameEn: "Distinguished Guests",
    hostsAr: "مجلس العائلة الكريمة",
    hostsEn: "The Honorable Family Council",
    venueAr: "منتجع الواحة للاحتفالات الخاصة",
    venueEn: "Al-Waha Private Celebrations Resort",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2026-11-30T19:00:00",
    hijriDateAr: "الاثنين، 21 جمادى الأولى 1448 هـ",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#F3C77D",
    accentColor: "#6366F1",
    secondaryColor: "#171825",
    suitePreviewImg: "/branding/wedding_templates/template_4_celebration_suite.png",
    isFullySupported: true,
  },
  "graduation-honors": {
    id: "tpl-graduation",
    slug: "graduation-honors",
    titleAr: "تتويج الإنجاز والتميز — حفل تخرج ومرتبة شرف",
    titleEn: "Graduation Honors & Academic Excellence",
    category: "GRADUATION",
    categoryTitleAr: "التخرج والتميز الأكاديمي",
    categoryTitleEn: "Academic Honors & Commencements",
    badgeAr: "حفل تخرج رسمي",
    badgeEn: "Academic Honor",
    taglineAr: "قبعة تخرج ذهبية تتطاير مع شرائط الاحتفال وتذكرة دخول رسمية",
    taglineEn: "Soaring academic caps and confetti with an official VIP commencement pass",
    poemAr: "«حصاد السنين وفرحة الإنجاز تكتمل بوجودكم معنا في يوم التتويج»",
    poemEn: "Years of dedication crowned with honor, celebrated in your presence.",
    descAr:
      "قالب مخصص لاحتفالات التخرج والتفوق الأكاديمي مع بطاقات تقدير، مسارات دخول للضيوف، ومسح فوري عند البوابات.",
    descEn:
      "Prestigious academic commencement template with graduate honor roll, ceremony itinerary, and gate QR passes.",
    groomNameAr: "المهندس فيصل بن عبد العزيز",
    brideNameAr: "خريجو دفعة 2026",
    groomNameEn: "Eng. Faisal bin Abdulaziz",
    brideNameEn: "Class of 2026 Graduates",
    hostsAr: "عمادة الكلية ومجلس الخريجين",
    hostsEn: "Faculty Deanship & Alumni Council",
    venueAr: "مركز الملك فهد الثقافي للمؤتمرات",
    venueEn: "King Fahd Cultural Convention Center",
    cityAr: "الرياض، المملكة العربية السعودية",
    cityEn: "Riyadh, Saudi Arabia",
    eventDate: "2026-12-05T18:00:00",
    hijriDateAr: "السبت، 26 جمادى الأولى 1448 هـ",
    openerType: "ROYAL_ENVELOPE",
    themeColor: "#D8AE7F",
    accentColor: "#3B82F6",
    secondaryColor: "#090A10",
    suitePreviewImg: "/branding/wedding_templates/template_5_graduation_suite.png",
    isFullySupported: true,
  },
};

interface TemplateDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default function TemplateDetailPage({ params }: TemplateDetailPageProps) {
  const { slug } = use(params);
  const router = useRouter();
  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;
  const BackArrowIcon = direction === "rtl" ? ArrowRight : ArrowLeft;

  // Resolve template by slug or fallback to signature-elegance
  const template = useMemo(() => {
    return (TEMPLATE_CATALOG[slug] || TEMPLATE_CATALOG["signature-elegance"])!;
  }, [slug]);

  // Interactive Viewport State: "mobile" (390px) or "tablet" (768px)
  const [viewportMode, setViewportMode] = useState<"mobile" | "tablet">("mobile");

  // Opener State: Closed (Cover) vs Opening vs Opened (Inside Invitation)
  const [isOpened, setIsOpened] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [waxBroken, setWaxBroken] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Guest RSVP Interactive Demo State
  const [rsvpStatus, setRsvpStatus] = useState<"PENDING" | "CONFIRMED" | "DECLINED">("PENDING");
  const [companionCount, setCompanionCount] = useState(1);
  const [showRsvpModal, setShowRsvpModal] = useState(false);
  const [rsvpToast, setRsvpToast] = useState<string | null>(null);

  // Live Real-Time Countdown State
  const [countdown, setCountdown] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isPast: false,
  });

  useEffect(() => {
    const targetDate = new Date(template.eventDate).getTime();
    function tick() {
      const now = Date.now();
      const diff = targetDate - now;
      if (diff <= 0) {
        setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true });
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setCountdown({ days, hours, minutes, seconds, isPast: false });
    }
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [template.eventDate]);

  // Trigger Interactive Opener
  const handleOpenInvitation = () => {
    if (isOpened || isOpening) return;
    setWaxBroken(true);
    setIsOpening(true);
    setTimeout(() => {
      setIsOpened(true);
      setIsOpening(false);
    }, 950);
  };

  // Replay Animation
  const handleResetOpener = () => {
    setIsOpened(false);
    setIsOpening(false);
    setWaxBroken(false);
  };

  // "Use this template" action with state preservation
  const handleSelectTemplate = () => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("invailix_selected_template", template.slug);
      } catch {}
    }
    // Route to event creation wizard with templateId preselected
    router.push(`/events/new?templateId=${encodeURIComponent(template.slug)}&eventType=${template.category}`);
  };

  return (
    <div className="min-h-screen bg-[#0C0A0A] text-[#FFFFFF] flex flex-col selection:bg-[#BC9368]/30 font-sans" dir={direction}>
      <Navigation />

      {/* Breadcrumb Navigation & Top Summary Bar */}
      <div className="w-full border-b border-[#5A5759]/25 bg-[#141520]/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[#D4D0CD]">
            <Link href="/templates" className="hover:text-[#BC9368] transition-colors flex items-center gap-1 font-medium">
              <BackArrowIcon className="w-3.5 h-3.5" />
              <span>{locale === "ar" ? "معرض القوالب" : "Templates"}</span>
            </Link>
            <span className="text-[#5A5759]">/</span>
            <span className="text-[#BC9368] font-semibold">{locale === "ar" ? template.categoryTitleAr : template.categoryTitleEn}</span>
            <span className="text-[#5A5759]">/</span>
            <span className="text-[#FFFFFF] font-bold truncate max-w-[200px] sm:max-w-none">
              {locale === "ar" ? template.titleAr : template.titleEn}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold text-[11px] flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              <span>{locale === "ar" ? "تصميم أصلي ومعتمد 100%" : "100% Authentic Design"}</span>
            </span>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* ======================================================== */}
          {/* COLUMN 1: INTERACTIVE MOBILE & TABLET SIMULATOR (7 COLS) */}
          {/* ======================================================== */}
          <div className="lg:col-span-7 flex flex-col items-center space-y-5">
            {/* Viewport & Controls Bar */}
            <div className="w-full flex items-center justify-between bg-[#1B1B1B] border border-[#5A5759]/30 rounded-2xl p-2.5 shadow-lg">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setViewportMode("mobile")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    viewportMode === "mobile"
                      ? "bg-[#BC9368] text-[#0C0A0A] shadow-md"
                      : "text-[#D4D0CD] hover:text-[#FFFFFF] bg-transparent"
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>{locale === "ar" ? "موبايل (390px)" : "Mobile"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewportMode("tablet")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    viewportMode === "tablet"
                      ? "bg-[#BC9368] text-[#0C0A0A] shadow-md"
                      : "text-[#D4D0CD] hover:text-[#FFFFFF] bg-transparent"
                  }`}
                >
                  <Tablet className="w-3.5 h-3.5" />
                  <span>{locale === "ar" ? "تابلت (768px)" : "Tablet"}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                {isOpened && (
                  <button
                    type="button"
                    onClick={handleResetOpener}
                    className="px-2.5 py-1 rounded-lg border border-[#BC9368]/40 text-[#D5B490] hover:text-[#FFFFFF] hover:border-[#BC9368] text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{locale === "ar" ? "إعادة إغلاق الغلاف" : "Replay"}</span>
                  </button>
                )}
                <span className="text-[11px] text-[#5A5759] hidden sm:inline">
                  {isOpened
                    ? (locale === "ar" ? "الدعوة مفتوحة • اسحب للتمرير" : "Opened • Scroll down")
                    : (locale === "ar" ? "انقر على الختم لفتح الدعوة" : "Click seal to open")}
                </span>
              </div>
            </div>

            {/* Mobile / Tablet Device Mockup Container */}
            <div
              className={`relative transition-all duration-500 ease-out flex justify-center w-full ${
                viewportMode === "mobile" ? "max-w-[400px]" : "max-w-[720px]"
              }`}
            >
              {/* Device Physical Bezel Frame */}
              <div className="w-full bg-[#111218] border-[6px] border-[#2A2D3E] rounded-[48px] shadow-[0_25px_80px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col relative ring-1 ring-[#BC9368]/20">
                
                {/* Device Speaker & Dynamic Island Top Header */}
                <div className="w-full bg-[#0B0B0F] pt-3 pb-2 px-6 flex items-center justify-between z-20 border-b border-[#232638]">
                  <span className="text-[11px] font-mono text-[#D4D0CD]/70">09:41</span>
                  {/* Dynamic Island */}
                  <div className="w-24 h-4 bg-black rounded-full flex items-center justify-center gap-1.5 border border-white/5">
                    <div className="w-2 h-2 rounded-full bg-[#BC9368]/40" />
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-[#D4D0CD]/70 font-mono">
                    <span>5G</span>
                    <span className="w-3 h-2 bg-[#D4D0CD]/70 rounded-[1px] inline-block" />
                  </div>
                </div>

                {/* Device Screen Body */}
                <div className="relative w-full max-h-[700px] min-h-[640px] overflow-y-auto bg-[#0B0B0F] text-[#FFFFFF] select-none scrollbar-thin scrollbar-thumb-[#BC9368]/30">
                  
                  {/* ======================================================== */}
                  {/* STATE A: UNOPENED COVER (ROYAL ENVELOPE / PALACE DOORS)   */}
                  {/* ======================================================== */}
                  {!isOpened ? (
                    <div className="min-h-[640px] flex flex-col items-center justify-between p-6 relative overflow-hidden bg-gradient-to-b from-[#141520] via-[#0B0B0F] to-[#141520]">
                      {/* Ambient Golden Glow */}
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-[#BC9368]/15 rounded-full blur-3xl pointer-events-none" />

                      {/* Header Crest */}
                      <div className="text-center pt-4 z-10 space-y-1.5">
                        <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#BC9368]/10 border border-[#BC9368]/30 text-[#D5B490] text-[10px] font-bold">
                          <Sparkles className="w-3 h-3 text-[#BC9368]" />
                          <span>{locale === "ar" ? "دعوة زفاف ملكية مشفرة" : "Royal Tokenized Invitation"}</span>
                        </div>
                        <h4 className="text-xs text-[#D4D0CD]">
                          {locale === "ar" ? "دعوة خاصة ومميزة موجهة إلى:" : "Personalized Invitation for:"}
                        </h4>
                        <div className="text-base font-bold text-[#FFFFFF] font-arabic">
                          {locale === "ar" ? "سعادة الدكتور أحمد المنصور" : "H.E. Dr. Ahmed Al-Mansoor"}
                        </div>
                      </div>

                      {/* Central Animated Envelope / Wax Seal Card */}
                      <div className="my-auto relative flex flex-col items-center justify-center cursor-pointer group z-10" onClick={handleOpenInvitation}>
                        {/* Realistic Luxury Envelope Body */}
                        <div className="w-[280px] sm:w-[310px] h-[370px] rounded-3xl bg-gradient-to-b from-[#222436] to-[#151624] border-2 border-[#BC9368]/50 shadow-[0_20px_50px_rgba(0,0,0,0.8)] relative flex flex-col items-center justify-between p-5 overflow-hidden transition-transform duration-300 group-hover:scale-[1.02]">
                          
                          {/* Envelope Flap Fold Details */}
                          <div className="absolute top-0 inset-x-0 h-28 bg-gradient-to-b from-[#2E3149] to-[#1C1E2E] [clip-path:polygon(0_0,100%_0,50%_100%)] border-b border-[#BC9368]/30 shadow-md" />

                          {/* Top Monogram */}
                          <div className="z-10 pt-2 flex flex-col items-center">
                            <span className="text-[10px] uppercase tracking-widest text-[#D5B490]/70 font-mono">INVAILIX LUXURY</span>
                          </div>

                          {/* 3D Wax Seal with Interactive Touch Hint */}
                          <div className="z-20 my-auto flex flex-col items-center">
                            <div className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-transform duration-500 ${
                              waxBroken ? "scale-125 rotate-12 opacity-80" : "group-hover:scale-110 shadow-[0_0_35px_rgba(188,147,104,0.6)]"
                            }`}>
                              {/* Wax Outer Rims */}
                              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#8A1C1C] via-[#630E0E] to-[#3B0707] border-2 border-[#D4AF37]/50 shadow-inner" />
                              <div className="absolute inset-1.5 rounded-full border border-[#D4AF37]/40 border-dashed" />
                              
                              {/* Golden Monogram Crest */}
                              <div className="relative z-10 text-center">
                                <span className="block text-lg font-bold font-serif text-[#F4E8DB] drop-shadow-md">ع & ن</span>
                                <span className="block text-[8px] font-mono tracking-widest text-[#D5B490]">2026</span>
                              </div>
                            </div>

                            <span className="text-[11px] font-bold text-[#D5B490] mt-3 group-hover:text-white transition-colors flex items-center gap-1.5 animate-pulse">
                              <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
                              <span>{locale === "ar" ? "المس الختم لفتح الدعوة" : "Tap Seal to Open"}</span>
                            </span>
                          </div>

                          {/* Bottom Card Holder Slip */}
                          <div className="z-10 w-full pt-3 border-t border-[#BC9368]/20 flex items-center justify-between text-[11px] text-[#D4D0CD]">
                            <span>{locale === "ar" ? template.hostsAr : template.hostsEn}</span>
                            <span className="font-mono text-[#BC9368]">{countdown.days} {locale === "ar" ? "يوم متبقي" : "days left"}</span>
                          </div>
                        </div>
                      </div>

                      {/* Bottom Quick Open Button */}
                      <div className="w-full text-center pb-2 z-10 space-y-2">
                        <Button
                          onClick={handleOpenInvitation}
                          disabled={isOpening}
                          className="w-full max-w-xs mx-auto bg-gradient-to-r from-[#BC9368] to-[#977351] hover:from-[#D5B490] hover:to-[#BC9368] text-[#0C0A0A] font-bold text-xs shadow-xl cursor-pointer"
                        >
                          {isOpening
                            ? (locale === "ar" ? "جاري كسر الختم وفتح الدعوة..." : "Breaking Seal & Opening...")
                            : (locale === "ar" ? "افتح الدعوة الملكية الآن" : "Open Royal Invitation")}
                          <ArrowIcon className="w-3.5 h-3.5 ms-1.5" />
                        </Button>
                        <p className="text-[10px] text-[#D4D0CD]/60">
                          {locale === "ar" ? "تجربة تفاعلية متطابقة تماماً لما سيشاهده ضيوفك على هواتفهم" : "Exact guest-facing mobile experience"}
                        </p>
                      </div>
                    </div>
                  ) : (
                    /* ======================================================== */
                    /* STATE B: OPENED INVITATION (FULL DETAILS, COUNTDOWN, MAP) */
                    /* ======================================================== */
                    <div className="p-5 sm:p-6 space-y-6 animate-fadeIn transition-opacity duration-700">
                      
                      {/* Top Islamic Blessing */}
                      <ScrollRevealSection animation="fade-up" delayMs={50}>
                        <div className="text-center pt-2 space-y-2">
                          <p className="text-xs text-[#D5B490] font-arabic font-semibold">
                            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                          </p>
                          <div className="text-xs text-[#D4D0CD] font-arabic leading-relaxed italic px-2">
                            «وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً»
                          </div>
                          <div className="w-20 h-px bg-[#BC9368]/40 mx-auto mt-2" />
                        </div>
                      </ScrollRevealSection>

                      {/* Couple Names Hero */}
                      <ScrollRevealSection animation="scale-up" delayMs={100}>
                        <div className="text-center space-y-3 py-2">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-[#BC9368] px-3 py-1 rounded-full bg-[#BC9368]/10 border border-[#BC9368]/30 inline-block">
                            {locale === "ar" ? "دعوة حفل زفاف" : "Wedding Invitation"}
                          </span>
                          
                          <div className="space-y-1">
                            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF] font-arabic leading-relaxed text-transparent bg-clip-text bg-gradient-to-r from-[#FFFFFF] via-[#F4E8DB] to-[#D5B490]">
                              {locale === "ar" ? `${template.groomNameAr} & ${template.brideNameAr}` : `${template.groomNameEn} & ${template.brideNameEn}`}
                            </h1>
                          </div>

                          <p className="text-xs text-[#D4D0CD] font-arabic max-w-sm mx-auto leading-relaxed">
                            {locale === "ar" ? template.poemAr : template.poemEn}
                          </p>
                        </div>
                      </ScrollRevealSection>

                      {/* Live Ticking Countdown Box */}
                      <ScrollRevealSection animation="fade-up" delayMs={120}>
                        <div className="p-4 rounded-2xl bg-[#141520] border border-[#BC9368]/40 text-center space-y-2.5 shadow-md">
                          <div className="flex items-center justify-center gap-1.5 text-xs text-[#D5B490] font-semibold">
                            <Clock className="w-3.5 h-3.5 text-[#BC9368]" />
                            <span>{locale === "ar" ? "المتبقي على انطلاق ليلة العمر" : "Countdown to Wedding Night"}</span>
                          </div>

                          <div className="grid grid-cols-4 gap-2">
                            <div className="p-2 rounded-xl bg-[#0B0B0F] border border-[#232638] text-center">
                              <span className="block text-lg font-mono font-black text-[#D5B490]">{countdown.days}</span>
                              <span className="text-[10px] text-[#D4D0CD]">{locale === "ar" ? "يوم" : "Days"}</span>
                            </div>
                            <div className="p-2 rounded-xl bg-[#0B0B0F] border border-[#232638] text-center">
                              <span className="block text-lg font-mono font-black text-[#D5B490]">{countdown.hours}</span>
                              <span className="text-[10px] text-[#D4D0CD]">{locale === "ar" ? "ساعة" : "Hours"}</span>
                            </div>
                            <div className="p-2 rounded-xl bg-[#0B0B0F] border border-[#232638] text-center">
                              <span className="block text-lg font-mono font-black text-[#D5B490]">{countdown.minutes}</span>
                              <span className="text-[10px] text-[#D4D0CD]">{locale === "ar" ? "دقيقة" : "Mins"}</span>
                            </div>
                            <div className="p-2 rounded-xl bg-[#0B0B0F] border border-[#232638] text-center">
                              <span className="block text-lg font-mono font-black text-[#D5B490]">{countdown.seconds}</span>
                              <span className="text-[10px] text-[#D4D0CD]">{locale === "ar" ? "ثانية" : "Secs"}</span>
                            </div>
                          </div>
                        </div>
                      </ScrollRevealSection>

                      {/* Date, Time & Venue Card */}
                      <ScrollRevealSection animation="slide-left" delayMs={140}>
                        <div className="p-4 rounded-2xl bg-[#141520] border border-[#5A5759]/30 space-y-3.5 text-xs">
                          <div className="flex items-start gap-3">
                            <Calendar className="w-4 h-4 text-[#BC9368] shrink-0 mt-0.5" />
                            <div>
                              <span className="text-[#5A5759] block">{locale === "ar" ? "الموعد والتاريخ" : "Date & Day"}</span>
                              <span className="font-bold text-white block mt-0.5">{template.hijriDateAr}</span>
                              <span className="text-[11px] text-[#D4D0CD] block">الموافق 28 نوفمبر 2026 م • الساعة 07:30 مساءً</span>
                            </div>
                          </div>

                          <div className="flex items-start gap-3 border-t border-[#232638] pt-3">
                            <MapPin className="w-4 h-4 text-[#BC9368] shrink-0 mt-0.5" />
                            <div className="flex-1">
                              <span className="text-[#5A5759] block">{locale === "ar" ? "المقر والقاعة" : "Venue Location"}</span>
                              <span className="font-bold text-white block mt-0.5">{locale === "ar" ? template.venueAr : template.venueEn}</span>
                              <span className="text-[11px] text-[#D4D0CD] block">{locale === "ar" ? template.cityAr : template.cityEn}</span>
                            </div>
                            <a
                              href={`https://maps.google.com/?q=${encodeURIComponent(template.venueAr)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1 rounded-lg bg-[#BC9368]/15 border border-[#BC9368]/30 text-[#D5B490] text-[11px] font-bold hover:bg-[#BC9368]/25 transition-colors shrink-0 flex items-center gap-1"
                            >
                              <span>{locale === "ar" ? "الخريطة" : "Map"}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      </ScrollRevealSection>

                      {/* Add to Calendar Section */}
                      <ScrollRevealSection animation="fade-up" delayMs={150}>
                        <div className="p-4 rounded-2xl bg-[#141520] border border-[#BC9368]/30 text-center space-y-2">
                          <span className="text-xs font-semibold text-[#D5B490] block">
                            {locale === "ar" ? "حفظ الموعد في تقويم هاتفك" : "Save Date to Calendar"}
                          </span>
                          <AddToCalendar
                            title={`حفل زفاف ${template.groomNameAr} & ${template.brideNameAr}`}
                            description={template.poemAr}
                            location={template.venueAr}
                            startDateTime={template.eventDate}
                            primaryColor="#BC9368"
                          />
                        </div>
                      </ScrollRevealSection>

                      {/* Wedding Timeline & Schedule */}
                      <ScrollRevealSection animation="slide-right" delayMs={160}>
                        <div className="p-4 rounded-2xl bg-[#141520] border border-[#5A5759]/30 space-y-3">
                          <span className="text-xs font-bold text-[#BC9368] block">
                            {locale === "ar" ? "برنامج ليلة العمر" : "Wedding Program Agenda"}
                          </span>
                          <div className="space-y-2 text-xs">
                            <div className="flex justify-between items-center p-2 rounded-lg bg-[#0B0B0F] border border-[#232638]">
                              <span className="text-white">{locale === "ar" ? "استقبال الضيوف والترحيب" : "Guest Reception & Welcome"}</span>
                              <span className="font-mono text-[#D5B490] font-bold">07:30 م</span>
                            </div>
                            <div className="flex justify-between items-center p-2 rounded-lg bg-[#0B0B0F] border border-[#232638]">
                              <span className="text-white">{locale === "ar" ? "مراسم الزفة والاحتفال" : "Royal Wedding March"}</span>
                              <span className="font-mono text-[#D5B490] font-bold">09:30 م</span>
                            </div>
                            <div className="flex justify-between items-center p-2 rounded-lg bg-[#0B0B0F] border border-[#232638]">
                              <span className="text-white">{locale === "ar" ? "مأدبة العشاء الفاخرة" : "Gourmet Dinner Buffet"}</span>
                              <span className="font-mono text-[#D5B490] font-bold">11:00 م</span>
                            </div>
                          </div>
                        </div>
                      </ScrollRevealSection>

                      {/* Dedicated RSVP Interactive Action */}
                      <ScrollRevealSection animation="scale-up" delayMs={180}>
                        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#1C1E2E] to-[#141520] border border-[#BC9368]/50 space-y-3 text-center">
                          <div>
                            <span className="text-xs font-bold text-white block">
                              {locale === "ar" ? "تأكيد حضور الضيف (RSVP)" : "Guest RSVP Response"}
                            </span>
                            <p className="text-[11px] text-[#D4D0CD] mt-0.5">
                              {locale === "ar"
                                ? "يسعدنا تأكيد حضوركم لمساعدتنا في ترتيب مقاعدكم والضيافة"
                                : "Please confirm your attendance to secure your assigned seating"}
                            </p>
                          </div>

                          {rsvpStatus === "CONFIRMED" ? (
                            <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 space-y-1.5">
                              <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-400">
                                <CheckCircle2 className="w-4 h-4" />
                                <span>{locale === "ar" ? "شَرَّفْتَنا! تم تأكيد حضورك بنجاح" : "RSVP Confirmed! Welcome"}</span>
                              </div>
                              <span className="text-[11px] text-[#D4D0CD] block">
                                {locale === "ar" ? `عدد المقاعد المحجوزة: ${companionCount + 1}` : `Reserved Seats: ${companionCount + 1}`}
                              </span>
                              {/* Gate Pass Badge */}
                              <div className="mt-2 p-2 rounded-lg bg-[#0C0A0A] border border-[#BC9368]/40 flex items-center justify-between text-[11px]">
                                <span className="font-mono text-[#D5B490]">GATE-PASS: CRED-9CD842</span>
                                <QrCode className="w-4 h-4 text-[#BC9368]" />
                              </div>
                            </div>
                          ) : rsvpStatus === "DECLINED" ? (
                            <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/30 text-xs text-red-300">
                              {locale === "ar" ? "شكراً لتواصلك، نأسف لعدم تمكنك من الحضور." : "Thank you for letting us know."}
                            </div>
                          ) : (
                            <div className="grid grid-cols-2 gap-2 pt-1">
                              <Button
                                onClick={() => {
                                  setRsvpStatus("CONFIRMED");
                                  setRsvpToast(locale === "ar" ? "تمت محاكاة تأكيد الحضور وإصدار تصريح الدخول بنجاح!" : "Simulated RSVP confirmation!");
                                }}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2"
                              >
                                {locale === "ar" ? "أؤكد الحضور" : "Confirm Attendance"}
                              </Button>
                              <Button
                                onClick={() => {
                                  setRsvpStatus("DECLINED");
                                  setRsvpToast(locale === "ar" ? "تم تسجيل اعتذارك بلطف." : "RSVP declined.");
                                }}
                                variant="outline"
                                className="border-[#5A5759] text-[#D4D0CD] hover:text-white text-xs py-2"
                              >
                                {locale === "ar" ? "أعتذر عن الحضور" : "Decline"}
                              </Button>
                            </div>
                          )}
                        </div>
                      </ScrollRevealSection>

                    </div>
                  )}

                </div>

                {/* Device Home Bar */}
                <div className="w-full bg-[#0B0B0F] py-2 flex items-center justify-center border-t border-[#232638]">
                  <div className="w-32 h-1 bg-white/20 rounded-full" />
                </div>

              </div>
            </div>

            {/* Simulated RSVP Toast */}
            {rsvpToast && (
              <div className="w-full max-w-md p-3 rounded-xl bg-emerald-950/90 border border-emerald-500/50 text-xs text-emerald-200 flex items-center justify-between shadow-xl animate-fadeIn">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{rsvpToast}</span>
                </div>
                <button onClick={() => setRsvpToast(null)} className="text-emerald-400 hover:text-white">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* ======================================================== */}
          {/* COLUMN 2: TEMPLATE DETAILS, PRICING & ACTIONS (5 COLS)   */}
          {/* ======================================================== */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Title & Tagline Box */}
            <div className="p-6 rounded-3xl bg-[#141520] border border-[#5A5759]/30 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#BC9368]/15 border border-[#BC9368]/40 text-[#D5B490]">
                  {locale === "ar" ? template.badgeAr : template.badgeEn}
                </span>
                <span className="text-xs text-[#5A5759] font-mono">ID: {template.slug}</span>
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white font-arabic">
                  {locale === "ar" ? template.titleAr : template.titleEn}
                </h1>
                <p className="text-xs text-[#D5B490] mt-1.5 font-medium">
                  {locale === "ar" ? template.taglineAr : template.taglineEn}
                </p>
              </div>

              <p className="text-xs sm:text-sm text-[#D4D0CD] leading-relaxed">
                {locale === "ar" ? template.descAr : template.descEn}
              </p>

              {/* Color Palette Indicators */}
              <div className="pt-3 border-t border-[#232638] flex items-center justify-between text-xs">
                <span className="text-[#5A5759]">{locale === "ar" ? "نغمة الألوان الفاخرة:" : "Aesthetic Palette:"}</span>
                <div className="flex items-center gap-1.5">
                  <div className="w-5 h-5 rounded-full border border-white/20 shadow-sm" style={{ backgroundColor: template.themeColor }} title="Primary Gold" />
                  <div className="w-5 h-5 rounded-full border border-white/20 shadow-sm" style={{ backgroundColor: template.accentColor }} title="Accent Gold" />
                  <div className="w-5 h-5 rounded-full border border-white/20 shadow-sm" style={{ backgroundColor: template.secondaryColor }} title="Secondary Card" />
                  <div className="w-5 h-5 rounded-full border border-white/20 shadow-sm" style={{ backgroundColor: "#0B0B0F" }} title="Midnight Dark" />
                </div>
              </div>
            </div>

            {/* Key Features Checklist */}
            <div className="p-6 rounded-3xl bg-[#141520] border border-[#5A5759]/30 space-y-3.5 shadow-xl">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#BC9368]" />
                <span>{locale === "ar" ? "المميزات المشمولة في هذا القالب" : "Included Template Capabilities"}</span>
              </h3>

              <div className="space-y-2.5 text-xs text-[#D4D0CD]">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{locale === "ar" ? "افتتاحية متحركة بالختم الشمعي 3D أو بوابات القصر مع خيار التخطي ومراعاة الحركة" : "Animated 3D wax seal or palace doors opening with reduced-motion support"}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{locale === "ar" ? "تخصيص كامل لأسماء العروسين والتواريخ والمقر والأشعار داخل استوديو الدعوات" : "Complete customization of couple names, dates, venue, and copy in Studio"}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{locale === "ar" ? "روابط ضيوف مشفرة وآمنة مع تأكيد الحضور الفوري وتوليد تصريح الدخول QR" : "Encrypted guest links with instant RSVP and digital admission QR pass"}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{locale === "ar" ? "عداد تنازلي مباشر وحفظ الموعد بنقرة واحدة في تقويم Google و Apple" : "Live countdown clock and one-click Google & Apple calendar synchronization"}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{locale === "ar" ? "ربط فوري بخرائط Google للوصول السلس لقاعة الاحتفال" : "Direct Google Maps integration for seamless venue navigation"}</span>
                </div>
              </div>
            </div>

            {/* Action & Purchasing Options Box */}
            <div className="p-6 rounded-3xl bg-[#1B1B1B] border-2 border-[#BC9368]/60 space-y-4 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#BC9368]/10 rounded-full blur-2xl pointer-events-none" />

              <div className="space-y-1">
                <span className="text-xs font-bold text-[#BC9368] block uppercase tracking-wider">
                  {locale === "ar" ? "خيارات الاعتماد والشراء" : "Purchase & Selection Options"}
                </span>
                <h4 className="text-lg font-bold text-white">
                  {locale === "ar" ? "ابدأ تخصيص دعوتك الآن" : "Start Customizing Your Invitation"}
                </h4>
              </div>

              {/* Primary Action: Select & Open in Studio */}
              <Button
                onClick={handleSelectTemplate}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#BC9368] to-[#977351] hover:from-[#D5B490] hover:to-[#BC9368] text-[#0C0A0A] font-extrabold text-sm shadow-xl flex items-center justify-center gap-2 cursor-pointer transition-transform hover:scale-[1.01]"
              >
                <span>{locale === "ar" ? "استخدم هذا التصميم الآن" : "Use This Template Now"}</span>
                <ArrowIcon className="w-4 h-4" />
              </Button>

              <div className="pt-3 border-t border-[#5A5759]/30 space-y-3">
                {/* Option 2: Buy with B2C Pro Bundle */}
                <div className="p-3.5 rounded-2xl bg-[#141520] border border-[#BC9368]/40 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-white block">
                        {locale === "ar" ? "باقة الزفاف الاحترافية (B2C Pro)" : "B2C Pro Wedding Package"}
                      </span>
                      <span className="text-[11px] text-[#D4D0CD]">
                        {locale === "ar" ? "تتضمن القالب + كامل أدوات المنصة والذكاء الاصطناعي" : "Includes template + full platform & AI tools"}
                      </span>
                    </div>
                    <div className="text-end">
                      <span className="text-base font-extrabold font-mono text-[#D5B490]">449.00</span>
                      <span className="text-[10px] text-[#D4D0CD] ms-1">{locale === "ar" ? "ر.س" : "SAR"}</span>
                      <span className="block text-[9px] text-emerald-400">{locale === "ar" ? "شامل الضريبة 15%" : "VAT Incl."}</span>
                    </div>
                  </div>
                  <Link
                    href={`/checkout?plan=B2C_PRO&templateId=${encodeURIComponent(template.slug)}`}
                    className="w-full py-2 rounded-xl bg-[#BC9368]/20 hover:bg-[#BC9368]/30 border border-[#BC9368]/50 text-[#D5B490] hover:text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>{locale === "ar" ? "حجز القالب مع باقة الزفاف (449 ر.س)" : "Purchase with B2C Pro (449 SAR)"}</span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* Option 1: Standalone Template Purchase Notice */}
                <div className="p-3.5 rounded-2xl bg-[#141520]/70 border border-[#5A5759]/30 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-white block">
                        {locale === "ar" ? "شراء القالب المستقل" : "Standalone Template Purchase"}
                      </span>
                      <span className="text-[11px] text-amber-400 flex items-center gap-1 mt-0.5">
                        <AlertCircle className="w-3 h-3" />
                        <span>{locale === "ar" ? "بانتظار الاعتماد التجاري" : "Pending Commercial Approval"}</span>
                      </span>
                    </div>
                    <Link
                      href={`/checkout?templateId=${encodeURIComponent(template.slug)}`}
                      className="px-3 py-1.5 rounded-xl border border-[#5A5759] text-white hover:border-[#BC9368] text-xs font-medium transition-colors"
                    >
                      {locale === "ar" ? "صفحة الشراء" : "Checkout"}
                    </Link>
                  </div>
                  <p className="text-[10px] text-[#D4D0CD]/75 leading-relaxed">
                    {locale === "ar"
                      ? "التسعير الفردي للقالب معلّق حالياً بانتظار الاعتماد المالي. يوصى باختيار باقة الزفاف الاحترافية لتفعيله فوراً."
                      : "Standalone pricing is pending commercial approval. Recommended: choose B2C Pro for instant activation."}
                  </p>
                </div>
              </div>

              {/* Safety & Merchant Credential Notice */}
              <div className="pt-2 flex items-center gap-2 text-[10px] text-[#5A5759] justify-center">
                <ShieldCheck className="w-3.5 h-3.5 text-[#BC9368]" />
                <span>{locale === "ar" ? "دفع آمن ومحمي • بانتظار تفعيل حساب التاجر الرسمي" : "Secure checkout • Sandbox mode"}</span>
              </div>
            </div>

          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
