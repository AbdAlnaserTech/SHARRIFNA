"use client";

import React, { useEffect, useState, useRef, useCallback, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useDirection } from "@/providers/DirectionProvider";
import { Navigation } from "@/components/Navigation";
import {
  Button,
  Input,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Badge,
} from "@sharrifna/ui";
import {
  Check,
  Loader2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Shield,
  Users,
  Calendar,
  Palette,
  Send,
  Plus,
  Trash2,
  Eye,
  Heart,
  Award,
  Layers,
  Flame,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  LogIn,
  Baby,
  Building2,
  Palmtree,
  Film,
  Clapperboard,
  Theater,
  Info,
  Upload,
  Image as ImageIcon,
  X,
  PartyPopper,
  Star,
  Undo2,
  Redo2,
  RotateCcw,
} from "lucide-react";
import {
  getSectorProfileByEventType,
  SECTOR_PROFILES,
  EVENT_TYPE_TO_SECTOR,
  SectorProfileId,
} from "@sharrifna/shared";

interface ValidationErrorItem {
  field: string;
  labelAr: string;
  labelEn: string;
  stepId: number;
  stepTitleAr: string;
  stepTitleEn: string;
  messageAr: string;
  messageEn: string;
}

const BRAND_LUXURY_SWATCHES = [
  { id: "royal-gold", nameAr: "ذهب ملكي", nameEn: "Royal Gold", primary: "#D4AF37", accent: "#FDE68A", secondary: "#1F1A14" },
  { id: "executive-teal", nameAr: "زمرد تنفيذي", nameEn: "Executive Teal", primary: "#0F766E", accent: "#5EEAD4", secondary: "#0F2422" },
  { id: "sovereign-blue", nameAr: "أزرق سيادي", nameEn: "Sovereign Blue", primary: "#1D4ED8", accent: "#93C5FD", secondary: "#101B38" },
  { id: "najd-terracotta", nameAr: "طين نجد التراثي", nameEn: "Najd Heritage", primary: "#7C2D12", accent: "#FDBA74", secondary: "#27140D" },
  { id: "champagne-gold", nameAr: "شامبانيا فاخر", nameEn: "Champagne Gold", primary: "#BC9368", accent: "#D5B490", secondary: "#252322" },
  { id: "imperial-plum", nameAr: "أرجواني احتفالي", nameEn: "Imperial Plum", primary: "#6D28D9", accent: "#DDD6FE", secondary: "#1E1530" },
] as const;

function resolveOccasionPresetFromParams(
  eventTypeParam?: string | null,
  categoryParam?: string | null,
  templateIdParam?: string | null
): string | null {
  const combined = `${eventTypeParam || ""} ${categoryParam || ""} ${templateIdParam || ""}`.toUpperCase();
  if (combined.includes("EID")) return "EID";
  if (combined.includes("KIDS")) return "KIDS";
  if (combined.includes("CONFERENCE") || combined.includes("EXECUTIVE-SUMMIT") || combined.includes("BUSINESS")) return "CONFERENCE";
  return null;
}

function resolveEventTypeFromParams(eventTypeParam?: string | null, categoryParam?: string | null): string {
  const raw = (eventTypeParam || categoryParam || "").toUpperCase().trim();
  if (!raw) return "WEDDING";

  const validEventTypes = [
    "WEDDING", "ENGAGEMENT", "BIRTHDAY", "GRADUATION", "PRIVATE", "NEWBORN",
    "CORPORATE", "PRODUCT_LAUNCH", "WORKSHOP", "CONFERENCE", "EXHIBITION",
    "TOURISM", "HOSPITALITY", "FESTIVAL", "ENTERTAINMENT", "CINEMA", "THEATRE",
    "PERFORMING_ARTS", "OTHER"
  ];
  if (validEventTypes.includes(raw)) {
    return raw;
  }

  if (raw === "EID" || raw === "EID_CELEBRATION" || raw === "CELEBRATION" || raw === "CELEBRATIONS") return "PRIVATE";
  if (raw === "KIDS" || raw === "KIDS_PARTY") return "BIRTHDAY";
  if (raw === "GRADUATION" || raw === "GRADUATIONS") return "GRADUATION";
  if (raw === "WEDDING" || raw === "WEDDINGS") return "WEDDING";
  if (raw === "NEWBORN" || raw === "NEWBORNS" || raw === "BABY") return "NEWBORN";
  if (raw === "CORPORATE" || raw === "BUSINESS") return "CORPORATE";
  if (raw === "CONFERENCE" || raw === "CONFERENCES" || raw === "SUMMIT") return "CONFERENCE";
  if (raw === "EXHIBITION" || raw === "EXHIBITIONS") return "EXHIBITION";

  return "PRIVATE";
}

function getInitialEventMetadata(
  eventType: string,
  templateId?: string | null,
  locale: "ar" | "en" = "ar",
  occasionPreset?: string | null
) {
  const presetUpper = (occasionPreset || "").toUpperCase();
  const tplUpper = (templateId || "").toUpperCase();

  if (presetUpper === "EID" || tplUpper.includes("EID")) {
    return {
      name: locale === "ar" ? "احتفال ومعايدة العيد المبارك" : "Blessed Eid Celebration",
      shortDescription:
        locale === "ar"
          ? "تقبل الله منا ومنكم صالح الأعمال — عيدكم مبارك وعساكم من عواده"
          : "Eid Mubarak — Wishing you joy, warmth, and blessed gatherings",
      description:
        locale === "ar"
          ? "يسرنا دعوتكم لحضور أمسية العيد المبارك ومشاركتنا الفرحة والضيافة الأصيلة في أجواء احتفالية مبهجة"
          : "Join our family and guests for a joyful Eid celebration filled with hospitality and warmth.",
      venueName: locale === "ar" ? "قاعة ليالي العيد والضيافة" : "Royal Eid Reception Hall",
      instructions: locale === "ar" ? "يرجى إبراز بطاقة الدخول الرقمية عند الاستقبال" : "Please present your digital pass at reception",
      schedules: [
        { id: "1", title: locale === "ar" ? "استقبال المهنئين والقهوة السعودية" : "Eid Greetings & Coffee", time: "06:30 م", description: locale === "ar" ? "تقديم القهوة والحلويات التقليدية" : "Traditional sweets and Saudi coffee" },
        { id: "2", title: locale === "ar" ? "فعاليات العيد والعيديات" : "Festive Activities & Gifts", time: "08:00 م", description: locale === "ar" ? "فقرات ترفيهية وتوزيع الهدايا" : "Celebration moments" },
        { id: "3", title: locale === "ar" ? "مأدبة عشاء العيد" : "Eid Feast Dinner", time: "09:30 م", description: locale === "ar" ? "عشاء احتفالي فاخر" : "Festive banquet" },
      ],
    };
  }

  if (presetUpper === "KIDS" || tplUpper.includes("KIDS")) {
    return {
      name: locale === "ar" ? "حفل أطفال وبهجة عيد الميلاد" : "Kids Joyful Celebration Party",
      shortDescription:
        locale === "ar"
          ? "تمنياتنا لكم بأيامٍ سعيدةٍ تفيض بالبهجة والضحكات والبركة"
          : "Join us for balloons, laughter, games, and unforgettable kids joy",
      description:
        locale === "ar"
          ? "أهلاً بأحبائنا الصغار وعائلاتهم الكرام في حفل مبهج يزدان بالبالونات والألعاب والعروض الترفيهية"
          : "A cheerful celebration crafted for children and families with balloons, games, and sweet treats.",
      venueName: locale === "ar" ? "حديقة وبهجة الألعاب" : "Wonderland Kids Hall",
      instructions: locale === "ar" ? "الدعوة مخصصة للأطفال والعائلات الكرام" : "Family and kids friendly venue",
      schedules: [
        { id: "1", title: locale === "ar" ? "استقبال الأبطال الصغار" : "Little Guests Arrival", time: "04:30 م", description: locale === "ar" ? "توزيع البالونات والتيجان" : "Balloons & welcome treats" },
        { id: "2", title: locale === "ar" ? "الألعاب والعروض التفاعلية" : "Games & Interactive Show", time: "05:30 م", description: locale === "ar" ? "مسابقات وهدايا ممتعة" : "Fun games and prizes" },
        { id: "3", title: locale === "ar" ? "تقطيع الكيك والضيافة" : "Cake Cutting & Treats", time: "07:00 م", description: locale === "ar" ? "لحظة التهنئة والتصوير" : "Cake celebration" },
      ],
    };
  }

  switch (eventType) {
    case "BIRTHDAY":
      return {
        name: locale === "ar" ? "احتفالية يوم الميلاد السعيد" : "Joyful Birthday Celebration",
        shortDescription: locale === "ar" ? "يسرنا دعوتكم لمشاركتنا أجمل اللحظات والذكريات السعيدة" : "Delighted to invite you to celebrate a joyful milestone",
        description: locale === "ar" ? "أمسية احتفالية دافئة تجمع الأهل والأصدقاء في أجواء من البهجة والسرور" : "A joyful evening celebrating life's brightest moments with family and friends.",
        venueName: locale === "ar" ? "صالة الاحتفالات المبهجة" : "Celebration Lounge",
        instructions: locale === "ar" ? "يسعدنا حضوركم بالوقت المحدد ومشاركتنا الفرحة" : "We look forward to celebrating with you",
        schedules: [
          { id: "1", title: locale === "ar" ? "استقبال الضيوف والضيافة" : "Guest Welcome", time: "07:00 م", description: locale === "ar" ? "مشروبات ترحيبية" : "Welcome refreshments" },
          { id: "2", title: locale === "ar" ? "الاحتفال وتقطيع الكيك" : "Celebration & Cake", time: "08:30 م", description: locale === "ar" ? "لحظات التهنئة والصور" : "Milestone toast" },
        ],
      };
    case "GRADUATION":
      return {
        name: locale === "ar" ? "حفل تخرج وتتويج مسيرة النجاح" : "Class Graduation Ceremony",
        shortDescription: locale === "ar" ? "نتشرف بدعوتكم لحضور حفل التخرج ومشاركتنا فرحة النجاح" : "Cordially inviting you to celebrate the graduation ceremony",
        description: locale === "ar" ? "يسرنا دعوتكم لمشاركتنا فرحة التخرج وتتويج مسيرة الجهد والاجتهاد في قاعة الاحتفالات الكبرى" : "Join us in celebrating this milestone academic achievement with honor.",
        venueName: locale === "ar" ? "مركز الملك فهد للمؤتمرات والاحتفالات" : "King Fahd Conference Center",
        instructions: locale === "ar" ? "يرجى إبراز بطاقة الدخول الرقمية عند بوابات القاعة" : "Please show your digital entry pass at the main gate",
        schedules: [
          { id: "1", title: locale === "ar" ? "استقبال الخريجين والضيوف" : "Guest & Graduate Reception", time: "06:00 م", description: locale === "ar" ? "الترحيب وتسليم مسارات التتويج" : "Welcome refreshments" },
          { id: "2", title: locale === "ar" ? "مسيرة الخريجين الرسمية" : "Graduation Procession", time: "07:30 م", description: locale === "ar" ? "بدء المراسم وتكريم المتفوقين" : "Ceremonial march" },
          { id: "3", title: locale === "ar" ? "التقاط الصور التذكارية ومأدبة العشاء" : "Commemorative Photos & Dinner", time: "09:00 م", description: locale === "ar" ? "بوفيه العشاء المفتوح" : "Dinner buffet" },
        ],
      };
    case "PRIVATE":
      return {
        name: locale === "ar" ? "حفل واحتفاء خاص" : "Private Celebration Gathering",
        shortDescription: locale === "ar" ? "يسرنا دعوتكم لحضور أمسيتنا الاحتفالية ومشاركتنا أبهى اللحظات" : "Delighted to invite you to our private celebratory evening",
        description: locale === "ar" ? "أهلاً وسهلاً بكم في ليلة تجمع الأهل والأصدقاء للاحتفاء بلحظات استثنائية وأجواء راقية" : "An exclusive gathering honoring joyous milestones in luxury.",
        venueName: locale === "ar" ? "قاعة المراسيم الخاصة" : "Private Ceremonial Hall",
        instructions: locale === "ar" ? "الدعوة خاصة ومخصصة لحامل البطاقة" : "Invitation is personal and non-transferable",
        schedules: [
          { id: "1", title: locale === "ar" ? "استقبال الضيوف والقهوة الترحيبية" : "Welcome & Coffee", time: "07:00 م", description: locale === "ar" ? "تقديم القهوة السعودية والبخور" : "Saudi coffee and oud" },
          { id: "2", title: locale === "ar" ? "فقرات الأمسية الاحتفالية" : "Celebration Highlights", time: "08:30 م", description: locale === "ar" ? "عروض حية وأجواء احتفالية" : "Live soothing music" },
          { id: "3", title: locale === "ar" ? "مأدبة العشاء" : "Gourmet Dinner", time: "10:00 م", description: locale === "ar" ? "عشاء فاخر في أجواء متميزة" : "Fine dining banquet" },
        ],
      };
    case "NEWBORN":
      return {
        name: locale === "ar" ? "استقبال وبشارة مولود" : "Newborn Welcome Reception",
        shortDescription: locale === "ar" ? "نتشرف بدعوتكم لمشاركتنا بهجة قدوم مولودنا الغالي" : "Celebrating the blessed arrival of our newborn",
        description: locale === "ar" ? "بارك الله لنا في الموهوب ورزقنا بره، يسرنا دعوتكم لمشاركتنا استقبال المولود ومشاركتنا فرحة العائلة" : "With joyous hearts, we invite you to welcome our newest blessing.",
        venueName: locale === "ar" ? "صالة الضيافة الفاخرة" : "Luxury Hospitality Lounge",
        instructions: locale === "ar" ? "الدعوة خاصة بالعائلات والمدعوين الكرام" : "Private family invitation",
        schedules: [
          { id: "1", title: locale === "ar" ? "استقبال المهنئين والضيافة" : "Guest Reception", time: "05:00 م", description: locale === "ar" ? "تقديم الحلويات والمشروبات الترحيبية" : "Welcome delicacies" },
          { id: "2", title: locale === "ar" ? "مباركة المولود ومشاركة الفرحة" : "Celebration & Blessings", time: "06:30 م", description: locale === "ar" ? "لحظات العائلة والتقاط الصور" : "Family moments" },
        ],
      };
    case "CORPORATE":
    case "CONFERENCE":
    case "EXHIBITION":
      return {
        name: locale === "ar" ? "القمة السنوية للتميز المؤسسي والابتكار" : "Annual Corporate Excellence Summit",
        shortDescription: locale === "ar" ? "دعوة رسمية لحضور أعمال القمة ولقاء رواد الأعمال" : "Official invitation to the leadership summit and networking session",
        description: locale === "ar" ? "تجمع نخبوي لكبرى الشركات وصناع القرار لمناقشة أحدث الابتكارات وفرص الشراكة الاستراتيجية" : "An elite convergence of industry leaders and innovators shaping the future.",
        venueName: locale === "ar" ? "مركز الملك عبدالله المالي (KAFD)" : "KAFD Conference Auditorium",
        instructions: locale === "ar" ? "يرجى إبراز الشارة الرقمية أو رمز QR عند كاونتر الاستقبال" : "Please present your badge or QR pass at the registration desk",
        schedules: [
          { id: "1", title: locale === "ar" ? "التسجيل واستلام الشارات" : "Registration & Badging", time: "09:00 ص", description: locale === "ar" ? "القهوة الصباحية واستكمال الحضور" : "Morning coffee & networking" },
          { id: "2", title: locale === "ar" ? "الجلسة الافتتاحية وكلمات الرؤساء" : "Keynote Address", time: "10:00 ص", description: locale === "ar" ? "استعراض الإستراتيجيات والرؤية المستقبلية" : "Strategic foresight sessions" },
          { id: "3", title: locale === "ar" ? "غداء العمل والتواصل المهني" : "Executive Networking Lunch", time: "01:00 م", description: locale === "ar" ? "لقاءات ثنائية وشراكات أعمال" : "B2B networking" },
        ],
      };
    case "WEDDING":
    case "ENGAGEMENT":
    default:
      return {
        name: locale === "ar" ? "حفل زفاف فاخر" : "Luxury Wedding Celebration",
        shortDescription: locale === "ar" ? "نتشرف بدعوتكم لحضور حفل الزفاف ومشاركتنا فرحتنا" : "Honored to invite you to celebrate our wedding day",
        description: locale === "ar" ? "يسرنا دعوتكم لمشاركتنا فرحة العمر في قاعة الخزامى الفاخرة بالرياض" : "Join us in celebrating an unforgettable evening of love and unity.",
        venueName: locale === "ar" ? "قاعة الخزامى الكبرى" : "Al-Khozama Grand Ballroom",
        instructions: locale === "ar" ? "يرجى إبراز بطاقة الدخول عند البوابة الرئيسية" : "Please present your digital invitation at the main gate",
        schedules: [
          { id: "1", title: locale === "ar" ? "استقبال الضيوف والترحيب" : "Guest Reception", time: "08:00 م", description: locale === "ar" ? "تقديم القهوة السعودية والبخور" : "Saudi coffee and oud" },
          { id: "2", title: locale === "ar" ? "مراسم الزفة والاحتفال" : "Wedding Procession", time: "10:30 م", description: locale === "ar" ? "دخول العروسين والعرضة" : "Grand entrance" },
          { id: "3", title: locale === "ar" ? "مأدبة العشاء الفاخرة" : "Gourmet Banquet", time: "11:30 م", description: locale === "ar" ? "بوفيه العشاء المفتوح" : "Dinner buffet" },
        ],
      };
  }
}

function WizardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const existingEventId = searchParams.get("id");
  const categoryParam = searchParams.get("category");
  const templateIdParam = searchParams.get("templateId") || searchParams.get("template");
  const eventTypeParam = searchParams.get("eventType");
  const titleParam = searchParams.get("title");
  const venueParam = searchParams.get("venue");
  const colorParam = searchParams.get("brandPrimaryColor") || searchParams.get("color");
  const accentColorParam = searchParams.get("brandAccentColor") || searchParams.get("accentColor");
  const secondaryColorParam = searchParams.get("secondaryColor");
  const logoParam =
    searchParams.get("brandLogoUrl") ||
    searchParams.get("brandLogo") ||
    searchParams.get("logo");
  const verseParam = searchParams.get("verse");
  const openerParam = searchParams.get("opener");
  const fontParam = searchParams.get("font");
  const musicParam = searchParams.get("music");
  const dateParam = searchParams.get("date");
  const hostsParam = searchParams.get("hosts");
  const planParam = searchParams.get("plan");
  const purchasedParam = searchParams.get("purchased");

  const { locale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;
  const BackArrowIcon = direction === "rtl" ? ArrowRight : ArrowLeft;

  const [currentStep, setCurrentStep] = useState(1);
  const [eventId, setEventId] = useState<string | null>(existingEventId);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [serverBillingInfo, setServerBillingInfo] = useState<{
    loaded: boolean;
    activePlanCode?: string | null;
    isSubscriptionActive?: boolean;
    hasPremiumTemplates?: boolean;
  }>({ loaded: false });
  const [publishSuccess, setPublishSuccess] = useState(false);
  const [authRequired, setAuthRequired] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved" | "saving" | "error">("idle");
  const [publishError, setPublishError] = useState<string | null>(null);
  const [validationIssues, setValidationIssues] = useState<ValidationErrorItem[]>([]);
  const [brandLogoError, setBrandLogoError] = useState<string | null>(null);
  const [brandKitImporting, setBrandKitImporting] = useState(false);
  const [brandKitImportedLabel, setBrandKitImportedLabel] = useState<string | null>(null);

  // Resolve initial event type & metadata
  const resolvedInitialType = resolveEventTypeFromParams(eventTypeParam, categoryParam);
  const resolvedInitialPreset = resolveOccasionPresetFromParams(eventTypeParam, categoryParam, templateIdParam);
  const initialMeta = getInitialEventMetadata(resolvedInitialType, templateIdParam, locale, resolvedInitialPreset);

  // Form State
  const [formData, setFormData] = useState({
    name: titleParam?.trim() || initialMeta.name,
    eventType: resolvedInitialType,
    occasionPreset: resolvedInitialPreset,
    accessModel: "PRIVATE_INVITATION",
    shortDescription: verseParam?.trim() || initialMeta.shortDescription,
    description: initialMeta.description,
    startDate:
      dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam.trim())
        ? dateParam.trim()
        : "2026-11-20",
    startTime: "20:00",
    endDate:
      dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam.trim())
        ? dateParam.trim()
        : "2026-11-21",
    endTime: "02:00",
    timezone: "Asia/Riyadh",
    venueName: venueParam?.trim() || initialMeta.venueName,
    address: "طريق الملك فهد، الرياض، المملكة العربية السعودية",
    instructions: initialMeta.instructions,
    primaryColor: colorParam?.trim() || "#BC9368",
    secondaryColor: secondaryColorParam?.trim() || "#252322",
    brandLogoUrl: logoParam?.trim() || "",
    brandPrimaryColor: colorParam?.trim() || "#BC9368",
    brandAccentColor: accentColorParam?.trim() || "#D5B490",
    fontPreference: fontParam?.trim() || "Tajawal",
    guestModeEnabled: true,
    registrationEnabled: false,
    ticketingEnabled: false,
    schedules: initialMeta.schedules,
    version: 1,
  });

  // Local offline draft recovery, Undo/Redo history & unsaved-changes guard
  const WIZARD_LOCAL_BACKUP_KEY = "invailix_wizard_local_backup_v1";
  const [hasUnsavedLocalEdit, setHasUnsavedLocalEdit] = useState(false);
  const [recoverableDraft, setRecoverableDraft] = useState<typeof formData | null>(null);
  const [undoStack, setUndoStack] = useState<Array<typeof formData>>([]);
  const [redoStack, setRedoStack] = useState<Array<typeof formData>>([]);
  const isApplyingHistoryRef = useRef(false);
  const lastSnapshotRef = useRef<string>("");
  const lastSnapshotValueRef = useRef<typeof formData>(formData);
  const mountedBackupCheckRef = useRef(false);

  // Check once on mount for an unfinished local draft (new events only)
  useEffect(() => {
    if (mountedBackupCheckRef.current || existingEventId || typeof window === "undefined") return;
    mountedBackupCheckRef.current = true;
    try {
      const raw = localStorage.getItem(WIZARD_LOCAL_BACKUP_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { savedAt?: number; data?: typeof formData };
      if (parsed?.data && parsed.data.name && (!titleParam || parsed.data.name !== titleParam.trim())) {
        setRecoverableDraft(parsed.data);
      }
    } catch {
      // Ignore malformed local draft
    }
  }, [existingEventId, titleParam]);

  // Track snapshots for Undo/Redo & persist local backup safely (debounced)
  useEffect(() => {
    const serialized = JSON.stringify(formData);
    if (!lastSnapshotRef.current) {
      lastSnapshotRef.current = serialized;
      lastSnapshotValueRef.current = formData;
      return;
    }
    if (serialized === lastSnapshotRef.current) return;

    if (!isApplyingHistoryRef.current) {
      const prevSnapshot = lastSnapshotValueRef.current;
      setUndoStack((prev) => [...prev.slice(-14), prevSnapshot]);
      setRedoStack([]);
      setHasUnsavedLocalEdit(true);
    } else {
      isApplyingHistoryRef.current = false;
    }

    lastSnapshotRef.current = serialized;
    lastSnapshotValueRef.current = formData;

    if (existingEventId || publishSuccess || typeof window === "undefined") return;
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(
          WIZARD_LOCAL_BACKUP_KEY,
          JSON.stringify({ savedAt: Date.now(), data: formData })
        );
      } catch {
        // Ignore storage quota errors
      }
    }, 650);
    return () => window.clearTimeout(timer);
  }, [formData, existingEventId, publishSuccess]);

  const handleUndo = useCallback(() => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const target = prev[prev.length - 1];
      if (!target) return prev;
      setRedoStack((r) => [lastSnapshotValueRef.current, ...r.slice(0, 14)]);
      isApplyingHistoryRef.current = true;
      setFormData(target);
      return prev.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setRedoStack((prev) => {
      if (prev.length === 0) return prev;
      const target = prev[0];
      if (!target) return prev;
      setUndoStack((u) => [...u.slice(-14), lastSnapshotValueRef.current]);
      isApplyingHistoryRef.current = true;
      setFormData(target);
      return prev.slice(1);
    });
  }, []);

  // Warn user before leaving tab with unsaved local edits
  useEffect(() => {
    if (!hasUnsavedLocalEdit || publishSuccess || typeof window === "undefined") return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedLocalEdit, publishSuccess]);

  // Keyboard shortcuts Ctrl+Z / Ctrl+Shift+Z
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "z") return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      e.preventDefault();
      if (e.shiftKey) handleRedo();
      else handleUndo();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, handleRedo]);

  const progressPct = Math.round((currentStep / 7) * 100);

  const steps = [
    { id: 1, titleAr: "نوع المناسبة", titleEn: "Event Type", icon: Calendar },
    { id: 2, titleAr: "طريقة الدعوة والتسجيل", titleEn: "Access Model", icon: Shield },
    { id: 3, titleAr: "بيانات المناسبة", titleEn: "Information", icon: Sparkles },
    { id: 4, titleAr: "جدول الأعمال", titleEn: "Schedule", icon: Calendar },
    { id: 5, titleAr: "الهوية والدعوة", titleEn: "Brand & Identity", icon: Palette },
    { id: 6, titleAr: "الضيوف / التسجيل / التذاكر", titleEn: "Guests & Registration", icon: Users },
    { id: 7, titleAr: "المراجعة والنشر", titleEn: "Review & Publish", icon: Send },
  ];

  // Client-side Publish Pre-validation
  const checkValidation = useCallback((data: typeof formData): ValidationErrorItem[] => {
    const issues: ValidationErrorItem[] = [];
    if (!data.name || data.name.trim().length === 0) {
      issues.push({
        field: "name",
        labelAr: "اسم المناسبة",
        labelEn: "Event Name",
        stepId: 3,
        stepTitleAr: "بيانات المناسبة",
        stepTitleEn: "Event Details",
        messageAr: "اسم المناسبة مطلوب للاعتماد والنشر",
        messageEn: "Event Name is required to publish",
      });
    }
    if (!data.eventType) {
      issues.push({
        field: "eventType",
        labelAr: "نوع المناسبة",
        labelEn: "Event Type",
        stepId: 1,
        stepTitleAr: "نوع المناسبة",
        stepTitleEn: "Event Type",
        messageAr: "يرجى تحديد نوع المناسبة",
        messageEn: "Please select an event type",
      });
    }
    if (!data.accessModel) {
      issues.push({
        field: "accessModel",
        labelAr: "طريقة الدعوة والتسجيل",
        labelEn: "Access Model",
        stepId: 2,
        stepTitleAr: "طريقة الدعوة والتسجيل",
        stepTitleEn: "Access Model",
        messageAr: "يرجى تحديد طريقة الدعوة والتسجيل",
        messageEn: "Please select an access model",
      });
    }
    if (!data.startDate) {
      issues.push({
        field: "startDate",
        labelAr: "تاريخ بداية المناسبة",
        labelEn: "Start Date",
        stepId: 3,
        stepTitleAr: "بيانات المناسبة",
        stepTitleEn: "Event Details",
        messageAr: "تاريخ بداية المناسبة مطلوب للاعتماد والنشر",
        messageEn: "Start date is required to publish",
      });
    }
    if (data.endDate && data.startDate && new Date(`${data.endDate}T${data.endTime || "00:00"}:00Z`) < new Date(`${data.startDate}T${data.startTime || "00:00"}:00Z`)) {
      issues.push({
        field: "endDate",
        labelAr: "تاريخ النهاية",
        labelEn: "End Date/Time",
        stepId: 3,
        stepTitleAr: "بيانات المناسبة",
        stepTitleEn: "Event Details",
        messageAr: "تاريخ ووقت النهاية لا يمكن أن يكون قبل البداية",
        messageEn: "End date/time cannot be before start date/time",
      });
    }
    return issues;
  }, []);

  // Initialize or fetch draft
  useEffect(() => {
    async function initDraft() {
      try {
        // 1. Check active session first
        const meRes = await fetch("/api/v1/auth/me");
        if (!meRes.ok) {
          setAuthRequired(true);
          setSaveStatus("idle");

          // If unauthenticated, restore cached draft from localStorage if present
          if (typeof window !== "undefined") {
            const cached = localStorage.getItem("invailix_pending_event_draft");
            if (cached) {
              try {
                const parsed = JSON.parse(cached);
                setFormData((prev) => ({ ...prev, ...parsed }));
              } catch (e) {
                console.error("Failed to parse cached draft", e);
              }
            }
          }
          return;
        }

        // Authoritative Server Verification: Query organization billing and subscription status
        try {
          const meJson = await meRes.clone().json();
          const orgId = meJson.data?.organization?.id;
          if (orgId) {
            const billingRes = await fetch(`/api/v1/organizations/${orgId}/billing`);
            if (billingRes.ok) {
              const billingJson = await billingRes.json();
              const sub = billingJson.data?.subscription;
              const entitlements = billingJson.data?.entitlements || [];
              const hasPremium = entitlements.some(
                (e: any) => e.key === "PREMIUM_TEMPLATES" && (e.value === "true" || e.numericValue > 0)
              );
              setServerBillingInfo({
                loaded: true,
                activePlanCode: sub?.plan?.code || null,
                isSubscriptionActive: sub?.status === "ACTIVE",
                hasPremiumTemplates: hasPremium,
              });
            }
          }
        } catch (billingErr) {
          console.error("Failed to query authoritative billing:", billingErr);
        }

        // Restore any pending draft from previous unauthenticated session
        let pendingData: any = null;
        if (typeof window !== "undefined") {
          const cached = localStorage.getItem("invailix_pending_event_draft");
          if (cached) {
            try {
              pendingData = JSON.parse(cached);
              localStorage.removeItem("invailix_pending_event_draft");
            } catch (e) {
              console.error("Failed to parse pending draft", e);
            }
          }
        }

        // 2. Load existing draft if ID in URL
        if (existingEventId) {
          const res = await fetch(`/api/v1/events/${existingEventId}`);
          if (res.ok) {
            const json = await res.json();
            const e = json.data;
            const loadedPrimary = e.brand?.primaryColor || e.themeConfig?.brandPrimaryColor || "#BC9368";
            const loadedAccent = e.brand?.accentColor || e.themeConfig?.brandAccentColor || "#D5B490";
            const loadedLogo = e.brand?.logo || e.brand?.logoUrl || e.themeConfig?.brandLogoUrl || "";
            setFormData((prev) => ({
              ...prev,
              name: e.name || prev.name,
              eventType: e.eventType || prev.eventType,
              occasionPreset: e.themeConfig?.occasionPreset || prev.occasionPreset,
              accessModel: e.accessModel || prev.accessModel,
              shortDescription: e.shortDescription || "",
              description: e.description || "",
              venueName: e.venueName || "",
              address: e.address || "",
              instructions: e.instructions || "",
              startDate: e.startDateTime ? e.startDateTime.split("T")[0] : prev.startDate,
              primaryColor: loadedPrimary || prev.primaryColor,
              secondaryColor: e.brand?.secondaryColor || prev.secondaryColor,
              brandPrimaryColor: loadedPrimary || prev.brandPrimaryColor,
              brandAccentColor: loadedAccent || prev.brandAccentColor,
              brandLogoUrl: loadedLogo || prev.brandLogoUrl,
              guestModeEnabled: e.guestModeEnabled,
              registrationEnabled: e.registrationEnabled,
              ticketingEnabled: e.ticketingEnabled,
              schedules: e.schedules?.length > 0 ? e.schedules : prev.schedules,
              version: e.version || 1,
            }));
            setEventId(existingEventId);
            return;
          }
        }

        // 3. Auto-create initial draft if none specified
        const initialEventType = resolveEventTypeFromParams(eventTypeParam, categoryParam);
        const initialPreset = resolveOccasionPresetFromParams(eventTypeParam, categoryParam, templateIdParam);
        const meta = getInitialEventMetadata(initialEventType, templateIdParam, locale, initialPreset);
        const draftName = pendingData?.name || formData.name || meta.name;
        const draftEventType = pendingData?.eventType || initialEventType;
        const draftAccessModel = pendingData?.accessModel || formData.accessModel;
        const startDateTime = new Date(`${pendingData?.startDate || formData.startDate}T${pendingData?.startTime || formData.startTime || "00:00"}:00Z`);
        let resolvedBrandLogo = pendingData?.brandLogoUrl || formData.brandLogoUrl || null;
        let resolvedBrandPrimary = pendingData?.brandPrimaryColor || pendingData?.primaryColor || formData.brandPrimaryColor || formData.primaryColor;
        let resolvedBrandAccent = pendingData?.brandAccentColor || formData.brandAccentColor;
        let resolvedSecondary = pendingData?.secondaryColor || formData.secondaryColor;

        // Auto-apply saved AI Brand Kit from Business Circle for uncustomized corporate/official drafts
        const isCorporateDraft = ["CONFERENCE", "CORPORATE", "EXHIBITION", "PRODUCT_LAUNCH"].includes(draftEventType);
        if (!resolvedBrandLogo && resolvedBrandPrimary === "#BC9368" && isCorporateDraft) {
          let autoKit: any = null;
          try {
            const kitRes = await fetch("/api/v1/business-circle");
            if (kitRes.ok) {
              const kitJson = await kitRes.json();
              autoKit = kitJson?.data?.brandKit || null;
            }
          } catch {
            // Fall back to local cache
          }
          if (!autoKit && typeof window !== "undefined") {
            try {
              const cachedKit = window.localStorage.getItem("invailix_active_brand_kit");
              if (cachedKit) autoKit = JSON.parse(cachedKit);
            } catch {
              autoKit = null;
            }
          }
          if (autoKit && typeof autoKit === "object") {
            if (autoKit.logoUrl) resolvedBrandLogo = autoKit.logoUrl;
            if (autoKit.primaryColor) resolvedBrandPrimary = autoKit.primaryColor;
            if (autoKit.accentColor) resolvedBrandAccent = autoKit.accentColor;
            if (autoKit.secondaryColor) resolvedSecondary = autoKit.secondaryColor;
            setFormData((prev) => ({
              ...prev,
              brandLogoUrl: resolvedBrandLogo || prev.brandLogoUrl,
              primaryColor: resolvedBrandPrimary || prev.primaryColor,
              brandPrimaryColor: resolvedBrandPrimary || prev.brandPrimaryColor,
              brandAccentColor: resolvedBrandAccent || prev.brandAccentColor,
              secondaryColor: resolvedSecondary || prev.secondaryColor,
            }));
            if (autoKit.organizationName) {
              setBrandKitImportedLabel(String(autoKit.organizationName));
            }
          }
        }

        const resolvedThemeConfig = {
          brandLogoUrl: resolvedBrandLogo,
          brandPrimaryColor: resolvedBrandPrimary,
          brandAccentColor: resolvedBrandAccent,
          occasionPreset: pendingData?.occasionPreset || initialPreset || null,
        };

        if (pendingData) {
          setFormData((prev) => ({ ...prev, ...pendingData }));
        }

        const createRes = await fetch("/api/v1/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: draftName,
            eventType: draftEventType,
            accessModel: draftAccessModel,
            startDateTime,
            venueName: pendingData?.venueName || formData.venueName,
            shortDescription: pendingData?.shortDescription || formData.shortDescription,
            themeConfig: resolvedThemeConfig,
          }),
        });

        if (createRes.ok) {
          const createJson = await createRes.json();
          const newId = createJson.data.id;
          setEventId(newId);

          // Persist brand identity (logo + primary/accent palette) cleanly
          if (resolvedBrandLogo || resolvedBrandPrimary !== "#BC9368" || resolvedBrandAccent !== "#D5B490") {
            try {
              await fetch(`/api/v1/events/${newId}/brand`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  primaryColor: resolvedBrandPrimary,
                  secondaryColor: pendingData?.secondaryColor || formData.secondaryColor,
                  accentColor: resolvedBrandAccent,
                  logo: resolvedBrandLogo,
                  fontPreference: pendingData?.fontPreference || formData.fontPreference,
                }),
              });
            } catch (brandErr) {
              console.error("Failed to persist initial brand config:", brandErr);
            }
          }

          // If a template or AI Concierge style was selected, link it to the invitation draft
          if (templateIdParam || openerParam || colorParam || verseParam || resolvedBrandLogo) {
            try {
              await fetch(`/api/v1/events/${newId}/invitation`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  templateId: templateIdParam || undefined,
                  headline: draftName,
                  subheadline: verseParam?.trim() || formData.shortDescription,
                  body: hostsParam?.trim() || undefined,
                  layoutConfig: {
                    openerVariant: openerParam?.trim() || undefined,
                    musicTrack: musicParam?.trim() || undefined,
                    fontPreference: fontParam?.trim() || formData.fontPreference,
                    themeConfig: resolvedThemeConfig,
                  },
                  styleConfig: {
                    primaryColor: resolvedBrandPrimary,
                    secondaryColor: secondaryColorParam?.trim() || formData.secondaryColor,
                    accentColor: resolvedBrandAccent,
                    openingStyle: openerParam?.trim() || undefined,
                    musicTrack: musicParam?.trim() || undefined,
                    fontFamily: fontParam?.trim() || formData.fontPreference,
                    themeConfig: resolvedThemeConfig,
                  },
                }),
              });
            } catch (invErr) {
              console.error("Failed to link template to invitation draft:", invErr);
            }
          }

          // Safe verification: Automatic simulated checkout is strictly disabled here.
          // Plans and templates require explicit payment confirmation via /checkout.

          // Persist draft ID and template into URL so refresh (F5) retains state
          if (typeof window !== "undefined") {
            const url = new URL(window.location.href);
            url.searchParams.set("id", newId);
            if (templateIdParam) url.searchParams.set("templateId", templateIdParam);
            window.history.replaceState(null, "", url.toString());
          }
        } else if (createRes.status === 401) {
          setAuthRequired(true);
          setSaveStatus("idle");
        }
      } catch (err) {
        console.error("Draft init error", err);
      }
    }
    initDraft();
  }, [existingEventId, categoryParam, eventTypeParam, templateIdParam, locale]);

  // Persist draft to localStorage while visitor is unauthenticated so no work is lost
  useEffect(() => {
    if (authRequired && typeof window !== "undefined") {
      try {
        localStorage.setItem("invailix_pending_event_draft", JSON.stringify(formData));
      } catch (e) {
        console.error("Failed to cache event draft locally", e);
      }
    }
  }, [formData, authRequired]);

  // Persist draft to backend
  const saveDraft = useCallback(
    async (showStatus = true) => {
      if (authRequired) {
        setSaveStatus("idle");
        return;
      }

      let targetId = eventId;
      const themeConfigPayload = {
        brandLogoUrl: formData.brandLogoUrl || null,
        brandPrimaryColor: formData.brandPrimaryColor || formData.primaryColor,
        brandAccentColor: formData.brandAccentColor,
        occasionPreset: formData.occasionPreset || null,
      };

      if (!targetId) {
        // Attempt draft creation if session is active
        try {
          const createRes = await fetch("/api/v1/events", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: formData.name,
              eventType: formData.eventType,
              accessModel: formData.accessModel,
              themeConfig: themeConfigPayload,
            }),
          });
          if (createRes.ok) {
            const cjson = await createRes.json();
            targetId = cjson.data.id;
            setEventId(targetId);
            if (typeof window !== "undefined" && targetId) {
              const url = new URL(window.location.href);
              url.searchParams.set("id", targetId);
              window.history.replaceState(null, "", url.toString());
            }
          } else if (createRes.status === 401) {
            setAuthRequired(true);
            setSaveStatus("idle");
            return;
          }
        } catch {
          setSaveStatus("error");
          return;
        }
      }

      if (showStatus) setIsSaving(true);
      setSaveStatus("saving");

      try {
        const startDateTime = formData.startDate
          ? new Date(`${formData.startDate}T${formData.startTime || "00:00"}:00Z`)
          : undefined;
        const endDateTime = formData.endDate
          ? new Date(`${formData.endDate}T${formData.endTime || "00:00"}:00Z`)
          : undefined;

        if (!targetId) {
          setSaveStatus("error");
          return;
        }

        const primaryHex = formData.brandPrimaryColor || formData.primaryColor;
        const [res] = await Promise.all([
          fetch(`/api/v1/events/${targetId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: formData.name,
              eventType: formData.eventType,
              accessModel: formData.accessModel,
              shortDescription: formData.shortDescription,
              description: formData.description,
              startDateTime,
              endDateTime,
              timezone: formData.timezone,
              venueName: formData.venueName,
              address: formData.address,
              instructions: formData.instructions,
              guestModeEnabled: formData.guestModeEnabled,
              registrationEnabled: formData.registrationEnabled,
              ticketingEnabled: formData.ticketingEnabled,
              themeConfig: themeConfigPayload,
              brand: {
                primaryColor: primaryHex,
                secondaryColor: formData.secondaryColor,
                fontPreference: formData.fontPreference,
                logo: formData.brandLogoUrl || undefined,
              },
              schedules: formData.schedules,
              clientVersion: formData.version,
            }),
          }),
          fetch(`/api/v1/events/${targetId}/brand`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              primaryColor: primaryHex,
              secondaryColor: formData.secondaryColor,
              accentColor: formData.brandAccentColor,
              logo: formData.brandLogoUrl || null,
              fontPreference: formData.fontPreference,
            }),
          }).catch(() => null),
        ]);

        if (res.ok) {
          const json = await res.json();
          setFormData((prev) => ({ ...prev, version: json.data?.version || prev.version + 1 }));
          setSaveStatus("saved");
        } else if (res.status === 401) {
          setAuthRequired(true);
          setSaveStatus("idle");
        } else {
          setSaveStatus("error");
        }
      } catch {
        setSaveStatus("error");
      } finally {
        if (showStatus) setIsSaving(false);
      }
    },
    [eventId, formData, authRequired]
  );

  const [sectorFilter, setSectorFilter] = useState<string>("ALL");
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleEventTypeSelect = (typeId: string, occasionPreset: string | null = null) => {
    const profile = getSectorProfileByEventType(typeId);
    const defaultModel = profile.defaultAccessModel;
    const meta = getInitialEventMetadata(typeId, templateIdParam, locale, occasionPreset);
    setFormData((prev) => {
      const isDefaultCopy =
        !prev.name ||
        prev.name === "زفاف أحمد وسارة" ||
        prev.name === "استقبال وبشارة مولود" ||
        prev.name === "حفل زفاف فاخر" ||
        prev.name === "حفل تخرج وتتويج مسيرة النجاح" ||
        prev.name === "حفل واحتفاء خاص" ||
        prev.name === "احتفال ومعايدة العيد المبارك" ||
        prev.name === "حفل أطفال وبهجة عيد الميلاد" ||
        prev.name === "احتفالية يوم الميلاد السعيد" ||
        prev.name === "القمة السنوية للتميز المؤسسي والابتكار" ||
        prev.name.includes("زفاف") ||
        prev.name.includes("حفل") ||
        prev.name.includes("احتفال") ||
        prev.name.includes("استقبال") ||
        prev.name.includes("القمة");

      return {
        ...prev,
        eventType: typeId,
        occasionPreset,
        accessModel: defaultModel,
        name: isDefaultCopy ? meta.name : prev.name,
        shortDescription: isDefaultCopy ? meta.shortDescription : prev.shortDescription,
        description: isDefaultCopy ? meta.description : prev.description,
        venueName: isDefaultCopy ? meta.venueName : prev.venueName,
        instructions: isDefaultCopy ? meta.instructions : prev.instructions,
        schedules: isDefaultCopy ? meta.schedules : prev.schedules,
        guestModeEnabled: profile.features.supportsVipGuests,
        registrationEnabled: defaultModel === "FREE_REGISTRATION" || defaultModel === "MIXED",
        ticketingEnabled: defaultModel === "PAID_TICKETS" || defaultModel === "MIXED",
      };
    });
    setSaveStatus("saving");

    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      saveDraft(false);
    }, 1500);
  };

  const handleFieldChange = (field: string, value: any) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "primaryColor") next.brandPrimaryColor = value;
      if (field === "brandPrimaryColor") next.primaryColor = value;
      return next;
    });
    setSaveStatus("saving");

    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      saveDraft(false);
    }, 1500);
  };

  const handleBrandLogoFileChange = (file?: File) => {
    if (!file) return;
    setBrandLogoError(null);
    const allowedTypes = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];
    if (!allowedTypes.includes(file.type)) {
      setBrandLogoError(
        locale === "ar"
          ? "صيغة الشعار غير مدعومة (المسموح: PNG أو JPG أو WebP أو SVG)"
          : "Unsupported logo format (allowed: PNG, JPG, WebP, SVG)"
      );
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setBrandLogoError(
        locale === "ar"
          ? "حجم الشعار يتجاوز 2 ميجابايت، يرجى اختيار ملف أصغر"
          : "Logo file exceeds 2MB limit"
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        handleFieldChange("brandLogoUrl", reader.result);
      }
    };
    reader.onerror = () => {
      setBrandLogoError(locale === "ar" ? "تعذر قراءة ملف الشعار" : "Could not read logo file");
    };
    reader.readAsDataURL(file);
  };

  const handleBrandSwatchSelect = (swatch: (typeof BRAND_LUXURY_SWATCHES)[number]) => {
    setFormData((prev) => ({
      ...prev,
      primaryColor: swatch.primary,
      brandPrimaryColor: swatch.primary,
      brandAccentColor: swatch.accent,
      secondaryColor: swatch.secondary,
    }));
    setSaveStatus("saving");
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      saveDraft(false);
    }, 1500);
  };

  const handleImportSavedBrandKit = async () => {
    setBrandKitImporting(true);
    setBrandLogoError(null);
    let kit: {
      organizationName?: string;
      logoUrl?: string;
      primaryColor?: string;
      secondaryColor?: string;
      accentColor?: string;
    } | null = null;

    try {
      const res = await fetch("/api/v1/business-circle");
      if (res.ok) {
        const json = await res.json();
        const candidate = json?.data?.brandKit || json?.data;
        if (candidate && typeof candidate === "object") {
          kit = {
            organizationName: candidate.organizationName || json?.data?.organizationName,
            logoUrl: candidate.logoUrl || candidate.brandLogoUrl,
            primaryColor: candidate.primaryColor,
            secondaryColor: candidate.secondaryColor,
            accentColor: candidate.accentColor,
          };
        }
      }
    } catch {
      // Fall back to localStorage below
    }

    if (!kit && typeof window !== "undefined") {
      try {
        const raw = window.localStorage.getItem("invailix_active_brand_kit");
        if (raw) {
          const parsed = JSON.parse(raw);
          const candidate = parsed?.brandKit || parsed;
          if (candidate && typeof candidate === "object") {
            kit = {
              organizationName: candidate.organizationName,
              logoUrl: candidate.logoUrl || candidate.brandLogoUrl,
              primaryColor: candidate.primaryColor,
              secondaryColor: candidate.secondaryColor,
              accentColor: candidate.accentColor,
            };
          }
        }
      } catch {
        // Ignore malformed cache
      }
    }

    if (kit) {
      setFormData((prev) => ({
        ...prev,
        brandLogoUrl: kit?.logoUrl || prev.brandLogoUrl,
        primaryColor: kit?.primaryColor || prev.primaryColor,
        brandPrimaryColor: kit?.primaryColor || prev.brandPrimaryColor,
        brandAccentColor: kit?.accentColor || prev.brandAccentColor,
        secondaryColor: kit?.secondaryColor || prev.secondaryColor,
      }));
      setBrandKitImportedLabel(
        kit.organizationName || (locale === "ar" ? "AI Brand Kit" : "AI Brand Kit")
      );
      setSaveStatus("saving");
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(() => {
        saveDraft(false);
      }, 800);
    } else {
      setBrandLogoError(
        locale === "ar"
          ? "لم يتم العثور على هوية AI Brand Kit محفوظة بعد — يمكنك حفظها من دائرة الأعمال"
          : "No saved AI Brand Kit found yet — configure one in Business Circle"
      );
    }
    setBrandKitImporting(false);
  };

  const handleAccessModelSelect = (modelId: string) => {
    setFormData((prev) => ({
      ...prev,
      accessModel: modelId,
      registrationEnabled: modelId === "FREE_REGISTRATION" || modelId === "MIXED",
      guestModeEnabled: modelId === "PRIVATE_INVITATION" || modelId === "MIXED",
      ticketingEnabled: modelId === "PAID_TICKETS" || modelId === "MIXED",
    }));
    setSaveStatus("saving");

    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      saveDraft(false);
    }, 1500);
  };

  // Publish event handler
  const handlePublish = async () => {
    if (authRequired || !eventId) {
      setPublishError(
        locale === "ar"
          ? "يجب تسجيل الدخول لإنشاء ونشر المناسبة في قاعدة البيانات."
          : "Sign in required to save and publish event."
      );
      return;
    }

    // Pre-publish validation gate
    const issues = checkValidation(formData);
    if (issues.length > 0) {
      setValidationIssues(issues);
      setPublishError(
        locale === "ar"
          ? "توجد بيانات إلزامية مفقودة قبل النشر. يرجى مراجعة الحقول المحددة أدناه."
          : "Mandatory fields required before publishing. Please review the items below."
      );
      return;
    }

    setValidationIssues([]);
    setIsPublishing(true);
    setPublishError(null);

    // Save latest state first
    await saveDraft(false);

    try {
      const res = await fetch(`/api/v1/events/${eventId}/publish`, {
        method: "POST",
      });
      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        const errorMsg = json.error?.message || `فشل نشر المناسبة (رمز الخطأ ${res.status})`;
        // Map backend validation error to step if applicable
        if (errorMsg.includes("Start Date/Time")) {
          setValidationIssues([
            {
              field: "startDate",
              labelAr: "تاريخ بداية المناسبة",
              labelEn: "Start Date",
              stepId: 3,
              stepTitleAr: "بيانات المناسبة",
              stepTitleEn: "Event Details",
              messageAr: "تاريخ بداية المناسبة مطلوب للاعتماد والنشر",
              messageEn: "Start date is required to publish",
            },
          ]);
        }
        throw new Error(errorMsg);
      }

      setPublishSuccess(true);
      setHasUnsavedLocalEdit(false);
      try {
        localStorage.removeItem(WIZARD_LOCAL_BACKUP_KEY);
      } catch {}
      setTimeout(() => {
        router.push(`/events/${eventId}${templateIdParam ? `?tab=invitation&templateId=${templateIdParam}` : ""}`);
      }, 1200);
    } catch (err: any) {
      setPublishError(err.message || "حدث خطأ غير متوقع أثناء نشر المناسبة");
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex flex-col">
      <Navigation />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#5A5759]/30 pb-6">
          <div className="text-start">
            <h1 className="text-2xl font-bold text-[#FFFFFF]">
              {locale === "ar" ? "معالج إنشاء المناسبة" : "Create Event Wizard"}
            </h1>
            <p className="text-xs text-[#D4D0CD] mt-1">
              {locale === "ar"
                ? `الخطوة ${currentStep} من 7: ${steps[currentStep - 1]?.titleAr}`
                : `Step ${currentStep} of 7: ${steps[currentStep - 1]?.titleEn}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Undo / Redo history controls */}
            <div className="inline-flex items-center rounded-xl bg-[#252322] border border-[#5A5759]/40 overflow-hidden">
              <button
                type="button"
                onClick={handleUndo}
                disabled={undoStack.length === 0}
                data-testid="wizard-undo-btn"
                title={locale === "ar" ? "تراجع (Ctrl+Z)" : "Undo (Ctrl+Z)"}
                aria-label={locale === "ar" ? "تراجع" : "Undo"}
                className="p-2 text-[#D4D0CD] hover:text-white hover:bg-[#322F2D] disabled:opacity-35 disabled:cursor-not-allowed transition cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <span className="w-px h-4 bg-[#5A5759]/40" />
              <button
                type="button"
                onClick={handleRedo}
                disabled={redoStack.length === 0}
                data-testid="wizard-redo-btn"
                title={locale === "ar" ? "إعادة (Ctrl+Shift+Z)" : "Redo (Ctrl+Shift+Z)"}
                aria-label={locale === "ar" ? "إعادة" : "Redo"}
                className="p-2 text-[#D4D0CD] hover:text-white hover:bg-[#322F2D] disabled:opacity-35 disabled:cursor-not-allowed transition cursor-pointer"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <Badge variant={saveStatus === "error" ? "danger" : saveStatus === "saving" ? "warning" : "gold"}>
              {saveStatus === "saving"
                ? locale === "ar"
                  ? "جارٍ الحفظ السحابي..."
                  : "Saving..."
                : saveStatus === "error"
                ? locale === "ar"
                  ? "تعذّر الحفظ التلقائي"
                  : "Save Error"
                : locale === "ar"
                ? "تم الحفظ تلقائياً"
                : "Saved automatically"}
            </Badge>

            {eventId && (
              <Link href={`/events/${eventId}${templateIdParam ? `?tab=invitation&templateId=${templateIdParam}` : ""}`}>
                <Button variant="outline" size="sm">
                  <Eye className="w-3.5 h-3.5 me-1.5" />
                  {locale === "ar" ? "معاينة مساحة العمل" : "Workspace"}
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Live Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-semibold">
            <span className="text-[#D4D0CD]">
              {locale === "ar" ? "نسبة إنجاز الدعوة" : "Completion Progress"}
            </span>
            <span className="text-[#D5B490] font-mono">{progressPct}%</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[#252322] border border-[#5A5759]/30 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-l from-[#D5B490] to-[#BC9368] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Local Draft Recovery Banner */}
        {recoverableDraft && (
          <div
            data-testid="wizard-recover-draft-banner"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#252322] border border-[#BC9368]/45 px-4 py-3 text-xs"
          >
            <div className="flex items-center gap-2 text-[#EAE3D9]">
              <RotateCcw className="w-4 h-4 text-[#BC9368] shrink-0" />
              <span>
                {locale === "ar"
                  ? `تم العثور على مسودة محفوظة محلياً باسم «${recoverableDraft.name}». هل ترغب في استعادتها؟`
                  : `Found an unfinished local draft "${recoverableDraft.name}". Would you like to restore it?`}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  isApplyingHistoryRef.current = true;
                  setFormData(recoverableDraft);
                  setRecoverableDraft(null);
                  setHasUnsavedLocalEdit(true);
                }}
                className="px-3 py-1.5 rounded-xl bg-[#BC9368] text-[#0C0A0A] font-bold hover:bg-[#D5B490] transition cursor-pointer"
              >
                {locale === "ar" ? "استعادة المسودة" : "Restore"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRecoverableDraft(null);
                  try {
                    localStorage.removeItem(WIZARD_LOCAL_BACKUP_KEY);
                  } catch {}
                }}
                className="px-3 py-1.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/50 text-[#D4D0CD] hover:text-white transition cursor-pointer"
              >
                {locale === "ar" ? "تجاهل" : "Dismiss"}
              </button>
            </div>
          </div>
        )}

        {/* Stepper Navigation (Horizontally scrollable on narrow mobile screens) */}
        <div className="overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="grid grid-cols-7 gap-2 min-w-[540px] sm:min-w-0">
          {steps.map((s) => {
            const isCompleted = s.id < currentStep;
            const isCurrent = s.id === currentStep;

            return (
              <button
                key={s.id}
                onClick={() => {
                  saveDraft(false);
                  setCurrentStep(s.id);
                }}
                className={`flex flex-col items-center gap-1.5 p-2 rounded-xl text-center transition-all cursor-pointer ${
                  isCurrent
                    ? "bg-[#252322] border border-[#BC9368] text-[#FFFFFF]"
                    : isCompleted
                    ? "bg-[#1B1B1B] border border-[#BC9368]/40 text-[#D5B490]"
                    : "opacity-40 hover:opacity-75 text-[#D4D0CD]"
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                    isCompleted
                      ? "bg-[#BC9368] text-[#0C0A0A]"
                      : isCurrent
                      ? "border border-[#BC9368] text-[#D5B490]"
                      : "bg-[#252322] text-[#D4D0CD]"
                  }`}
                >
                  {isCompleted ? <Check className="w-3.5 h-3.5" /> : s.id}
                </div>
                <span className="text-[9.5px] sm:text-[10px] font-medium truncate max-w-full">
                  {locale === "ar" ? s.titleAr : s.titleEn}
                </span>
              </button>
            );
          })}
          </div>
        </div>

        {/* Auth required banner if visitor is not logged in */}
        {authRequired && (
          <div className="p-4 rounded-xl bg-amber-950/40 border border-[#BC9368] text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-[#D5B490]">
              <LogIn className="w-5 h-5 text-[#BC9368] shrink-0" />
              <span>
                {locale === "ar"
                  ? "تنبيه: يتطلب إنشاء المناسبات وحفظها في قاعدة البيانات تسجيل الدخول. يمكنك تسجيل الدخول الآن أو إنشاء حساب لحفظ مسودتك ونشرها."
                  : "Notice: Creating and persisting events requires an authenticated session. Please log in or create an account."}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {(() => {
                const queryParts: string[] = [];
                if (eventId) queryParts.push(`id=${encodeURIComponent(eventId)}`);
                if (templateIdParam) queryParts.push(`templateId=${encodeURIComponent(templateIdParam)}`);
                if (categoryParam) queryParts.push(`category=${encodeURIComponent(categoryParam)}`);
                if (eventTypeParam) queryParts.push(`eventType=${encodeURIComponent(eventTypeParam)}`);
                const returnPath = `/events/new${queryParts.length > 0 ? `?${queryParts.join("&")}` : ""}`;
                const loginHref = `/login?redirect=${encodeURIComponent(returnPath)}`;
                const signupHref = `/signup?redirect=${encodeURIComponent(returnPath)}`;

                return (
                  <>
                    <Link href={loginHref}>
                      <Button size="sm" className="bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold text-xs h-8">
                        {locale === "ar" ? "تسجيل الدخول" : "Sign In"}
                      </Button>
                    </Link>
                    <Link href={signupHref}>
                      <Button size="sm" variant="outline" className="border-[#5A5759] text-xs h-8">
                        {locale === "ar" ? "حساب جديد" : "Sign Up"}
                      </Button>
                    </Link>
                  </>
                );
              })()}
            </div>
          </div>
        )}

        {/* Publish success indicator */}
        {publishSuccess && (
          <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/60 text-xs text-emerald-200 flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="font-medium text-sm">
              {locale === "ar"
                ? "تم نشر المناسبة بنجاح! جاري الانتقال إلى مساحة عمل المناسبة..."
                : "Event published successfully! Redirecting to workspace..."}
            </span>
          </div>
        )}

        {/* Publish error indicator */}
        {publishError && (
          <div className="p-3.5 rounded-xl bg-red-950/30 border border-red-500/50 text-xs text-red-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{publishError}</span>
          </div>
        )}

        {/* Step Content Container */}
        <Card variant="elevated">
          <CardHeader>
            <CardTitle>{locale === "ar" ? steps[currentStep - 1]?.titleAr : steps[currentStep - 1]?.titleEn}</CardTitle>
            <CardDescription>
              {currentStep === 1 && (locale === "ar" ? "حدد نوع المناسبة لتخصيص محركات الحضور" : "Select occasion category")}
              {currentStep === 2 && (locale === "ar" ? "حدد نموذج الدخول المناسب لمناسبتك" : "Choose access model")}
              {currentStep === 3 && (locale === "ar" ? "أدخل تفاصيل التوقيت والمكان والتعليمات" : "Enter event details and venue")}
              {currentStep === 4 && (locale === "ar" ? "إعداد فقرات الجدول الزمني والمحطات" : "Configure schedule milestones")}
              {currentStep === 5 && (locale === "ar" ? "تخصيص الهوية البصرية والألوان الفاخرة" : "Customize dark luxury visual theme")}
              {currentStep === 6 && (locale === "ar" ? "تحديد بوابات الدخول (الضيوف، التسجيل، التذاكر)" : "Configure access intents")}
              {currentStep === 7 && (locale === "ar" ? "مراجعة كامل البيانات واعتماد النشر المباشر" : "Review data and publish")}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6 pt-2">
            {/* Step 1: Sector Profile & Event Type Selection */}
            {currentStep === 1 && (
              <div className="space-y-6">
                {/* Selected Template Badge Banner from Gallery Journey */}
                {templateIdParam && (
                  <div className="p-4 rounded-2xl bg-[#252322] border border-[#BC9368]/40 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#BC9368]/20 border border-[#BC9368]/40 flex items-center justify-center shrink-0">
                        <Sparkles className="w-5 h-5 text-[#BC9368]" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-[#D4D0CD]">
                            {locale === "ar" ? "القالب المختار من المعرض:" : "Selected Template:"}
                          </span>
                          <span className="text-xs font-bold text-[#EAE3D9] px-2 py-0.5 rounded-md bg-[#1B1B1B] border border-[#5A5759]/40 font-mono">
                            {templateIdParam}
                          </span>
                        </div>
                        <div className="text-xs text-[#D4D0CD]/80 mt-0.5">
                          {locale === "ar"
                            ? `تم ربط القالب تلقائياً وتحديد نوع المناسبة (${formData.eventType}) ومحركاتها.`
                            : `Template linked automatically; event type configured as ${formData.eventType}.`}
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 flex items-center">
                      {["tech-summit", "b2b-networking", "heritage-art-forum"].includes(templateIdParam) ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D5B490]/15 text-[#D5B490] border border-[#D5B490]/30 text-[11px] font-medium">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{locale === "ar" ? "معاينة تجريبية — تخصيص مرن" : "Preview Beta"}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[11px] font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{locale === "ar" ? "قالب معتمد ومتكامل 100%" : "Fully Supported"}</span>
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Selected Plan Badge Banner if routed with plan */}
                {planParam && (() => {
                  const isPlanAuthoritativelyActive =
                    serverBillingInfo.loaded &&
                    serverBillingInfo.isSubscriptionActive &&
                    (serverBillingInfo.activePlanCode === planParam || serverBillingInfo.hasPremiumTemplates);

                  return (
                    <div className="p-4 rounded-2xl bg-[#252322] border border-[#BC9368]/40 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#BC9368]/20 border border-[#BC9368]/40 flex items-center justify-center shrink-0">
                          <Award className="w-5 h-5 text-[#BC9368]" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-[#D4D0CD]">
                              {locale === "ar" ? "الباقة المختارة:" : "Selected Plan:"}
                            </span>
                            <span className="text-xs font-bold text-[#BC9368] px-2 py-0.5 rounded-md bg-[#1B1B1B] border border-[#BC9368]/40 font-mono">
                              {planParam === "B2C_PRO" ? (locale === "ar" ? "باقة الزفاف الفاخرة (برو — 449 ر.س)" : "Wedding Pro (449 SAR)") : planParam}
                            </span>
                            {isPlanAuthoritativelyActive ? (
                              <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3 inline" />
                                <span>{locale === "ar" ? "مدفوعة ومفعلة (موثقة)" : "Paid & Active (Verified)"}</span>
                              </span>
                            ) : (
                              <span className="text-[11px] font-medium text-amber-400 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded-full">
                                {locale === "ar" ? "في انتظار السداد (غير مفعلة)" : "Payment Pending"}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-[#D4D0CD]/80 mt-0.5">
                            {locale === "ar"
                              ? "تتضمن الباقة: القوالب الفاخرة، رصيد الذكاء الاصطناعي، مراسلات واتساب، وإدارة الضيوف الشاملة."
                              : "Included: Premium templates, AI credits, WhatsApp messaging, and full guest management."}
                          </div>
                        </div>
                      </div>
                      <div className="shrink-0 flex items-center gap-2">
                        {!isPlanAuthoritativelyActive && (
                          <Link
                            href={`/checkout?plan=${planParam}${templateIdParam ? `&templateId=${templateIdParam}` : ""}`}
                            className="px-3 py-1.5 rounded-xl bg-[#BC9368] hover:bg-[#A37B52] text-[#1B1B1B] font-semibold text-xs transition flex items-center gap-1.5 shadow-sm"
                          >
                            <span>{locale === "ar" ? "إتمام الشراء والدفع" : "Complete Purchase"}</span>
                          </Link>
                        )}
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[11px] font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{locale === "ar" ? "شامل ضريبة 15%" : "15% VAT Incl."}</span>
                        </span>
                      </div>
                    </div>
                  );
                })()}

                {/* Sector Filter Bar */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-[#5A5759]/20 scrollbar-none">
                  {[
                    { id: "ALL", ar: "كافة القطاعات", en: "All Sectors" },
                    { id: "PRIVATE_SOCIAL", ar: "الأفراد والمناسبات الخاصة", en: "Private & Social" },
                    { id: "CORPORATE", ar: "الشركات والمؤسسات", en: "Corporate" },
                    { id: "CONFERENCES_EXPOS", ar: "المؤتمرات والمعارض", en: "Conferences & Expos" },
                    { id: "TOURISM_HOSPITALITY", ar: "السياحة والضيافة", en: "Tourism & Hospitality" },
                    { id: "FESTIVALS_ENTERTAINMENT", ar: "المهرجانات والترفيه", en: "Entertainment & Festivals" },
                    { id: "CINEMA_EVENTS", ar: "قطاع السينما", en: "Cinema" },
                    { id: "THEATRE_PERFORMING_ARTS", ar: "المسرح والفنون الأدائية", en: "Theatre & Arts" },
                  ].map((filter) => {
                    const isFilterActive = sectorFilter === filter.id;
                    return (
                      <button
                        key={filter.id}
                        data-sector-filter={filter.id}
                        type="button"
                        onClick={() => setSectorFilter(filter.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                          isFilterActive
                            ? "bg-[#BC9368] text-[#0C0A0A] font-bold shadow-sm"
                            : "bg-[#252322] text-[#D4D0CD] hover:bg-[#2F2C2B] border border-[#5A5759]/30"
                        }`}
                      >
                        {locale === "ar" ? filter.ar : filter.en}
                      </button>
                    );
                  })}
                </div>

                {/* Event Types Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {[
                    // 1. الأفراد والمناسبات الخاصة
                    { id: "WEDDING", presetKey: null, ar: "حفل زفاف (أعراس)", en: "Wedding", sectorId: "PRIVATE_SOCIAL", icon: Heart, descAr: "دعوات مذهبة وتأكيد مرافقين وطاولات VIP", descEn: "Gilded suites with VIP companion RSVP & seating" },
                    { id: "NEWBORN", presetKey: null, ar: "إعلان مولود / استقبال", en: "Newborn Arrival", sectorId: "PRIVATE_SOCIAL", icon: Baby, descAr: "بشارات قدوم واستقبال عائلي راقٍ", descEn: "Warm newborn announcement & family reception" },
                    { id: "PRIVATE", presetKey: "EID", ar: "احتفالات الأعياد (عيد الفطر والأضحى)", en: "Eid Celebrations", sectorId: "PRIVATE_SOCIAL", icon: Star, descAr: "بطاقات معايدة وتهنئة بالعيد بروح فاخرة أو أنمي", descEn: "Festive Eid greeting cards & family gatherings" },
                    { id: "BIRTHDAY", presetKey: "KIDS", ar: "حفلات الأطفال والميلاد", en: "Kids & Birthday Parties", sectorId: "PRIVATE_SOCIAL", icon: PartyPopper, descAr: "بالونات وتخرج صغار وأعياد ميلاد مبهجة", descEn: "Cheerful kids parties, balloons & anime themes" },
                    { id: "GRADUATION", presetKey: null, ar: "حفل تخرج وتكريم", en: "Graduation", sectorId: "PRIVATE_SOCIAL", icon: Sparkles, descAr: "احتفاء بالخريجين وإبراز الإنجازات", descEn: "Honoring graduates & academic excellence" },
                    { id: "ENGAGEMENT", presetKey: null, ar: "خطوبة وعقد قران", en: "Engagement", sectorId: "PRIVATE_SOCIAL", icon: Heart, descAr: "أمسيات عائلية راقية ومحدودة", descEn: "Intimate engagement & family evenings" },
                    { id: "PRIVATE", presetKey: null, ar: "مناسبة خاصة / عشاء", en: "Private Event", sectorId: "PRIVATE_SOCIAL", icon: Flame, descAr: "دعوة مقيدة وسرية تامة للأفراد", descEn: "Private invitation-only social gathering" },
                    { id: "BIRTHDAY", presetKey: null, ar: "ذكرى سنوية / ميلاد", en: "Anniversary", sectorId: "PRIVATE_SOCIAL", icon: Calendar, descAr: "حفلات عائلية ومحطات خاصة", descEn: "Milestone anniversaries & celebrations" },

                    // 2. المؤتمرات والشركات
                    { id: "CONFERENCE", presetKey: "CONFERENCE", ar: "المؤتمرات والشركات والقمم", en: "Conferences & Corporate Summits", sectorId: "CONFERENCES_EXPOS", icon: Award, descAr: "دعوات رسمية، شعار الشركة، شارات دخول وأجندة أعمال", descEn: "Executive summits, corporate branding, badges & agendas" },
                    { id: "CORPORATE", presetKey: "CORPORATE", ar: "ملتقيات وفعاليات الشركات", en: "Corporate & Business", sectorId: "CORPORATE", icon: Building2, descAr: "اجتماعات دورية وتواصل مؤسسي بهوية الشركة", descEn: "Corporate townhalls & branded business events" },
                    { id: "PRODUCT_LAUNCH", presetKey: null, ar: "إطلاق منتج / تدشين", en: "Product Launch", sectorId: "CORPORATE", icon: Shield, descAr: "حملات تدشين وإبراز العلامة التجارية", descEn: "Brand reveals & launch showcases" },
                    { id: "WORKSHOP", presetKey: null, ar: "ورش عمل وتدريب", en: "Workshop", sectorId: "CORPORATE", icon: Layers, descAr: "جلسات تدريب وتفاعل وتفويج الحضور", descEn: "Workshops & interactive training sessions" },

                    // 3. المعارض
                    { id: "EXHIBITION", presetKey: null, ar: "معرض تجاري وفني", en: "Exhibition", sectorId: "CONFERENCES_EXPOS", icon: Layers, descAr: "تسجيل فوري وأجنحة وتفويج زوار", descEn: "Trade & art expos with booth visitor registration" },

                    // 4. الفعاليات السياحية والضيافة
                    { id: "TOURISM", presetKey: null, ar: "فعاليات وبرامج سياحية", en: "Tourism Event", sectorId: "TOURISM_HOSPITALITY", icon: Palmtree, descAr: "تجارب زوار وبرامج سياحية (إدارة حضور فقط)", descEn: "Curated tourism experiences & visitor attendance" },
                    { id: "HOSPITALITY", presetKey: null, ar: "استقبالات الضيافة والمنتجعات", en: "Hospitality Gala", sectorId: "TOURISM_HOSPITALITY", icon: Palmtree, descAr: "فعاليات المنتجعات والفنادق الفاخرة وتأكيد الحضور", descEn: "Luxury hotel & resort hospitality galas" },

                    // 5. المهرجانات والترفيه
                    { id: "FESTIVAL", presetKey: null, ar: "مهرجانات جماهيرية وكرنفال", en: "Festival", sectorId: "FESTIVALS_ENTERTAINMENT", icon: Sparkles, descAr: "بوابات تذاكر وسرعة مسح عالية للجمهور", descEn: "High-throughput festival ticketing & gates" },
                    { id: "ENTERTAINMENT", presetKey: null, ar: "عروض وفعاليات ترفيهية", en: "Entertainment", sectorId: "FESTIVALS_ENTERTAINMENT", icon: Sparkles, descAr: "عروض حية وتجارب ترفيهية وتفاعلية", descEn: "Live shows & interactive entertainment" },

                    // 6. فعاليات قطاع السينما
                    { id: "CINEMA", presetKey: null, ar: "عروض السينما والسجادة الحمراء", en: "Cinema Premiere", sectorId: "CINEMA_EVENTS", icon: Film, descAr: "عروض أولى وخاصة للفيلم ومهرجانات (ليس بيع تذاكر يومية)", descEn: "Film premieres & red-carpet screenings" },

                    // 7. المسرح والفنون الأدائية
                    { id: "THEATRE", presetKey: null, ar: "عروض مسرحية وإنتاج حي", en: "Theatre Play", sectorId: "THEATRE_PERFORMING_ARTS", icon: Theater, descAr: "مسرحيات وتوزيع صفوف ومقاعد منظم", descEn: "Theatre productions & tiered row seating" },
                    { id: "PERFORMING_ARTS", presetKey: null, ar: "أمسيات موسيقية وفنون أدائية", en: "Performing Arts", sectorId: "THEATRE_PERFORMING_ARTS", icon: Clapperboard, descAr: "حفلات موسيقية وفنون أدائية وتراثية", descEn: "Concerts & cultural performing arts" },

                    // أخرى
                    { id: "OTHER", presetKey: null, ar: "مناسبات مخصصة أخرى", en: "Other", sectorId: "CORPORATE", icon: Plus, descAr: "تخصيص كامل للأدوات والخيارات", descEn: "Fully customizable event settings" },
                  ]
                    .filter((type) => sectorFilter === "ALL" || type.sectorId === sectorFilter)
                    .map((type) => {
                      const TypeIcon = type.icon;
                      const cardKey = type.presetKey || type.id;
                      const isSelected =
                        formData.eventType === type.id &&
                        ((type.presetKey === "EID" && formData.occasionPreset === "EID") ||
                          (type.presetKey === "KIDS" && formData.occasionPreset === "KIDS") ||
                          (type.presetKey !== "EID" &&
                            type.presetKey !== "KIDS" &&
                            formData.occasionPreset !== "EID" &&
                            formData.occasionPreset !== "KIDS"));
                      return (
                        <button
                          key={cardKey}
                          data-event-type={cardKey}
                          type="button"
                          onClick={() => handleEventTypeSelect(type.id, type.presetKey)}
                          className={`p-4 rounded-2xl border text-start transition-all cursor-pointer flex flex-col justify-between min-h-[135px] group ${
                            isSelected
                              ? "border-[#BC9368] bg-[#BC9368]/15 shadow-[0_4px_20px_rgba(188,147,104,0.25)] text-[#FFFFFF]"
                              : "border-[#5A5759]/30 bg-[#252322] text-[#D4D0CD] hover:border-[#BC9368]/50 hover:bg-[#2F2C2B]"
                          }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <div
                              className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${
                                isSelected
                                  ? "bg-[#BC9368] text-[#0C0A0A]"
                                  : "bg-[#1B1B1B] text-[#BC9368] border border-[#BC9368]/30 group-hover:border-[#BC9368]"
                              }`}
                            >
                              <TypeIcon className="w-4 h-4" />
                            </div>
                            {isSelected && <Check className="w-4 h-4 text-[#BC9368]" />}
                          </div>
                          <div className="mt-2">
                            <div className="font-bold text-xs sm:text-sm text-[#FFFFFF] font-arabic">
                              {locale === "ar" ? type.ar : type.en}
                            </div>
                            <div className="text-[10px] sm:text-[11px] text-[#D4D0CD]/70 mt-1 line-clamp-2">
                              {locale === "ar" ? type.descAr : type.descEn}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                </div>

                {/* Corporate/Conference Quick Brand Identity CTA */}
                {["CONFERENCE", "CORPORATE", "PRODUCT_LAUNCH", "WORKSHOP", "EXHIBITION"].includes(formData.eventType) && (
                  <div className="p-3.5 rounded-xl border border-[#BC9368]/40 bg-[#1B1B1B] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 text-[#E4D3C4]">
                      <Building2 className="w-4 h-4 text-[#BC9368] shrink-0" />
                      <span>
                        {locale === "ar"
                          ? "يمكنك رفع شعار الشركة أو المؤتمر واختيار ألوان العلامة التجارية في الخطوة 5 (الهوية والدعوة)."
                          : "Upload your organization or conference logo and brand palette in Step 5 (Brand & Identity)."}
                      </span>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setCurrentStep(5)}
                      className="text-xs border-[#BC9368]/50 text-[#D5B490] shrink-0 cursor-pointer"
                    >
                      {locale === "ar" ? "تخصيص الشعار والألوان" : "Customize Logo & Colors"}
                    </Button>
                  </div>
                )}

                {/* Scope Notice for Specific Sectors */}
                {(() => {
                  const profile = getSectorProfileByEventType(formData.eventType);
                  if (profile.features.scopeNoticeAr) {
                    return (
                      <div className="p-3.5 rounded-xl border border-[#BC9368]/30 bg-[#BC9368]/10 flex items-start gap-2.5 text-xs text-[#BC9368]">
                        <Info className="w-4 h-4 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-medium">
                            {locale === "ar" ? profile.features.scopeNoticeAr : profile.features.scopeNoticeEn}
                          </p>
                        </div>
                      </div>
                    );
                  }
                  return null;
                })()}
              </div>
            )}

            {/* Step 2: Access Model */}
            {currentStep === 2 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    id: "PRIVATE_INVITATION",
                    ar: "دعوة خاصة (Private Invitation)",
                    descAr: "دعوات مخصصة بروابط VIP فردية مع إدارة المرافقين والاعتذارات",
                    descEn: "Tokenized VIP links with companion tracking",
                  },
                  {
                    id: "FREE_REGISTRATION",
                    ar: "تسجيل مجاني (Free Registration)",
                    descAr: "صفحة عامة للتسجيل وإصدار فوري لبطاقة الدخول مع رمز QR",
                    descEn: "Public form with instant digital pass issuance",
                  },
                  {
                    id: "PAID_TICKETS",
                    ar: "تذاكر مدفوعة (Paid Tickets)",
                    descAr: "فئات تذاكر متعددة مع حجز السعة وبوابات الدفع الإلكترونية",
                    descEn: "Tiered ticketing with 15-minute inventory locks",
                  },
                  {
                    id: "MIXED",
                    ar: "نموذج مدمج (Mixed Access)",
                    descAr: "دمج الدعوات الخاصة للـ VIP مع تسجيل عام أو تذاكر مدفوعة",
                    descEn: "Combine private invitations with public registration",
                  },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => handleAccessModelSelect(m.id)}
                    className={`p-5 rounded-2xl border text-start transition-all cursor-pointer ${
                      formData.accessModel === m.id
                        ? "border-[#BC9368] bg-[#BC9368]/10 text-[#FFFFFF]"
                        : "border-[#5A5759]/40 bg-[#1B1B1B] text-[#D4D0CD] hover:border-[#5A5759]"
                    }`}
                  >
                    <div className="font-bold text-sm text-[#BC9368] mb-1">{m.ar}</div>
                    <div className="text-xs text-[#D4D0CD] leading-relaxed">{locale === "ar" ? m.descAr : m.descEn}</div>
                  </button>
                ))}
              </div>
            )}

            {/* Step 3: Event Information */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <Input
                  label={locale === "ar" ? "اسم المناسبة *" : "Event Name *"}
                  value={formData.name}
                  onChange={(e) => handleFieldChange("name", e.target.value)}
                  placeholder="مثال: زفاف أحمد وسارة"
                />

                <Input
                  label={locale === "ar" ? "وصف مختصر" : "Short Description"}
                  value={formData.shortDescription}
                  onChange={(e) => handleFieldChange("shortDescription", e.target.value)}
                  placeholder="عبارة ترحيبية تظهر في بطاقة الدعوة"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label={locale === "ar" ? "تاريخ البداية *" : "Start Date *"}
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => handleFieldChange("startDate", e.target.value)}
                  />
                  <Input
                    label={locale === "ar" ? "وقت البداية" : "Start Time"}
                    type="time"
                    value={formData.startTime}
                    onChange={(e) => handleFieldChange("startTime", e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label={locale === "ar" ? "اسم القاعة / المكان" : "Venue Name"}
                    value={formData.venueName}
                    onChange={(e) => handleFieldChange("venueName", e.target.value)}
                    placeholder="قاعة الفخامة الكبرى"
                  />
                  <Input
                    label={locale === "ar" ? "العنوان أو المدينة" : "Address / City"}
                    value={formData.address}
                    onChange={(e) => handleFieldChange("address", e.target.value)}
                    placeholder="الرياض، طريق التخصصي"
                  />
                </div>

                <Input
                  label={locale === "ar" ? "تعليمات خاصة للحضور" : "Guest Instructions"}
                  value={formData.instructions}
                  onChange={(e) => handleFieldChange("instructions", e.target.value)}
                  placeholder="مثال: نعتذر عن قبول التصوير / يرجى إبراز رمز الدخول عند البوابة"
                />
              </div>
            )}

            {/* Step 4: Schedule */}
            {currentStep === 4 && (
              <div className="space-y-4 text-start">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#FFFFFF]">
                    {locale === "ar" ? "فقرات البرنامج والجدول الزمني" : "Timeline Schedule Items"}
                  </h3>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const newSchedules = [
                        ...formData.schedules,
                        { id: Date.now().toString(), title: "فقرة جديدة", time: "09:00 م", description: "" },
                      ];
                      handleFieldChange("schedules", newSchedules);
                    }}
                  >
                    <Plus className="w-3.5 h-3.5 me-1" />
                    {locale === "ar" ? "إضافة فقرة" : "Add Milestone"}
                  </Button>
                </div>

                <div className="space-y-3">
                  {formData.schedules.map((item, idx) => (
                    <div key={item.id} className="p-4 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 flex gap-4 items-start">
                      <div className="w-8 h-8 rounded-full bg-[#252322] border border-[#BC9368]/30 flex items-center justify-center text-xs font-bold text-[#BC9368]">
                        {idx + 1}
                      </div>
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <Input
                          label={locale === "ar" ? "الوقت" : "Time"}
                          value={item.time || ""}
                          onChange={(e) => {
                            const updated = [...formData.schedules];
                            updated[idx]!.time = e.target.value;
                            handleFieldChange("schedules", updated);
                          }}
                        />
                        <div className="sm:col-span-2">
                          <Input
                            label={locale === "ar" ? "عنوان الفقرة" : "Title"}
                            value={item.title}
                            onChange={(e) => {
                              const updated = [...formData.schedules];
                              updated[idx]!.title = e.target.value;
                              handleFieldChange("schedules", updated);
                            }}
                          />
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          const updated = formData.schedules.filter((_, i) => i !== idx);
                          handleFieldChange("schedules", updated);
                        }}
                        className="mt-6 text-[#ABA49D] hover:text-red-400 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 5: Brand & Identity */}
            {currentStep === 5 && (
              <div className="space-y-6 text-start">
                {/* Dedicated Company / Organization Brand Logo & Colors Block */}
                <div
                  data-testid="wizard-brand-identity-block"
                  className="p-5 rounded-2xl bg-[#1B1B1B] border border-[#BC9368]/40 space-y-5 shadow-lg"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#5A5759]/30 pb-3">
                    <div>
                      <h3 className="text-sm font-bold text-[#FFFFFF] flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-[#BC9368]" />
                        <span>
                          {locale === "ar"
                            ? "هوية الشركة / المؤسسة (الشعار والألوان)"
                            : "Organization & Brand Identity (Logo & Colors)"}
                        </span>
                      </h3>
                      <p className="text-[11px] text-[#D4D0CD] mt-0.5">
                        {locale === "ar"
                          ? "ارفع شعار الشركة أو المؤتمر أو ألصق رابط الشعار واختر ألوان العلامة التجارية لتنعكس في الدعوة والبطاقات."
                          : "Upload a brand logo or paste a logo URL, then pick your Primary & Accent brand colors."}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        data-testid="wizard-import-brand-kit-btn"
                        onClick={() => void handleImportSavedBrandKit()}
                        disabled={brandKitImporting}
                        className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#D4AF37]/20 to-[#BC9368]/15 border border-[#D4AF37]/55 text-[11px] font-bold text-[#FDE68A] hover:border-[#FDE68A] transition cursor-pointer disabled:opacity-60"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>
                          {brandKitImporting
                            ? locale === "ar"
                              ? "جارٍ الاستيراد..."
                              : "Importing..."
                            : locale === "ar"
                            ? "استيراد هوية AI Brand Kit المحفوظة"
                            : "Import Saved AI Brand Kit"}
                        </span>
                      </button>
                      <span
                        className="w-4 h-4 rounded-full border border-white/25"
                        style={{ backgroundColor: formData.brandPrimaryColor }}
                        title={formData.brandPrimaryColor}
                      />
                      <span
                        className="w-4 h-4 rounded-full border border-white/25"
                        style={{ backgroundColor: formData.brandAccentColor }}
                        title={formData.brandAccentColor}
                      />
                    </div>
                  </div>

                  {brandKitImportedLabel && (
                    <div
                      data-testid="wizard-brand-kit-imported-badge"
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-200"
                    >
                      <span className="inline-flex items-center gap-1.5 font-bold">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>
                          {locale === "ar"
                            ? `تم استيراد هوية "${brandKitImportedLabel}" بنجاح`
                            : `Imported "${brandKitImportedLabel}" Brand Kit`}
                        </span>
                      </span>
                      <Link
                        href="/business-circle?tab=ai-brand-kit"
                        className="text-[11px] font-bold underline text-[#FDE68A] hover:text-white"
                      >
                        {locale === "ar" ? "تعديل الهوية" : "Edit Kit"}
                      </Link>
                    </div>
                  )}

                  {/* Logo FileReader Upload + URL Paste + Live Preview */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    <div className="md:col-span-3 flex flex-col items-center justify-center p-4 rounded-xl bg-[#252322] border border-[#5A5759]/30 min-h-[112px]">
                      {formData.brandLogoUrl ? (
                        <div className="flex flex-col items-center gap-2">
                          <img
                            data-testid="wizard-brand-logo-preview"
                            src={formData.brandLogoUrl}
                            alt={locale === "ar" ? "معاينة الشعار" : "Brand Logo Preview"}
                            className="w-16 h-16 rounded-xl object-contain border-2 bg-[#141210] p-1"
                            style={{ borderColor: formData.brandPrimaryColor }}
                          />
                          <button
                            type="button"
                            onClick={() => handleFieldChange("brandLogoUrl", "")}
                            className="inline-flex items-center gap-1 text-[11px] text-red-400 hover:underline cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                            <span>{locale === "ar" ? "إزالة الشعار" : "Remove"}</span>
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-1.5 text-[#ABA49D] text-center">
                          <ImageIcon className="w-7 h-7 text-[#BC9368]/60" />
                          <span className="text-[10px]">
                            {locale === "ar" ? "معاينة الشعار" : "Logo Preview"}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="md:col-span-9 space-y-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold text-xs cursor-pointer transition-colors">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{locale === "ar" ? "رفع ملف الشعار (PNG / JPG / SVG)" : "Upload Logo File"}</span>
                          <input
                            data-testid="wizard-brand-logo-file-input"
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/svg+xml"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = "";
                              handleBrandLogoFileChange(file);
                            }}
                          />
                        </label>
                        <span className="text-[11px] text-[#ABA49D]">
                          {locale === "ar" ? "أو أدخل رابط الشعار مباشرة:" : "or paste logo URL:"}
                        </span>
                      </div>

                      <Input
                        data-testid="wizard-brand-logo-url-input"
                        label={locale === "ar" ? "رابط الشعار (Brand Logo URL)" : "Brand Logo URL"}
                        value={formData.brandLogoUrl}
                        onChange={(e) => handleFieldChange("brandLogoUrl", e.target.value)}
                        placeholder="https://example.com/company-logo.png"
                        dir="ltr"
                      />

                      {brandLogoError && (
                        <div className="p-2 rounded-lg bg-red-950/40 border border-red-500/30 text-[11px] text-red-300">
                          {brandLogoError}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Primary, Accent, and Surface Color Pickers */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#5A5759]/25">
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-[#D4D0CD] block">
                        {locale === "ar" ? "اللون الأساسي للعلامة (Primary)" : "Primary Brand Color"}
                      </label>
                      <div className="flex items-center gap-3">
                        <input
                          data-testid="wizard-brand-primary-color"
                          type="color"
                          value={formData.brandPrimaryColor}
                          onChange={(e) => handleFieldChange("brandPrimaryColor", e.target.value)}
                          className="w-12 h-10 rounded-lg cursor-pointer bg-transparent border border-[#5A5759]"
                        />
                        <span dir="ltr" className="font-mono text-sm text-[#D5B490]">
                          {formData.brandPrimaryColor}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-medium text-[#D4D0CD] block">
                        {locale === "ar" ? "اللون الثانوي المميز (Accent)" : "Accent Brand Color"}
                      </label>
                      <div className="flex items-center gap-3">
                        <input
                          data-testid="wizard-brand-accent-color"
                          type="color"
                          value={formData.brandAccentColor}
                          onChange={(e) => handleFieldChange("brandAccentColor", e.target.value)}
                          className="w-12 h-10 rounded-lg cursor-pointer bg-transparent border border-[#5A5759]"
                        />
                        <span dir="ltr" className="font-mono text-sm text-[#D5B490]">
                          {formData.brandAccentColor}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-medium text-[#D4D0CD] block">
                        {locale === "ar" ? "لون البطاقات والأسطح" : "Surface Container Color"}
                      </label>
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={formData.secondaryColor}
                          onChange={(e) => handleFieldChange("secondaryColor", e.target.value)}
                          className="w-12 h-10 rounded-lg cursor-pointer bg-transparent border border-[#5A5759]"
                        />
                        <span dir="ltr" className="font-mono text-sm text-[#D4D0CD]">
                          {formData.secondaryColor}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Luxury Swatches */}
                  <div className="space-y-2 pt-2 border-t border-[#5A5759]/25">
                    <span className="text-xs font-semibold text-[#D4D0CD] block">
                      {locale === "ar" ? "باقات ألوان فاخرة جاهزة (Swatches):" : "Quick Luxury Brand Swatches:"}
                    </span>
                    <div
                      data-testid="wizard-brand-luxury-swatches"
                      className="grid grid-cols-2 sm:grid-cols-3 gap-2.5"
                    >
                      {BRAND_LUXURY_SWATCHES.map((swatch) => {
                        const isSwatchActive =
                          formData.brandPrimaryColor.toLowerCase() === swatch.primary.toLowerCase() &&
                          formData.brandAccentColor.toLowerCase() === swatch.accent.toLowerCase();
                        return (
                          <button
                            key={swatch.id}
                            type="button"
                            data-testid={`wizard-swatch-${swatch.id}`}
                            onClick={() => handleBrandSwatchSelect(swatch)}
                            className={`min-h-[44px] px-3 py-2 rounded-xl border text-start transition-all cursor-pointer flex items-center justify-between gap-2 ${
                              isSwatchActive
                                ? "border-[#BC9368] bg-[#BC9368]/15 ring-1 ring-[#BC9368]"
                                : "border-[#5A5759]/35 bg-[#252322] hover:border-[#BC9368]/60"
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-white truncate">
                                {locale === "ar" ? swatch.nameAr : swatch.nameEn}
                              </div>
                              <div dir="ltr" className="text-[10px] font-mono text-[#D4D0CD]">
                                {swatch.primary}
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-white/25"
                                style={{ backgroundColor: swatch.primary }}
                              />
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-white/25"
                                style={{ backgroundColor: swatch.accent }}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40">
                  <span className="text-xs font-medium text-[#D5B490] block mb-1">
                    {locale === "ar" ? "خط العرض والطباعة المعتمد" : "Typography Direction"}
                  </span>
                  <p className="text-sm text-[#FFFFFF] font-medium">IBM Plex Sans Arabic & Inter</p>
                  <p className="text-xs text-[#ABA49D] mt-1">
                    {locale === "ar" ? "يدعم الخطوط الفاخرة للواجهات العربية والإنجليزية" : "Engineered for Dark Luxury hierarchy"}
                  </p>
                </div>
              </div>
            )}

            {/* Step 6: Access Setup */}
            {currentStep === 6 && (
              <div className="space-y-4 text-start">
                <div className="p-4 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-sm text-[#FFFFFF]">
                      {locale === "ar" ? "نظام إدارة الضيوف والدعوات الخاصة" : "Guest Management & VIP Links"}
                    </div>
                    <div className="text-xs text-[#D4D0CD]">
                      {locale === "ar" ? "تفعيل استيراد القوائم وتتبع الموافقات والمرافقين" : "Enable guestlist imports and RSVP tracking"}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.guestModeEnabled}
                    onChange={(e) => handleFieldChange("guestModeEnabled", e.target.checked)}
                    className="w-5 h-5 accent-[#BC9368] cursor-pointer"
                  />
                </div>

                <div className="p-4 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-sm text-[#FFFFFF]">
                      {locale === "ar" ? "بوابة التسجيل المجاني" : "Free Registration Portal"}
                    </div>
                    <div className="text-xs text-[#D4D0CD]">
                      {locale === "ar" ? "إصدار بطاقات الحضور الفورية عبر النموذج العام" : "Issue free attendee badges via public form"}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.registrationEnabled}
                    onChange={(e) => handleFieldChange("registrationEnabled", e.target.checked)}
                    className="w-5 h-5 accent-[#BC9368] cursor-pointer"
                  />
                </div>

                <div className="p-4 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-sm text-[#FFFFFF]">
                      {locale === "ar" ? "فئات التذاكر المدفوعة" : "Paid Ticket Tiering"}
                    </div>
                    <div className="text-xs text-[#D4D0CD]">
                      {locale === "ar" ? "حجز السعة وبوابات الدفع الإلكتروني" : "Inventory locks and checkout integration"}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.ticketingEnabled}
                    onChange={(e) => handleFieldChange("ticketingEnabled", e.target.checked)}
                    className="w-5 h-5 accent-[#BC9368] cursor-pointer"
                  />
                </div>
              </div>
            )}

            {/* Step 7: Review & Publish */}
            {currentStep === 7 && (
              <div className="space-y-4 text-start">
                <div className="p-5 rounded-2xl bg-[#1B1B1B] border border-[#BC9368]/40 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {formData.brandLogoUrl && (
                        <img
                          src={formData.brandLogoUrl}
                          alt={formData.name}
                          className="w-10 h-10 rounded-xl object-contain border bg-[#141210] p-0.5 shrink-0"
                          style={{ borderColor: formData.brandPrimaryColor }}
                        />
                      )}
                      <h3 className="text-lg font-bold text-[#FFFFFF]">{formData.name}</h3>
                    </div>
                    <Badge variant="gold">{formData.eventType}</Badge>
                  </div>
                  <p className="text-xs text-[#D4D0CD]">{formData.shortDescription}</p>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-[#5A5759]/30">
                    <div>
                      <span className="text-[#ABA49D]">{locale === "ar" ? "الموعد: " : "Date: "}</span>
                      <span className="text-[#FFFFFF]">{formData.startDate}</span>
                    </div>
                    <div>
                      <span className="text-[#ABA49D]">{locale === "ar" ? "القاعة: " : "Venue: "}</span>
                      <span className="text-[#FFFFFF]">{formData.venueName}</span>
                    </div>
                    <div>
                      <span className="text-[#ABA49D]">{locale === "ar" ? "نموذج الدخول: " : "Model: "}</span>
                      <span className="text-[#BC9368]">{formData.accessModel}</span>
                    </div>
                    <div>
                      <span className="text-[#ABA49D]">{locale === "ar" ? "فقرات البرنامج: " : "Milestones: "}</span>
                      <span className="text-[#FFFFFF]">{formData.schedules.length} فقرات</span>
                    </div>
                    <div className="col-span-2 flex items-center gap-2 pt-1">
                      <span className="text-[#ABA49D]">{locale === "ar" ? "ألوان الهوية: " : "Brand Colors: "}</span>
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/25 inline-block"
                        style={{ backgroundColor: formData.brandPrimaryColor }}
                      />
                      <span dir="ltr" className="font-mono text-[11px] text-[#D4D0CD]">{formData.brandPrimaryColor}</span>
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/25 inline-block ms-2"
                        style={{ backgroundColor: formData.brandAccentColor }}
                      />
                      <span dir="ltr" className="font-mono text-[11px] text-[#D4D0CD]">{formData.brandAccentColor}</span>
                    </div>
                  </div>
                </div>

                {/* Validation checklist if any required fields are missing */}
                {validationIssues.length > 0 && (
                  <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/50 space-y-3">
                    <div className="flex items-center gap-2 text-amber-300 font-bold text-xs">
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>{locale === "ar" ? "بيانات إلزامية مطلوبة قبل النشر:" : "Required fields before publishing:"}</span>
                    </div>
                    <div className="space-y-2">
                      {validationIssues.map((issue, idx) => (
                        <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs bg-[#1B1B1B]/90 p-3 rounded-lg border border-amber-500/20">
                          <div className="text-start">
                            <div className="text-[#FFFFFF] font-bold">{locale === "ar" ? issue.labelAr : issue.labelEn}</div>
                            <div className="text-[11px] text-amber-200/90">{locale === "ar" ? issue.messageAr : issue.messageEn}</div>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-[11px] h-7 px-3 border-amber-500/40 text-amber-300 hover:bg-amber-500/10 cursor-pointer self-start sm:self-auto shrink-0"
                            onClick={() => setCurrentStep(issue.stepId)}
                          >
                            {locale === "ar" ? `الذهاب إلى الخطوة ${issue.stepId} (${issue.stepTitleAr})` : `Go to Step ${issue.stepId}`}
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="p-4 rounded-xl bg-[#252322] border border-[#5A5759]/30 text-xs text-[#D4D0CD]">
                  {locale === "ar"
                    ? "عند النقر على 'اعتماد ونشر المناسبة'، سيتم تفعيل رابط الدعوة للضيوف وإتاحة تأكيد الحضور مباشرة."
                    : "Publishing immediately activates the invitation link and live guest RSVP."}
                </div>
              </div>
            )}
          </CardContent>

          <CardFooter className="flex items-center justify-between">
            <Button
              variant="secondary"
              size="sm"
              disabled={currentStep === 1 || isPublishing}
              onClick={() => {
                saveDraft(false);
                setCurrentStep((prev) => Math.max(1, prev - 1));
              }}
            >
              <BackArrowIcon className="w-4 h-4 me-1.5" />
              {locale === "ar" ? "السابق" : "Previous"}
            </Button>

            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => saveDraft(true)}
                isLoading={isSaving}
                disabled={isPublishing}
              >
                {locale === "ar" ? "حفظ المسودة الآن" : "Save Draft"}
              </Button>

              {currentStep < 7 ? (
                <Button
                  size="sm"
                  onClick={() => {
                    saveDraft(false);
                    setCurrentStep((prev) => Math.min(7, prev + 1));
                  }}
                >
                  {locale === "ar" ? "التالي" : "Next"}
                  <ArrowIcon className="w-4 h-4 ms-1.5" />
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={handlePublish}
                  isLoading={isPublishing}
                  disabled={isPublishing || isSaving}
                  className="bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] font-bold cursor-pointer"
                >
                  {isPublishing
                    ? locale === "ar"
                      ? "جاري النشر..."
                      : "Publishing..."
                    : locale === "ar"
                    ? "اعتماد ونشر المناسبة"
                    : "Publish Event"}
                </Button>
              )}
            </div>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}

export default function CreateEventWizardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-[#BC9368] animate-spin" />
        </div>
      }
    >
      <WizardContent />
    </Suspense>
  );
}
