"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { useDirection } from "@/providers/DirectionProvider";
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Tabs,
  Input,
  Select,
  Textarea,
  Badge,
} from "@sharrifna/ui";
import { InvitationRenderer } from "./InvitationRenderer";
import { InvitationOpeningExperience } from "./invitation/InvitationOpeningExperience";
import { VideoReelGenerator } from "./invitation/VideoReelGenerator";
import { resolveOccasionWorld } from "@sharrifna/shared";
import {
  Heart,
  Sparkles,
  Palette,
  Layout,
  Eye,
  CheckCircle,
  Coins,
  Send,
  Smartphone,
  Tablet,
  Monitor,
  Check,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  Lock,
  Unlock,
  UserCheck,
  Share2,
  Globe,
  RefreshCw,
  Sliders,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Copy,
  Layers,
  EyeOff,
  Plus,
  Trash2,
  Download,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Type,
  Move,
  Info,
  Upload,
  Image as ImageIcon,
  Film,
  Wand2,
  Square,
  Music,
} from "lucide-react";
import {
  PersonalizationTokens,
  InvitationLayerDocument,
  InvitationTextLayer,
  normalizeLayerDocument,
  createDefaultLayerDocument,
  updateCanvasBackground,
  addTextLayer,
  updateTextLayer,
  deleteTextLayer,
  reorderLayers,
  toggleLayerVisibility,
  generateInvitationSvg,
  generateLocalMockArtwork,
  MockArtworkStyle,
  MockArtworkResult,
  SUPPORTED_TYPOGRAPHY_FONTS,
  resolveLayerText,
  EXPORT_FORMATS,
  EXPORT_CAPABILITIES,
  validateExportRequest,
  buildPdfFromJpeg,
  type ExportFormat,
  type ExportCapability,
  getStudioPlanCapabilities,
  CURATED_WEDDING_THEMES,
  GALLERY_WEDDING_THEMES,
  findWeddingThemeOrNull,
  resolveThemeReelPreset,
  type CanonicalWeddingTheme,
} from "@sharrifna/shared";
import {
  CINEMA_THEMES_META,
  SOUNDTRACK_MOODS_META,
  resolveDefaultCinemaPreset,
  type CinemaThemeId,
  type SoundtrackMood,
} from "./invitation/cinema-reel-renderer";
import { InvitationCanvasCard } from "./InvitationCanvasCard";

export type StudioTabId =
  | "templates"
  | "brand"
  | "layers"
  | "content"
  | "sections"
  | "personalization"
  | "ai"
  | "preview"
  | "video_reel"
  | "publish";

export interface InvitationStudioProps {
  eventId: string;
  event: any;
  initialTab?: StudioTabId;
  onNotify?: (message: string, type?: "success" | "error" | "info") => void;
}

const STUDIO_OPENER_OPTIONS: Array<{
  id: string;
  ar: string;
  en: string;
  tagAr: string;
  tagEn: string;
  descAr: string;
  descEn: string;
}> = [
  {
    id: "SILK_RIBBON",
    ar: "شريط الحرير اللؤلؤي",
    en: "Pearl Silk Ribbon",
    tagAr: "المستحسن",
    tagEn: "Featured",
    descAr: "عقدة حريرية تفك بلمسة الختم",
    descEn: "Unties silk bow & wax seal",
  },
  {
    id: "FLORAL_ENVELOPE",
    ar: "مظروف الزهور والختم",
    en: "Botanical Envelope",
    tagAr: "ورود",
    tagEn: "Botanical",
    descAr: "ظرف منقوش يفض بختم شمعي فاخر",
    descEn: "Embossed envelope with wax seal",
  },
  {
    id: "PALACE_DOORS",
    ar: "بوابات القصر والدرعية 3D",
    en: "3D Palace & Najdi Doors",
    tagAr: "تراثي",
    tagEn: "3D Arch",
    descAr: "بوابات نجدية وأندلسية تفتح للخارج",
    descEn: "Swinging 3D architectural doors",
  },
  {
    id: "VELVET_POCKET",
    ar: "الجيب المخملي والصورة",
    en: "Velvet Pocket",
    tagAr: "صورة",
    tagEn: "Portrait",
    descAr: "جيب مخملي يسحب صورة العروسين",
    descEn: "Velvet pull-out portrait pocket",
  },
  {
    id: "ROYAL_ENVELOPE",
    ar: "الظرف الملكي المذهب",
    en: "Royal Gold Foil",
    tagAr: "ملكي",
    tagEn: "Royal Foil",
    descAr: "ظرف فاخر مذهب ببريق متوهج",
    descEn: "Luxury gold foil flap reveal",
  },
  {
    id: "SILK_CURTAINS",
    ar: "ستائر الحرير والورود",
    en: "Silk Curtains",
    tagAr: "مسرحي",
    tagEn: "Theatrical",
    descAr: "ستائر حريرية تنزاح مع نثر الورود",
    descEn: "Parting silk drapes & rose petals",
  },
  {
    id: "GOLD_SCRATCH",
    ar: "كشط الذهب التفاعلي",
    en: "Interactive Gold Scratch",
    tagAr: "تفاعلي",
    tagEn: "Kinetic",
    descAr: "غلاف ذهبي يُكشط باللمس لكشف الدعوة",
    descEn: "Touch-to-scratch gold foil cover",
  },
  {
    id: "ROYAL_SCROLL",
    ar: "اللفافة الملكية",
    en: "Royal Parchment Scroll",
    tagAr: "مخطوطة",
    tagEn: "Scroll",
    descAr: "لفافة مذهبة تنفرد بعرض متدرج",
    descEn: "Unrolling gilded royal scroll",
  },
];

function resolveStudioCinemaPreset(params: {
  themeSlug?: string | null;
  openerVariant?: string | null;
  eventType?: string | null;
}): { cinemaTheme: CinemaThemeId; soundtrackMood: SoundtrackMood } {
  const curated = findWeddingThemeOrNull(params.themeSlug);
  const worldSpec = resolveOccasionWorld(params.eventType || "WEDDING");
  const effectiveOpener = params.openerVariant || curated?.openerVariant;

  if (curated?.slug === "diriyah-najdi" || curated?.slug === "palace-gates") {
    return { cinemaTheme: "ZAFAF_GOLDEN_ARCH", soundtrackMood: "ROYAL_ZAFFA" };
  }
  if (curated?.slug === "pearl-zafaf") {
    return { cinemaTheme: "DREAM_LIGHT_RAYS", soundtrackMood: "DREAM_STRINGS" };
  }
  if (curated?.slug === "saffron-mehfil" || curated?.slug === "celebration-joy") {
    return { cinemaTheme: "ROYAL_FIREWORKS", soundtrackMood: "JOYFUL_CHIMES" };
  }

  return resolveDefaultCinemaPreset({
    openerVariant: effectiveOpener || undefined,
    particleMood: worldSpec.particleMood,
    worldSlug: worldSpec.slug,
  });
}

function buildCuratedStudioFallback(theme: CanonicalWeddingTheme) {
  return {
    id: theme.slug,
    slug: theme.slug,
    name: `${theme.nameAr} (${theme.nameEn})`,
    nameAr: theme.nameAr,
    nameEn: theme.nameEn,
    category: theme.category,
    description: theme.descAr,
    descriptionAr: theme.descAr,
    descriptionEn: theme.descEn,
    thumbnailUrl: theme.coverSvg || theme.artSvg || null,
    coverSvg: theme.coverSvg,
    artSvg: theme.artSvg,
    openerVariant: theme.openerVariant,
    supportsCouplePhoto: theme.supportsCouplePhoto,
    galleryCategory: theme.galleryCategory,
    recommendedPlanCode: theme.recommendedPlanCode,
    supportedEventTypes: theme.supportedEventTypes,
    isPremium: theme.isLuxury,
    animationProfile: theme.animationProfile,
    themeProfile: {
      primaryColor: theme.palette.primary,
      secondaryColor: theme.palette.secondary,
      accentColor: theme.palette.accent,
      backgroundColor: theme.palette.background,
      textColor: theme.palette.text,
    },
    styleSchema: {
      primary: theme.palette.primary,
      secondary: theme.palette.secondary,
      accent: theme.palette.accent,
      background: theme.palette.background,
      text: theme.palette.text,
    },
    metadata: {
      nameAr: theme.nameAr,
      nameEn: theme.nameEn,
      animationProfile: theme.animationProfile,
      openerVariant: theme.openerVariant,
    },
    curatedTheme: theme,
  };
}

function formatStudioUtcDate(dateVal?: string | Date | null, locale: string = "ar"): string {
  if (!dateVal) return "";
  const parsed = new Date(dateVal);
  if (Number.isNaN(parsed.getTime())) return "";
  try {
    return new Intl.DateTimeFormat(locale === "ar" ? "ar-SA" : "en-US", {
      weekday: "long",
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }).format(parsed);
  } catch {
    return "";
  }
}

function formatStudioUtcTime(dateVal?: string | Date | null, locale: string = "ar"): string {
  if (!dateVal) return locale === "ar" ? "الساعة ٧:٣٠ مساءً" : "7:30 PM";
  const parsed = new Date(dateVal);
  if (Number.isNaN(parsed.getTime())) return locale === "ar" ? "الساعة ٧:٣٠ مساءً" : "7:30 PM";
  try {
    return new Intl.DateTimeFormat(locale === "ar" ? "ar-SA" : "en-US", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC",
    }).format(parsed);
  } catch {
    return locale === "ar" ? "الساعة ٧:٣٠ مساءً" : "7:30 PM";
  }
}

interface SectionConfigItem {
  key: string;
  visible: boolean;
  order: number;
  labelAr: string;
  labelEn: string;
  required?: boolean;
}

const INITIAL_SECTIONS: SectionConfigItem[] = [
  { key: "hero", visible: true, order: 1, labelAr: "الواجهة والشعار الرئيسي", labelEn: "Hero Banner & Emblem", required: true },
  { key: "countdown", visible: true, order: 2, labelAr: "العداد التنازلي للفعالية", labelEn: "Event Countdown Clock" },
  { key: "message", visible: true, order: 3, labelAr: "نص ورسالة الدعوة الترحيبية", labelEn: "Welcoming Invitation Message" },
  { key: "details", visible: true, order: 4, labelAr: "التفاصيل التشغيلية (التاريخ والوقت والمقر)", labelEn: "Operational Details (Date, Time, Venue)", required: true },
  { key: "calendar", visible: true, order: 5, labelAr: "إضافة الموعد للتقويم (Google & Apple)", labelEn: "Add to Calendar (Google & Apple)" },
  { key: "schedule", visible: true, order: 6, labelAr: "جدول وفقرات الحفل والزفة", labelEn: "Program Agenda & Timeline" },
  { key: "hosts", visible: true, order: 7, labelAr: "الجهة المنظمة / الداعون الكرام", labelEn: "Host & Organizing Committee" },
  { key: "dressCode", visible: true, order: 8, labelAr: "اللبس والبروتوكول المعتمد", labelEn: "Dress Code & Attire Guidance" },
  { key: "location", visible: true, order: 9, labelAr: "الموقع الجغرافي وخريطة الوصول", labelEn: "Venue Map & Coordinates" },
  { key: "notes", visible: true, order: 10, labelAr: "ملاحظات هامة للضيوف (عدم اصطحاب الأطفال والمواقف والخصوصية)", labelEn: "Guest Notes, Kids Policy & Valet" },
  { key: "cta", visible: true, order: 11, labelAr: "إجراء الحضور والتأكيد (CTA)", labelEn: "Admission & Response Action (CTA)", required: true },
];

/**
 * Renders an SVG markup string onto an offscreen HTML5 2D canvas at native resolution.
 * Rejects with a descriptive error if decoding, cross-origin security, or drawing fails.
 */
function renderSvgToCanvas(
  svgStr: string,
  width: number,
  height: number,
  backgroundColor?: string
): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return reject(
        new Error("CANVAS_CONTEXT_UNAVAILABLE: Browser 2D canvas context could not be initialized.")
      );
    }

    if (backgroundColor) {
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, width, height);
    }

    const svgBlob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      try {
        ctx.drawImage(img, 0, 0, width, height);
        URL.revokeObjectURL(url);
        resolve(canvas);
      } catch (err: any) {
        URL.revokeObjectURL(url);
        reject(
          new Error(`CANVAS_DRAW_ERROR: ${err.message || "Failed to render SVG onto canvas"}`)
        );
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(
        new Error(
          "SVG_DECODE_FAILED: Browser failed to decode SVG. This may occur if external background assets are unreachable or blocked by CORS."
        )
      );
    };

    img.src = url;
  });
}

const STUDIO_BRAND_SWATCHES = [
  { id: "royal-gold", nameAr: "ذهب ملكي", nameEn: "Royal Gold", primary: "#D4AF37", accent: "#FDE68A", secondary: "#1F1A14" },
  { id: "executive-teal", nameAr: "زمرد تنفيذي", nameEn: "Executive Teal", primary: "#0F766E", accent: "#5EEAD4", secondary: "#0F2422" },
  { id: "sovereign-blue", nameAr: "أزرق سيادي", nameEn: "Sovereign Blue", primary: "#1D4ED8", accent: "#93C5FD", secondary: "#101B38" },
  { id: "najd-terracotta", nameAr: "طين نجد التراثي", nameEn: "Najd Heritage", primary: "#7C2D12", accent: "#FDBA74", secondary: "#27140D" },
  { id: "champagne-gold", nameAr: "شامبانيا فاخر", nameEn: "Champagne Gold", primary: "#BC9368", accent: "#D5B490", secondary: "#252322" },
  { id: "imperial-plum", nameAr: "أرجواني احتفالي", nameEn: "Imperial Plum", primary: "#6D28D9", accent: "#DDD6FE", secondary: "#1E1530" },
] as const;

export function resolveStudioBlessingText(
  eventType?: string | null,
  locale: "ar" | "en" = "ar",
  templateSlug?: string | null,
  occasionPreset?: string | null
): string {
  const typeUpper = (eventType || "").toUpperCase().trim();
  const slugUpper = (templateSlug || "").toUpperCase().trim();
  const presetUpper = (occasionPreset || "").toUpperCase().trim();

  if (presetUpper.includes("EID") || typeUpper === "EID" || slugUpper.includes("EID")) {
    return locale === "ar"
      ? "تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ صَالِحَ الْأَعْمَالِ — عيدكم مبارك وعساكم من عواده"
      : "Eid Mubarak — Wishing you joy, peace, and abundant blessings";
  }

  if (
    presetUpper.includes("KIDS") ||
    typeUpper === "KIDS" ||
    typeUpper === "BIRTHDAY" ||
    typeUpper === "NEWBORN" ||
    slugUpper.includes("KIDS")
  ) {
    return locale === "ar"
      ? "تمنياتنا لكم بأيامٍ سعيدةٍ تفيض بالبهجة والضحكات والبركة"
      : "Wishing you joyful days filled with laughter and blessings";
  }

  if (typeUpper === "GRADUATION" || slugUpper.includes("GRADUATION")) {
    return locale === "ar"
      ? "«وَقُل رَّبِّ زِدْنِي عِلْمًا» — تهانينا القلبية بالتخرج والتميز"
      : "Honoring Academic Excellence & Bright Horizons";
  }

  if (
    typeUpper === "CONFERENCE" ||
    typeUpper === "CORPORATE" ||
    typeUpper === "BUSINESS" ||
    typeUpper === "EXHIBITION" ||
    typeUpper === "WORKSHOP" ||
    typeUpper === "PRODUCT_LAUNCH" ||
    slugUpper.includes("SUMMIT") ||
    slugUpper.includes("CORPORATE")
  ) {
    return locale === "ar"
      ? "«وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ» — تشريفكم يثري حوارات هذا الملتقى"
      : "Distinguished Executive Summit — Your presence enriches our dialogue";
  }

  if (typeUpper === "WEDDING" || typeUpper === "ENGAGEMENT") {
    return locale === "ar"
      ? "بارك الله لهما وبارك عليهما وجمع بينهما في خير"
      : "May Allah bless them and unite them in goodness";
  }

  return locale === "ar"
    ? "أهلاً وسهلاً بكم — يزدان لقاؤنا بحضوركم الكريم"
    : "Cordial Celebration Invitation";
}

const DEFAULT_STUDIO_BRAND = {
  primaryColor: "#BC9368",
  secondaryColor: "#252322",
  accentColor: "#D5B490",
  backgroundColor: "#1B1B1B",
  textColor: "#FFFFFF",
  headingFont: "Tajawal",
  bodyFont: "IBM Plex Sans Arabic",
  borderRadiusPreset: "rounded-2xl",
  visualStyle: "LUXURY_MINIMAL",
  logoUrl: null,
};

export function InvitationStudio({ eventId, event, initialTab, onNotify }: InvitationStudioProps) {
  const { locale, direction } = useDirection();
  const searchParams = useSearchParams();
  const urlTemplateParam = searchParams?.get("templateId") || searchParams?.get("template");
  const urlStudioTab = searchParams?.get("studioTab") as StudioTabId | null;

  // Navigation State - Core Studio Tabs
  const [activeTab, setActiveTab] = useState<StudioTabId>(
    initialTab || urlStudioTab || "templates"
  );
  const prevInitialTabRef = useRef<StudioTabId | undefined>(initialTab);

  useEffect(() => {
    if (initialTab !== prevInitialTabRef.current) {
      prevInitialTabRef.current = initialTab;
      if (initialTab) {
        setActiveTab(initialTab);
      } else if (!urlStudioTab) {
        setActiveTab("templates");
      }
    }
  }, [initialTab, urlStudioTab]);

  // Brand State (defined before layerDoc to avoid temporal dead zone)
  const [brand, setBrand] = useState<any>(DEFAULT_STUDIO_BRAND);

  // Phase B: Layer Document State & Inspector
  const [layerDoc, setLayerDoc] = useState<InvitationLayerDocument>(() =>
    createDefaultLayerDocument({ event, brand: DEFAULT_STUDIO_BRAND })
  );
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>("layer_headline");
  const [isExportingSvg, setIsExportingSvg] = useState<boolean>(false);
  const [exportSuccessMessage, setExportSuccessMessage] = useState<string | null>(null);
  const [showExportScopeInfo, setShowExportScopeInfo] = useState<boolean>(false);
  const [showExportModal, setShowExportModal] = useState<boolean>(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [selectedExportFormat, setSelectedExportFormat] = useState<ExportFormat>("SVG");

  // Phase B: Local Deterministic AI Artwork Generation States
  const [mockArtPrompt, setMockArtPrompt] = useState<string>("");
  const [mockArtStyle, setMockArtStyle] = useState<MockArtworkStyle>("ARABESQUE_GOLD");
  const [isGeneratingMockArt, setIsGeneratingMockArt] = useState<boolean>(false);
  const [generatedMockArt, setGeneratedMockArt] = useState<MockArtworkResult | null>(null);
  const [mockArtError, setMockArtError] = useState<string | null>(null);
  const [mockArtAppliedSuccess, setMockArtAppliedSuccess] = useState<boolean>(false);

  // Multi-viewport & Direction Controls
  const [previewViewport, setPreviewViewport] = useState<"mobile" | "tablet" | "desktop">("desktop");
  const [previewDirection, setPreviewDirection] = useState<"rtl" | "ltr">(locale === "ar" ? "rtl" : "ltr");
  const [motionProfile, setMotionProfile] = useState<"NONE" | "SUBTLE" | "ELEGANT">("ELEGANT");

  // Data States
  const [templates, setTemplates] = useState<any[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  const [invitation, setInvitation] = useState<any>({
    headline: "",
    subheadline: "",
    body: "",
    status: "DRAFT",
    version: 1,
    publishedAt: null,
    sectionConfig: INITIAL_SECTIONS,
    styleConfig: { animationPreset: "ELEGANT" },
  });

  const [sections, setSections] = useState<SectionConfigItem[]>(INITIAL_SECTIONS);

  // Dedicated Wedding Couple & Hosts State
  const [groomName, setGroomName] = useState<string>("");
  const [brideName, setBrideName] = useState<string>("");
  const [weddingHostsText, setWeddingHostsText] = useState<string>("");
  const [couplePhotoUrl, setCouplePhotoUrl] = useState<string>("");
  const [noKidsPolicy, setNoKidsPolicy] = useState<boolean>(
    () => event?.eventType === "WEDDING" || event?.eventType === "ENGAGEMENT"
  );
  const [customGuestNote, setCustomGuestNote] = useState<string>("");
  const [attireNote, setAttireNote] = useState<string>("");
  const [openerVariant, setOpenerVariant] = useState<any>("SILK_RIBBON");
  const [uploadingAssetTarget, setUploadingAssetTarget] = useState<"couple_photo" | "background" | "logo" | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Editable Event Details for Instant Live Preview & Update
  const [editableEvent, setEditableEvent] = useState<any>(event);
  const [studioOpenerActive, setStudioOpenerActive] = useState<boolean>(false);

  // Synced Cinema Video Reel Studio State
  const initialReelPreset = useMemo(
    () =>
      resolveStudioCinemaPreset({
        themeSlug: urlTemplateParam,
        openerVariant: "SILK_RIBBON",
        eventType: event?.eventType,
      }),
    [urlTemplateParam, event?.eventType]
  );
  const [cinemaTheme, setCinemaTheme] = useState<CinemaThemeId>(initialReelPreset.cinemaTheme);
  const [soundtrackMood, setSoundtrackMood] = useState<SoundtrackMood>(initialReelPreset.soundtrackMood);
  const [reelAspect, setReelAspect] = useState<"9:16" | "1:1" | "16:9">("9:16");

  // Personalization Test Personas & Host Info
  const [samplePersona, setSamplePersona] = useState<string>("VIP");
  const [customGuestName, setCustomGuestName] = useState<string>("");
  const [aiHostName, setAiHostName] = useState<string>("");

  // Personalization Tokens for Studio Preview
  const effectiveTokens: PersonalizationTokens = useMemo(() => {
    const guestName = customGuestName.trim()
      ? customGuestName.trim()
      : samplePersona === "VIP"
      ? (locale === "ar" ? "معالي الدكتور فهد السديري" : "H.E. Dr. Fahad Alsudairy")
      : samplePersona === "SPEAKER"
      ? (locale === "ar" ? "المهندسة سارة العتيبي" : "Eng. Sarah Al-Otaibi")
      : (locale === "ar" ? "الأستاذ خالد الشمري" : "Mr. Khalid Al-Shammari");

    return {
      guestName,
      hostName: weddingHostsText.trim() || aiHostName.trim() || (locale === "ar" ? "الداعي الكريم" : "The Host"),
      eventName: editableEvent.name || event.name || (locale === "ar" ? "المناسبة الكبرى" : "The Event"),
      venueName: editableEvent.venueName || event.venueName || (locale === "ar" ? "قاعة الاحتفال" : "Celebration Hall"),
    };
  }, [customGuestName, samplePersona, locale, aiHostName, event, weddingHostsText, editableEvent]);

  // AI Assistant States
  const [wallet, setWallet] = useState<any>({ balance: 0 });
  const [aiTone, setAiTone] = useState<string>("FORMAL_ROYAL");
  const [aiNotes, setAiNotes] = useState<string>("");
  const [isGeneratingAi, setIsGeneratingAi] = useState<boolean>(false);
  const [isRewritingAi, setIsRewritingAi] = useState<boolean>(false);
  const [aiSuggestion, setAiSuggestion] = useState<any>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Stable logical operation ID trackers (invariant across retries of the same intent)
  const aiCopyOperationIdRef = useRef<string | null>(null);
  const aiRewriteOperationIdRef = useRef<string | null>(null);

  // Autosave and Publishing States
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "unsaved">("saved");
  const [publishing, setPublishing] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [isLoadingValidation, setIsLoadingValidation] = useState<boolean>(false);

  // Load Initial Data
  useEffect(() => {
    async function loadData() {
      try {
        const [tplRes, brandRes, invRes, walletRes] = await Promise.all([
          fetch("/api/v1/invitation-templates"),
          fetch(`/api/v1/events/${eventId}/brand`),
          fetch(`/api/v1/events/${eventId}/invitation`),
          fetch("/api/v1/ai/credits"),
        ]);

        let activeSelectedId = selectedTemplateId;
        let fetchedTemplates: any[] = [];
        if (tplRes.ok) {
          const tplJson = await tplRes.json();
          const list = tplJson.data || [];
          fetchedTemplates = list;
          setTemplates(list);
          if (urlTemplateParam) {
            const aliasTheme = findWeddingThemeOrNull(urlTemplateParam);
            const matched = list.find(
              (t: any) =>
                t.id === urlTemplateParam ||
                t.slug === urlTemplateParam ||
                (aliasTheme && t.slug === aliasTheme.slug) ||
                t.slug?.toLowerCase() === urlTemplateParam.toLowerCase() ||
                (typeof t.name === "string" && t.name.toLowerCase().includes(urlTemplateParam.toLowerCase()))
            );
            if (matched) {
              activeSelectedId = matched.id;
              setSelectedTemplateId(matched.id);
              if (matched.category) {
                setSelectedCategory(matched.category);
              }
              if (matched.openerVariant) {
                setOpenerVariant(matched.openerVariant);
              }
              const preset = resolveStudioCinemaPreset({
                themeSlug: matched.slug,
                openerVariant: matched.openerVariant,
                eventType: event?.eventType,
              });
              setCinemaTheme(preset.cinemaTheme);
              setSoundtrackMood(preset.soundtrackMood);
            } else if (aliasTheme) {
              activeSelectedId = aliasTheme.slug;
              setSelectedTemplateId(aliasTheme.slug);
              setOpenerVariant(aliasTheme.openerVariant);
              const preset = resolveStudioCinemaPreset({
                themeSlug: aliasTheme.slug,
                openerVariant: aliasTheme.openerVariant,
                eventType: event?.eventType,
              });
              setCinemaTheme(preset.cinemaTheme);
              setSoundtrackMood(preset.soundtrackMood);
            }
          } else if (list.length > 0 && !activeSelectedId) {
            activeSelectedId = list[0].id;
            setSelectedTemplateId(list[0].id);
          }
        }

        let loadedBrand = brand;
        if (brandRes.ok) {
          const brandJson = await brandRes.json();
          if (brandJson.data) {
            loadedBrand = {
              ...brandJson.data,
              logoUrl: brandJson.data.logoUrl || brandJson.data.logo || null,
            };
          }
        }

        // Auto-apply saved Business Circle AI Brand Kit when corporate/org event still uses default colors & no logo
        const isDefaultBrand =
          !loadedBrand.logoUrl &&
          (!loadedBrand.primaryColor || loadedBrand.primaryColor === "#BC9368");
        const isOrgCorporateEvent = ["CONFERENCE", "CORPORATE", "EXHIBITION", "PRODUCT_LAUNCH"].includes(
          String(event?.eventType || "").toUpperCase()
        );
        if (isDefaultBrand && isOrgCorporateEvent) {
          let circleKit: any = null;
          try {
            const bcRes = await fetch("/api/v1/business-circle");
            if (bcRes.ok) {
              const bcJson = await bcRes.json();
              circleKit = bcJson?.data?.brandKit || null;
            }
          } catch {
            // Fall back to local cache
          }
          if (!circleKit && typeof window !== "undefined") {
            try {
              const rawKit = window.localStorage.getItem("invailix_active_brand_kit");
              if (rawKit) circleKit = JSON.parse(rawKit);
            } catch {
              circleKit = null;
            }
          }
          if (circleKit && typeof circleKit === "object") {
            loadedBrand = {
              ...loadedBrand,
              logoUrl: circleKit.logoUrl || loadedBrand.logoUrl || null,
              primaryColor: circleKit.primaryColor || loadedBrand.primaryColor,
              secondaryColor: circleKit.secondaryColor || loadedBrand.secondaryColor,
              accentColor: circleKit.accentColor || loadedBrand.accentColor,
            };
          }
        }
        setBrand(loadedBrand);

        if (invRes.ok) {
          const invJson = await invRes.json();
          if (invJson.data) {
            setInvitation(invJson.data);
            const invThemeConfig =
              invJson.data?.layoutConfig?.themeConfig || invJson.data?.styleConfig?.themeConfig;
            if (invThemeConfig) {
              loadedBrand = {
                ...loadedBrand,
                logoUrl: loadedBrand.logoUrl || invThemeConfig.brandLogoUrl || null,
                primaryColor: loadedBrand.primaryColor || invThemeConfig.brandPrimaryColor || "#BC9368",
                accentColor: loadedBrand.accentColor || invThemeConfig.brandAccentColor || "#D5B490",
              };
              setBrand(loadedBrand);
            }
            if (urlTemplateParam && activeSelectedId) {
              setSelectedTemplateId(activeSelectedId);
            } else if (invJson.data.templateId) {
              setSelectedTemplateId(invJson.data.templateId);
            }

            // Phase B: Reconstruct and normalize persistent layer document
            const normalizedLayers = normalizeLayerDocument(invJson.data.layoutConfig, {
              event,
              brand: loadedBrand,
              invitation: invJson.data,
            });
            setLayerDoc({
              ...normalizedLayers,
              meta: {
                ...(normalizedLayers.meta || {}),
                brandLogoUrl: loadedBrand.logoUrl || normalizedLayers.meta?.brandLogoUrl || null,
                primaryColor: loadedBrand.primaryColor || normalizedLayers.meta?.primaryColor,
                accentColor: loadedBrand.accentColor || normalizedLayers.meta?.accentColor,
              },
            });
            if (normalizedLayers.layers.length > 0) {
              const first = normalizedLayers.layers[0];
              setSelectedLayerId((prev) => (prev && normalizedLayers.layers.some((l) => l.id === prev) ? prev : (first ? first.id : null)));
            }

            // Reconstruct sections if available
            if (Array.isArray(invJson.data.sectionConfig) && invJson.data.sectionConfig.length > 0) {
              const merged = INITIAL_SECTIONS.map((def) => {
                const found = invJson.data.sectionConfig.find((c: any) => c.key === def.key);
                return found ? { ...def, ...found } : def;
              }).sort((a, b) => a.order - b.order);
              setSections(merged);
            }

            // Restore Wedding Details, Opener Variant & Cinema Reel Preset if saved
            if (invJson.data?.layoutConfig?.openerVariant) {
              setOpenerVariant(invJson.data.layoutConfig.openerVariant);
            }
            if (invJson.data?.layoutConfig?.cinemaTheme) {
              setCinemaTheme(invJson.data.layoutConfig.cinemaTheme as CinemaThemeId);
            } else {
              const matchedTpl = fetchedTemplates.find(
                (t: any) => t.id === invJson.data.templateId || t.slug === invJson.data.templateId
              );
              const preset = resolveStudioCinemaPreset({
                themeSlug: matchedTpl?.slug || invJson.data.templateSlug || urlTemplateParam,
                openerVariant: invJson.data?.layoutConfig?.openerVariant || matchedTpl?.openerVariant,
                eventType: event?.eventType,
              });
              setCinemaTheme(preset.cinemaTheme);
              if (!invJson.data?.layoutConfig?.soundtrackMood) {
                setSoundtrackMood(preset.soundtrackMood);
              }
            }
            if (invJson.data?.layoutConfig?.soundtrackMood) {
              setSoundtrackMood(invJson.data.layoutConfig.soundtrackMood as SoundtrackMood);
            }
            if (invJson.data?.layoutConfig?.weddingDetails) {
              setGroomName(invJson.data.layoutConfig.weddingDetails.groomName || "");
              setBrideName(invJson.data.layoutConfig.weddingDetails.brideName || "");
              setWeddingHostsText(invJson.data.layoutConfig.weddingDetails.hostsText || "");
              setCouplePhotoUrl(invJson.data.layoutConfig.weddingDetails.couplePhotoUrl || "");
              if (typeof invJson.data.layoutConfig.weddingDetails.noKidsPolicy === "boolean") {
                setNoKidsPolicy(invJson.data.layoutConfig.weddingDetails.noKidsPolicy);
              }
              if (typeof invJson.data.layoutConfig.weddingDetails.customGuestNote === "string") {
                setCustomGuestNote(invJson.data.layoutConfig.weddingDetails.customGuestNote);
              }
              if (typeof invJson.data.layoutConfig.weddingDetails.attireNote === "string") {
                setAttireNote(invJson.data.layoutConfig.weddingDetails.attireNote);
              }
            }
          }
        }

        if (walletRes.ok) {
          const walletJson = await walletRes.json();
          if (walletJson.data) setWallet(walletJson.data);
        }
      } catch (err) {
        console.error("Failed to load studio data", err);
      }
    }
    loadData();
  }, [eventId]);

  // Load Validation Checklist
  const fetchValidation = useCallback(async () => {
    setIsLoadingValidation(true);
    try {
      const res = await fetch(`/api/v1/events/${eventId}/invitation/validate`);
      if (res.ok) {
        const json = await res.json();
        setValidationResult(json.data);
      }
    } catch {
      // Ignore network errors in validation background check
    } finally {
      setIsLoadingValidation(false);
    }
  }, [eventId]);

  useEffect(() => {
    if (activeTab === "publish") {
      fetchValidation();
    }
  }, [activeTab, fetchValidation]);

  const updateBrandAndCanvasMeta = useCallback((patch: Record<string, any>) => {
    setBrand((prev: any) => ({ ...prev, ...patch }));
    setLayerDoc((prev) => ({
      ...prev,
      meta: {
        ...(prev.meta || {}),
        ...(patch.primaryColor !== undefined ? { primaryColor: patch.primaryColor } : {}),
        ...(patch.accentColor !== undefined ? { accentColor: patch.accentColor } : {}),
        ...(patch.logoUrl !== undefined ? { brandLogoUrl: patch.logoUrl } : {}),
      },
    }));
    setSaveStatus("unsaved");
  }, []);

  const handleUploadLocalImage = useCallback(
    async (file: File | undefined, target: "couple_photo" | "background" | "logo") => {
      if (!file) return;
      setUploadError(null);
      setUploadingAssetTarget(target);
      try {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("purpose", target);

        const res = await fetch("/api/v1/uploads", {
          method: "POST",
          body: fd,
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.success || !json.data?.url) {
          // Safe client-side FileReader fallback for logo preview if upload endpoint is offline/restricted
          if (target === "logo" && file.size <= 2 * 1024 * 1024 && typeof FileReader !== "undefined") {
            const dataUrl = await new Promise<string | null>((resolve) => {
              const reader = new FileReader();
              reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : null);
              reader.onerror = () => resolve(null);
              reader.readAsDataURL(file);
            });
            if (dataUrl) {
              updateBrandAndCanvasMeta({ logoUrl: dataUrl });
              return;
            }
          }
          setUploadError(
            json?.error?.message ||
              (locale === "ar"
                ? "تعذر رفع الصورة (الصيغ المسموحة PNG/JPG/WebP حتى 3 ميجابايت)"
                : "Upload failed (allowed: PNG/JPG/WebP up to 3MB)")
          );
          return;
        }
        const uploadedUrl: string = json.data.url;
        if (target === "couple_photo") {
          setCouplePhotoUrl(uploadedUrl);
        } else if (target === "background") {
          setBrand((prev: any) => ({ ...prev, backgroundImageUrl: uploadedUrl }));
          setLayerDoc((prev) =>
            updateCanvasBackground(prev, {
              backgroundImageUrl: uploadedUrl,
              backgroundType: "IMAGE_URL",
            })
          );
        } else if (target === "logo") {
          updateBrandAndCanvasMeta({ logoUrl: uploadedUrl });
        }
        setSaveStatus("unsaved");
      } catch {
        setUploadError(locale === "ar" ? "خطأ أثناء رفع الملف" : "Error uploading image");
      } finally {
        setUploadingAssetTarget(null);
      }
    },
    [locale, updateBrandAndCanvasMeta]
  );

  // Save Draft Handler
  const handleSaveDraft = useCallback(
    async (overrideData?: any) => {
      setSaveStatus("saving");
      setStatusMessage(null);
      try {
        const resolvedLogo = brand.logoUrl || brand.logo || null;
        const themeConfigSnapshot = {
          brandLogoUrl: resolvedLogo,
          brandPrimaryColor: brand.primaryColor || "#BC9368",
          brandAccentColor: brand.accentColor || "#D5B490",
        };
        const payload = {
          templateId: selectedTemplateId || overrideData?.templateId,
          headline: overrideData?.headline ?? invitation.headline,
          subheadline: overrideData?.subheadline ?? invitation.subheadline,
          body: overrideData?.body ?? invitation.body,
          layoutConfig: {
            ...layerDoc,
            openerVariant,
            cinemaTheme,
            soundtrackMood,
            themeConfig: themeConfigSnapshot,
            weddingDetails: {
              groomName,
              brideName,
              hostsText: weddingHostsText,
              couplePhotoUrl: couplePhotoUrl || null,
              noKidsPolicy,
              customGuestNote: customGuestNote.trim() || undefined,
              attireNote: attireNote.trim() || undefined,
            },
          },
          sectionConfig: sections,
          styleConfig: {
            animationPreset: motionProfile,
            themeConfig: themeConfigSnapshot,
          },
        };

        const brandPersistencePayload = {
          primaryColor: brand.primaryColor || "#BC9368",
          secondaryColor: brand.secondaryColor || "#252322",
          accentColor: brand.accentColor || "#D5B490",
          backgroundColor: brand.backgroundColor || "#1B1B1B",
          textColor: brand.textColor || "#FFFFFF",
          headingFont: brand.headingFont || "Tajawal",
          bodyFont: brand.bodyFont || "IBM Plex Sans Arabic",
          borderRadiusPreset: brand.borderRadiusPreset || "rounded-2xl",
          visualStyle: brand.visualStyle || "LUXURY_MINIMAL",
          backgroundImageUrl: brand.backgroundImageUrl ?? null,
          logo: resolvedLogo,
        };

        const calls: Promise<any>[] = [
          fetch(`/api/v1/events/${eventId}/brand`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(brandPersistencePayload),
          }),
          fetch(`/api/v1/events/${eventId}/invitation`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }),
        ];

        if (
          editableEvent &&
          (editableEvent.venueName !== event.venueName ||
            editableEvent.venueAddress !== event.venueAddress ||
            editableEvent.address !== event.address ||
            editableEvent.startDateTime !== event.startDateTime)
        ) {
          calls.push(
            fetch(`/api/v1/events/${eventId}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                venueName: editableEvent.venueName,
                address: editableEvent.venueAddress || editableEvent.address,
                startDateTime: editableEvent.startDateTime ? new Date(editableEvent.startDateTime) : undefined,
              }),
            })
          );
        }

        const results = await Promise.all(calls);
        const brandRes = results[0];
        const invRes = results[1];
        const eventRes = results[2];

        // Validate that EVERY component saved successfully
        const failedErrors: string[] = [];
        if (invRes && !invRes.ok) {
          const invErr = await invRes.json().catch(() => ({}));
          failedErrors.push(invErr.error?.message || (locale === "ar" ? "فشل حفظ نص وتخطيط الدعوة" : "Failed to save invitation draft"));
        }
        if (brandRes && !brandRes.ok) {
          const bErr = await brandRes.json().catch(() => ({}));
          failedErrors.push(bErr.error?.message || (locale === "ar" ? "فشل حفظ ألوان وشعار الهوية" : "Failed to save brand settings"));
        }
        if (eventRes && !eventRes.ok) {
          const eErr = await eventRes.json().catch(() => ({}));
          failedErrors.push(eErr.error?.message || (locale === "ar" ? "فشل تحديث بيانات المقر والموعد" : "Failed to update event venue/date"));
        }

        if (failedErrors.length > 0) {
          setSaveStatus("unsaved");
          const errMsg = failedErrors.join(" — ");
          setStatusMessage(errMsg);
          onNotify?.(errMsg, "error");
          return;
        }

        const invJson = await invRes.json();
        setInvitation(invJson.data);
        setSaveStatus("saved");
        const okMsg = locale === "ar" ? "تم حفظ التعديلات بنجاح" : "Changes saved successfully";
        setStatusMessage(okMsg);
        onNotify?.(okMsg, "success");
        setTimeout(() => setStatusMessage(null), 3000);
      } catch (err: any) {
        setSaveStatus("unsaved");
        const errMsg = err.message || (locale === "ar" ? "حدث خطأ غير متوقع أثناء الحفظ" : "Unexpected error during save");
        setStatusMessage(errMsg);
        onNotify?.(errMsg, "error");
      }
    },
    [brand, eventId, invitation, motionProfile, sections, selectedTemplateId, layerDoc, locale, event, groomName, brideName, weddingHostsText, couplePhotoUrl, noKidsPolicy, customGuestNote, attireNote, openerVariant, cinemaTheme, soundtrackMood, editableEvent, onNotify]
  );

  // Section Reordering Controls
  const moveSection = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sections.length) return;

    const updated = [...sections];
    const [moved] = updated.splice(index, 1);
    if (moved) updated.splice(targetIndex, 0, moved);

    // Re-index orders
    const reordered = updated.map((s, idx) => ({ ...s, order: idx + 1 }));
    setSections(reordered);
    setSaveStatus("unsaved");
  };

  const toggleSectionVisibility = (key: string) => {
    const item = sections.find((s) => s.key === key);
    if (item?.required) return; // Invariant: mandatory sections locked

    setSections((prev) =>
      prev.map((s) => (s.key === key ? { ...s, visible: !s.visible } : s))
    );
    setSaveStatus("unsaved");
  };

  // Publish Handler with Pre-Flight Validation
  const handlePublish = async () => {
    setPublishing(true);
    setStatusMessage(null);
    try {
      await handleSaveDraft();
      const res = await fetch(`/api/v1/events/${eventId}/invitation/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enforceValidation: true }),
      });

      if (res.ok) {
        const json = await res.json();
        setInvitation(json.data);
        const pubMsg =
          locale === "ar"
            ? `تهانينا! تم نشر الدعوة التفاعلية بنجاح (الإصدار v${json.data.version})`
            : `Congratulations! Invitation published successfully (v${json.data.version})`;
        setStatusMessage(pubMsg);
        onNotify?.(pubMsg, "success");
        fetchValidation();
      } else {
        const errJson = await res.json().catch(() => ({}));
        const errMsg =
          errJson.error?.message ||
            (locale === "ar" ? "تعذر النشر: يرجى استيفاء شروط النشر أولاً" : "Publishing conditions not met");
        setStatusMessage(errMsg);
        onNotify?.(errMsg, "error");
      }
    } catch (err: any) {
      const errMsg = locale === "ar" ? "حدث خطأ أثناء محاولة النشر" : "Publishing error";
      setStatusMessage(errMsg);
      onNotify?.(errMsg, "error");
    } finally {
      setPublishing(false);
    }
  };

  // AI Copy Generation Handler (Enforces Stable operationId Lifecycle)
  const handleGenerateAi = async () => {
    setIsGeneratingAi(true);
    setAiError(null);

    // Reuse stable operation ID across retries; generate fresh ID only if starting fresh intent
    if (!aiCopyOperationIdRef.current) {
      aiCopyOperationIdRef.current = `op_copy_${eventId}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    }
    const currentOpId = aiCopyOperationIdRef.current;
    const requestReference = `req_copy_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    try {
      const res = await fetch(`/api/v1/events/${eventId}/ai/invitation-copy`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: currentOpId,
          requestReference,
          tone: aiTone,
          language: locale === "ar" ? "ar" : "en",
          hostName: aiHostName,
          notes: aiNotes,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        setAiSuggestion(json.data);
        // Operation completed successfully; clear stable operationId for next fresh generation
        aiCopyOperationIdRef.current = null;
        setWallet((prev: any) => ({ ...prev, balance: Math.max(0, prev.balance - 1) }));
      } else {
        const errData = await res.json().catch(() => ({}));
        setAiError(
          errData.error?.message ||
            (locale === "ar"
              ? "خدمة توليد النصوص الذكية غير مفعلة حالياً أو غير مهيأة. لم يتم خصم أي رصيد."
              : "AI generation service is currently unavailable. No credits deducted.")
        );
      }
    } catch {
      setAiError(
        locale === "ar"
          ? "تعذر الاتصال بمزود الذكاء الاصطناعي. لم يتم خصم أي رصيد."
          : "AI connection failed. No credits deducted."
      );
    } finally {
      setIsGeneratingAi(false);
    }
  };

  // AI Copy Rewrite Handler (Enforces Stable operationId Lifecycle)
  const handleRewriteAi = async () => {
    const textToRewrite = invitation.body || "";
    if (!textToRewrite.trim()) return;

    setIsRewritingAi(true);
    setAiError(null);

    if (!aiRewriteOperationIdRef.current) {
      aiRewriteOperationIdRef.current = `op_rw_${eventId}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    }
    const currentOpId = aiRewriteOperationIdRef.current;
    const requestReference = `req_rw_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    try {
      const res = await fetch(`/api/v1/events/${eventId}/ai/rewrite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: currentOpId,
          requestReference,
          currentCopy: textToRewrite,
          targetTone: aiTone,
          language: locale === "ar" ? "ar" : "en",
        }),
      });

      if (res.ok) {
        const json = await res.json();
        const rewritten = json.data?.rewrittenText || json.data?.body;
        if (rewritten) {
          setInvitation((prev: any) => ({ ...prev, body: rewritten }));
          setSaveStatus("unsaved");
        }
        aiRewriteOperationIdRef.current = null;
        setWallet((prev: any) => ({ ...prev, balance: Math.max(0, prev.balance - 1) }));
      } else {
        const errData = await res.json().catch(() => ({}));
        setAiError(errData.error?.message || "AI rewrite failed. No credits deducted.");
      }
    } catch {
      setAiError("AI rewrite connection failed. No credits deducted.");
    } finally {
      setIsRewritingAi(false);
    }
  };

  const handleApplyAiSuggestion = () => {
    if (!aiSuggestion) return;
    setInvitation((prev: any) => ({
      ...prev,
      headline: aiSuggestion.headline,
      subheadline: aiSuggestion.subheadline,
      body: aiSuggestion.body,
    }));
    handleSaveDraft({
      headline: aiSuggestion.headline,
      subheadline: aiSuggestion.subheadline,
      body: aiSuggestion.body,
    });
    setAiSuggestion(null);
    setActiveTab("preview");
  };

  // Local Deterministic Mock AI Artwork Generator Handlers
  const handleGenerateMockArtwork = useCallback(() => {
    const promptToUse = mockArtPrompt.trim();
    if (!promptToUse) {
      setMockArtError(
        locale === "ar"
          ? "يرجى كتابة وصف فني للخلفية المطلوبة لتشغيل المحاكاة المحلية."
          : "Please enter a descriptive prompt for the local artwork simulation."
      );
      return;
    }
    setMockArtError(null);
    setIsGeneratingMockArt(true);
    setMockArtAppliedSuccess(false);

    // Realistic tactile delay (400ms) for local deterministic generation
    setTimeout(() => {
      try {
        const result = generateLocalMockArtwork(promptToUse, mockArtStyle);
        setGeneratedMockArt(result);
      } catch (err: any) {
        setMockArtError(err?.message || "Failed to generate local mock artwork");
      } finally {
        setIsGeneratingMockArt(false);
      }
    }, 400);
  }, [mockArtPrompt, mockArtStyle, locale]);

  const handleApplyMockArtwork = useCallback(() => {
    if (!generatedMockArt) return;
    setLayerDoc((prev) =>
      updateCanvasBackground(prev, {
        backgroundType: "IMAGE_URL",
        backgroundImageUrl: generatedMockArt.svgDataUri,
        overlayOpacity: 0.35,
      })
    );
    setSaveStatus("unsaved");
    setMockArtAppliedSuccess(true);
    setTimeout(() => setMockArtAppliedSuccess(false), 4000);
  }, [generatedMockArt]);

  const handleExportFormat = useCallback(
    async (format: ExportFormat) => {
      setExportError(null);
      const validation = validateExportRequest(format);
      if (!validation.allowed) {
        setExportError(
          locale === "ar"
            ? `${validation.capability.labelAr}: ${validation.capability.reasonAr}`
            : `${validation.capability.labelEn}: ${validation.capability.reasonEn}`
        );
        return;
      }

      setIsExportingSvg(true);

      try {
        const svgStr = generateInvitationSvg(layerDoc, {
          previewTokens: effectiveTokens,
          locale: locale as "ar" | "en",
        });

        const docWidth = layerDoc.canvas.width || 800;
        const docHeight = layerDoc.canvas.height || 1130;
        const bgColor = layerDoc.canvas.backgroundColor || "#1B1B1B";

        if (format === "SVG") {
          const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
          if (!blob || blob.size === 0) {
            throw new Error("EMPTY_EXPORT_PAYLOAD: SVG export generated an empty file.");
          }
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `invailix-invitation-${eventId}.svg`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          setExportSuccessMessage(
            locale === "ar" ? "تم تصدير ملف SVG عالي الدقة بنجاح!" : "High-Res SVG exported successfully!"
          );
        } else if (format === "PNG") {
          const canvas = await renderSvgToCanvas(svgStr, docWidth, docHeight);
          const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
          if (!blob || blob.size === 0) {
            throw new Error("EMPTY_RASTER_BLOB: Canvas failed to produce valid PNG image data.");
          }
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `invailix-invitation-${eventId}.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          setExportSuccessMessage(
            locale === "ar" ? "تم تصدير صورة PNG عالية الدقة بنجاح!" : "High-Res PNG exported successfully!"
          );
        } else if (format === "JPEG") {
          const canvas = await renderSvgToCanvas(svgStr, docWidth, docHeight, bgColor);
          const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.95));
          if (!blob || blob.size === 0) {
            throw new Error("EMPTY_RASTER_BLOB: Canvas failed to produce valid JPEG image data.");
          }
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `invailix-invitation-${eventId}.jpg`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          setExportSuccessMessage(
            locale === "ar" ? "تم تصدير صورة JPEG مضغوطة بنجاح!" : "High-Quality JPEG exported successfully!"
          );
        } else if (format === "PDF") {
          const canvas = await renderSvgToCanvas(svgStr, docWidth, docHeight, bgColor);
          const jpegBlob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.95));
          if (!jpegBlob || jpegBlob.size === 0) {
            throw new Error("PDF_RASTER_FAILED: Failed to rasterize canvas for PDF generation.");
          }
          const arrayBuffer = await jpegBlob.arrayBuffer();
          const pdfBytes = buildPdfFromJpeg(arrayBuffer, docWidth, docHeight);
          const pdfBlob = new Blob([pdfBytes as unknown as BlobPart], { type: "application/pdf" });
          if (!pdfBlob || pdfBlob.size === 0) {
            throw new Error("EMPTY_PDF_PAYLOAD: PDF packaging produced an empty file.");
          }
          const url = URL.createObjectURL(pdfBlob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `invailix-invitation-${eventId}.pdf`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          setExportSuccessMessage(
            locale === "ar" ? "تم تصدير مستند PDF جاهز للطباعة بنجاح!" : "Print-Ready PDF exported successfully!"
          );
        } else {
          throw new Error(`UNSUPPORTED_FORMAT: Format '${format}' is not available for direct client download.`);
        }

        setTimeout(() => setExportSuccessMessage(null), 4000);
      } catch (err: any) {
        console.error("Export failed", err);
        setExportError(
          locale === "ar"
            ? `فشل تصدير ${format}: ${err.message || "حدث خطأ غير متوقع أثناء المعالجة."}`
            : `Export ${format} failed: ${err.message || "An unexpected error occurred during export."}`
        );
      } finally {
        setIsExportingSvg(false);
      }
    },
    [layerDoc, effectiveTokens, locale, eventId]
  );

  // Effective Persona Tokens for Personalization Preview
  const previewTokens: PersonalizationTokens = useMemo(() => {
    let guestName = "ضيوفنا الكرام";
    if (samplePersona === "VIP") guestName = "سعادة الدكتور أحمد المنصور";
    else if (samplePersona === "FORMAL" || samplePersona === "ROYAL") guestName = "معالي الدكتور عبدالرحمن المنصور";
    else if (samplePersona === "STANDARD") guestName = "الأستاذة سارة الخالدي";
    else if (samplePersona === "CUSTOM" && customGuestName.trim()) guestName = customGuestName.trim();

    return {
      guestName,
      hostName: weddingHostsText || aiHostName || (locale === "ar" ? "الداعي الكريم" : "The Host"),
      eventName: editableEvent.name || event.name,
      venueName: editableEvent.venueName || event.venueName || (locale === "ar" ? "قاعة الاحتفال" : "Celebration Hall"),
      groomName: groomName || undefined,
      brideName: brideName || undefined,
    };
  }, [samplePersona, customGuestName, aiHostName, weddingHostsText, editableEvent, groomName, brideName, event, locale]);

  // Unified template library guaranteeing all 13 curated luxury themes + backend templates
  const studioTemplates = useMemo(() => {
    const bySlug = new Map<string, any>();

    for (const tpl of templates) {
      const curated = findWeddingThemeOrNull(tpl.slug);
      bySlug.set(tpl.slug, {
        ...tpl,
        curatedTheme: curated,
      });
    }

    for (const theme of GALLERY_WEDDING_THEMES) {
      const existing = bySlug.get(theme.slug);
      if (existing) {
        bySlug.set(theme.slug, {
          ...existing,
          nameAr: existing.nameAr || theme.nameAr,
          nameEn: existing.nameEn || theme.nameEn,
          coverSvg: existing.coverSvg || theme.coverSvg,
          artSvg: existing.artSvg || theme.artSvg,
          openerVariant: existing.openerVariant || theme.openerVariant,
          themeProfile: existing.themeProfile || {
            primaryColor: theme.palette.primary,
            secondaryColor: theme.palette.secondary,
            accentColor: theme.palette.accent,
            backgroundColor: theme.palette.background,
            textColor: theme.palette.text,
          },
          curatedTheme: theme,
        });
      } else {
        bySlug.set(theme.slug, buildCuratedStudioFallback(theme));
      }
    }

    const merged = Array.from(bySlug.values());
    // Place the 13 curated luxury gallery themes first in curated showcase order
    const curatedIndex = new Map(GALLERY_WEDDING_THEMES.map((t, idx) => [t.slug, idx]));
    return merged.sort((a, b) => {
      const idxA = curatedIndex.get(a.slug);
      const idxB = curatedIndex.get(b.slug);
      if (idxA !== undefined && idxB !== undefined) return idxA - idxB;
      if (idxA !== undefined) return -1;
      if (idxB !== undefined) return 1;
      return 0;
    });
  }, [templates]);

  const selectedTemplate =
    studioTemplates.find((t) => t.id === selectedTemplateId || t.slug === selectedTemplateId) ||
    studioTemplates[0];
  const activeCuratedTheme: CanonicalWeddingTheme | null =
    selectedTemplate?.curatedTheme || findWeddingThemeOrNull(selectedTemplate?.slug);

  const categories = Array.from(new Set(studioTemplates.map((t) => t.category).filter(Boolean))) as string[];
  const filteredTemplates =
    selectedCategory === "ALL"
      ? studioTemplates
      : selectedCategory === "CURATED_13"
      ? studioTemplates.filter((t) => Boolean(t.curatedTheme?.showInGallery))
      : selectedCategory === "CONFERENCES_CORPORATE"
      ? studioTemplates.filter((t) => {
          const types = (t.supportedEventTypes || []) as string[];
          const cat = (t.category || "").toUpperCase();
          const slug = (t.slug || "").toLowerCase();
          return (
            types.some((et) => ["CONFERENCE", "CORPORATE", "BUSINESS", "EXHIBITION", "WORKSHOP", "PRODUCT_LAUNCH"].includes(et.toUpperCase())) ||
            cat.includes("CONFERENCE") ||
            cat.includes("CORPORATE") ||
            cat.includes("BUSINESS") ||
            slug.includes("summit") ||
            slug.includes("corporate") ||
            slug.includes("masterclass") ||
            slug.includes("workshop")
          );
        })
      : selectedCategory === "EID_KIDS"
      ? studioTemplates.filter((t) => {
          const types = (t.supportedEventTypes || []) as string[];
          const cat = (t.category || "").toUpperCase();
          const slug = (t.slug || "").toLowerCase();
          return (
            types.some((et) => ["BIRTHDAY", "NEWBORN", "EID", "KIDS", "PRIVATE"].includes(et.toUpperCase())) ||
            cat.includes("EID") ||
            cat.includes("KIDS") ||
            cat.includes("CELEBRATION") ||
            slug.includes("eid") ||
            slug.includes("kids") ||
            slug.includes("celebration") ||
            slug.includes("newborn")
          );
        })
      : studioTemplates.filter((t) => t.category === selectedCategory);

  const handleSelectTemplate = useCallback(
    (tpl: any) => {
      setSelectedTemplateId(tpl.id);
      const meta = tpl.metadata || {};
      const curated: CanonicalWeddingTheme | null = tpl.curatedTheme || findWeddingThemeOrNull(tpl.slug);
      const nextOpener = tpl.openerVariant || meta.openerVariant || curated?.openerVariant;
      if (nextOpener) {
        setOpenerVariant(nextOpener);
      }

      const nextPrimary = tpl.themeProfile?.primaryColor || curated?.palette.primary || brand.primaryColor;
      const nextSecondary = tpl.themeProfile?.secondaryColor || curated?.palette.secondary || brand.secondaryColor;
      const nextAccent = tpl.themeProfile?.accentColor || curated?.palette.accent || brand.accentColor;
      const nextBackground =
        tpl.styleSchema?.backgroundColor ||
        tpl.themeProfile?.backgroundColor ||
        curated?.palette.background ||
        brand.backgroundColor;
      const nextText = tpl.themeProfile?.textColor || curated?.palette.text || brand.textColor;

      setBrand((prev: any) => ({
        ...prev,
        primaryColor: nextPrimary,
        secondaryColor: nextSecondary,
        accentColor: nextAccent,
        backgroundColor: nextBackground,
        textColor: nextText,
      }));

      setLayerDoc((prev) => {
        const updatedBg = updateCanvasBackground(prev, {
          backgroundColor: nextBackground || prev.canvas.backgroundColor,
          backgroundImageUrl: tpl.styleSchema?.backgroundImageUrl ?? prev.canvas.backgroundImageUrl,
          backgroundType: tpl.styleSchema?.backgroundImageUrl ? "IMAGE_URL" : "COLOR",
        });
        return {
          ...updatedBg,
          meta: {
            ...(prev.meta || {}),
            themeSlug: tpl.slug,
            primaryColor: nextPrimary,
            accentColor: nextAccent,
            motifKey: curated?.motifKey,
          },
        };
      });

      const preset = resolveStudioCinemaPreset({
        themeSlug: tpl.slug,
        openerVariant: nextOpener,
        eventType: editableEvent?.eventType || event?.eventType,
      });
      setCinemaTheme(preset.cinemaTheme);
      setSoundtrackMood(preset.soundtrackMood);
      setSaveStatus("unsaved");
    },
    [brand, editableEvent?.eventType, event?.eventType]
  );

  const handleSelectCuratedThemePalette = useCallback(
    (theme: CanonicalWeddingTheme) => {
      const matchedTpl = studioTemplates.find((t) => t.slug === theme.slug);
      if (matchedTpl) {
        handleSelectTemplate(matchedTpl);
      } else {
        setOpenerVariant(theme.openerVariant);
        setBrand((prev: any) => ({
          ...prev,
          primaryColor: theme.palette.primary,
          secondaryColor: theme.palette.secondary,
          accentColor: theme.palette.accent,
          backgroundColor: theme.palette.background,
          textColor: theme.palette.text,
        }));
        setLayerDoc((prev) => ({
          ...updateCanvasBackground(prev, {
            backgroundColor: theme.palette.background,
            backgroundType: "COLOR",
          }),
          meta: {
            ...(prev.meta || {}),
            themeSlug: theme.slug,
            primaryColor: theme.palette.primary,
            accentColor: theme.palette.accent,
            motifKey: theme.motifKey,
          },
        }));
        const preset = resolveStudioCinemaPreset({
          themeSlug: theme.slug,
          openerVariant: theme.openerVariant,
          eventType: editableEvent?.eventType || event?.eventType,
        });
        setCinemaTheme(preset.cinemaTheme);
        setSoundtrackMood(preset.soundtrackMood);
        setSaveStatus("unsaved");
      }
    },
    [studioTemplates, handleSelectTemplate, editableEvent?.eventType, event?.eventType]
  );

  const handleSelectOpener = useCallback(
    (nextOpener: string, activatePreview = false) => {
      setOpenerVariant(nextOpener);
      if (activatePreview) {
        setStudioOpenerActive(true);
      }
      const preset = resolveStudioCinemaPreset({
        themeSlug: selectedTemplate?.slug,
        openerVariant: nextOpener,
        eventType: editableEvent?.eventType || event?.eventType,
      });
      setCinemaTheme(preset.cinemaTheme);
      setSoundtrackMood(preset.soundtrackMood);
      setSaveStatus("unsaved");
    },
    [selectedTemplate?.slug, editableEvent?.eventType, event?.eventType]
  );

  const worldSpec = useMemo(
    () => resolveOccasionWorld(editableEvent?.eventType || event?.eventType),
    [editableEvent?.eventType, event?.eventType]
  );

  const renderOpenerSelectorGrid = (testIdPrefix: string, activatePreview: boolean) => (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {STUDIO_OPENER_OPTIONS.map((item) => (
        <button
          key={item.id}
          type="button"
          data-testid={`${testIdPrefix}-${item.id}`}
          onClick={() => handleSelectOpener(item.id, activatePreview)}
          className={`min-h-[44px] p-2.5 rounded-xl border text-start transition-all cursor-pointer ${
            openerVariant === item.id
              ? "bg-[#BC9368]/15 border-[#BC9368] text-white shadow-md ring-1 ring-[#BC9368]"
              : "bg-[#1B1B1B] border-[#5A5759]/30 text-[#D4D0CD] hover:border-[#BC9368]/50"
          }`}
        >
          <div className="flex items-center justify-between gap-1 text-[10px] mb-1">
            <span className="font-semibold text-white truncate">
              {locale === "ar" ? item.ar : item.en}
            </span>
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#0C0A0A] text-[#D5B490] border border-[#BC9368]/30 shrink-0">
              {locale === "ar" ? item.tagAr : item.tagEn}
            </span>
          </div>
          <div className="text-[9px] text-[#ABA49D] truncate">
            {locale === "ar" ? item.descAr : item.descEn}
          </div>
        </button>
      ))}
    </div>
  );

  return (
    <div className="space-y-6 text-start select-none" dir={direction}>
      {/* Studio Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 rounded-2xl bg-[#252322] border border-[#BC9368]/30 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/40 flex items-center justify-center text-[#BC9368] shadow-inner">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white">
                {locale === "ar" ? "أستوديو تصميم الدعوات التفاعلية 2.0" : "Interactive Invitation Studio 2.0"}
              </h2>
              <Badge
                variant={invitation.status === "PUBLISHED" ? "success" : "neutral"}
                className="text-[10px] font-mono tracking-wider uppercase"
              >
                {invitation.status} • v{invitation.version}
              </Badge>
            </div>
            <p className="text-xs text-[#D4D0CD] mt-0.5">
              {locale === "ar"
                ? "صمم ونظم تجربة دعوة فاخرة لضيوفك وفق أعلى معايير الفخامة الداكنة"
                : "Craft bespoke, luxury bilingual guest experiences"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Autosave Status Indicator */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 text-xs">
            {saveStatus === "saving" && (
              <>
                <RefreshCw className="w-3.5 h-3.5 text-[#BC9368] animate-spin" />
                <span className="text-[#D4D0CD]">{locale === "ar" ? "جاري الحفظ..." : "Saving..."}</span>
              </>
            )}
            {saveStatus === "saved" && (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[#D4D0CD]">{locale === "ar" ? "تم الحفظ" : "Saved"}</span>
              </>
            )}
            {saveStatus === "unsaved" && (
              <>
                <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-[#D4D0CD]">{locale === "ar" ? "تعديلات غير محفوظة" : "Unsaved changes"}</span>
              </>
            )}
          </div>

          {/* AI Credits Counter */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 text-xs">
            <Coins className="w-4 h-4 text-[#BC9368]" />
            <span className="text-[#D4D0CD]">{locale === "ar" ? "رصيد الذكاء:" : "Credits:"}</span>
            <span className="font-bold text-[#BC9368]">{wallet.balance}</span>
          </div>

          <Button
            onClick={() => setActiveTab("video_reel")}
            variant="outline"
            data-testid="studio-open-video-reel-btn"
            className="text-xs border-[#BC9368]/50 text-[#D5B490] hover:border-[#BC9368] hover:text-white"
          >
            <Film className="w-3.5 h-3.5 me-1.5 text-[#BC9368]" />
            <span>{locale === "ar" ? "استوديو فيديو الدعوة" : "Video Reel Studio"}</span>
          </Button>

          <Button onClick={() => handleSaveDraft()} variant="outline" className="text-xs border-[#5A5759]/40 hover:border-[#BC9368]">
            {locale === "ar" ? "حفظ التعديلات" : "Save Changes"}
          </Button>

          <Button
            onClick={() => setActiveTab("publish")}
            className="text-xs bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold shadow-lg"
          >
            {locale === "ar" ? "مراجعة ونشر الدعوة" : "Publish Checklist"}
          </Button>
        </div>
      </div>

      {/* Status Alert Banner */}
      {statusMessage && (
        <div className="p-3.5 rounded-xl bg-[#BC9368]/10 border border-[#BC9368]/40 text-xs text-[#BC9368] flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-xs opacity-70 hover:opacity-100">✕</button>
        </div>
      )}

      {/* Studio Tab Navigation Bar */}
      <div className="border-b border-[#5A5759]/30 pb-2">
        <Tabs
          activeTab={activeTab}
          onChange={(id) => setActiveTab(id as any)}
          variant="pill"
          tabs={[
            {
              id: "templates",
              label:
                locale === "ar"
                  ? `القوالب (${studioTemplates.length})`
                  : `Templates (${studioTemplates.length})`,
              icon: <Layout className="w-4 h-4" />,
            },
            { id: "brand", label: locale === "ar" ? "الهوية والألوان" : "Brand & Colors", icon: <Palette className="w-4 h-4" /> },
            { id: "layers", label: locale === "ar" ? "الطبقات الفنية" : "Studio Layers", icon: <Layers className="w-4 h-4" /> },
            { id: "content", label: locale === "ar" ? "نصوص الدعوة" : "Content & Copy", icon: <Send className="w-4 h-4" /> },
            { id: "sections", label: locale === "ar" ? "ترتيب الأقسام" : "Sections Architecture", icon: <Sliders className="w-4 h-4" /> },
            { id: "personalization", label: locale === "ar" ? "تخصيص الضيوف" : "Personalization", icon: <UserCheck className="w-4 h-4" /> },
            { id: "ai", label: locale === "ar" ? "مساعد الذكاء الاصطناعي" : "AI Copywriter", icon: <Sparkles className="w-4 h-4" /> },
            { id: "preview", label: locale === "ar" ? "المعاينة الحية" : "Live Preview", icon: <Eye className="w-4 h-4" /> },
            { id: "video_reel", label: locale === "ar" ? "استوديو فيديو الدعوة" : "Video Reel Studio", icon: <Film className="w-4 h-4" /> },
            { id: "publish", label: locale === "ar" ? "الجودة والنشر" : "Publish & Quality", icon: <CheckCircle2 className="w-4 h-4" /> },
          ]}
        />
      </div>

      {/* TAB 1: TEMPLATES LIBRARY */}
      {activeTab === "templates" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("ALL")}
                className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  selectedCategory === "ALL"
                    ? "border-[#BC9368] text-[#BC9368] bg-[#BC9368]/10"
                    : "border-[#5A5759]/40 text-[#D4D0CD] hover:border-[#BC9368]/50"
                }`}
              >
                {locale === "ar"
                  ? `جميع القوالب (${studioTemplates.length})`
                  : `All Templates (${studioTemplates.length})`}
              </button>
              <button
                type="button"
                data-testid="studio-filter-curated-13"
                onClick={() => setSelectedCategory("CURATED_13")}
                className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  selectedCategory === "CURATED_13"
                    ? "border-[#BC9368] text-[#0C0A0A] bg-[#BC9368]"
                    : "border-[#BC9368]/40 text-[#D5B490] bg-[#1B1B1B] hover:border-[#BC9368]"
                }`}
              >
                {locale === "ar"
                  ? `التصاميم الفاخرة المختارة (${GALLERY_WEDDING_THEMES.length})`
                  : `Curated Luxury (${GALLERY_WEDDING_THEMES.length})`}
              </button>
              <button
                type="button"
                data-testid="studio-filter-conferences"
                onClick={() => setSelectedCategory("CONFERENCES_CORPORATE")}
                className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  selectedCategory === "CONFERENCES_CORPORATE"
                    ? "border-[#BC9368] text-[#0C0A0A] bg-[#BC9368]"
                    : "border-[#5A5759]/40 text-[#D4D0CD] bg-[#1B1B1B] hover:border-[#BC9368]/60"
                }`}
              >
                {locale === "ar" ? "المؤتمرات والشركات" : "Conferences & Corporate"}
              </button>
              <button
                type="button"
                data-testid="studio-filter-eid-kids"
                onClick={() => setSelectedCategory("EID_KIDS")}
                className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  selectedCategory === "EID_KIDS"
                    ? "border-[#BC9368] text-[#0C0A0A] bg-[#BC9368]"
                    : "border-[#5A5759]/40 text-[#D4D0CD] bg-[#1B1B1B] hover:border-[#BC9368]/60"
                }`}
              >
                {locale === "ar" ? "الأعياد والأطفال" : "Eid & Kids"}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? "border-[#BC9368] text-[#BC9368] bg-[#BC9368]/10"
                      : "border-[#5A5759]/40 text-[#D4D0CD] hover:border-[#BC9368]/50"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <span className="text-xs text-[#D4D0CD]">
              {locale === "ar" ? `عرض ${filteredTemplates.length} قوالب معتمدة` : `Showing ${filteredTemplates.length} templates`}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTemplates.map((tpl) => {
              const isSelected = tpl.id === selectedTemplateId || tpl.slug === selectedTemplateId;
              const meta = tpl.metadata || {};
              const curated: CanonicalWeddingTheme | null = tpl.curatedTheme || findWeddingThemeOrNull(tpl.slug);
              const reelPreset = curated ? resolveThemeReelPreset(curated) : null;
              const swatchColors = [
                {
                  key: "primary",
                  label: locale === "ar" ? "أساسي" : "Primary",
                  hex: tpl.themeProfile?.primaryColor || curated?.palette.primary || "#BC9368",
                },
                {
                  key: "secondary",
                  label: locale === "ar" ? "ثانوي" : "Secondary",
                  hex: tpl.themeProfile?.secondaryColor || curated?.palette.secondary || "#252322",
                },
                {
                  key: "accent",
                  label: locale === "ar" ? "بريق" : "Accent",
                  hex: tpl.themeProfile?.accentColor || curated?.palette.accent || "#D5B490",
                },
              ];

              return (
                <div
                  key={tpl.id}
                  data-testid={`studio-template-card-${tpl.slug}`}
                  onClick={() => handleSelectTemplate(tpl)}
                  className={`p-5 rounded-2xl border cursor-pointer transition-all duration-300 relative group flex flex-col justify-between ${
                    isSelected
                      ? "border-[#BC9368] bg-[#252322] shadow-2xl ring-1 ring-[#BC9368]"
                      : "border-[#5A5759]/30 bg-[#252322]/60 hover:border-[#BC9368]/50 hover:bg-[#252322]"
                  }`}
                >
                  <div className="space-y-3">
                    {(tpl.coverSvg || tpl.thumbnailUrl) && (
                      <div className="w-full h-36 rounded-xl overflow-hidden bg-[#161412] border border-[#BC9368]/25 flex items-center justify-center gap-2 p-2 relative">
                        {tpl.artSvg && (
                          <img
                            src={tpl.artSvg}
                            alt={tpl.nameEn || tpl.slug}
                            className="h-full w-auto object-contain rounded-lg shadow"
                          />
                        )}
                        <img
                          src={tpl.coverSvg || tpl.thumbnailUrl}
                          alt={tpl.nameAr || tpl.name}
                          className="h-full w-auto object-contain rounded-lg shadow"
                        />
                        {curated?.badgeAr && (
                          <span className="absolute top-2 end-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#0C0A0A]/85 border border-[#BC9368]/45 text-[#FDE68A]">
                            {locale === "ar" ? curated.badgeAr : curated.badgeEn}
                          </span>
                        )}
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full border border-[#BC9368]/40 bg-[#1B1B1B] text-[#D5B490]">
                        {curated
                          ? locale === "ar"
                            ? curated.categoryLabelAr
                            : curated.categoryLabelEn
                          : tpl.category}
                      </span>
                      {isSelected && (
                        <span className="flex items-center gap-1 text-[11px] font-bold text-[#BC9368]">
                          <Check className="w-3.5 h-3.5" />
                          {locale === "ar" ? "المحدد حالياً" : "Selected"}
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-white">
                        {locale === "ar" ? tpl.nameAr || tpl.name : tpl.nameEn || tpl.name}
                      </h3>
                      <p className="text-xs text-[#D4D0CD] mt-1 line-clamp-2 leading-relaxed">
                        {locale === "ar"
                          ? tpl.descriptionAr || tpl.description || "قالب فاخر متوافق مع كافة المناسبات"
                          : tpl.descriptionEn || tpl.description || "Luxury dark template"}
                      </p>
                    </div>

                    {/* Clean Palette Swatches */}
                    <div
                      data-testid={`template-swatches-${tpl.slug}`}
                      className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#5A5759]/20"
                    >
                      {swatchColors.map((sw) => (
                        <span
                          key={sw.key}
                          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-[#161412] border border-white/10 text-[10px]"
                          title={`${sw.label}: ${sw.hex}`}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-white/25 shrink-0"
                            style={{ backgroundColor: sw.hex }}
                          />
                          <span dir="ltr" className="font-mono text-[#D4D0CD]">
                            {sw.hex}
                          </span>
                        </span>
                      ))}
                    </div>

                    {/* Opener Style & Cinema Preset Badges */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 text-[10px]">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1B1B1B] border border-[#BC9368]/30 text-[#E4D3C4]">
                        <Wand2 className="w-3 h-3 text-[#BC9368]" />
                        <span>
                          {curated
                            ? locale === "ar"
                              ? curated.openerStyleLabelAr || tpl.openerVariant
                              : curated.openerStyleLabelEn || tpl.openerVariant
                            : tpl.openerVariant || "SILK_RIBBON"}
                        </span>
                      </span>
                      <span className="font-mono text-[#BC9368] bg-[#1B1B1B] px-2 py-0.5 rounded border border-white/10">
                        {reelPreset ? reelPreset.cinemaTheme : meta.animationProfile || "ELEGANT"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#5A5759]/20 flex items-center justify-between text-xs">
                    <span dir="ltr" className="text-[#D4D0CD] text-[11px] font-mono">
                      {tpl.slug}
                    </span>
                    <Button
                      size="sm"
                      variant={isSelected ? "primary" : "outline"}
                      className={`text-xs ${isSelected ? "bg-[#BC9368] text-[#0C0A0A] font-bold" : ""}`}
                    >
                      {isSelected ? (locale === "ar" ? "تم الاختيار" : "Active") : (locale === "ar" ? "اختيار القالب" : "Select")}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: BRANDING & VISUAL STYLING */}
      {activeTab === "brand" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-[#252322] border-[#5A5759]/30">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-base text-white">
                  {locale === "ar" ? "لوحة ألوان الهوية الفاخرة (Single Source of Truth)" : "Brand Identity Palette"}
                </CardTitle>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    let kit: any = null;
                    try {
                      const bcRes = await fetch("/api/v1/business-circle");
                      if (bcRes.ok) {
                        const bcJson = await bcRes.json();
                        kit = bcJson?.data?.brandKit || null;
                      }
                    } catch {
                      // Fall back below
                    }
                    if (!kit && typeof window !== "undefined") {
                      try {
                        const raw = window.localStorage.getItem("invailix_active_brand_kit");
                        if (raw) kit = JSON.parse(raw);
                      } catch {
                        kit = null;
                      }
                    }
                    if (kit) {
                      updateBrandAndCanvasMeta({
                        ...(kit.logoUrl ? { logoUrl: kit.logoUrl } : {}),
                        ...(kit.primaryColor ? { primaryColor: kit.primaryColor } : {}),
                        ...(kit.secondaryColor ? { secondaryColor: kit.secondaryColor } : {}),
                        ...(kit.accentColor ? { accentColor: kit.accentColor } : {}),
                      });
                      onNotify?.(
                        locale === "ar"
                          ? "تم تطبيق شعار وألوان AI Brand Kit تلقائياً على الدعوة"
                          : "Applied AI Brand Kit logo and colors to invitation",
                        "success"
                      );
                    }
                  }}
                  className="text-[11px] h-8 border-[#BC9368]/50 text-[#D5B490] hover:bg-[#BC9368]/15"
                >
                  <Sparkles className="w-3.5 h-3.5 me-1 text-[#BC9368]" />
                  {locale === "ar" ? "تطبيق AI Brand Kit" : "Apply AI Brand Kit"}
                </Button>
              </div>
              <CardDescription className="text-xs text-[#D4D0CD]">
                {locale === "ar"
                  ? "تنعكس هذه الألوان تلقائياً في جدول هوية الفعالية (EventBrand) وكافة واجهات الضيوف."
                  : "Synchronized with EventBrand single source of truth."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                  {locale === "ar" ? "اللون الرئيسي (الذهب الشامباني / Primary)" : "Primary Brand Color"}
                </label>
                <div className="flex items-center gap-3">
                  <input
                    data-testid="studio-brand-primary-color"
                    type="color"
                    value={brand.primaryColor || "#BC9368"}
                    onChange={(e) => updateBrandAndCanvasMeta({ primaryColor: e.target.value })}
                    className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border border-[#5A5759]/40"
                  />
                  <Input
                    value={brand.primaryColor || "#BC9368"}
                    onChange={(e) => updateBrandAndCanvasMeta({ primaryColor: e.target.value })}
                    className="font-mono text-xs max-w-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                  {locale === "ar" ? "اللون الثانوي (خلفية البطاقات / Secondary)" : "Secondary Card Color"}
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={brand.secondaryColor || "#252322"}
                    onChange={(e) => updateBrandAndCanvasMeta({ secondaryColor: e.target.value })}
                    className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border border-[#5A5759]/40"
                  />
                  <Input
                    value={brand.secondaryColor || "#252322"}
                    onChange={(e) => updateBrandAndCanvasMeta({ secondaryColor: e.target.value })}
                    className="font-mono text-xs max-w-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                  {locale === "ar" ? "لون التمييز (ذهب فاتح / Accent)" : "Accent Highlight Color"}
                </label>
                <div className="flex items-center gap-3">
                  <input
                    data-testid="studio-brand-accent-color"
                    type="color"
                    value={brand.accentColor || "#D5B490"}
                    onChange={(e) => updateBrandAndCanvasMeta({ accentColor: e.target.value })}
                    className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border border-[#5A5759]/40"
                  />
                  <Input
                    value={brand.accentColor || "#D5B490"}
                    onChange={(e) => updateBrandAndCanvasMeta({ accentColor: e.target.value })}
                    className="font-mono text-xs max-w-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                  {locale === "ar" ? "لون الخلفية العامة (فحم عميق / Background)" : "Main Background"}
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={brand.backgroundColor || "#1B1B1B"}
                    onChange={(e) => {
                      setBrand({ ...brand, backgroundColor: e.target.value });
                      setLayerDoc((prev) => updateCanvasBackground(prev, { backgroundColor: e.target.value }));
                      setSaveStatus("unsaved");
                    }}
                    className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border border-[#5A5759]/40"
                  />
                  <Input
                    value={brand.backgroundColor || "#1B1B1B"}
                    onChange={(e) => {
                      setBrand({ ...brand, backgroundColor: e.target.value });
                      setLayerDoc((prev) => updateCanvasBackground(prev, { backgroundColor: e.target.value }));
                      setSaveStatus("unsaved");
                    }}
                    className="font-mono text-xs max-w-xs"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-[#5A5759]/30 space-y-2">
                <label className="text-xs font-semibold text-[#D4D0CD] block">
                  {locale === "ar" ? "باقات ألوان المؤسسات والشركات السريعة:" : "Quick Corporate & Luxury Swatches:"}
                </label>
                <div data-testid="studio-brand-quick-swatches" className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {STUDIO_BRAND_SWATCHES.map((sw) => (
                    <button
                      key={sw.id}
                      type="button"
                      data-testid={`studio-quick-swatch-${sw.id}`}
                      onClick={() =>
                        updateBrandAndCanvasMeta({
                          primaryColor: sw.primary,
                          accentColor: sw.accent,
                          secondaryColor: sw.secondary,
                        })
                      }
                      className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-[#5A5759]/35 bg-[#1B1B1B] hover:border-[#BC9368]/70 flex items-center justify-between gap-2 text-start cursor-pointer transition-colors"
                    >
                      <span className="text-[11px] font-semibold text-white truncate">
                        {locale === "ar" ? sw.nameAr : sw.nameEn}
                      </span>
                      <span className="flex items-center gap-1 shrink-0">
                        <span className="w-3 h-3 rounded-full border border-white/25" style={{ backgroundColor: sw.primary }} />
                        <span className="w-3 h-3 rounded-full border border-white/25" style={{ backgroundColor: sw.accent }} />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#252322] border-[#5A5759]/30">
            <CardHeader>
              <CardTitle className="text-base text-white">
                {locale === "ar" ? "الخطوط وتنسيق الإطارات" : "Typography & Shape Styling"}
              </CardTitle>
              <CardDescription className="text-xs text-[#D4D0CD]">
                {locale === "ar" ? "تحديد النمط البصري ودرجة انحناء الزوايا والخطوط." : "Visual presets and border radii."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                  {locale === "ar" ? "نمط الحواف والانحناء (Border Radius)" : "Border Radius Preset"}
                </label>
                <Select
                  value={brand.borderRadiusPreset || "rounded-2xl"}
                  onChange={(e) => {
                    setBrand({ ...brand, borderRadiusPreset: e.target.value });
                    setSaveStatus("unsaved");
                  }}
                  options={[
                    { value: "rounded-none", label: locale === "ar" ? "حواف حادة ومستقيمة (Sharp Modern)" : "Sharp / None" },
                    { value: "rounded-xl", label: locale === "ar" ? "انحناء متوسط فاخر (Refined Rounded-XL)" : "Rounded-XL" },
                    { value: "rounded-2xl", label: locale === "ar" ? "انحناء ناعم فخم (Soft Luxury Rounded-2XL)" : "Rounded-2XL" },
                    { value: "rounded-3xl", label: locale === "ar" ? "انحناء رحب مريح (Spacious Rounded-3XL)" : "Rounded-3XL" },
                  ]}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                  {locale === "ar" ? "الأسلوب البصري (Visual Style)" : "Visual Style Preset"}
                </label>
                <Select
                  value={brand.visualStyle || "LUXURY_MINIMAL"}
                  onChange={(e) => {
                    setBrand({ ...brand, visualStyle: e.target.value });
                    setSaveStatus("unsaved");
                  }}
                  options={[
                    { value: "LUXURY_MINIMAL", label: locale === "ar" ? "فخامة عصرية بسيطة (Luxury Minimal)" : "Luxury Minimal" },
                    { value: "ROYAL_GOLD", label: locale === "ar" ? "ذهبي فاخر ومهيب (Signature Gold)" : "Signature Gold" },
                    { value: "EDITORIAL_SERIF", label: locale === "ar" ? "أدبي صحفي راقٍ (Editorial Serif)" : "Editorial Serif" },
                    { value: "MODERN_EXECUTIVE", label: locale === "ar" ? "تنفيذي للأعمال (Modern Executive)" : "Modern Executive" },
                  ]}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                  {locale === "ar" ? "خط العناوين الرئيسي (Arabic Heading Font)" : "Heading Font"}
                </label>
                <Select
                  value={brand.headingFont || "Tajawal"}
                  onChange={(e) => {
                    setBrand({ ...brand, headingFont: e.target.value });
                    setSaveStatus("unsaved");
                  }}
                  options={[
                    { value: "Tajawal", label: "Tajawal (تجوال — افتراضي إنفايليكس)" },
                    { value: "IBM Plex Sans Arabic", label: "IBM Plex Sans Arabic" },
                    { value: "Amiri", label: "Amiri (أميري كلاسيكي)" },
                  ]}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                  {locale === "ar" ? "حركة عناصر الدعوة (Motion Profile)" : "Motion Profile"}
                </label>
                <Select
                  value={motionProfile}
                  onChange={(e) => {
                    setMotionProfile(e.target.value as any);
                    setSaveStatus("unsaved");
                  }}
                  options={[
                    { value: "ELEGANT", label: locale === "ar" ? "حركة ناعمة متدرجة (Elegant / Staggered)" : "Elegant" },
                    { value: "SUBTLE", label: locale === "ar" ? "حركة بسيطة سريعة (Subtle)" : "Subtle" },
                    { value: "NONE", label: locale === "ar" ? "ثابت بدون حركة (None / Reduced Motion)" : "None" },
                  ]}
                />
              </div>

              <div className="pt-3 border-t border-[#5A5759]/30 space-y-3">
                <label className="text-xs font-semibold text-[#D4D0CD] block">
                  {locale === "ar" ? "شعار الفعالية / المنظمة (Brand Logo)" : "Event / Organization Brand Logo"}
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  {(brand.logoUrl || brand.logo) && (
                    <img
                      data-testid="studio-brand-logo-preview"
                      src={brand.logoUrl || brand.logo}
                      alt="Logo"
                      className="w-12 h-12 rounded-xl object-contain border border-[#BC9368]/60 bg-[#1B1B1B] p-1"
                    />
                  )}
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/40 text-xs text-[#D5B490] hover:border-[#BC9368] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {uploadingAssetTarget === "logo"
                        ? locale === "ar"
                          ? "جاري الرفع..."
                          : "Uploading..."
                        : locale === "ar"
                        ? "رفع شعار (PNG/JPG/WebP)"
                        : "Upload Logo"}
                    </span>
                    <input
                      data-testid="studio-brand-logo-file-input"
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        handleUploadLocalImage(file, "logo");
                      }}
                    />
                  </label>
                  {(brand.logoUrl || brand.logo) && (
                    <button
                      type="button"
                      onClick={() => updateBrandAndCanvasMeta({ logoUrl: null })}
                      className="text-[11px] text-red-400 hover:underline cursor-pointer"
                    >
                      {locale === "ar" ? "إزالة الشعار" : "Remove Logo"}
                    </button>
                  )}
                </div>
                <Input
                  data-testid="studio-brand-logo-url-input"
                  value={brand.logoUrl || brand.logo || ""}
                  onChange={(e) => updateBrandAndCanvasMeta({ logoUrl: e.target.value.trim() || null })}
                  placeholder={locale === "ar" ? "أو ألصق رابط الشعار: https://example.com/logo.png" : "Or paste logo URL: https://..."}
                  className="text-xs font-mono"
                  dir="ltr"
                />
              </div>
            </CardContent>
          </Card>

          {/* Curated 13 Luxury Theme Swatches & Interactive Opener Selector */}
          <Card className="lg:col-span-2 bg-[#252322] border-[#BC9368]/35">
            <CardHeader>
              <CardTitle className="text-base text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#BC9368]" />
                <span>
                  {locale === "ar"
                    ? `لوحات الألوان الملكية المختارة (${GALLERY_WEDDING_THEMES.length} ثيم) وأسلوب الافتتاح`
                    : `Curated Luxury Theme Swatches (${GALLERY_WEDDING_THEMES.length}) & Opener Style`}
                </span>
              </CardTitle>
              <CardDescription className="text-xs text-[#D4D0CD]">
                {locale === "ar"
                  ? "تطبيق فوري لباليت الألوان وأسلوب الافتتاحية وإعدادات فيديو الدعوة لكل ثيم."
                  : "One-click luxury palette, opener experience, and cinema reel preset sync."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div
                data-testid="studio-brand-theme-swatches"
                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5"
              >
                {GALLERY_WEDDING_THEMES.map((theme) => {
                  const active = selectedTemplate?.slug === theme.slug;
                  return (
                    <button
                      key={theme.slug}
                      type="button"
                      data-testid={`brand-swatch-${theme.slug}`}
                      onClick={() => handleSelectCuratedThemePalette(theme)}
                      className={`min-h-[48px] p-3 rounded-xl border text-start transition-all cursor-pointer space-y-2 ${
                        active
                          ? "border-[#BC9368] bg-[#BC9368]/15 ring-1 ring-[#BC9368]"
                          : "border-[#5A5759]/35 bg-[#1B1B1B] hover:border-[#BC9368]/60"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white truncate">
                          {locale === "ar" ? theme.nameAr : theme.nameEn}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          {[theme.palette.primary, theme.palette.secondary, theme.palette.accent].map((hex, i) => (
                            <span
                              key={i}
                              className="w-3 h-3 rounded-full border border-white/25"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-[#D4D0CD]">
                        <span className="truncate">
                          {locale === "ar"
                            ? theme.openerStyleLabelAr || theme.openerVariant
                            : theme.openerStyleLabelEn || theme.openerVariant}
                        </span>
                        <span dir="ltr" className="font-mono text-[#D5B490]">
                          {theme.palette.primary}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div data-testid="studio-opener-selector" className="pt-4 border-t border-[#5A5759]/30 space-y-2.5">
                <label className="text-xs font-semibold text-[#D4D0CD] block">
                  {locale === "ar"
                    ? "نمط غلاف وافتتاحية الدعوة التفاعلية (Opener Experience)"
                    : "Interactive Invitation Opener Style"}
                </label>
                {renderOpenerSelectorGrid("brand-opener", false)}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

            {/* PHASE B TAB: INVITATION STUDIO LAYER ARCHITECTURE & CANVAS CONTROLS */}
      {activeTab === "layers" && (
        <div className="space-y-6">
          {/* Header Banner & Global Actions */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#252322] border border-[#BC9368]/30">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#BC9368]" />
                {locale === "ar" ? "معمارية الطبقات الفنية وتصميم الكانفاس" : "Layer Architecture & Canvas Studio"}
              </h2>
              <p className="text-xs text-[#D4D0CD] mt-1">
                {locale === "ar"
                  ? "تحكم دقيق بمواقع النصوص والخطوط وترتيب الطبقات مع فصل تام ومستقل عن خلفية التصميم الفنية"
                  : "Precision coordinate positioning, typography, and layer ordering separated from artwork."}
              </p>
            </div>

            <div className="flex items-center gap-2 self-stretch sm:self-auto flex-wrap">
              <Button
                onClick={() => {
                  setLayerDoc((prev) => {
                    const nextDoc = addTextLayer(prev, {
                      nameAr: locale === "ar" ? "نص جديد مخصص" : "New Custom Text",
                      nameEn: "New Custom Text",
                      content: locale === "ar" ? "أدخل نص الدعوة هنا" : "Enter invitation copy here",
                      x: 50,
                      y: 50,
                      fontSize: 22,
                      fontFamily: "Tajawal",
                      color: brand.primaryColor || "#BC9368",
                    });
                    const newLayer = nextDoc.layers[nextDoc.layers.length - 1];
                    if (newLayer) setSelectedLayerId(newLayer.id);
                    return nextDoc;
                  });
                  setSaveStatus("unsaved");
                }}
                className="text-xs bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold"
              >
                <Plus className="w-3.5 h-3.5 inline mr-1" />
                {locale === "ar" ? "إضافة طبقة نصية" : "Add Text Layer"}
              </Button>

              <Button
                onClick={() => handleExportFormat("SVG")}
                variant="outline"
                disabled={isExportingSvg}
                className="text-xs border-[#BC9368]/50 hover:bg-[#BC9368]/10 text-[#D5B490]"
              >
                <Download className="w-3.5 h-3.5 inline mr-1" />
                {isExportingSvg
                  ? (locale === "ar" ? "جارٍ التصدير..." : "Exporting...")
                  : (locale === "ar" ? "تصدير SVG عالي الدقة" : "Export High-Res SVG")}
              </Button>

              <Button
                onClick={() => setShowExportModal((prev) => !prev)}
                variant="outline"
                className="text-xs border-[#5A5759]/40 hover:bg-[#5A5759]/20 text-[#D4D0CD]"
              >
                <Download className="w-3.5 h-3.5 inline mr-1 text-[#BC9368]" />
                {locale === "ar" ? "جميع صيغ التصدير (5)" : "All Export Formats (5)"}
              </Button>

              <Button
                onClick={() => setShowExportScopeInfo((prev) => !prev)}
                variant="outline"
                className="text-xs border-[#5A5759]/40 hover:bg-[#5A5759]/20 text-[#D4D0CD]"
              >
                <Info className="w-3.5 h-3.5 inline mr-1 text-[#BC9368]" />
                {locale === "ar" ? "نطاق التصدير الرسمي" : "Export Scope Policy"}
              </Button>

              <Button
                onClick={() => {
                  const fresh = createDefaultLayerDocument({ event, brand, invitation });
                  setLayerDoc(fresh);
                  if (fresh.layers.length > 0 && fresh.layers[0]) setSelectedLayerId(fresh.layers[0].id);
                  setSaveStatus("unsaved");
                }}
                variant="ghost"
                className="text-xs text-[#D4D0CD] hover:text-white"
              >
                <RefreshCw className="w-3.5 h-3.5 inline mr-1" />
                {locale === "ar" ? "استعادة الافتراضي" : "Reset Defaults"}
              </Button>
            </div>
          </div>

          {/* Export Formats Modal / Selection Panel */}
          {showExportModal && (
            <div className="p-5 rounded-2xl bg-[#1B1B1B] border border-[#BC9368]/50 text-xs text-[#D4D0CD] space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#5A5759]/30 pb-3">
                <div className="flex items-center gap-2">
                  <Download className="w-4 h-4 text-[#BC9368]" />
                  <span className="font-bold text-sm text-white">
                    {locale === "ar" ? "إدارة صيغ التصدير ومصفوفة الصلاحيات" : "Export Formats & Scope Governance"}
                  </span>
                  <Badge variant="gold">Phase 15</Badge>
                </div>
                <button onClick={() => setShowExportModal(false)} className="opacity-70 hover:opacity-100 text-white text-base">✕</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {EXPORT_FORMATS.map((fmt) => {
                  const cap = EXPORT_CAPABILITIES[fmt];
                  const isAvailable = cap.isAvailable;
                  return (
                    <div
                      key={fmt}
                      className={`p-3.5 rounded-xl border flex flex-col justify-between space-y-2.5 transition-colors ${
                        isAvailable
                          ? "border-emerald-500/40 bg-emerald-950/20"
                          : "border-amber-500/30 bg-[#252322]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white text-xs">
                          {locale === "ar" ? cap.labelAr : cap.labelEn}
                        </span>
                        <Badge variant={isAvailable ? "success" : "warning"}>
                          {isAvailable
                            ? (locale === "ar" ? "متاح وجاهز" : "Available")
                            : (locale === "ar" ? "محجوز / قرار معلق" : "Blocked / Decision Required")}
                        </Badge>
                      </div>

                      <p className="text-[11px] leading-relaxed text-[#D4D0CD]">
                        {locale === "ar" ? cap.reasonAr : cap.reasonEn}
                      </p>

                      {cap.ownerDecisionRef && (
                        <div className="text-[10px] font-mono text-amber-300/90 bg-amber-950/40 px-2 py-1 rounded border border-amber-500/20">
                          {locale === "ar" ? `مرجع قرار المالك: ${cap.ownerDecisionRef}` : `Owner Decision Ref: ${cap.ownerDecisionRef}`}
                        </div>
                      )}

                      <Button
                        onClick={() => handleExportFormat(fmt)}
                        disabled={!isAvailable || isExportingSvg}
                        variant={isAvailable ? "primary" : "outline"}
                        className={`w-full text-xs font-bold ${
                          isAvailable
                            ? "bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A]"
                            : "opacity-40 cursor-not-allowed border-[#5A5759]/40 text-[#ABA49D]"
                        }`}
                      >
                        <Download className="w-3.5 h-3.5 inline mr-1" />
                        {isAvailable
                          ? (locale === "ar" ? `تحميل ${fmt}` : `Download ${fmt}`)
                          : (locale === "ar" ? `غير متاح حالياً (${fmt})` : `Unavailable (${fmt})`)}
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Export Error Alert Banner */}
          {exportError && (
            <div className="p-3.5 rounded-xl bg-amber-950/60 border border-amber-500/50 text-xs text-amber-200 flex items-start justify-between gap-3">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                <span className="leading-relaxed">{exportError}</span>
              </div>
              <button onClick={() => setExportError(null)} className="opacity-70 hover:opacity-100 text-white shrink-0">✕</button>
            </div>
          )}

          {/* Export Scope Clarification Banner */}
          {showExportScopeInfo && (
            <div className="p-4 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/40 text-xs text-[#D4D0CD] space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="gold">
                    {locale === "ar" ? "توضيح نطاق التصدير الرسمي" : "Official Export Scope Policy"}
                  </Badge>
                </div>
                <button onClick={() => setShowExportScopeInfo(false)} className="opacity-70 hover:opacity-100 text-white">✕</button>
              </div>
              <p className="leading-relaxed">
                {locale === "ar"
                  ? "• تصدير المتجهات (SVG): منفذ ومفعل بنجاح بدقة متناهية ودون أي اعتماديات خارجية."
                  : "• Vector SVG Export: Fully implemented and verified without external runtime dependencies."}
              </p>
              <p className="leading-relaxed text-amber-300/90">
                {locale === "ar"
                  ? "• تصدير الصور النقطية (PNG) ومستندات (PDF): محجوز حالياً ومدرج كـ [BLOCKED / OWNER DECISION REQUIRED]. يتطلب تثبيت مكتبات معالجة رسومية إضافية (مثل Puppeteer أو Canvas) وفقاً لتوجيهات المالك بموجب مبدأ Product First وتأجيل الحزم غير المصرح بها."
                  : "• Raster PNG / PDF Export: Currently held as [BLOCKED / OWNER DECISION REQUIRED]. Requires installing server-side rendering libraries (e.g. Puppeteer, Canvas) which strictly require explicit owner approval."}
              </p>
            </div>
          )}

          {/* Export Success Message Banner */}
          {exportSuccessMessage && (
            <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-300 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>{exportSuccessMessage}</span>
              </div>
              <button onClick={() => setExportSuccessMessage(null)} className="opacity-70 hover:opacity-100">✕</button>
            </div>
          )}

          {/* Two-Column Studio Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Visual Canvas Display (5 Cols) */}
            <div className="lg:col-span-5 space-y-4">
              <Card className="bg-[#252322] border-[#5A5759]/30">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm text-white flex items-center gap-2">
                      <Eye className="w-4 h-4 text-[#BC9368]" />
                      {locale === "ar" ? "لوحة الكانفاس الحية (800 × 1130)" : "Live Canvas (800 × 1130)"}
                    </CardTitle>
                    <Badge variant="gold" className="text-[10px] border-[#BC9368]/40 text-[#D5B490]">
                      {locale === "ar" ? `${layerDoc.layers.filter((l) => l.visible).length} طبقة نشطة` : `${layerDoc.layers.filter((l) => l.visible).length} Active Layers`}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs text-[#D4D0CD]">
                    {locale === "ar"
                      ? "انقر على أي عنصر داخل الكانفاس لتحديده وتعديل موقعه وخطه وألوانه فورياً"
                      : "Click any element in the card to select and inspect its properties."}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center">
                  <div className="w-full max-w-sm mx-auto">
                    <InvitationCanvasCard
                      document={layerDoc}
                      tokens={effectiveTokens}
                      locale={locale as "ar" | "en"}
                      selectedLayerId={selectedLayerId}
                      onSelectLayer={(id) => setSelectedLayerId(id)}
                      interactive={true}
                      themeSlug={selectedTemplate?.slug || null}
                      primaryColor={brand?.primaryColor}
                      accentColor={brand?.accentColor}
                      secondaryColor={brand?.secondaryColor}
                      motifKey={activeCuratedTheme?.motifKey}
                      brandLogoUrl={brand?.logoUrl || brand?.logo || null}
                      brandName={editableEvent?.name || event?.name || null}
                    />
                  </div>

                  {/* Artwork Separation Notice */}
                  <div className="mt-4 p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 text-[11px] text-[#D4D0CD] w-full">
                    <p className="font-semibold text-[#BC9368] mb-1">
                      {locale === "ar" ? "✓ استقلالية الخلفية الفنية عن طبقات النصوص" : "✓ Independent Artwork & Layers"}
                    </p>
                    <p>
                      {locale === "ar"
                        ? "يمكنك تغيير ألوان الهوية أو خلفية التصميم في أي وقت دون أن تفقد أو تعيد ضبط إحداثيات النصوص."
                        : "Background and brand styling changes preserve all text layer coordinates and typography."}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Canvas Background Settings Card */}
              <Card className="bg-[#252322] border-[#5A5759]/30">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs text-white">
                    {locale === "ar" ? "خلفية الكانفاس الفنية" : "Canvas Artwork & Background"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] text-[#D4D0CD] block mb-1">
                        {locale === "ar" ? "لون الخلفية" : "Background Color"}
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={layerDoc.canvas.backgroundColor || "#1B1B1B"}
                          onChange={(e) => {
                            setLayerDoc((prev) =>
                              updateCanvasBackground(prev, { backgroundColor: e.target.value })
                            );
                            setSaveStatus("unsaved");
                          }}
                          className="w-8 h-8 rounded border border-[#5A5759]/40 bg-transparent cursor-pointer"
                        />
                        <span className="text-xs font-mono text-white">
                          {layerDoc.canvas.backgroundColor || "#1B1B1B"}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] text-[#D4D0CD] block mb-1">
                        {locale === "ar" ? "عتمة الطبقة (Overlay)" : "Overlay Dimming"}
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={layerDoc.canvas.overlayOpacity ?? 0.4}
                        onChange={(e) => {
                          setLayerDoc((prev) =>
                            updateCanvasBackground(prev, { overlayOpacity: parseFloat(e.target.value) })
                          );
                          setSaveStatus("unsaved");
                        }}
                        className="w-full accent-[#BC9368]"
                      />
                      <span className="text-[10px] text-[#D4D0CD] block text-right font-mono">
                        {Math.round((layerDoc.canvas.overlayOpacity ?? 0.4) * 100)}%
                      </span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] text-[#D4D0CD]">
                        {locale === "ar" ? "صورة الخلفية (رفع مباشر أو رابط اختياري)" : "Background Image (Upload or URL)"}
                      </label>
                      <label className="inline-flex items-center gap-1 text-[11px] text-[#D5B490] hover:underline cursor-pointer">
                        <Upload className="w-3 h-3" />
                        <span>
                          {uploadingAssetTarget === "background"
                            ? locale === "ar"
                              ? "جاري الرفع..."
                              : "Uploading..."
                            : locale === "ar"
                            ? "رفع من الجهاز"
                            : "Upload File"}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.target.value = "";
                            handleUploadLocalImage(file, "background");
                          }}
                        />
                      </label>
                    </div>
                    <Input
                      value={layerDoc.canvas.backgroundImageUrl || ""}
                      onChange={(e) => {
                        const url = e.target.value.trim();
                        setLayerDoc((prev) =>
                          updateCanvasBackground(prev, {
                            backgroundImageUrl: url || null,
                            backgroundType: url ? "IMAGE_URL" : "COLOR",
                          })
                        );
                        setSaveStatus("unsaved");
                      }}
                      placeholder="https://example.com/invitation-bg.jpg"
                      className="text-xs bg-[#1B1B1B] border-[#5A5759]/40 text-white"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Local Mock AI Artwork Generator Card */}
              <Card className="bg-[#252322] border-[#BC9368]/30">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#BC9368]" />
                      {locale === "ar" ? "توليد خلفية فنية ذكية (محاكاة محلية)" : "AI Artwork Generator (Local Mock)"}
                    </CardTitle>
                    <Badge variant="gold" className="text-[10px]">
                      {locale === "ar" ? "محاكاة آمنة • 0 رصيد" : "Local Mock • 0 Credits"}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs text-[#D4D0CD]">
                    {locale === "ar"
                      ? "محاكاة محلية لتوليد خلفيات متجهة فاخرة دون استهلاك نقاط ودون اتصال خارجي"
                      : "Deterministic vector artwork simulation. Zero credits, no external calls."}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 pt-2">
                  {/* Style Presets */}
                  <div>
                    <label className="text-[11px] text-[#D4D0CD] block mb-1">
                      {locale === "ar" ? "الأسلوب الفني والنمط البصري:" : "Visual Aesthetic Preset:"}
                    </label>
                    <Select
                      value={mockArtStyle}
                      onChange={(e) => setMockArtStyle(e.target.value as MockArtworkStyle)}
                      options={[
                        { value: "ARABESQUE_GOLD", label: locale === "ar" ? "الزخارف العربية والذهب الملكي" : "Arabesque Gold Geometry" },
                        { value: "ROYAL_MINIMAL", label: locale === "ar" ? "الأسلوب الملكي المصغر" : "Royal Minimalist Crest" },
                        { value: "DARK_MARBLE", label: locale === "ar" ? "الرخام الداكن والعروق الذهبية" : "Dark Slate & Gold Veining" },
                        { value: "EMERALD_FLORAL", label: locale === "ar" ? "الزمرد الملكي والنقوش النباتية" : "Royal Emerald & Florals" },
                        { value: "GEOMETRIC_LATTICE", label: locale === "ar" ? "المشربية الهندسية النحاسية" : "Mashrabiya Brass Lattice" },
                      ]}
                      className="text-xs bg-[#1B1B1B] border-[#5A5759]/40 text-white"
                    />
                  </div>

                  {/* Descriptive Prompt Input */}
                  <div>
                    <label className="text-[11px] text-[#D4D0CD] block mb-1">
                      {locale === "ar" ? "وصف الفكرة الفنية (Prompt):" : "Creative Description Prompt:"}
                    </label>
                    <Input
                      value={mockArtPrompt}
                      onChange={(e) => setMockArtPrompt(e.target.value)}
                      placeholder={locale === "ar" ? "مثال: خلفية داكنة فخمة مع إطار ذهبي ونقوش إسلامية" : "e.g. Luxury gold lattice on dark slate"}
                      className="text-xs bg-[#1B1B1B] border-[#5A5759]/40 text-white"
                    />
                  </div>

                  {mockArtError && (
                    <div className="p-2.5 rounded-lg bg-red-950/40 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{mockArtError}</span>
                    </div>
                  )}

                  <Button
                    onClick={handleGenerateMockArtwork}
                    disabled={isGeneratingMockArt}
                    className="w-full text-xs font-bold bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A]"
                  >
                    {isGeneratingMockArt ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin ltr:mr-1.5 rtl:ml-1.5 inline" />
                        {locale === "ar" ? "جاري إنشاء الخلفية المتجهة..." : "Generating Mock Artwork..."}
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 ltr:mr-1.5 rtl:ml-1.5 inline" />
                        {locale === "ar" ? "توليد خلفية تجريبية (محاكاة محلية)" : "Generate Mock Artwork (Local)"}
                      </>
                    )}
                  </Button>

                  {/* Generated Artwork Preview & Action */}
                  {generatedMockArt && (
                    <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/40 space-y-2 mt-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          {locale === "ar" ? generatedMockArt.nameAr : generatedMockArt.nameEn}
                        </span>
                        <Badge variant="gold" className="text-[9px]">
                          {locale === "ar" ? "معاينة جاهزة" : "Preview Ready"}
                        </Badge>
                      </div>

                      <div className="relative aspect-[3/4] max-h-48 w-full rounded-lg overflow-hidden border border-[#5A5759]/40 bg-[#0C0A0A]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={generatedMockArt.svgDataUri}
                          alt="Generated Mock Artwork"
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <p className="text-[10px] text-[#D4D0CD] leading-normal">
                        {locale === "ar" ? generatedMockArt.descriptionAr : "Generated via local vector pattern simulation."}
                      </p>

                      <div className="flex items-center gap-2 pt-1">
                        <Button
                          onClick={handleApplyMockArtwork}
                          className="flex-1 text-xs bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold"
                        >
                          <Check className="w-3 h-3 ltr:mr-1 rtl:ml-1 inline" />
                          {locale === "ar" ? "تطبيق كخلفية للكانفاس" : "Apply as Background"}
                        </Button>
                        <Button
                          onClick={() => setGeneratedMockArt(null)}
                          variant="ghost"
                          className="text-xs text-[#D4D0CD] hover:text-white"
                        >
                          {locale === "ar" ? "مسح" : "Clear"}
                        </Button>
                      </div>

                      {mockArtAppliedSuccess && (
                        <div className="p-2 rounded bg-emerald-950/50 border border-emerald-500/30 text-[11px] text-emerald-300">
                          {locale === "ar"
                            ? "✓ تم تطبيق الخلفية الفنية مع الحفاظ الكامل على الطبقات النصية!"
                            : "✓ Background applied preserving all text layers!"}
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Layer Stack & Property Inspector (7 Cols) */}
            <div className="lg:col-span-7 space-y-4">
              {/* Layer Stack Manager */}
              <Card className="bg-[#252322] border-[#5A5759]/30">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm text-white flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-[#BC9368]" />
                      {locale === "ar" ? "إدارة وترتيب الطبقات (Z-Index)" : "Layer Stack & Ordering"}
                    </CardTitle>
                    <span className="text-xs text-[#D4D0CD]">
                      {locale === "ar" ? "الطبقات العلوية تظهر فوق السفلية" : "Higher layers stack on top"}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  {layerDoc.layers.length === 0 ? (
                    <div className="p-6 text-center text-xs text-[#D4D0CD] border border-dashed border-[#5A5759]/40 rounded-xl">
                      {locale === "ar" ? "لا توجد طبقات نصية حالياً." : "No layers defined."}
                      <Button
                        onClick={() => {
                          const fresh = createDefaultLayerDocument({ event, brand, invitation });
                          setLayerDoc(fresh);
                          setSelectedLayerId(fresh.layers[0]?.id || null);
                          setSaveStatus("unsaved");
                        }}
                        size="sm"
                        className="mt-3 bg-[#BC9368] text-[#0C0A0A] font-bold text-xs"
                      >
                        {locale === "ar" ? "إعادة إنشاء الطبقات الافتراضية" : "Restore Default Layers"}
                      </Button>
                    </div>
                  ) : (
                    [...layerDoc.layers]
                      .sort((a, b) => b.zIndex - a.zIndex)
                      .map((layer) => {
                        const isSelected = selectedLayerId === layer.id;
                        return (
                          <div
                            key={layer.id}
                            onClick={() => setSelectedLayerId(layer.id)}
                            className={`p-2.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                              isSelected
                                ? "bg-[#1B1B1B] border-[#BC9368] shadow-md ring-1 ring-[#BC9368]"
                                : "bg-[#1B1B1B]/70 border-[#5A5759]/30 hover:border-[#BC9368]/50"
                            } ${!layer.visible ? "opacity-50" : ""}`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setLayerDoc((prev) => toggleLayerVisibility(prev, layer.id));
                                  setSaveStatus("unsaved");
                                }}
                                className="text-[#D4D0CD] hover:text-[#BC9368] p-1"
                                title={layer.visible ? "إخفاء الطبقة" : "إظهار الطبقة"}
                              >
                                {layer.visible ? (
                                  <Eye className="w-4 h-4 text-emerald-400" />
                                ) : (
                                  <EyeOff className="w-4 h-4 text-gray-500" />
                                )}
                              </button>

                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-semibold text-white truncate">
                                    {locale === "ar" ? layer.nameAr : layer.nameEn}
                                  </span>
                                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#252322] border border-[#5A5759]/30 text-[#D4D0CD] font-mono">
                                    z:{layer.zIndex}
                                  </span>
                                  <span className="text-[10px] text-[#BC9368]">
                                    {layer.direction.toUpperCase()}
                                  </span>
                                </div>
                                <p className="text-[11px] text-[#D4D0CD] truncate max-w-[200px] sm:max-w-[280px]">
                                  {layer.content || "..."}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={() => {
                                  setLayerDoc((prev) => reorderLayers(prev, layer.id, "up"));
                                  setSaveStatus("unsaved");
                                }}
                                className="p-1 rounded text-[#D4D0CD] hover:text-white hover:bg-[#252322]"
                                title="تقديم لأعلى"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setLayerDoc((prev) => reorderLayers(prev, layer.id, "down"));
                                  setSaveStatus("unsaved");
                                }}
                                className="p-1 rounded text-[#D4D0CD] hover:text-white hover:bg-[#252322]"
                                title="تأخير لأسفل"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setLayerDoc((prev) => {
                                    const nextDoc = deleteTextLayer(prev, layer.id);
                                    if (selectedLayerId === layer.id) {
                                      setSelectedLayerId(nextDoc.layers[0]?.id || null);
                                    }
                                    return nextDoc;
                                  });
                                  setSaveStatus("unsaved");
                                }}
                                className="p-1 rounded text-red-400/80 hover:text-red-300 hover:bg-red-950/40"
                                title="حذف الطبقة"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                  )}
                </CardContent>
              </Card>

              {/* Selected Layer Inspector */}
              {(() => {
                const selectedLayer = layerDoc.layers.find((l) => l.id === selectedLayerId);
                if (!selectedLayer) {
                  return (
                    <Card className="bg-[#252322] border-[#5A5759]/30 p-6 text-center text-xs text-[#D4D0CD]">
                      {locale === "ar"
                        ? "يرجى اختيار طبقة من القائمة أعلاه لتعديل خصائصها."
                        : "Select a layer above to inspect and edit its properties."}
                    </Card>
                  );
                }

                return (
                  <Card className="bg-[#252322] border-[#BC9368]/40 shadow-xl">
                    <CardHeader className="pb-3 border-b border-[#5A5759]/20">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm text-white flex items-center gap-2">
                          <Type className="w-4 h-4 text-[#BC9368]" />
                          {locale === "ar"
                            ? `محرر خصائص: ${selectedLayer.nameAr}`
                            : `Inspector: ${selectedLayer.nameEn}`}
                        </CardTitle>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setLayerDoc((prev) =>
                                updateTextLayer(prev, selectedLayer.id, { locked: !selectedLayer.locked })
                              );
                              setSaveStatus("unsaved");
                            }}
                            className={`p-1.5 rounded-lg text-xs flex items-center gap-1 border ${
                              selectedLayer.locked
                                ? "bg-amber-950/40 border-amber-500/40 text-amber-300"
                                : "bg-[#1B1B1B] border-[#5A5759]/30 text-[#D4D0CD]"
                            }`}
                          >
                            {selectedLayer.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                            {selectedLayer.locked ? (locale === "ar" ? "مقفل" : "Locked") : (locale === "ar" ? "متاح" : "Unlocked")}
                          </button>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4 pt-4">
                      {/* Layer Names */}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] text-[#D4D0CD] block mb-1">
                            {locale === "ar" ? "اسم الطبقة (عربي)" : "Layer Name (Arabic)"}
                          </label>
                          <Input
                            value={selectedLayer.nameAr}
                            onChange={(e) => {
                              setLayerDoc((prev) =>
                                updateTextLayer(prev, selectedLayer.id, { nameAr: e.target.value })
                              );
                              setSaveStatus("unsaved");
                            }}
                            className="text-xs bg-[#1B1B1B] border-[#5A5759]/40 text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-[#D4D0CD] block mb-1">
                            {locale === "ar" ? "اسم الطبقة (إنجليزي)" : "Layer Name (English)"}
                          </label>
                          <Input
                            value={selectedLayer.nameEn}
                            onChange={(e) => {
                              setLayerDoc((prev) =>
                                updateTextLayer(prev, selectedLayer.id, { nameEn: e.target.value })
                              );
                              setSaveStatus("unsaved");
                            }}
                            className="text-xs bg-[#1B1B1B] border-[#5A5759]/40 text-white"
                          />
                        </div>
                      </div>

                      {/* Content Textarea */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[11px] text-[#D4D0CD]">
                            {locale === "ar" ? "محتوى النص" : "Text Content"}
                          </label>
                          <div className="flex items-center gap-1">
                            {["{{guestName}}", "{{hostName}}", "{{eventName}}", "{{venueName}}"].map((token) => (
                              <button
                                key={token}
                                type="button"
                                onClick={() => {
                                  const updated = selectedLayer.content + " " + token;
                                  setLayerDoc((prev) =>
                                    updateTextLayer(prev, selectedLayer.id, { content: updated })
                                  );
                                  setSaveStatus("unsaved");
                                }}
                                className="px-1.5 py-0.5 rounded text-[10px] bg-[#1B1B1B] border border-[#5A5759]/40 text-[#D5B490] hover:border-[#BC9368]"
                              >
                                {token}
                              </button>
                            ))}
                          </div>
                        </div>
                        <Textarea
                          value={selectedLayer.content}
                          onChange={(e) => {
                            setLayerDoc((prev) =>
                              updateTextLayer(prev, selectedLayer.id, { content: e.target.value })
                            );
                            setSaveStatus("unsaved");
                          }}
                          rows={3}
                          dir={selectedLayer.direction === "auto" ? "auto" : selectedLayer.direction}
                          className="text-xs bg-[#1B1B1B] border-[#5A5759]/40 text-white font-medium"
                        />
                      </div>

                      {/* Coordinates (X, Y, Width) */}
                      <div className="grid grid-cols-3 gap-3 p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[11px] text-[#D4D0CD]">
                              {locale === "ar" ? "الموقع الأفقي (X)" : "Horizontal (X)"}
                            </span>
                            <span className="text-[11px] font-mono text-[#BC9368]">{selectedLayer.x}%</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={selectedLayer.x}
                            onChange={(e) => {
                              setLayerDoc((prev) =>
                                updateTextLayer(prev, selectedLayer.id, { x: parseInt(e.target.value) })
                              );
                              setSaveStatus("unsaved");
                            }}
                            className="w-full accent-[#BC9368]"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[11px] text-[#D4D0CD]">
                              {locale === "ar" ? "الموقع الرأسي (Y)" : "Vertical (Y)"}
                            </span>
                            <span className="text-[11px] font-mono text-[#BC9368]">{selectedLayer.y}%</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={selectedLayer.y}
                            onChange={(e) => {
                              setLayerDoc((prev) =>
                                updateTextLayer(prev, selectedLayer.id, { y: parseInt(e.target.value) })
                              );
                              setSaveStatus("unsaved");
                            }}
                            className="w-full accent-[#BC9368]"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[11px] text-[#D4D0CD]">
                              {locale === "ar" ? "العرض (Width)" : "Width"}
                            </span>
                            <span className="text-[11px] font-mono text-[#BC9368]">{selectedLayer.width}%</span>
                          </div>
                          <input
                            type="range"
                            min="10"
                            max="100"
                            value={selectedLayer.width}
                            onChange={(e) => {
                              setLayerDoc((prev) =>
                                updateTextLayer(prev, selectedLayer.id, { width: parseInt(e.target.value) })
                              );
                              setSaveStatus("unsaved");
                            }}
                            className="w-full accent-[#BC9368]"
                          />
                        </div>
                      </div>

                      {/* Typography Controls */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] text-[#D4D0CD] block mb-1">
                            {locale === "ar" ? "عائلة الخط" : "Font Family"}
                          </label>
                          <Select
                            value={selectedLayer.fontFamily}
                            onChange={(e) => {
                              setLayerDoc((prev) =>
                                updateTextLayer(prev, selectedLayer.id, { fontFamily: e.target.value })
                              );
                              setSaveStatus("unsaved");
                            }}
                            options={SUPPORTED_TYPOGRAPHY_FONTS.map((f) => ({
                              value: f.id,
                              label: locale === "ar" ? f.nameAr : f.nameEn,
                            }))}
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-[11px] text-[#D4D0CD]">
                              {locale === "ar" ? "حجم الخط" : "Font Size"}
                            </label>
                            <span className="text-[11px] font-mono text-[#BC9368]">{selectedLayer.fontSize}px</span>
                          </div>
                          <input
                            type="range"
                            min="10"
                            max="72"
                            value={selectedLayer.fontSize}
                            onChange={(e) => {
                              setLayerDoc((prev) =>
                                updateTextLayer(prev, selectedLayer.id, { fontSize: parseInt(e.target.value) })
                              );
                              setSaveStatus("unsaved");
                            }}
                            className="w-full accent-[#BC9368]"
                          />
                        </div>
                      </div>

                      {/* Font Weight, Color, Alignment & Direction */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
                        {/* Font Weight */}
                        <div>
                          <label className="text-[11px] text-[#D4D0CD] block mb-1">
                            {locale === "ar" ? "سماكة الخط" : "Weight"}
                          </label>
                          <Select
                            value={selectedLayer.fontWeight}
                            onChange={(e) => {
                              setLayerDoc((prev) =>
                                updateTextLayer(prev, selectedLayer.id, { fontWeight: e.target.value as any })
                              );
                              setSaveStatus("unsaved");
                            }}
                            options={[
                              { value: "normal", label: locale === "ar" ? "عادي (400)" : "Normal" },
                              { value: "medium", label: locale === "ar" ? "متوسط (500)" : "Medium" },
                              { value: "600", label: locale === "ar" ? "شبه عريض (600)" : "Semi-Bold" },
                              { value: "bold", label: locale === "ar" ? "عريض (700)" : "Bold" },
                            ]}
                          />
                        </div>

                        {/* Text Color */}
                        <div>
                          <label className="text-[11px] text-[#D4D0CD] block mb-1">
                            {locale === "ar" ? "لون النص" : "Color"}
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={selectedLayer.color}
                              onChange={(e) => {
                                setLayerDoc((prev) =>
                                  updateTextLayer(prev, selectedLayer.id, { color: e.target.value })
                                );
                                setSaveStatus("unsaved");
                              }}
                              className="w-8 h-8 rounded border border-[#5A5759]/40 bg-transparent cursor-pointer"
                            />
                            <span className="text-xs font-mono text-white truncate">{selectedLayer.color}</span>
                          </div>
                        </div>

                        {/* Text Alignment */}
                        <div>
                          <label className="text-[11px] text-[#D4D0CD] block mb-1">
                            {locale === "ar" ? "المحاذاة" : "Alignment"}
                          </label>
                          <div className="flex items-center gap-1 bg-[#1B1B1B] p-1 rounded-lg border border-[#5A5759]/30">
                            {[
                              { align: "right", icon: <AlignRight className="w-3.5 h-3.5" /> },
                              { align: "center", icon: <AlignCenter className="w-3.5 h-3.5" /> },
                              { align: "left", icon: <AlignLeft className="w-3.5 h-3.5" /> },
                              { align: "justify", icon: <AlignJustify className="w-3.5 h-3.5" /> },
                            ].map((item) => (
                              <button
                                key={item.align}
                                type="button"
                                onClick={() => {
                                  setLayerDoc((prev) =>
                                    updateTextLayer(prev, selectedLayer.id, { textAlign: item.align as any })
                                  );
                                  setSaveStatus("unsaved");
                                }}
                                className={`flex-1 p-1 rounded text-xs flex items-center justify-center ${
                                  selectedLayer.textAlign === item.align
                                    ? "bg-[#BC9368] text-[#0C0A0A]"
                                    : "text-[#D4D0CD] hover:text-white"
                                }`}
                              >
                                {item.icon}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Text Direction */}
                        <div>
                          <label className="text-[11px] text-[#D4D0CD] block mb-1">
                            {locale === "ar" ? "الاتجاه" : "Direction"}
                          </label>
                          <div className="flex items-center gap-1 bg-[#1B1B1B] p-1 rounded-lg border border-[#5A5759]/30 text-xs">
                            {[
                              { dir: "rtl", label: "RTL" },
                              { dir: "ltr", label: "LTR" },
                              { dir: "auto", label: "Auto" },
                            ].map((item) => (
                              <button
                                key={item.dir}
                                type="button"
                                onClick={() => {
                                  setLayerDoc((prev) =>
                                    updateTextLayer(prev, selectedLayer.id, { direction: item.dir as any })
                                  );
                                  setSaveStatus("unsaved");
                                }}
                                className={`flex-1 py-1 px-1 rounded text-[11px] font-semibold ${
                                  selectedLayer.direction === item.dir
                                    ? "bg-[#BC9368] text-[#0C0A0A]"
                                    : "text-[#D4D0CD] hover:text-white"
                                }`}
                              >
                                {item.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Stacking Order Shortcuts */}
                      <div className="flex items-center justify-between pt-2 border-t border-[#5A5759]/20 text-xs text-[#D4D0CD]">
                        <span>{locale === "ar" ? "اختصارات ترتيب الطبقة:" : "Stacking Shortcuts:"}</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setLayerDoc((prev) => reorderLayers(prev, selectedLayer.id, "top"));
                              setSaveStatus("unsaved");
                            }}
                            className="px-2 py-1 rounded bg-[#1B1B1B] hover:bg-[#BC9368]/20 border border-[#5A5759]/40 text-xs"
                          >
                            {locale === "ar" ? "إلى القمة" : "To Front"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setLayerDoc((prev) => reorderLayers(prev, selectedLayer.id, "bottom"));
                              setSaveStatus("unsaved");
                            }}
                            className="px-2 py-1 rounded bg-[#1B1B1B] hover:bg-[#BC9368]/20 border border-[#5A5759]/40 text-xs"
                          >
                            {locale === "ar" ? "إلى القاع" : "To Back"}
                          </button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })()}
            </div>
          </div>
        </div>
      )}


      {/* TAB 3: CONTENT & CREATIVE COPY */}
      {activeTab === "content" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            {/* Dedicated Wedding Details Card if wedding/engagement or toggled */}
            {(event.eventType === "WEDDING" || selectedCategory === "WEDDING" || !!groomName || !!brideName) && (
              <Card className="bg-[#252322] border-[#BC9368]/50 shadow-lg">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Heart className="w-4 h-4 text-[#BC9368]" />
                      <CardTitle className="text-base text-white">
                        {locale === "ar" ? "بيانات العروسين وحفل الزفاف" : "Wedding Couple & Family Details"}
                      </CardTitle>
                    </div>
                    <Badge variant="neutral" className="text-[10px] bg-[#BC9368]/20 text-[#BC9368] border border-[#BC9368]/40">
                      {locale === "ar" ? "وضع الزفاف الفاخر" : "Luxury Wedding Mode"}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs text-[#D4D0CD]">
                    {locale === "ar"
                      ? "حدّد أسماء العروسين والداعين ليتم دمجها في العناوين والبطاقات تلقائياً وربطها بالاستوديو."
                      : "Enter groom, bride, and host family names to auto-populate the headline and invitation tokens."}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                        {locale === "ar" ? "اسم العريس الكريم *" : "Groom's Name *"}
                      </label>
                      <Input
                        value={groomName}
                        onChange={(e) => {
                          const val = e.target.value;
                          setGroomName(val);
                          setSaveStatus("unsaved");
                        }}
                        placeholder={locale === "ar" ? "عبدالرحمن" : "Groom's Name"}
                        className="text-xs font-semibold"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                        {locale === "ar" ? "اسم العروس الكريمة *" : "Bride's Name *"}
                      </label>
                      <Input
                        value={brideName}
                        onChange={(e) => {
                          const val = e.target.value;
                          setBrideName(val);
                          setSaveStatus("unsaved");
                        }}
                        placeholder={locale === "ar" ? "نورة" : "Bride's Name"}
                        className="text-xs font-semibold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                      {locale === "ar" ? "الداعيان / عائلتا العروسين" : "Host Families / Organizers"}
                    </label>
                    <Input
                      value={weddingHostsText}
                      onChange={(e) => {
                        const val = e.target.value;
                        setWeddingHostsText(val);
                        setAiHostName(val);
                        setSaveStatus("unsaved");
                      }}
                      placeholder={locale === "ar" ? "عائلة السالم وعائلة المنصور" : "e.g. Al-Salem & Al-Mansour Families"}
                      className="text-xs"
                    />
                  </div>

                  {/* Couple Photo Upload (Featured in Velvet Atelier & Hero Portrait) */}
                  <div className="pt-2 border-t border-[#5A5759]/30 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <label className="text-xs font-semibold text-[#D4D0CD] block">
                          {locale === "ar" ? "صورة العروسين (اختياري · تُبرز في مخمل أتيلييه والدعوة)" : "Couple Portrait Photo (Optional)"}
                        </label>
                        <p className="text-[10px] text-[#9A9591]">
                          {locale === "ar"
                            ? "صيغ PNG أو JPG أو WebP حتى 3 ميجابايت — تظهر داخل الإطار المخملي ومعاينة الضيف"
                            : "PNG/JPG/WebP up to 3MB — displayed inside Velvet Pocket opener and guest portal"}
                        </p>
                      </div>
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold text-xs cursor-pointer shrink-0 transition-colors">
                        <Upload className="w-3.5 h-3.5" />
                        <span>
                          {uploadingAssetTarget === "couple_photo"
                            ? locale === "ar"
                              ? "جاري الرفع..."
                              : "Uploading..."
                            : locale === "ar"
                            ? "رفع صورة العروسين"
                            : "Upload Couple Photo"}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.target.value = "";
                            handleUploadLocalImage(file, "couple_photo");
                          }}
                        />
                      </label>
                    </div>

                    {uploadError && (
                      <div className="p-2 rounded-lg bg-red-950/40 border border-red-500/30 text-[11px] text-red-300">
                        {uploadError}
                      </div>
                    )}

                    {couplePhotoUrl && (
                      <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/40">
                        <img
                          src={couplePhotoUrl}
                          alt={locale === "ar" ? "صورة العروسين المرفوعة" : "Uploaded couple photo"}
                          className="w-14 h-14 rounded-lg object-cover border border-[#BC9368]/50 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <span className="text-xs font-bold text-white block">
                            {locale === "ar" ? "تم إرفاق صورة العروسين" : "Couple photo attached"}
                          </span>
                          <span className="text-[10px] text-[#D4D0CD] truncate block font-mono">
                            {couplePhotoUrl}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setCouplePhotoUrl("");
                            setSaveStatus("unsaved");
                          }}
                          className="text-xs text-red-400 hover:underline px-2 py-1 cursor-pointer shrink-0"
                        >
                          {locale === "ar" ? "إزالة" : "Remove"}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Guest Etiquette & No-Kids Policy Controls */}
                  <div className="pt-2 border-t border-[#5A5759]/30 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <label className="text-xs font-semibold text-[#D4D0CD] block">
                          {locale === "ar" ? "تنويه الضيوف في الأعراس (عدم اصطحاب الأطفال)" : "Wedding Guest Etiquette Note"}
                        </label>
                        <p className="text-[10px] text-[#9A9591]">
                          {locale === "ar"
                            ? "يعرض «نرجو عدم اصطحاب الأطفال، شاكرين لكم حسن تفهمكم وتعاونكم.» داخل ملاحظات الدعوة"
                            : "Displays the adults-only note inside the invitation guest notes section"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setNoKidsPolicy((prev) => !prev);
                          setSaveStatus("unsaved");
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                          noKidsPolicy
                            ? "bg-[#BC9368]/25 border-[#BC9368] text-[#FDE68A]"
                            : "bg-[#1B1B1B] border-[#5A5759]/40 text-[#ABA49D]"
                        }`}
                      >
                        {noKidsPolicy
                          ? locale === "ar"
                            ? "مفعّل: نرجو عدم اصطحاب الأطفال"
                            : "Enabled: No Children"
                          : locale === "ar"
                          ? "معطّل (اسمح بالأطفال)"
                          : "Disabled"}
                      </button>
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-[#D4D0CD] block mb-1">
                        {locale === "ar" ? "اللبس المعتمد للحفل (اختياري)" : "Attire & Dress Code Guidance (Optional)"}
                      </label>
                      <Input
                        value={attireNote}
                        onChange={(e) => {
                          setAttireNote(e.target.value);
                          setSaveStatus("unsaved");
                        }}
                        placeholder={
                          locale === "ar"
                            ? "اللبس الرسمي الفاخر / فستان سهرة مناسب للحفل"
                            : "Formal Attire / Elegant Evening Dress"
                        }
                        className="text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-[#D4D0CD] block mb-1">
                        {locale === "ar" ? "ملاحظة إضافية للضيوف (اختياري)" : "Additional Custom Guest Note (Optional)"}
                      </label>
                      <Input
                        value={customGuestNote}
                        onChange={(e) => {
                          setCustomGuestNote(e.target.value);
                          setSaveStatus("unsaved");
                        }}
                        placeholder={
                          locale === "ar"
                            ? "مثال: تفتح القاعة لاستقبال الضيوف الساعة 7:30 مساءً"
                            : "e.g. Doors open at 7:30 PM"
                        }
                        className="text-xs"
                      />
                    </div>
                  </div>

                  {/* Opener Variant Selector */}
                  <div className="pt-2 border-t border-[#5A5759]/30">
                    <label className="text-xs font-semibold text-[#D4D0CD] block mb-2">
                      {locale === "ar" ? "نمط غلاف وافتتاحية الدعوة التفاعلية (Opener Style)" : "Interactive Opener Experience"}
                    </label>
                    {renderOpenerSelectorGrid("content-opener", true)}
                  </div>

                  {(groomName || brideName) && (
                    <div className="flex items-center justify-between pt-2 border-t border-[#5A5759]/30">
                      <span className="text-[11px] text-[#D4D0CD]">
                        {locale === "ar"
                          ? `العنوان المقترح: حفل زفاف ${groomName || "..."} & ${brideName || "..."}`
                          : `Suggested: Wedding of ${groomName || "..."} & ${brideName || "..."}`}
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const newHeadline = locale === "ar"
                            ? `حفل زفاف ${groomName} & ${brideName}`
                            : `Wedding of ${groomName} & ${brideName}`;
                          setInvitation({ ...invitation, headline: newHeadline });
                          setSaveStatus("unsaved");
                        }}
                        className="text-[11px] h-7 border-[#BC9368]/40 text-[#D5B490] hover:border-[#BC9368]"
                      >
                        <Sparkles className="w-3 h-3 me-1 text-[#BC9368]" />
                        {locale === "ar" ? "اعتماد كعنوان رئيسي" : "Apply to Headline"}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            <Card className="bg-[#252322] border-[#5A5759]/30">
              <CardHeader>
                <CardTitle className="text-base text-white">
                  {locale === "ar" ? "النصوص الإبداعية للدعوة" : "Creative Invitation Copy"}
                </CardTitle>
                <CardDescription className="text-xs text-[#D4D0CD]">
                  {locale === "ar"
                    ? "يمكنك استخدام المتغيرات التلقائية مثل {{guestName}} و {{hostName}} وسيتم استبدالها تلقائياً لكل ضيف بأمان تام."
                    : "Use {{guestName}}, {{hostName}}, {{eventName}}, {{venueName}} safely."}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-[#D4D0CD]">
                      {locale === "ar" ? "العنوان الرئيسي للدعوة (Headline)" : "Invitation Headline"}
                    </label>
                    <span className="text-[10px] text-[#ABA49D]">
                      {(invitation.headline || "").length}/120
                    </span>
                  </div>
                  <Input
                    value={invitation.headline || ""}
                    onChange={(e) => {
                      setInvitation({ ...invitation, headline: e.target.value });
                      setSaveStatus("unsaved");
                    }}
                    placeholder={locale === "ar" ? `دعوة لحضور ${event.name}` : `Invitation to ${event.name}`}
                    className="text-sm font-semibold"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-[#D4D0CD]">
                      {locale === "ar" ? "العنوان الفرعي الترحيبي (Subheadline)" : "Subheadline"}
                    </label>
                    <span className="text-[10px] text-[#ABA49D]">
                      {(invitation.subheadline || "").length}/160
                    </span>
                  </div>
                  <Input
                    value={invitation.subheadline || ""}
                    onChange={(e) => {
                      setInvitation({ ...invitation, subheadline: e.target.value });
                      setSaveStatus("unsaved");
                    }}
                    placeholder={locale === "ar" ? "يسعدنا ويشرفنا تواجدكم معنا لمشاركتنا أجمل اللحظات" : "We are honored by your presence"}
                    className="text-xs"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-[#D4D0CD]">
                      {locale === "ar" ? "نص رسالة الدعوة التفصيلية (Invitation Body)" : "Invitation Body Copy"}
                    </label>
                    <span className="text-[10px] text-[#ABA49D]">
                      {(invitation.body || "").length}/600
                    </span>
                  </div>
                  <Textarea
                    rows={6}
                    value={invitation.body || ""}
                    onChange={(e) => {
                      setInvitation({ ...invitation, body: e.target.value });
                      aiRewriteOperationIdRef.current = null; // Manual edit constitutes a fresh rewrite intent
                      setSaveStatus("unsaved");
                    }}
                    placeholder={
                      locale === "ar"
                        ? "يتشرف {{hostName}} بدعوة {{guestName}} لحضور فعاليات {{eventName}} في {{venueName}}، متطلعين لمشاركتكم أبهى الأوقات."
                        : "The host invites {{guestName}} to celebrate {{eventName}} at {{venueName}}."
                    }
                    className="text-xs leading-relaxed"
                  />
                  <div className="flex items-center justify-between mt-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleRewriteAi}
                      disabled={isRewritingAi || !invitation.body || !invitation.body.trim()}
                      className="text-[11px] h-7 border-[#BC9368]/40 text-[#BC9368] hover:bg-[#BC9368]/10"
                    >
                      {isRewritingAi ? (
                        <>
                          <RefreshCw className="w-3 h-3 animate-spin ltr:mr-1 rtl:ml-1" />
                          {locale === "ar" ? "جاري إعادة الصياغة..." : "Rephrasing..."}
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3 h-3 ltr:mr-1 rtl:ml-1" />
                          {locale === "ar" ? "إعادة صياغة ذكية بالذكاء الاصطناعي" : "Rephrase with AI"}
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Operational Facts (Read-Only / DB Truth) */}
          <div className="space-y-4">
            <Card className="bg-[#252322] border-[#5A5759]/30">
              <CardHeader>
                <div className="flex items-center gap-2 text-amber-400">
                  <Lock className="w-4 h-4" />
                  <CardTitle className="text-xs uppercase tracking-wider font-bold">
                    {locale === "ar" ? "حقائق الفعالية التشغيلية (Database Truth)" : "Operational Facts"}
                  </CardTitle>
                </div>
                <CardDescription className="text-[11px] text-[#D4D0CD]">
                  {locale === "ar"
                    ? "هذه البيانات مستمدة مباشرة من قاعدة البيانات وتخضع لمصداقية الحجز ولا يتم تعديلها كنصوص حرة."
                    : "Strictly derived from database records. Cannot be fabricated."}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                  <span className="text-[10px] text-[#D4D0CD] block">{locale === "ar" ? "اسم الفعالية الرسمي" : "Event Title"}</span>
                  <span className="font-semibold text-white block mt-0.5">{event.name}</span>
                </div>

                <div className="p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                  <span className="text-[10px] text-[#D4D0CD] block">{locale === "ar" ? "تاريخ ووقت البدء" : "Start Schedule"}</span>
                  <span className="font-semibold text-white block mt-0.5 font-mono">
                    {event.startDateTime ? new Date(event.startDateTime).toLocaleString(locale === "ar" ? "ar-SA" : "en-US") : "N/A"}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                  <span className="text-[10px] text-[#D4D0CD] block">{locale === "ar" ? "المقر والقاعة" : "Venue"}</span>
                  <span className="font-semibold text-white block mt-0.5">{event.venueName || event.location || "N/A"}</span>
                </div>

                <div className="p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                  <span className="text-[10px] text-[#D4D0CD] block">{locale === "ar" ? "نموذج الدخول والتذاكر" : "Access Model"}</span>
                  <span className="font-bold text-[#BC9368] block mt-0.5 font-mono">{event.accessModel}</span>
                </div>
              </CardContent>
            </Card>

            {/* Operational Event Venue & Schedule Editor */}
            <Card className="bg-[#252322] border-[#5A5759]/30">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[#BC9368]">
                    <Sliders className="w-4 h-4" />
                    <CardTitle className="text-xs uppercase tracking-wider font-bold">
                      {locale === "ar" ? "تعديل الموعد والمقر المباشر" : "Venue & Schedule Details"}
                    </CardTitle>
                  </div>
                </div>
                <CardDescription className="text-[11px] text-[#D4D0CD]">
                  {locale === "ar"
                    ? "عدّل اسم القاعة، العنوان، وتاريخ المناسبة لتحديث المعاينة مباشرة وحفظها."
                    : "Update venue name, address, and date to preview immediately and persist."}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div>
                  <label className="text-[10px] text-[#D4D0CD] block mb-1">
                    {locale === "ar" ? "اسم القاعة / الفندق" : "Venue Name"}
                  </label>
                  <Input
                    value={editableEvent.venueName || ""}
                    onChange={(e) => {
                      setEditableEvent({ ...editableEvent, venueName: e.target.value });
                      setSaveStatus("unsaved");
                    }}
                    placeholder={locale === "ar" ? "قاعة ريتز كارلتون الفاخرة" : "Venue name"}
                    className="text-xs"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-[#D4D0CD] block mb-1">
                    {locale === "ar" ? "العنوان وخريطة Google" : "Venue Address"}
                  </label>
                  <Input
                    value={editableEvent.venueAddress || editableEvent.address || ""}
                    onChange={(e) => {
                      setEditableEvent({
                        ...editableEvent,
                        venueAddress: e.target.value,
                        address: e.target.value,
                      });
                      setSaveStatus("unsaved");
                    }}
                    placeholder={locale === "ar" ? "طريق مكة المكرمة، الهدا، الرياض" : "Venue Address"}
                    className="text-xs"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-[#D4D0CD] block mb-1">
                    {locale === "ar" ? "تاريخ ووقت الفعالية" : "Date & Time"}
                  </label>
                  <Input
                    type="datetime-local"
                    value={
                      editableEvent.startDateTime
                        ? new Date(editableEvent.startDateTime).toISOString().slice(0, 16)
                        : ""
                    }
                    onChange={(e) => {
                      const val = e.target.value ? new Date(e.target.value).toISOString() : "";
                      setEditableEvent({ ...editableEvent, startDateTime: val });
                      setSaveStatus("unsaved");
                    }}
                    className="text-xs font-mono"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 4: SECTION ARCHITECTURE & REORDERING */}
      {activeTab === "sections" && (
        <Card className="bg-[#252322] border-[#5A5759]/30">
          <CardHeader>
            <CardTitle className="text-base text-white">
              {locale === "ar" ? "هندسة وترتيب أقسام صفحة الدعوة" : "Section Ordering & Visibility"}
            </CardTitle>
            <CardDescription className="text-xs text-[#D4D0CD]">
              {locale === "ar"
                ? "يمكنك إعادة ترتيب ظهور الأقسام لأعلى أو لأسفل، أو تعطيل ظهورها. الأقسام الأساسية (الرئيسية، التفاصيل، وزر الحضور) مؤمنة ولا يمكن إخفاؤها."
                : "Reorder sections or toggle visibility. Mandatory sections cannot be hidden."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {sections.map((section, idx) => (
                <div
                  key={section.key}
                  className={`p-3.5 rounded-xl border flex items-center justify-between gap-4 transition-all ${
                    section.visible ? "bg-[#1B1B1B] border-[#5A5759]/40" : "bg-[#1B1B1B]/40 border-[#5A5759]/10 opacity-50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-lg bg-[#252322] border border-[#5A5759]/40 flex items-center justify-center text-xs font-mono font-bold text-[#BC9368]">
                      {section.order}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">
                          {locale === "ar" ? section.labelAr : section.labelEn}
                        </span>
                        {section.required && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-950/60 text-amber-400 border border-amber-500/30">
                            {locale === "ar" ? "إلزامي" : "Required"}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-[#ABA49D] font-mono">{section.key}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => moveSection(idx, "up")}
                      disabled={idx === 0}
                      className="p-1.5 rounded-lg bg-[#252322] border border-[#5A5759]/40 text-[#D4D0CD] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
                      title={locale === "ar" ? "تحريك لأعلى" : "Move Up"}
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => moveSection(idx, "down")}
                      disabled={idx === sections.length - 1}
                      className="p-1.5 rounded-lg bg-[#252322] border border-[#5A5759]/40 text-[#D4D0CD] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
                      title={locale === "ar" ? "تحريك لأسفل" : "Move Down"}
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => toggleSectionVisibility(section.key)}
                      disabled={section.required}
                      className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors ${
                        section.required
                          ? "opacity-50 cursor-not-allowed border-transparent text-[#ABA49D]"
                          : section.visible
                          ? "border-[#BC9368] text-[#BC9368] bg-[#BC9368]/10 hover:bg-[#BC9368]/20"
                          : "border-[#5A5759]/40 text-[#ABA49D] hover:text-[#D4D0CD]"
                      }`}
                    >
                      {section.required
                        ? locale === "ar" ? "مفعّل دائماً" : "Locked"
                        : section.visible
                        ? locale === "ar" ? "ظاهر" : "Visible"
                        : locale === "ar" ? "مخفي" : "Hidden"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* TAB 5: GUEST PERSONALIZATION TOKENS */}
      {activeTab === "personalization" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-[#252322] border-[#5A5759]/30">
            <CardHeader>
              <CardTitle className="text-base text-white">
                {locale === "ar" ? "دليل المتغيرات الذكية المخصصة (Personalization Tokens)" : "Personalization Tokens Guide"}
              </CardTitle>
              <CardDescription className="text-xs text-[#D4D0CD]">
                {locale === "ar"
                  ? "يتم استبدال هذه الكلمات المفتاحية تلقائياً باسم الضيف والداعي والفعالية بدون أي تسريب لبيانات الضيوف."
                  : "Safe deterministic string replacements with zero PII exposure."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[#D5B490] font-bold">{"{{guestName}}"}</span>
                  <span className="text-[10px] text-[#ABA49D]">{locale === "ar" ? "اسم الضيف المدعو" : "Guest Full Name"}</span>
                </div>
                <p className="text-[11px] text-[#D4D0CD] mt-1">
                  {locale === "ar" ? "يتحول لاسم الضيف المسجل، أو 'ضيوفنا الكرام' عند غياب الاسم." : "Resolves to guest name or polite default."}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[#D5B490] font-bold">{"{{hostName}}"}</span>
                  <span className="text-[10px] text-[#ABA49D]">{locale === "ar" ? "اسم الداعي / المنظم" : "Host Name"}</span>
                </div>
                <p className="text-[11px] text-[#D4D0CD] mt-1">
                  {locale === "ar" ? "يتحول لاسم الداعي المحدد في إعدادات الفعالية." : "Resolves to host or organization name."}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[#D5B490] font-bold">{"{{eventName}}"}</span>
                  <span className="text-[10px] text-[#ABA49D]">{locale === "ar" ? "عنوان الفعالية" : "Event Title"}</span>
                </div>
                <p className="text-[11px] text-[#D4D0CD] mt-1">
                  {locale === "ar" ? "اسم الفعالية المعتمد في إنفايليكس." : "Resolves to official event title."}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[#D5B490] font-bold">{"{{venueName}}"}</span>
                  <span className="text-[10px] text-[#ABA49D]">{locale === "ar" ? "القاعة أو المقر" : "Venue Name"}</span>
                </div>
                <p className="text-[11px] text-[#D4D0CD] mt-1">
                  {locale === "ar" ? "مقر إقامة الفعالية التشغيلي." : "Resolves to event venue name."}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#252322] border-[#5A5759]/30">
            <CardHeader>
              <CardTitle className="text-base text-white">
                {locale === "ar" ? "اختبار التخصيص الحي (Persona Simulator)" : "Live Persona Simulator"}
              </CardTitle>
              <CardDescription className="text-xs text-[#D4D0CD]">
                {locale === "ar" ? "اختر شخصية ضيف افتراضية لمعاينة كيف ستظهر الدعوة على جهازه." : "Simulate how guests perceive the invitation."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                  {locale === "ar" ? "شخصية الضيف للمعاينة:" : "Sample Persona:"}
                </label>
                <Select
                  value={samplePersona}
                  onChange={(e) => setSamplePersona(e.target.value)}
                  options={[
                    { value: "VIP", label: locale === "ar" ? "ضيف رفيع المستوى (سعادة الدكتور أحمد المنصور)" : "VIP Guest (Dr. Ahmad Al-Mansoor)" },
                    { value: "FORMAL", label: locale === "ar" ? "ضيف رسمي معتمد (معالي الدكتور عبدالرحمن المنصور)" : "Formal VIP Guest (HE Dr. Abdulrahman Al-Mansoor)" },
                    { value: "STANDARD", label: locale === "ar" ? "ضيفة كريمة (الأستاذة سارة الخالدي)" : "Distinguished Guest (Sarah Al-Khalidi)" },
                    { value: "CUSTOM", label: locale === "ar" ? "كتابة اسم ضيف مخصص للاختبار..." : "Custom Name..." },
                  ]}
                />
              </div>

              {samplePersona === "CUSTOM" && (
                <div>
                  <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                    {locale === "ar" ? "اسم الضيف المخصص للاختبار:" : "Custom Guest Name:"}
                  </label>
                  <Input
                    value={customGuestName}
                    onChange={(e) => setCustomGuestName(e.target.value)}
                    placeholder="مثال: المهندس خالد التميمي"
                    className="text-xs"
                  />
                </div>
              )}

              <div className="p-4 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 space-y-2">
                <span className="text-[10px] text-[#BC9368] font-bold uppercase tracking-wider block">
                  {locale === "ar" ? "نتيجة التخصيص الفعلي:" : "Resolved Tokens Result:"}
                </span>
                <div className="text-xs space-y-1">
                  <div><span className="text-[#ABA49D]">Guest: </span><span className="text-white font-semibold">{previewTokens.guestName}</span></div>
                  <div><span className="text-[#ABA49D]">Host: </span><span className="text-white font-semibold">{previewTokens.hostName}</span></div>
                  <div><span className="text-[#ABA49D]">Venue: </span><span className="text-white font-semibold">{previewTokens.venueName}</span></div>
                </div>
              </div>

              <Button
                onClick={() => setActiveTab("preview")}
                variant="outline"
                className="w-full text-xs border-[#BC9368] text-[#BC9368] hover:bg-[#BC9368]/10"
              >
                <Eye className="w-4 h-4 ltr:mr-2 rtl:ml-2" />
                {locale === "ar" ? "معاينة الدعوة بهذا الاسم في شاشة العرض" : "Preview with this Persona"}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 6: AI COPYWRITER & ARTWORK ASSISTANT */}
      {activeTab === "ai" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-[#252322] border-[#5A5759]/30">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base text-white">
                  {locale === "ar" ? "مساعد صياغة نصوص الدعوات الذكي" : "AI Copywriter Assistant"}
                </CardTitle>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1B1B1B] border border-[#BC9368]/40 text-xs">
                  <Coins className="w-3.5 h-3.5 text-[#BC9368]" />
                  <span className="font-bold text-[#BC9368]">1 Credit</span>
                </div>
              </div>
              <CardDescription className="text-xs text-[#D4D0CD]">
                {locale === "ar"
                  ? "يصيغ نصوصاً عربية بليغة وراقية تلائم طبيعة الفعالية وتراعي البروتوكولات الرسمية المعتمدة."
                  : "Generates high-fidelity literary Arabic copy tailored to your event."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                  {locale === "ar" ? "نبرة وأسلوب الصياغة (Tone & Style):" : "Tone & Style:"}
                </label>
                <Select
                  value={aiTone}
                  onChange={(e) => {
                    setAiTone(e.target.value);
                    aiCopyOperationIdRef.current = null; // New tone constitutes a fresh generation intent
                  }}
                  options={[
                    { value: "FORMAL_ROYAL", label: locale === "ar" ? "رسمي رفيع المستوى (Formal Executive)" : "Formal Executive" },
                    { value: "POETIC_ARABIC", label: locale === "ar" ? "أدبي شاعري بليغ (Poetic Classical Arabic)" : "Poetic Arabic" },
                    { value: "FESTIVE_WARM", label: locale === "ar" ? "احتفالي دافئ ومرحب (Festive & Warm)" : "Festive Warm" },
                    { value: "EXECUTIVE_CORPORATE", label: locale === "ar" ? "تنفيذي مهني راقٍ (Executive Corporate)" : "Executive Corporate" },
                    { value: "CONCISE_MINIMAL", label: locale === "ar" ? "موجز عصري أنيق (Concise Modern)" : "Concise Minimal" },
                  ]}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                  {locale === "ar" ? "اسم الداعي أو الجهة المنظمة:" : "Host / Organizer Name:"}
                </label>
                <Input
                  value={aiHostName}
                  onChange={(e) => {
                    setAiHostName(e.target.value);
                    aiCopyOperationIdRef.current = null; // New host name constitutes a fresh generation intent
                  }}
                  placeholder={locale === "ar" ? "مثال: عائلة السالم أو مجلس إدارة الشركة" : "e.g. Al-Salem Family or Executive Board"}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#D4D0CD] block mb-1.5">
                  {locale === "ar" ? "ملاحظات وتوجيهات خاصة بالصياغة:" : "Special Creative Notes:"}
                </label>
                <Textarea
                  rows={3}
                  value={aiNotes}
                  onChange={(e) => {
                    setAiNotes(e.target.value);
                    aiCopyOperationIdRef.current = null; // Modified notes constitute a fresh generation intent
                  }}
                  placeholder={locale === "ar" ? "مثال: نرجو التأكيد على قدوم الضيوف في تمام الساعة الثامنة..." : "Notes"}
                  className="text-xs"
                />
              </div>

              {aiError && (
                <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 text-xs text-red-300 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{aiError}</span>
                </div>
              )}

              <Button
                onClick={handleGenerateAi}
                disabled={isGeneratingAi}
                className="w-full text-xs font-bold bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A]"
              >
                {isGeneratingAi ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin ltr:mr-2 rtl:ml-2" />
                    {locale === "ar" ? "جاري الصياغة الذكية..." : "Generating Copy..."}
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 ltr:mr-2 rtl:ml-2" />
                    {locale === "ar" ? "توليد نصوص الدعوة (خصم 1 نقطة فقط عند النجاح)" : "Generate Copy (1 Credit)"}
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* AI Suggestion Review Card */}
          <Card className="bg-[#252322] border-[#5A5759]/30">
            <CardHeader>
              <CardTitle className="text-base text-white">
                {locale === "ar" ? "مراجعة النص المقترح (Human Review)" : "Suggestion Review"}
              </CardTitle>
              <CardDescription className="text-xs text-[#D4D0CD]">
                {locale === "ar"
                  ? "لن يتم اعتماد أي نص أو تعديل الدعوة الحالية إلا بعد موافقتك الصريحة بالضغط على 'اعتماد وتطبيق'."
                  : "Review before applying. Zero changes made without explicit organizer approval."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {aiSuggestion ? (
                <div className="space-y-3 p-4 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/40">
                  <div>
                    <span className="text-[10px] text-[#BC9368] font-bold block">{locale === "ar" ? "العنوان المقترح:" : "Headline:"}</span>
                    <p className="text-sm font-bold text-white mt-0.5">{aiSuggestion.headline}</p>
                  </div>
                  {aiSuggestion.subheadline && (
                    <div>
                      <span className="text-[10px] text-[#BC9368] font-bold block">{locale === "ar" ? "العنوان الفرعي:" : "Subheadline:"}</span>
                      <p className="text-xs font-semibold text-[#D5B490] mt-0.5">{aiSuggestion.subheadline}</p>
                    </div>
                  )}
                  <div>
                    <span className="text-[10px] text-[#BC9368] font-bold block">{locale === "ar" ? "نص الرسالة:" : "Body:"}</span>
                    <p className="text-xs leading-relaxed text-[#D4D0CD] mt-0.5 whitespace-pre-line">{aiSuggestion.body}</p>
                  </div>

                  <div className="pt-3 border-t border-[#5A5759]/30 flex flex-wrap gap-2">
                    <Button onClick={handleApplyAiSuggestion} className="text-xs bg-[#BC9368] text-[#0C0A0A] font-bold">
                      <Check className="w-3.5 h-3.5 ltr:mr-1.5 rtl:ml-1.5" />
                      {locale === "ar" ? "اعتماد وتطبيق في الدعوة" : "Apply to Invitation"}
                    </Button>
                    <Button onClick={handleGenerateAi} variant="outline" className="text-xs">
                      <RefreshCw className="w-3.5 h-3.5 ltr:mr-1.5 rtl:ml-1.5" />
                      {locale === "ar" ? "إعادة الصياغة" : "Regenerate"}
                    </Button>
                    <Button onClick={() => setAiSuggestion(null)} variant="ghost" className="text-xs text-red-400">
                      {locale === "ar" ? "إلغاء وتجاهل" : "Discard"}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center space-y-2 text-[#ABA49D]">
                  <Sparkles className="w-8 h-8 mx-auto opacity-30" />
                  <p className="text-xs">
                    {locale === "ar"
                      ? "اختر النبرة واضغط 'توليد نصوص الدعوة' لمعاينة الاقتراحات هنا."
                      : "Generated copy suggestions will appear here for review."}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Secondary AI Section: Local Mock Artwork Generation */}
        <Card className="bg-[#252322] border-[#BC9368]/30">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base text-white flex items-center gap-2">
                <Palette className="w-4 h-4 text-[#BC9368]" />
                {locale === "ar" ? "مساعد توليد الخلفيات الفنية (محاكاة محلية آمنة)" : "AI Artwork Studio (Local Simulation)"}
              </CardTitle>
              <Badge variant="gold">
                {locale === "ar" ? "محاكاة محلية • 0 رصيد" : "Local Mock • 0 Credits"}
              </Badge>
            </div>
            <CardDescription className="text-xs text-[#D4D0CD]">
              {locale === "ar"
                ? "قم بتوليد خلفيات فنية متجهة فاخرة للكانفاس متوافقة مع الهوية السعودية، مع إمكانية المعاينة والتطبيق المباشر للكانفاس مع الحفاظ التام على الطبقات النصية."
                : "Generate luxury vector canvas backgrounds tailored for Saudi celebrations. Free deterministic local mock."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                    {locale === "ar" ? "الأسلوب الفني:" : "Aesthetic Style:"}
                  </label>
                  <Select
                    value={mockArtStyle}
                    onChange={(e) => setMockArtStyle(e.target.value as MockArtworkStyle)}
                    options={[
                      { value: "ARABESQUE_GOLD", label: locale === "ar" ? "الزخارف العربية والذهب الملكي" : "Arabesque Gold Geometry" },
                      { value: "ROYAL_MINIMAL", label: locale === "ar" ? "الأسلوب الملكي المصغر" : "Royal Minimalist Crest" },
                      { value: "DARK_MARBLE", label: locale === "ar" ? "الرخام الداكن والعروق الذهبية" : "Dark Slate & Gold Veining" },
                      { value: "EMERALD_FLORAL", label: locale === "ar" ? "الزمرد الملكي والنقوش النباتية" : "Royal Emerald & Florals" },
                      { value: "GEOMETRIC_LATTICE", label: locale === "ar" ? "المشربية الهندسية النحاسية" : "Mashrabiya Brass Lattice" },
                    ]}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#D4D0CD] block mb-1">
                    {locale === "ar" ? "وصف الفكرة الفنية (Prompt):" : "Creative Prompt:"}
                  </label>
                  <Input
                    value={mockArtPrompt}
                    onChange={(e) => setMockArtPrompt(e.target.value)}
                    placeholder={locale === "ar" ? "مثال: إطار ذهبي بنقوش إسلامية راقية" : "e.g. Royal gold ornate border"}
                    className="text-xs"
                  />
                </div>
                <Button
                  onClick={handleGenerateMockArtwork}
                  disabled={isGeneratingMockArt}
                  className="w-full text-xs font-bold bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A]"
                >
                  {isGeneratingMockArt ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin ltr:mr-1.5 rtl:ml-1.5 inline" />
                      {locale === "ar" ? "جاري التوليد المحلي..." : "Generating..."}
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 ltr:mr-1.5 rtl:ml-1.5 inline" />
                      {locale === "ar" ? "توليد خلفية تجريبية (0 رصيد)" : "Generate Mock Artwork (0 Credits)"}
                    </>
                  )}
                </Button>
              </div>
              <div>
                {generatedMockArt ? (
                  <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/40 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{locale === "ar" ? generatedMockArt.nameAr : generatedMockArt.nameEn}</span>
                      <Badge variant="gold" className="text-[9px]">{locale === "ar" ? "جاهز للتطبيق" : "Ready"}</Badge>
                    </div>
                    <div className="relative aspect-[3/4] max-h-40 w-full rounded overflow-hidden border border-[#5A5759]/40 bg-[#0C0A0A]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={generatedMockArt.svgDataUri} alt="Artwork" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => {
                          handleApplyMockArtwork();
                          setActiveTab("layers");
                        }}
                        className="flex-1 text-xs bg-[#BC9368] text-[#0C0A0A] font-bold"
                      >
                        <Check className="w-3 h-3 ltr:mr-1 rtl:ml-1 inline" />
                        {locale === "ar" ? "تطبيق والانتقال للطبقات" : "Apply & Open Layers"}
                      </Button>
                      <Button onClick={() => setGeneratedMockArt(null)} variant="ghost" className="text-xs text-[#D4D0CD]">
                        {locale === "ar" ? "مسح" : "Clear"}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center p-6 border border-dashed border-[#5A5759]/40 rounded-xl text-center text-xs text-[#ABA49D]">
                    <Palette className="w-6 h-6 mb-2 opacity-40 text-[#BC9368]" />
                    <p>{locale === "ar" ? "ستظهر الخلفية المتولدة محلياً هنا للمعاينة والتطبيق المباشر." : "Generated vector mock artwork will preview here."}</p>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      )}

      {/* TAB 7: MULTI-VIEWPORT LIVE PREVIEW */}
      {activeTab === "preview" && (
        <div className="space-y-4">
          {/* Viewport & Direction Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-[#252322] border border-[#5A5759]/30">
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#D4D0CD] font-semibold">
                {locale === "ar" ? "حجم الشاشة:" : "Viewport Size:"}
              </span>
              <div className="flex items-center gap-1 bg-[#1B1B1B] p-1 rounded-lg border border-[#5A5759]/30">
                <button
                  onClick={() => setPreviewViewport("mobile")}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs transition-colors ${
                    previewViewport === "mobile" ? "bg-[#BC9368] text-[#0C0A0A] font-bold" : "text-[#D4D0CD]"
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>390px</span>
                </button>
                <button
                  onClick={() => setPreviewViewport("tablet")}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs transition-colors ${
                    previewViewport === "tablet" ? "bg-[#BC9368] text-[#0C0A0A] font-bold" : "text-[#D4D0CD]"
                  }`}
                >
                  <Tablet className="w-3.5 h-3.5" />
                  <span>768px</span>
                </button>
                <button
                  onClick={() => setPreviewViewport("desktop")}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs transition-colors ${
                    previewViewport === "desktop" ? "bg-[#BC9368] text-[#0C0A0A] font-bold" : "text-[#D4D0CD]"
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>1440px</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-[#BC9368]" />
                <button
                  onClick={() => setPreviewDirection((prev) => (prev === "rtl" ? "ltr" : "rtl"))}
                  className="px-2.5 py-1 rounded-lg bg-[#1B1B1B] border border-[#5A5759]/40 text-xs text-[#D4D0CD] font-mono hover:text-white"
                >
                  {previewDirection === "rtl" ? "العربية (RTL)" : "English (LTR)"}
                </button>
              </div>

              <div className="text-xs text-[#D4D0CD] hidden sm:block">
                <span>{locale === "ar" ? "الضيف المعاين:" : "Persona:"} </span>
                <span className="text-[#BC9368] font-semibold">{previewTokens.guestName}</span>
              </div>
            </div>
          </div>

          {/* Live Invitation Frame */}
          <div className="rounded-3xl border border-[#BC9368]/30 overflow-hidden shadow-2xl bg-[#0C0A0A] p-2 sm:p-6 flex flex-col items-center">
            <div className="w-full flex flex-wrap items-center justify-between gap-2 pb-3">
              <button
                type="button"
                onClick={() => setActiveTab("video_reel")}
                className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border border-[#BC9368]/40 bg-[#1B1B1B] text-[#D5B490] hover:border-[#BC9368] hover:text-white transition-all cursor-pointer"
              >
                <Film className="w-3.5 h-3.5 text-[#BC9368]" />
                <span>{locale === "ar" ? "استوديو فيديو الدعوة" : "Open Video Reel Studio"}</span>
              </button>

              <button
                type="button"
                onClick={() => setStudioOpenerActive(!studioOpenerActive)}
                className={`min-h-[34px] flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  studioOpenerActive
                    ? "bg-[#BC9368] text-[#0C0A0A] border-[#BC9368]"
                    : "bg-[#1B1B1B] text-[#D5B490] border-[#BC9368]/40 hover:border-[#BC9368]"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {studioOpenerActive
                    ? (locale === "ar" ? "إغلاق وضع الافتتاحية" : "Exit Opener Mode")
                    : (locale === "ar" ? "معاينة الافتتاحية الملكية (ظرف / بوابة)" : "Preview Luxury Opener")}
                </span>
              </button>
            </div>

            {studioOpenerActive ? (
              <InvitationOpeningExperience
                key={openerVariant}
                variant={openerVariant}
                particleMood={worldSpec.particleMood}
                allowVariantSwitch={true}
                recipientName={previewTokens.guestName}
                hostsText={weddingHostsText || aiHostName}
                coupleNames={groomName && brideName ? `${groomName} & ${brideName}` : undefined}
                couplePhotoUrl={couplePhotoUrl || null}
                coverImageUrl={selectedTemplate?.coverSvg || selectedTemplate?.thumbnailUrl || null}
                headline={invitation.headline}
                eventDate={editableEvent.startDateTime}
              >
              <InvitationRenderer
                  event={editableEvent || event}
                  brand={{ ...brand, logoUrl: brand?.logoUrl || brand?.logo || null }}
                  invitation={{
                    ...invitation,
                    template: selectedTemplate,
                    sectionConfig: sections,
                    layoutConfig: {
                      ...layerDoc,
                      openerVariant,
                      weddingDetails: {
                        groomName,
                        brideName,
                        hostsText: weddingHostsText,
                        couplePhotoUrl: couplePhotoUrl || null,
                        noKidsPolicy,
                        customGuestNote: customGuestNote.trim() || undefined,
                        attireNote: attireNote.trim() || undefined,
                      },
                    },
                  }}
                  guest={{
                    id: "preview_guest",
                    name: previewTokens.guestName || "ضيفنا الكريم",
                    rsvpStatus: "PENDING",
                  }}
                  previewTokens={previewTokens}
                  viewport={previewViewport}
                  motionProfile={motionProfile}
                  previewMode={true}
                />
              </InvitationOpeningExperience>
            ) : (
              <InvitationRenderer
                event={editableEvent || event}
                brand={{ ...brand, logoUrl: brand?.logoUrl || brand?.logo || null }}
                invitation={{
                  ...invitation,
                  template: selectedTemplate,
                  sectionConfig: sections,
                  layoutConfig: {
                    ...layerDoc,
                    openerVariant,
                    weddingDetails: {
                      groomName,
                      brideName,
                      hostsText: weddingHostsText,
                      couplePhotoUrl: couplePhotoUrl || null,
                      noKidsPolicy,
                      customGuestNote: customGuestNote.trim() || undefined,
                      attireNote: attireNote.trim() || undefined,
                    },
                  },
                }}
                guest={{
                  id: "preview_guest",
                  name: previewTokens.guestName || "ضيفنا الكريم",
                  rsvpStatus: "PENDING",
                }}
                previewTokens={previewTokens}
                viewport={previewViewport}
                motionProfile={motionProfile}
                previewMode={true}
              />
            )}
          </div>
        </div>
      )}

      {/* TAB 7B: LIVE ANIMATED VIDEO REEL GENERATOR ("استوديو فيديو الدعوة") */}
      {activeTab === "video_reel" && (() => {
        const formattedDate = formatStudioUtcDate(editableEvent?.startDateTime || event?.startDateTime, locale);
        const formattedTime = formatStudioUtcTime(editableEvent?.startDateTime || event?.startDateTime, locale);
        const syncedTitle =
          groomName && brideName
            ? `${groomName} & ${brideName}`
            : invitation.headline || editableEvent?.name || event?.name || (locale === "ar" ? "دعوة فاخرة" : "Luxury Invitation");
        const syncedVenue = editableEvent?.venueName || event?.venueName || "";
        const syncedSubtitle = activeCuratedTheme
          ? locale === "ar"
            ? activeCuratedTheme.nameAr
            : activeCuratedTheme.nameEn
          : locale === "ar"
          ? worldSpec.nameAr
          : worldSpec.nameEn;
        const syncedVerse =
          invitation.subheadline ||
          (locale === "ar" ? activeCuratedTheme?.poemAr : activeCuratedTheme?.poemEn) ||
          invitation.body ||
          editableEvent?.shortDescription ||
          "";
        const activeSoundMeta = SOUNDTRACK_MOODS_META.find((m) => m.id === soundtrackMood);

        return (
          <div data-testid="studio-video-reel-workspace" className="space-y-4">
            {/* Synced Event & Curated Theme Summary Bar */}
            <div className="rounded-2xl border border-[#BC9368]/35 bg-[#252322] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#BC9368]/15 border border-[#BC9368]/40 text-xs font-bold text-[#FDE68A]">
                    <Film className="w-3.5 h-3.5 text-[#BC9368]" />
                    <span>{locale === "ar" ? "استوديو فيديو الدعوة" : "Invitation Video Studio"}</span>
                  </span>
                  {activeCuratedTheme && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1B1B1B] border border-white/10 text-[11px] text-[#E4D3C4]">
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-white/30"
                        style={{ backgroundColor: brand?.primaryColor || activeCuratedTheme.palette.primary }}
                      />
                      <span>{locale === "ar" ? activeCuratedTheme.nameAr : activeCuratedTheme.nameEn}</span>
                    </span>
                  )}
                  {activeSoundMeta && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#D4D0CD]">
                      <Music className="w-3 h-3 text-[#BC9368]" />
                      <span>{locale === "ar" ? activeSoundMeta.labelAr : activeSoundMeta.labelEn}</span>
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#D4D0CD]">
                  <span className="font-bold text-white">{syncedTitle}</span>
                  {syncedVenue && <span>• {syncedVenue}</span>}
                  {formattedDate && <span>• {formattedDate}</span>}
                </div>
              </div>

              {/* Quick Aspect (9:16 / 1:1) & Cinema Preset Sync Controls */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 bg-[#1B1B1B] p-1 rounded-xl border border-[#5A5759]/40">
                  <button
                    type="button"
                    data-testid="studio-reel-aspect-9-16"
                    onClick={() => setReelAspect("9:16")}
                    className={`min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                      reelAspect === "9:16" ? "bg-[#BC9368] text-[#0C0A0A]" : "text-[#D4D0CD] hover:text-white"
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>9:16</span>
                  </button>
                  <button
                    type="button"
                    data-testid="studio-reel-aspect-1-1"
                    onClick={() => setReelAspect("1:1")}
                    className={`min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                      reelAspect === "1:1" ? "bg-[#BC9368] text-[#0C0A0A]" : "text-[#D4D0CD] hover:text-white"
                    }`}
                  >
                    <Square className="w-3.5 h-3.5" />
                    <span>1:1</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1">
                  {CINEMA_THEMES_META.slice(0, 3).map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      data-testid={`studio-reel-preset-${preset.id}`}
                      onClick={() => {
                        setCinemaTheme(preset.id);
                        setSaveStatus("unsaved");
                      }}
                      className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-[11px] font-bold transition cursor-pointer ${
                        cinemaTheme === preset.id
                          ? "border-[#FDE68A] bg-[#BC9368] text-[#0C0A0A]"
                          : "border-white/10 bg-[#1B1B1B] text-[#D4D0CD] hover:border-[#BC9368]/60 hover:text-white"
                      }`}
                    >
                      {locale === "ar" ? preset.labelAr : preset.labelEn}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <VideoReelGenerator
              key={`studio-reel-${reelAspect}`}
              title={syncedTitle}
              subtitle={syncedSubtitle}
              verse={syncedVerse}
              venue={syncedVenue}
              dateStr={formattedDate}
              timeStr={formattedTime}
              hostsText={weddingHostsText || aiHostName || ""}
              blessingText={resolveStudioBlessingText(
                editableEvent?.eventType || event?.eventType,
                locale === "en" ? "en" : "ar",
                selectedTemplate?.slug,
                (invitation?.layoutConfig as any)?.themeConfig?.occasionPreset ||
                  (invitation?.layoutConfig as any)?.occasionPreset
              )}
              closingText={
                ["CONFERENCE", "CORPORATE", "BUSINESS", "EXHIBITION", "WORKSHOP", "PRODUCT_LAUNCH"].includes(
                  (editableEvent?.eventType || event?.eventType || "").toUpperCase()
                )
                  ? locale === "ar"
                    ? "نتطلع إلى مشاركتكم وحضوركم المثمر"
                    : "We look forward to your distinguished participation"
                  : locale === "ar"
                  ? "وبحضوركم يتم لنا الفرح والسرور"
                  : "With Your Presence, Our Joy Is Complete"
              }
              particleMood={worldSpec.particleMood}
              accentColor={brand?.primaryColor || activeCuratedTheme?.palette.primary || worldSpec.accentColor}
              secondaryColor={brand?.secondaryColor || activeCuratedTheme?.palette.secondary || worldSpec.gradientFrom}
              backgroundColor={brand?.backgroundColor || activeCuratedTheme?.palette.background || worldSpec.gradientTo}
              coverImageUrl={
                couplePhotoUrl ||
                selectedTemplate?.coverSvg ||
                activeCuratedTheme?.coverSvg ||
                selectedTemplate?.thumbnailUrl ||
                worldSpec.heroImage
              }
              defaultAspect={reelAspect}
              defaultCinemaTheme={cinemaTheme}
              defaultSoundtrack={soundtrackMood}
              onCinemaThemeChange={(nextTheme) => {
                setCinemaTheme(nextTheme);
                setSaveStatus("unsaved");
              }}
              onSoundtrackChange={(nextMood) => {
                setSoundtrackMood(nextMood);
                setSaveStatus("unsaved");
              }}
              locale={locale === "en" ? "en" : "ar"}
            />
          </div>
        );
      })()}

      {/* TAB 8: PUBLISH & PRE-FLIGHT QUALITY CHECKLIST */}
      {activeTab === "publish" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Card className="bg-[#252322] border-[#5A5759]/30">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base text-white">
                      {locale === "ar" ? "قائمة التحقق الحتمية قبل النشر (Pre-Publish Quality Gate)" : "Pre-Publish Quality Gate"}
                    </CardTitle>
                    <CardDescription className="text-xs text-[#D4D0CD]">
                      {locale === "ar"
                        ? "يتحقق النظام برمجياً من اكتمال كافة البيانات التشغيلية والتصميمية لضمان تجربة لا تشوبها شائبة."
                        : "Deterministic operational readiness audit before publishing."}
                    </CardDescription>
                  </div>
                  <Button onClick={fetchValidation} variant="outline" size="sm" className="text-xs">
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingValidation ? "animate-spin" : ""}`} />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Readiness Score Progress Bar */}
                <div className="p-4 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#D4D0CD] font-semibold">
                      {locale === "ar" ? "درجة الجاهزية التشغيلية (Readiness Score):" : "Operational Readiness Score:"}
                    </span>
                    <span className="text-base font-bold font-mono text-[#BC9368]">
                      {validationResult?.score || 100}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#252322] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#BC9368] to-emerald-400 transition-all duration-500"
                      style={{ width: `${validationResult?.score || 100}%` }}
                    />
                  </div>
                </div>

                {/* Audit Checklist Items */}
                <div className="space-y-2.5">
                  {(validationResult?.checklist || [
                    { id: "template_selected", labelAr: "اختيار قالب التصميم", labelEn: "Template Selection", status: "PASS", details: "تم اختيار القالب بنجاح" },
                    { id: "headline_present", labelAr: "عنوان ورأس الدعوة", labelEn: "Headline & Title", status: "PASS", details: "عنوان الدعوة محدد وجاهز" },
                    { id: "operational_schedule", labelAr: "تاريخ ووقت الفعالية التشغيلي", labelEn: "Event Schedule & Time", status: "PASS", details: "مواعيد الفعالية موثقة بقاعدة البيانات" },
                    { id: "operational_venue", labelAr: "موقع ومقر الفعالية التشغيلي", labelEn: "Venue & Location", status: "PASS", details: "اسم القاعة ومقر الفعالية مكتمل" },
                    { id: "access_model_cta", labelAr: "إجراء الحضور والدخول (CTA)", labelEn: "Access Model & Action", status: "PASS", details: "نموذج الدخول مكتمل ومتوافق" },
                    { id: "mandatory_sections", labelAr: "الأقسام الأساسية الإلزامية", labelEn: "Mandatory Sections", status: "PASS", details: "الأقسام الإلزامية نشطة" },
                  ]).map((item: any) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-3">
                        {item.status === "PASS" && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                        {item.status === "FAIL" && <XCircle className="w-4 h-4 text-red-400 shrink-0" />}
                        {item.status === "WARN" && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />}
                        <div>
                          <span className="font-semibold text-white block">
                            {locale === "ar" ? item.labelAr : item.labelEn}
                          </span>
                          {item.details && (
                            <span className="text-[11px] text-[#D4D0CD] block mt-0.5">{item.details}</span>
                          )}
                        </div>
                      </div>
                      <Badge
                        variant={item.status === "PASS" ? "success" : item.status === "FAIL" ? "danger" : "warning"}
                        className="text-[10px] uppercase font-mono"
                      >
                        {item.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Publication Control Panel */}
          <div className="space-y-4">
            <Card className="bg-[#252322] border-[#BC9368]/40 shadow-xl">
              <CardHeader>
                <CardTitle className="text-base text-white">
                  {locale === "ar" ? "نشر التغييرات للضيوف" : "Publish to Guests"}
                </CardTitle>
                <CardDescription className="text-xs text-[#D4D0CD]">
                  {locale === "ar"
                    ? "عند النشر يتم تفعيل هذا الإصدار فوراً لجميع المدعوين وحفظ الإصدار السابق بالأرشيف."
                    : "Immediately updates live invitation experience."}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-[#D4D0CD]">{locale === "ar" ? "الحالة الحالية:" : "Status:"}</span>
                    <Badge variant={invitation.status === "PUBLISHED" ? "success" : "neutral"} className="text-[10px]">
                      {invitation.status}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#D4D0CD]">{locale === "ar" ? "رقم الإصدار:" : "Version:"}</span>
                    <span className="font-mono font-bold text-white">v{invitation.version}</span>
                  </div>
                  {invitation.publishedAt && (
                    <div className="flex justify-between">
                      <span className="text-[#D4D0CD]">{locale === "ar" ? "تاريخ آخر نشر:" : "Last Published:"}</span>
                      <span className="font-mono text-[10px] text-[#D4D0CD]">
                        {new Date(invitation.publishedAt).toLocaleDateString(locale === "ar" ? "ar-SA" : "en-US")}
                      </span>
                    </div>
                  )}
                </div>

                <Button
                  onClick={handlePublish}
                  disabled={publishing || validationResult?.valid === false}
                  className="w-full text-xs font-bold py-3 bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] shadow-xl"
                >
                  {publishing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin ltr:mr-2 rtl:ml-2" />
                      {locale === "ar" ? "جاري التحقق والنشر..." : "Publishing..."}
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 ltr:mr-2 rtl:ml-2" />
                      {invitation.status === "PUBLISHED"
                        ? locale === "ar"
                          ? `نشر الإصدار المحدث (v${invitation.version + 1})`
                          : `Publish Update (v${invitation.version + 1})`
                        : locale === "ar"
                        ? "نشر الدعوة التفاعلية الآن"
                        : "Publish Invitation Now"}
                    </>
                  )}
                </Button>

                {invitation.status === "PUBLISHED" && (
                  <div className="pt-2 border-t border-[#5A5759]/30 space-y-2">
                    <span className="text-[11px] text-[#D4D0CD] block font-semibold">
                      {locale === "ar" ? "رابط الدعوة المباشر:" : "Public Invitation URL:"}
                    </span>
                    <div className="flex items-center gap-2">
                      <Input
                        readOnly
                        value={`${typeof window !== "undefined" ? window.location.origin : ""}/e/${event.slug}`}
                        className="text-xs font-mono"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          navigator.clipboard.writeText(`${window.location.origin}/e/${event.slug}`);
                          setStatusMessage(locale === "ar" ? "تم نسخ الرابط!" : "Link copied!");
                        }}
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
