"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import {
  OCCASION_WORLDS,
  buildConciergeRecommendation,
  generateProInvitationCopySuite,
  resolveOccasionWorld,
  resolveOccasionBlessing,
  type OccasionWorldSlug,
  type ConciergeInvitationSpec,
  type CopywritingStyle,
  type KidsPolicy,
  type ProCopySuiteResult,
  type ProCopyVariation,
} from "@sharrifna/shared";
import { InvitationOpeningExperience } from "@/components/invitation/InvitationOpeningExperience";
import { VideoReelGenerator } from "@/components/invitation/VideoReelGenerator";
import {
  CINEMA_THEMES_META,
  SOUNDTRACK_MOODS_META,
  resolveDefaultCinemaPreset,
  type CinemaThemeId,
  type SoundtrackMood,
} from "@/components/invitation/cinema-reel-renderer";
import {
  Sparkles,
  Send,
  Wand2,
  Film,
  MailOpen,
  ArrowLeft,
  ArrowRight,
  MapPin,
  Calendar,
  HelpCircle,
  CheckCircle2,
  Feather,
  Copy,
  Check,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Palette,
  Upload,
  Trash2,
  Building2,
} from "lucide-react";

interface SavedBrandKitPayload {
  organizationName?: string | null;
  logoUrl?: string | null;
  primaryColor?: string | null;
  secondaryColor?: string | null;
  accentColor?: string | null;
  typography?: string | null;
  taglineAr?: string | null;
  taglineEn?: string | null;
}

function parseSavedBrandKit(raw: unknown): SavedBrandKitPayload | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const candidate =
    obj.brandKit && typeof obj.brandKit === "object"
      ? (obj.brandKit as Record<string, unknown>)
      : obj;
  const orgName =
    typeof candidate.organizationName === "string"
      ? candidate.organizationName
      : typeof obj.organizationName === "string"
      ? obj.organizationName
      : "";
  const logoUrl =
    typeof candidate.logoUrl === "string"
      ? candidate.logoUrl
      : typeof candidate.brandLogoUrl === "string"
      ? candidate.brandLogoUrl
      : "";
  const primaryColor = typeof candidate.primaryColor === "string" ? candidate.primaryColor : "";
  const secondaryColor = typeof candidate.secondaryColor === "string" ? candidate.secondaryColor : "";
  const accentColor = typeof candidate.accentColor === "string" ? candidate.accentColor : "";
  const taglineAr = typeof candidate.taglineAr === "string" ? candidate.taglineAr : "";
  const taglineEn = typeof candidate.taglineEn === "string" ? candidate.taglineEn : "";
  if (!orgName && !logoUrl && !primaryColor && !accentColor) return null;
  return {
    organizationName: orgName || undefined,
    logoUrl: logoUrl || undefined,
    primaryColor: primaryColor || undefined,
    secondaryColor: secondaryColor || undefined,
    accentColor: accentColor || undefined,
    taglineAr: taglineAr || undefined,
    taglineEn: taglineEn || undefined,
  };
}

const BRAND_COLOR_PRESETS = [
  { id: "royal-gold", labelAr: "ذهبي ملكي", labelEn: "Royal Gold", primary: "#BC9368", accent: "#FDE68A" },
  { id: "summit-navy", labelAr: "أزرق مؤتمرات", labelEn: "Summit Navy", primary: "#1D4ED8", accent: "#93C5FD" },
  { id: "emerald-exec", labelAr: "زمردي مؤسسي", labelEn: "Emerald Exec", primary: "#047857", accent: "#A7F3D0" },
  { id: "burgundy-vip", labelAr: "عنابي فاخر", labelEn: "Burgundy VIP", primary: "#9F1239", accent: "#FBCFE8" },
] as const;

export interface AIConciergeDesignerProps {
  initialWorldSlug?: OccasionWorldSlug;
  compact?: boolean;
}

export function AIConciergeDesigner({
  initialWorldSlug = "weddings",
  compact = false,
}: AIConciergeDesignerProps) {
  const { locale, direction } = useDirection();
  const isAr = locale === "ar";
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;
  const PrevArrowIcon = direction === "rtl" ? ArrowRight : ArrowLeft;

  const initialWorld = useMemo(
    () => resolveOccasionWorld(initialWorldSlug),
    [initialWorldSlug]
  );

  // 3-Step Guided Wizard State: 1 = Occasion & Info, 2 = Literary Tone & Copy, 3 = Cinema Director & Launch
  const [studioStep, setStudioStep] = useState<1 | 2 | 3>(1);
  const [showSmartPromptBox, setShowSmartPromptBox] = useState(false);
  const [showBrandKit, setShowBrandKit] = useState(false);

  const [selectedWorld, setSelectedWorld] = useState<OccasionWorldSlug>(initialWorld.slug);
  const [brandLogoUrl, setBrandLogoUrl] = useState<string>("");
  const [brandPrimaryColor, setBrandPrimaryColor] = useState<string>(initialWorld.accentColor || "#BC9368");
  const [brandAccentColor, setBrandAccentColor] = useState<string>("#D5B490");
  const [hasCustomBrandColors, setHasCustomBrandColors] = useState(false);
  const [savedBrandKit, setSavedBrandKit] = useState<SavedBrandKitPayload | null>(null);
  const [brandKitAppliedLabel, setBrandKitAppliedLabel] = useState<string | null>(null);
  const [brandKitLoading, setBrandKitLoading] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [previewMode, setPreviewMode] = useState<"card" | "video">("card");
  const [spec, setSpec] = useState<ConciergeInvitationSpec>(() =>
    buildConciergeRecommendation({
      prompt: (isAr ? initialWorld.aiQuickPromptsAr[0] : initialWorld.aiQuickPromptsEn[0]) || "دعوة فاخرة",
      locale,
      preferredWorld: initialWorld.slug,
    })
  );

  const initialBlessing = useMemo(
    () => resolveOccasionBlessing(initialWorld.slug),
    [initialWorld.slug]
  );

  // Active reel script enrichments fed from live form inputs, AI Concierge, or Pro Copywriter
  const [reelEnrichment, setReelEnrichment] = useState<{
    blessingText: string;
    hostsText: string;
    timeStr: string;
    closingText: string;
    etiquetteText: string;
  }>({
    blessingText: isAr ? initialBlessing.subShortAr : initialBlessing.quoteEn,
    hostsText: "",
    timeStr: isAr ? "الساعة ٧:٣٠ مساءً" : "7:30 PM",
    closingText: initialBlessing.isMarriage
      ? isAr
        ? "وبحضوركم يتم لنا الفرح والسرور"
        : "With Your Presence, Our Joy Is Complete"
      : isAr
      ? "حضوركم يزيد فرحتنا نوراً وبهاءً"
      : "Your presence makes our celebration complete",
    etiquetteText: initialBlessing.isMarriage
      ? isAr
        ? "نرجو عدم اصطحاب الأطفال"
        : "Adults-only celebration"
      : "",
  });

  // Guided Inputs & Pro Literary Copywriter State (live-reflected on Sticky Preview)
  const [cwStyle, setCwStyle] = useState<CopywritingStyle>("PRINCESS_FAIRY");
  const [cwNames, setCwNames] = useState("");
  const [cwHosts, setCwHosts] = useState("");
  const [cwVenue, setCwVenue] = useState("");
  const [cwDate, setCwDate] = useState("");
  const [cwTime, setCwTime] = useState(isAr ? "الساعة ٧:٣٠ مساءً" : "7:30 PM");
  const [cwKidsPolicy, setCwKidsPolicy] = useState<KidsPolicy>(
    initialBlessing.isMarriage ? "NO_KIDS" : "NONE"
  );
  const [cwSuite, setCwSuite] = useState<ProCopySuiteResult>(() =>
    generateProInvitationCopySuite({
      occasionWorld: initialWorld.slug,
      style: "PRINCESS_FAIRY",
      language: locale,
      kidsPolicy: initialBlessing.isMarriage ? "NO_KIDS" : "NONE",
    })
  );
  const [selectedVarIdx, setSelectedVarIdx] = useState(0);
  const [cwLoading, setCwLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const initialCinemaPreset = useMemo(
    () =>
      resolveDefaultCinemaPreset({
        openerVariant: initialWorld.defaultOpener,
        particleMood: initialWorld.particleMood,
        worldSlug: initialWorld.slug,
      }),
    [initialWorld]
  );
  const [cinemaTheme, setCinemaTheme] = useState<CinemaThemeId>(initialCinemaPreset.cinemaTheme);
  const [soundtrackMood, setSoundtrackMood] = useState<SoundtrackMood>(initialCinemaPreset.soundtrackMood);

  const syncCinemaPresetFromContext = (
    nextSpec: ConciergeInvitationSpec,
    nextStyle?: CopywritingStyle
  ) => {
    const resolved = resolveDefaultCinemaPreset({
      openerVariant: nextSpec.openerVariant,
      particleMood: nextSpec.particleMood,
      worldSlug: nextSpec.worldSlug,
      copyStyle: nextStyle,
    });
    setCinemaTheme(resolved.cinemaTheme);
    setSoundtrackMood(resolved.soundtrackMood);
  };

  const syncBlessingForWorld = (worldSlugOrType: string) => {
    const nextBlessing = resolveOccasionBlessing(worldSlugOrType);
    const isMarriageWorld = Boolean(nextBlessing.isMarriage);
    setCwKidsPolicy(isMarriageWorld ? "NO_KIDS" : "NONE");
    setReelEnrichment((prev) => ({
      ...prev,
      blessingText: isAr ? nextBlessing.subShortAr : nextBlessing.quoteEn,
      etiquetteText: isMarriageWorld
        ? isAr
          ? "نرجو عدم اصطحاب الأطفال"
          : "Adults-only celebration"
        : "",
      closingText: isMarriageWorld
        ? isAr
          ? "وبحضوركم يتم لنا الفرح والسرور"
          : "With Your Presence, Our Joy Is Complete"
        : nextBlessing.category === "conference"
        ? isAr
          ? "تشريفكم يثري حوارات هذا الملتقى ويثمر نجاحه"
          : "Your presence enriches our summit"
        : isAr
        ? "حضوركم يزيد فرحتنا نوراً وبهاءً"
        : "Your presence makes our celebration complete",
    }));
  };

  const handleBrandLogoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || typeof FileReader === "undefined") return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setBrandLogoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    let cancelled = false;
    async function hydrateSavedBrandKit() {
      let localKit: SavedBrandKitPayload | null = null;
      if (typeof window !== "undefined") {
        try {
          const cached = window.localStorage.getItem("invailix_active_brand_kit");
          if (cached) {
            localKit = parseSavedBrandKit(JSON.parse(cached));
            if (localKit && !cancelled) {
              setSavedBrandKit(localKit);
            }
          }
        } catch {
          // Ignore malformed localStorage cache
        }
      }

      try {
        const res = await fetch("/api/v1/business-circle");
        if (!res.ok) return;
        const json = await res.json();
        const apiKit = parseSavedBrandKit(json?.data?.brandKit || json?.data);
        if (apiKit && !cancelled) {
          setSavedBrandKit(apiKit);
        }
      } catch {
        if (localKit && !cancelled) {
          setSavedBrandKit(localKit);
        }
      }
    }
    void hydrateSavedBrandKit();
    return () => {
      cancelled = true;
    };
  }, []);

  const applySavedBrandKit = async () => {
    setBrandKitLoading(true);
    let kit = savedBrandKit;
    try {
      const res = await fetch("/api/v1/business-circle");
      if (res.ok) {
        const json = await res.json();
        const apiKit = parseSavedBrandKit(json?.data?.brandKit || json?.data);
        if (apiKit) {
          kit = apiKit;
          setSavedBrandKit(apiKit);
        }
      }
    } catch {
      // Fallback to localStorage below
    }

    if (!kit && typeof window !== "undefined") {
      try {
        const raw = window.localStorage.getItem("invailix_active_brand_kit");
        if (raw) kit = parseSavedBrandKit(JSON.parse(raw));
      } catch {
        // Ignore
      }
    }

    if (kit) {
      if (kit.logoUrl) {
        setBrandLogoUrl(kit.logoUrl);
      }
      if (kit.primaryColor) {
        setBrandPrimaryColor(kit.primaryColor);
        setHasCustomBrandColors(true);
      }
      if (kit.accentColor) {
        setBrandAccentColor(kit.accentColor);
        setHasCustomBrandColors(true);
      }
      const orgName = kit.organizationName?.trim() || "";
      const orgTone = (isAr ? kit.taglineAr : kit.taglineEn)?.trim() || "";
      if (orgName) {
        setCwHosts(orgName);
      }
      setSpec((prev) => ({
        ...prev,
        hostsText: orgName || prev.hostsText,
        accentColor: kit?.primaryColor || prev.accentColor,
        secondaryColor: kit?.secondaryColor || prev.secondaryColor,
        verseAr:
          kit?.taglineAr && isAr
            ? `${kit.taglineAr}\n${prev.verseAr}`
            : prev.verseAr,
        verseEn:
          kit?.taglineEn && !isAr
            ? `${kit.taglineEn}\n${prev.verseEn}`
            : prev.verseEn,
      }));
      setReelEnrichment((prev) => ({
        ...prev,
        hostsText: orgName || prev.hostsText,
        etiquetteText: orgTone || prev.etiquetteText,
        closingText: orgTone || prev.closingText,
      }));
      setShowBrandKit(true);
      setBrandKitAppliedLabel(orgName || (isAr ? "هوية AI Brand Kit" : "AI Brand Kit"));
    }
    setBrandKitLoading(false);
  };

  const effectivePrimaryColor = hasCustomBrandColors
    ? brandPrimaryColor
    : spec.accentColor || "#BC9368";
  const effectiveAccentColor = hasCustomBrandColors ? brandAccentColor : "#D5B490";

  const activeWorldObj = useMemo(
    () => resolveOccasionWorld(selectedWorld),
    [selectedWorld]
  );

  const syncLiveFieldsToPreview = (patch: {
    names?: string;
    hosts?: string;
    venue?: string;
    date?: string;
    time?: string;
  }) => {
    const nextNames = patch.names ?? cwNames;
    const nextHosts = patch.hosts ?? cwHosts;
    const nextVenue = patch.venue ?? cwVenue;
    const nextDate = patch.date ?? cwDate;
    const nextTime = patch.time ?? cwTime;

    setSpec((prev) => ({
      ...prev,
      titleAr: nextNames.trim() && isAr ? nextNames.trim() : prev.titleAr,
      titleEn: nextNames.trim() && !isAr ? nextNames.trim() : prev.titleEn,
      hostsText: nextHosts.trim() || prev.hostsText,
      venueName: nextVenue.trim() || prev.venueName,
      dateHint: nextDate.trim() || prev.dateHint,
    }));
    setReelEnrichment((prev) => ({
      ...prev,
      hostsText: nextHosts.trim() || prev.hostsText,
      timeStr: nextTime.trim() || prev.timeStr,
    }));
  };

  const runConcierge = async (textToSubmit: string, worldOverride?: OccasionWorldSlug) => {
    const cleanPrompt = textToSubmit.trim();
    if (!cleanPrompt) return;

    setIsLoading(true);
    try {
      const res = await fetch("/api/v1/ai/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: cleanPrompt,
          locale,
          preferredWorld: worldOverride || selectedWorld,
        }),
      });
      const json = await res.json();
      const resolvedSpec = json?.data?.spec || json?.data;
      if (json?.success && resolvedSpec?.worldSlug) {
        const nextSpec = resolvedSpec as ConciergeInvitationSpec;
        setSpec(nextSpec);
        setSelectedWorld(nextSpec.worldSlug as OccasionWorldSlug);
        syncCinemaPresetFromContext(nextSpec, cwStyle);
        syncBlessingForWorld(nextSpec.worldSlug);
      } else {
        const nextSpec = buildConciergeRecommendation({
          prompt: cleanPrompt,
          locale,
          preferredWorld: worldOverride || selectedWorld,
        });
        setSpec(nextSpec);
        syncCinemaPresetFromContext(nextSpec, cwStyle);
        syncBlessingForWorld(nextSpec.worldSlug);
      }
    } catch {
      const nextSpec = buildConciergeRecommendation({
        prompt: cleanPrompt,
        locale,
        preferredWorld: worldOverride || selectedWorld,
      });
      setSpec(nextSpec);
      syncCinemaPresetFromContext(nextSpec, cwStyle);
      syncBlessingForWorld(nextSpec.worldSlug);
    } finally {
      setIsLoading(false);
    }
  };

  const runCopywriter = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setCwLoading(true);
    const payload = {
      occasionWorld: selectedWorld,
      style: cwStyle,
      language: locale,
      honoreeNames: cwNames.trim(),
      hostsText: cwHosts.trim(),
      venue: cwVenue.trim(),
      dateStr: cwDate.trim(),
      timeStr: cwTime.trim(),
      kidsPolicy: cwKidsPolicy,
    };
    try {
      const res = await fetch("/api/v1/ai/copywriter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json?.success && Array.isArray(json?.data?.variations)) {
        setCwSuite(json.data as ProCopySuiteResult);
        setSelectedVarIdx(0);
      } else {
        setCwSuite(generateProInvitationCopySuite(payload));
        setSelectedVarIdx(0);
      }
    } catch {
      setCwSuite(generateProInvitationCopySuite(payload));
      setSelectedVarIdx(0);
    } finally {
      setCwLoading(false);
    }
  };

  const applyVariationToStage = (v: ProCopyVariation) => {
    setSpec((prev) => ({
      ...prev,
      titleAr: isAr ? v.headline : prev.titleAr,
      titleEn: !isAr ? v.headline : prev.titleEn,
      hostsText: v.hostsDeclaration,
      verseAr: isAr ? v.poeticVerse : prev.verseAr,
      verseEn: !isAr ? v.poeticVerse : prev.verseEn,
      venueName: cwVenue.trim() || prev.venueName,
      dateHint: cwDate.trim() || prev.dateHint,
    }));
    setReelEnrichment({
      blessingText: v.reelScript.act1Blessing,
      hostsText: v.reelScript.act1Hosts,
      timeStr: cwTime.trim() || (isAr ? "الساعة ٧:٣٠ مساءً" : "7:30 PM"),
      closingText: v.reelScript.act3Closing,
      etiquetteText: v.reelScript.act3Note,
    });
    syncCinemaPresetFromContext(spec, v.style);
    setPreviewMode("video");
    setStudioStep(3);
  };

  const handleCopyBlock = (key: string, text: string) => {
    if (!text) return;
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedId(key);
      setTimeout(() => setCopiedId(null), 2200);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runConcierge(prompt || (isAr ? activeWorldObj.aiQuickPromptsAr[0] : activeWorldObj.aiQuickPromptsEn[0]) || "");
  };

  const handleQuickPrompt = (samplePrompt: string, worldSlug?: OccasionWorldSlug) => {
    setPrompt(samplePrompt);
    runConcierge(samplePrompt, worldSlug);
  };

  const handleWorldChip = (slug: OccasionWorldSlug) => {
    setSelectedWorld(slug);
    const w = resolveOccasionWorld(slug);
    const sample = (isAr ? w.aiQuickPromptsAr[0] : w.aiQuickPromptsEn[0]) || "";
    setPrompt(sample);
    const preset = resolveDefaultCinemaPreset({
      openerVariant: w.defaultOpener,
      particleMood: w.particleMood,
      worldSlug: w.slug,
      copyStyle: cwStyle,
    });
    setCinemaTheme(preset.cinemaTheme);
    setSoundtrackMood(preset.soundtrackMood);
    syncBlessingForWorld(w.slug);
    runConcierge(sample, slug);
  };

  const goToStep = (nextStep: 1 | 2 | 3) => {
    setStudioStep(nextStep);
    if (nextStep === 2 && cwNames.trim()) {
      void runCopywriter();
    }
    if (nextStep === 3) {
      setPreviewMode("video");
    }
  };

  const activeVariation: ProCopyVariation | undefined = cwSuite.variations[selectedVarIdx] || cwSuite.variations[0];

  const copyStylesList: Array<{ id: CopywritingStyle; labelAr: string; labelEn: string }> = [
    { id: "PRINCESS_FAIRY", labelAr: "ملكي أميرات (فاخر)", labelEn: "Princess Fairytale" },
    { id: "POETIC_GULF", labelAr: "قصيدة وشعر عربي موزون", labelEn: "Poetic Heritage Verse" },
    { id: "MODERN_CHIC", labelAr: "عصري راقٍ (بسيط)", labelEn: "Modern Editorial" },
    { id: "CLASSIC_ROYAL", labelAr: "بروتوكولي رسمي فاخر", labelEn: "Royal Protocol" },
    { id: "WARM_FAMILY", labelAr: "عائلي دافئ حميم", labelEn: "Warm Family" },
  ];

  const stepsMeta = [
    {
      num: 1 as const,
      titleAr: "١. المناسبة والبيانات",
      titleEn: "1. Event Details",
      subAr: "العالم والأسماء والقاعة",
      subEn: "World, Names & Venue",
      testId: "studio-step-1-tab",
    },
    {
      num: 2 as const,
      titleAr: "٢. الصياغة والشعر",
      titleEn: "2. Literary Copy",
      subAr: "٣ مسودات + واتساب",
      subEn: "3 Drafts & WhatsApp",
      testId: "ai-copywriter-tab",
    },
    {
      num: 3 as const,
      titleAr: "٣. الإخراج والفيديو",
      titleEn: "3. Cinema Studio",
      subAr: "الثيم والموسيقى والتصدير",
      subEn: "Scene, Audio & Export",
      testId: "studio-step-3-tab",
    },
  ];

  return (
    <section
      id="ai-concierge"
      className="relative py-12 sm:py-16 lg:py-20 bg-[#0E0D0C] border-y border-[#BC9368]/20"
      dir={direction}
    >
      {/* Ambient Background Glow */}
      <div
        className="pointer-events-none absolute -top-24 inset-x-0 mx-auto w-[90%] max-w-4xl h-64 rounded-full blur-[110px] opacity-25"
        style={{ backgroundColor: effectivePrimaryColor }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-6">
        {/* Section Header + 3-Step Guided Progress Indicator */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl text-start">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#BC9368]/15 border border-[#BC9368]/40 text-xs font-bold text-[#E4D3C4]">
              <Wand2 className="w-3.5 h-3.5 text-[#BC9368]" />
              <span>{isAr ? "استوديو إنفايليكس المرشد (٣ خطوات واضحة)" : "INVAILIX Guided 3-Step AI Studio"}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#F5EFEA] leading-tight">
              {isAr
                ? "صمّم نصوصك وفيديو دعوتك السينمائي في ٣ خطوات"
                : "Compose Literary Invites & Cinema Reels in 3 Steps"}
            </h2>
          </div>

          <div className="text-xs text-[#ABA49D] font-semibold">
            {isAr
              ? `الخطوة الحالية: ${studioStep} من ٣`
              : `Current Step: ${studioStep} of 3`}
          </div>
        </div>

        {/* Visual 3-Step Progress Stepper */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {stepsMeta.map((st) => {
            const isActive = studioStep === st.num;
            const isDone = studioStep > st.num;
            return (
              <button
                key={st.num}
                type="button"
                data-testid={st.testId}
                onClick={() => goToStep(st.num)}
                className={`min-h-[56px] text-start px-4 py-3 rounded-2xl border transition flex items-center justify-between gap-2 cursor-pointer ${
                  isActive
                    ? "bg-[#BC9368]/20 border-[#BC9368] text-white shadow-[0_4px_24px_rgba(188,147,104,0.2)]"
                    : isDone
                    ? "bg-[#191612] border-emerald-500/40 text-[#E5E0DB] hover:border-[#BC9368]/60"
                    : "bg-[#141210] border-white/10 text-[#ABA49D] hover:text-white hover:border-[#BC9368]/40"
                }`}
              >
                <div>
                  <div className={`text-xs sm:text-sm font-black ${isActive ? "text-[#FDE68A]" : ""}`}>
                    {isAr ? st.titleAr : st.titleEn}
                  </div>
                  <div className="text-[11px] opacity-80 mt-0.5">{isAr ? st.subAr : st.subEn}</div>
                </div>
                {isDone && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Main Split Responsive Grid (Sticky Right Preview Column!) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT: Clean Single-Focus Step Card */}
          <div className="lg:col-span-6 min-w-0 rounded-3xl border border-[#BC9368]/30 bg-[#151311]/95 p-4 sm:p-6 shadow-2xl space-y-5 text-start">
            {/* STEP 1: OCCASION & CORE DETAILS */}
            {studioStep === 1 && (
              <div className="space-y-5 animate-fadeIn">
                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#D5B490]">
                    {isAr ? "اختر عالم المناسبة:" : "Choose your occasion world:"}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {OCCASION_WORLDS.map((w) => {
                      const active = selectedWorld === w.slug;
                      return (
                        <button
                          key={w.slug}
                          type="button"
                          onClick={() => handleWorldChip(w.slug)}
                          className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                            active
                              ? "bg-[#BC9368] text-[#0C0A0A] border-[#E4D3C4] shadow-[0_0_20px_rgba(188,147,104,0.35)]"
                              : "bg-[#1D1A17] text-[#D4D0CD] border-white/10 hover:border-[#BC9368]/50 hover:text-white"
                          }`}
                        >
                          {isAr ? w.nameAr : w.nameEn}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Clean Core Inputs Card (Live Synced to Sticky Preview!) */}
                <div className="rounded-2xl bg-[#110F0E] border border-white/10 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#F5EFEA]">
                      {isAr ? "البيانات الأساسية للدعوة" : "Core Invitation Details"}
                    </span>
                    <span className="text-[10px] text-[#ABA49D]">
                      {isAr ? "تحديث فوري في المعاينة" : "Updates live preview"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={cwNames}
                      onChange={(e) => {
                        setCwNames(e.target.value);
                        syncLiveFieldsToPreview({ names: e.target.value });
                      }}
                      placeholder={isAr ? "الأسماء (مثل: فيصل & نورة)" : "Couple / Honoree Names"}
                      className="min-h-[42px] rounded-xl bg-[#0C0A0A] border border-white/15 focus:border-[#BC9368] px-3 py-2 text-xs text-white focus:outline-none"
                    />
                    <input
                      type="text"
                      value={cwHosts}
                      onChange={(e) => {
                        setCwHosts(e.target.value);
                        syncLiveFieldsToPreview({ hosts: e.target.value });
                      }}
                      placeholder={isAr ? "أسماء العائلات الداعية" : "Hosting Families"}
                      className="min-h-[42px] rounded-xl bg-[#0C0A0A] border border-white/15 focus:border-[#BC9368] px-3 py-2 text-xs text-white focus:outline-none"
                    />
                    <input
                      type="text"
                      value={cwVenue}
                      onChange={(e) => {
                        setCwVenue(e.target.value);
                        syncLiveFieldsToPreview({ venue: e.target.value });
                      }}
                      placeholder={isAr ? "اسم القاعة / الموقع" : "Venue / Hall"}
                      className="min-h-[42px] rounded-xl bg-[#0C0A0A] border border-white/15 focus:border-[#BC9368] px-3 py-2 text-xs text-white focus:outline-none"
                    />
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={cwDate}
                        onChange={(e) => {
                          setCwDate(e.target.value);
                          syncLiveFieldsToPreview({ date: e.target.value });
                        }}
                        placeholder={isAr ? "التاريخ" : "Date"}
                        className="min-h-[42px] flex-1 rounded-xl bg-[#0C0A0A] border border-white/15 focus:border-[#BC9368] px-3 py-2 text-xs text-white min-w-0 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={cwTime}
                        onChange={(e) => {
                          setCwTime(e.target.value);
                          syncLiveFieldsToPreview({ time: e.target.value });
                        }}
                        placeholder={isAr ? "الوقت" : "Time"}
                        className="min-h-[42px] w-24 rounded-xl bg-[#0C0A0A] border border-white/15 focus:border-[#BC9368] px-2.5 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Collapsible Natural-Language AI Concierge Prompt (Optional Fast Assist) */}
                <div className="rounded-2xl border border-[#BC9368]/25 bg-[#12100E] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowSmartPromptBox((s) => !s)}
                    className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between text-xs font-bold text-[#D5B490] hover:bg-white/5 transition cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
                      <span>{isAr ? "أو صف مناسبتك بكلماتك الحرة للذكاء الاصطناعي" : "Or describe your event naturally with AI"}</span>
                    </span>
                    {showSmartPromptBox ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>

                  {showSmartPromptBox && (
                    <div className="p-4 pt-1 border-t border-white/10 space-y-3">
                      <form onSubmit={handleSubmit} className="space-y-2.5">
                        <textarea
                          id="ai-concierge-input"
                          rows={2}
                          value={prompt}
                          onChange={(e) => setPrompt(e.target.value)}
                          placeholder={
                            isAr
                              ? "مثال: حفل تخرج طارق من الهندسة في قاعة الفيصل بالرياض..."
                              : "Example: Design a graduation gala for Tariq in Riyadh..."
                          }
                          className="w-full rounded-xl border border-[#BC9368]/35 bg-[#0C0A0A] px-3 py-2 text-xs text-[#F5EFEA] placeholder:text-[#ABA49D] focus:outline-none focus:border-[#BC9368] resize-none"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="submit"
                            disabled={isLoading}
                            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#BC9368] text-[#0C0A0A] text-xs font-black hover:brightness-105 transition cursor-pointer disabled:opacity-60"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>{isLoading ? (isAr ? "جارٍ التوليد..." : "Designing...") : isAr ? "توليد تلقائي" : "Auto Fill"}</span>
                          </button>
                          <div className="flex flex-wrap gap-1.5">
                            {(isAr ? activeWorldObj.aiQuickPromptsAr : activeWorldObj.aiQuickPromptsEn).slice(0, 2).map((sample, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => handleQuickPrompt(sample)}
                                className="px-2.5 py-1 rounded-lg bg-[#1C1917] border border-white/10 text-[10px] text-[#E7DFD7] hover:border-[#BC9368]/50 transition cursor-pointer"
                              >
                                ✦ {isAr ? `مثال ${idx + 1}` : `Sample ${idx + 1}`}
                              </button>
                            ))}
                          </div>
                        </div>
                      </form>

                      <div data-testid="ai-concierge-reply" className="rounded-xl bg-[#181512] border border-[#BC9368]/25 p-3 text-xs space-y-1.5">
                        <p className="text-[#F5EFEA] leading-relaxed">
                          {isAr ? spec.assistantReplyAr : spec.assistantReplyEn}
                        </p>
                        {(isAr ? spec.suggestedFollowUpQuestionsAr : spec.suggestedFollowUpQuestionsEn).length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1 text-[10px] text-[#D5B490]">
                            <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                            {(isAr ? spec.suggestedFollowUpQuestionsAr : spec.suggestedFollowUpQuestionsEn).slice(0, 2).map((q, i) => (
                              <span key={i} className="px-2 py-0.5 rounded bg-black/40 border border-white/10">{q}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Collapsible Brand Logo & Colors Identity Section (Edit #4c) */}
                <div className="rounded-2xl border border-[#BC9368]/25 bg-[#12100E] overflow-hidden">
                  <button
                    type="button"
                    data-testid="brand-identity-accordion-toggle"
                    onClick={() => setShowBrandKit((s) => !s)}
                    className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-2 text-xs font-bold text-[#D5B490] hover:bg-white/5 transition cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2 min-w-0 truncate">
                      <Palette className="w-3.5 h-3.5 text-[#BC9368] shrink-0" />
                      <span className="truncate">
                        {isAr ? "هوية الجهة والمؤتمر: الشعار والألوان" : "Brand Identity: Logo & Colors"}
                      </span>
                    </span>
                    {showBrandKit ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                  </button>

                  {/* One-click AI Brand Kit Auto-Apply Pill */}
                  <div className="px-4 py-2 border-t border-white/10 bg-[#161310] flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      data-testid="concierge-apply-brand-kit-pill"
                      onClick={() => void applySavedBrandKit()}
                      disabled={brandKitLoading}
                      className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#D4AF37]/25 via-[#BC9368]/20 to-[#D4AF37]/25 border border-[#D4AF37]/60 text-[11px] font-black text-[#FDE68A] hover:border-[#FDE68A] hover:brightness-110 transition cursor-pointer disabled:opacity-60"
                    >
                      <Building2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                      <span>
                        {brandKitLoading
                          ? isAr
                            ? "جارٍ جلب الهوية..."
                            : "Loading Brand Kit..."
                          : isAr
                          ? "تطبيق هوية AI Brand Kit المحفوظة"
                          : "Apply Saved AI Brand Kit"}
                      </span>
                    </button>
                    {brandKitAppliedLabel ? (
                      <span
                        data-testid="concierge-brand-kit-applied-badge"
                        className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300 bg-emerald-950/50 border border-emerald-500/40 px-2.5 py-1 rounded-full"
                      >
                        <CheckCircle2 className="w-3 h-3 shrink-0" />
                        <span>{isAr ? `مُطبّق: ${brandKitAppliedLabel}` : `Applied: ${brandKitAppliedLabel}`}</span>
                      </span>
                    ) : savedBrandKit?.organizationName ? (
                      <span className="text-[10px] text-[#ABA49D] truncate max-w-[180px]">
                        {savedBrandKit.organizationName}
                      </span>
                    ) : null}
                  </div>

                  {showBrandKit && (
                    <div data-testid="brand-identity-panel" className="p-4 pt-2 border-t border-white/10 space-y-3.5">
                      {/* Logo Upload + URL + Clear */}
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-[#F5EFEA]">
                            {isAr ? "شعار الجهة أو المناسبة" : "Organization / Event Logo"}
                          </span>
                          {brandLogoUrl && (
                            <button
                              type="button"
                              data-testid="brand-logo-clear-btn"
                              onClick={() => setBrandLogoUrl("")}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-950/50 border border-rose-500/40 text-[10px] font-bold text-rose-300 hover:bg-rose-900/50 transition cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>{isAr ? "إزالة الشعار" : "Clear Logo"}</span>
                            </button>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <label className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-dashed border-[#BC9368]/60 bg-[#1A1714] text-[11px] font-bold text-[#EAD8BE] hover:border-[#BC9368] transition cursor-pointer shrink-0">
                            <Upload className="w-3.5 h-3.5 text-[#BC9368]" />
                            <span>{isAr ? "رفع ملف الشعار" : "Upload Logo"}</span>
                            <input
                              type="file"
                              accept="image/*"
                              data-testid="brand-logo-file-input"
                              onChange={handleBrandLogoFile}
                              className="hidden"
                            />
                          </label>
                          <input
                            type="url"
                            data-testid="brand-logo-url-input"
                            value={brandLogoUrl}
                            onChange={(e) => setBrandLogoUrl(e.target.value)}
                            placeholder={isAr ? "أو أدخل رابط الشعار (https://...)" : "Or paste logo URL (https://...)"}
                            className="min-h-[38px] flex-1 min-w-[160px] rounded-xl bg-[#0C0A0A] border border-white/15 focus:border-[#BC9368] px-3 py-1.5 text-xs text-white focus:outline-none"
                          />
                        </div>

                        {brandLogoUrl && (
                          <div className="flex items-center gap-2.5 p-2 rounded-xl bg-[#0C0A0A] border border-[#BC9368]/30">
                            <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 p-1 flex items-center justify-center overflow-hidden shrink-0">
                              <img src={brandLogoUrl} alt="Brand Logo" className="w-full h-full object-contain" />
                            </div>
                            <span className="text-[11px] text-[#D4D0CD] truncate">
                              {isAr ? "تم تفعيل شعار الجهة في المعاينة" : "Brand logo active in live preview"}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Primary & Accent Color Pickers + Corporate Presets */}
                      <div className="space-y-2 pt-2 border-t border-white/10">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-[#F5EFEA]">
                            {isAr ? "ألوان الهوية البصرية" : "Brand Palette Colors"}
                          </span>
                          {hasCustomBrandColors && (
                            <button
                              type="button"
                              onClick={() => setHasCustomBrandColors(false)}
                              className="text-[10px] font-bold text-[#D5B490] hover:text-white underline cursor-pointer"
                            >
                              {isAr ? "استعادة ألوان العالم" : "Reset Palette"}
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <label className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#0C0A0A] border border-white/15 cursor-pointer">
                            <span className="text-[11px] text-[#D4D0CD]">
                              {isAr ? "اللون الأساسي" : "Primary"}
                            </span>
                            <span className="inline-flex items-center gap-2">
                              <span dir="ltr" className="font-mono text-[10px] text-[#ABA49D]">
                                {effectivePrimaryColor}
                              </span>
                              <input
                                type="color"
                                data-testid="brand-primary-color-input"
                                value={effectivePrimaryColor}
                                onChange={(e) => {
                                  setBrandPrimaryColor(e.target.value);
                                  setHasCustomBrandColors(true);
                                }}
                                className="w-7 h-7 rounded border-0 bg-transparent cursor-pointer"
                              />
                            </span>
                          </label>

                          <label className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#0C0A0A] border border-white/15 cursor-pointer">
                            <span className="text-[11px] text-[#D4D0CD]">
                              {isAr ? "اللون الثانوي" : "Accent"}
                            </span>
                            <span className="inline-flex items-center gap-2">
                              <span dir="ltr" className="font-mono text-[10px] text-[#ABA49D]">
                                {effectiveAccentColor}
                              </span>
                              <input
                                type="color"
                                data-testid="brand-accent-color-input"
                                value={effectiveAccentColor}
                                onChange={(e) => {
                                  setBrandAccentColor(e.target.value);
                                  setHasCustomBrandColors(true);
                                }}
                                className="w-7 h-7 rounded border-0 bg-transparent cursor-pointer"
                              />
                            </span>
                          </label>
                        </div>

                        {/* Quick Corporate Presets */}
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {BRAND_COLOR_PRESETS.map((preset) => (
                            <button
                              key={preset.id}
                              type="button"
                              data-testid={`brand-preset-${preset.id}`}
                              onClick={() => {
                                setBrandPrimaryColor(preset.primary);
                                setBrandAccentColor(preset.accent);
                                setHasCustomBrandColors(true);
                              }}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1A1714] border border-white/10 hover:border-[#BC9368]/60 text-[10px] font-bold text-[#E5E0DB] transition cursor-pointer"
                            >
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-white/30"
                                style={{ backgroundColor: preset.primary }}
                              />
                              <span>{isAr ? preset.labelAr : preset.labelEn}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Next Step Button */}
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#BC9368] via-[#D5B490] to-[#977351] text-[#0C0A0A] text-xs sm:text-sm font-black shadow-lg hover:brightness-105 transition cursor-pointer"
                  >
                    <span>{isAr ? "التالي: اختيار الأسلوب والصياغة الأدبية" : "Next: Tone & Literary Copy"}</span>
                    <ArrowIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: LITERARY PERSONALITY & COPYWRITING */}
            {studioStep === 2 && (
              <div className="space-y-4 animate-fadeIn">
                <form onSubmit={runCopywriter} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[#D5B490] block">
                      {isAr ? "اختر الأسلوب الأدبي والصياغة:" : "Select Literary Style & Tone:"}
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {copyStylesList.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => {
                            setCwStyle(st.id);
                            syncCinemaPresetFromContext(spec, st.id);
                          }}
                          className={`min-h-[38px] px-3 py-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                            cwStyle === st.id
                              ? "bg-[#BC9368]/25 border-[#BC9368] text-[#FDE68A]"
                              : "bg-[#1A1816] border-white/10 text-[#D4D0CD] hover:text-white"
                          }`}
                        >
                          {isAr ? st.labelAr : st.labelEn}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      {(
                        [
                          { id: "NONE", ar: "بدون تنويه أطفال", en: "Standard" },
                          { id: "NO_KIDS", ar: "نرجو عدم اصطحاب الأطفال", en: "Adults Only" },
                          { id: "KIDS_WELCOME", ar: "بصحبة الأطفال", en: "Kids Welcome" },
                        ] as const
                      ).map((kp) => (
                        <button
                          key={kp.id}
                          type="button"
                          onClick={() => {
                            setCwKidsPolicy(kp.id);
                            setReelEnrichment((prev) => ({
                              ...prev,
                              etiquetteText:
                                kp.id === "NO_KIDS"
                                  ? isAr
                                    ? "نرجو عدم اصطحاب الأطفال"
                                    : "Adults-only celebration"
                                  : kp.id === "KIDS_WELCOME"
                                  ? isAr
                                    ? "نرحب بحضور الأطفال والعائلات"
                                    : "Children & families welcome"
                                  : "",
                            }));
                          }}
                          className={`min-h-[36px] px-3 py-1.5 rounded-lg border transition cursor-pointer ${
                            cwKidsPolicy === kp.id
                              ? "border-[#BC9368] bg-[#BC9368]/20 text-[#FDE68A] font-bold"
                              : "border-white/10 bg-[#0C0A0A] text-[#ABA49D]"
                          }`}
                        >
                          {isAr ? kp.ar : kp.en}
                        </button>
                      ))}
                    </div>

                    <button
                      type="submit"
                      disabled={cwLoading}
                      data-testid="generate-pro-copy-btn"
                      className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#BC9368] via-[#D5B490] to-[#977351] text-[#0C0A0A] text-xs font-black shadow-lg hover:brightness-105 cursor-pointer"
                    >
                      <Feather className="w-3.5 h-3.5" />
                      <span>
                        {cwLoading
                          ? isAr
                            ? "جارٍ الصياغة..."
                            : "Composing..."
                          : isAr
                          ? "توليد ٣ صياغات احترافية"
                          : "Generate 3 Poetic Drafts"}
                      </span>
                    </button>
                  </div>
                </form>

                {/* Variations Switcher & Draft Inspector */}
                {activeVariation && (
                  <div
                    data-testid="ai-copywriter-results"
                    className="rounded-2xl border border-[#BC9368]/35 bg-[#0C0A0A]/90 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap gap-1.5">
                      {cwSuite.variations.map((v, idx) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setSelectedVarIdx(idx)}
                          className={`min-h-[34px] px-3 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                            selectedVarIdx === idx
                              ? "bg-[#BC9368] text-[#0C0A0A] border-[#FDE68A]"
                              : "bg-[#181512] text-[#D4D0CD] border-white/10 hover:text-white"
                          }`}
                        >
                          {isAr ? `${idx + 1}. ${v.badgeAr}` : `${idx + 1}. ${v.badgeEn}`}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-2 text-xs leading-relaxed">
                      <div className="text-[#FDE68A] font-bold">{activeVariation.openingBlessing}</div>
                      <div className="text-[#D4D0CD]">{activeVariation.hostsDeclaration}</div>
                      <div className="text-base font-black text-white font-arabic">{activeVariation.headline}</div>
                      <div className="p-2.5 rounded-xl bg-[#181512] border border-[#BC9368]/25 text-[#E5E0DB] whitespace-pre-line font-arabic">
                        {activeVariation.poeticVerse}
                      </div>
                      <p className="text-[#D4D0CD]/90">{activeVariation.formalBody}</p>
                    </div>

                    <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => applyVariationToStage(activeVariation)}
                        data-testid="apply-copy-to-video-btn"
                        className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] text-xs font-black transition cursor-pointer"
                      >
                        <Film className="w-3.5 h-3.5" />
                        <span>{isAr ? "تطبيق النص على الفيديو ← الخطوة ٣" : "Apply Script & Go to Cinema"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyBlock("formal", `${activeVariation.openingBlessing}\n${activeVariation.formalBody}`)}
                        className="min-h-[42px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1A1816] border border-white/15 text-[#E5E0DB] hover:border-[#BC9368] text-xs font-bold transition cursor-pointer"
                      >
                        {copiedId === "formal" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#BC9368]" />}
                        <span>{isAr ? "نسخ النص" : "Copy Copy"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyBlock("wa", activeVariation.whatsappInvite)}
                        className="min-h-[42px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/50 text-xs font-bold transition cursor-pointer"
                      >
                        {copiedId === "wa" ? <Check className="w-3.5 h-3.5" /> : <MessageSquare className="w-3.5 h-3.5" />}
                        <span>{isAr ? "نسخ رسالة واتساب" : "Copy WhatsApp"}</span>
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="min-h-[40px] inline-flex items-center gap-1.5 text-xs font-bold text-[#D4D0CD] hover:text-white cursor-pointer"
                  >
                    <PrevArrowIcon className="w-3.5 h-3.5" />
                    <span>{isAr ? "السابق: البيانات الأساسية" : "Back: Event Details"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="min-h-[40px] inline-flex items-center gap-1.5 text-xs font-bold text-[#D5B490] hover:text-white cursor-pointer"
                  >
                    <span>{isAr ? "الانتقال للإخراج والفيديو" : "Skip to Video Studio"}</span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: CINEMA DIRECTOR & PUBLISH */}
            {studioStep === 3 && (
              <div className="space-y-4 animate-fadeIn">
                <div className="rounded-2xl border border-[#BC9368]/35 bg-[#12100E] p-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-black text-[#FDE68A]">
                    <Film className="w-4 h-4 text-[#BC9368]" />
                    <span>{isAr ? "الخطوة ٣: استوديو الإخراج السينمائي جاهز!" : "Step 3: Cinema Director Ready"}</span>
                  </div>
                  <p className="text-xs text-[#D4D0CD] leading-relaxed">
                    {isAr
                      ? "تم ربط بيانات مناسبتك والصياغة الأدبية تلقائياً بالمشغل السينمائي المقابل. يمكنك اختيار المشهد والموسيقى وتنزيل الفيديو أو الانتقال لإصدار رابط الضيوف."
                      : "Your details and literary copy are synced with the Cinema Video Studio beside you. Pick a scene & soundtrack, export your reel, or create your event link."}
                  </p>
                  <div className="flex flex-wrap gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/45 border border-white/10 text-[#E5E0DB]">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      <span>{isAr ? spec.titleAr : spec.titleEn}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/45 border border-white/10 text-[#E5E0DB]">
                      <MapPin className="w-3 h-3 text-[#BC9368]" />
                      <span>{spec.venueName}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/45 border border-white/10 text-[#E5E0DB]">
                      <Calendar className="w-3 h-3 text-[#BC9368]" />
                      <span>{spec.dateHint}</span>
                    </span>
                  </div>

                  {/* Quick Curated Cinematography Preset Sync */}
                  <div className="pt-2 border-t border-white/10 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-[#D5B490]">
                        {isAr ? "أسلوب الإخراج السينمائي المتزامن:" : "Synced Cinema Direction:"}
                      </span>
                      <span className="text-[#ABA49D]">
                        {(() => {
                          const st = SOUNDTRACK_MOODS_META.find((m) => m.id === soundtrackMood);
                          return st ? (isAr ? st.labelAr : st.labelEn) : "";
                        })()}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {CINEMA_THEMES_META.slice(0, 4).map((preset) => {
                        const active = cinemaTheme === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            data-testid={`studio-step3-preset-${preset.id}`}
                            onClick={() => {
                              setCinemaTheme(preset.id);
                              setPreviewMode("video");
                            }}
                            className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-[11px] font-bold transition cursor-pointer ${
                              active
                                ? "border-[#FDE68A] bg-[#BC9368] text-[#0C0A0A]"
                                : "border-white/10 bg-[#1A1816] text-[#D4D0CD] hover:border-[#BC9368]/60 hover:text-white"
                            }`}
                          >
                            {isAr ? preset.labelAr : preset.labelEn}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="min-h-[40px] inline-flex items-center gap-1.5 text-xs font-bold text-[#D4D0CD] hover:text-white cursor-pointer"
                  >
                    <PrevArrowIcon className="w-3.5 h-3.5" />
                    <span>{isAr ? "تعديل الصياغة الأدبية" : "Edit Literary Copy"}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Sticky Live Interactive Output Stage (Animated Card <-> Pro Cinema Video Studio) */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 self-start min-w-0 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#161412] border border-[#BC9368]/25 rounded-2xl p-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setPreviewMode("card")}
                  className={`min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    previewMode === "card"
                      ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                      : "text-[#D4D0CD] hover:text-white"
                  }`}
                >
                  <MailOpen className="w-3.5 h-3.5" />
                  <span>{isAr ? "معاينة الكرت التفاعلي" : "Interactive Card Preview"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode("video")}
                  data-testid="concierge-video-tab-btn"
                  className={`min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    previewMode === "video"
                      ? "bg-[#BC9368] text-[#0C0A0A] shadow"
                      : "text-[#D4D0CD] hover:text-white"
                  }`}
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>{isAr ? "توليد فيديو الدعوة (Reel)" : "Animated Video Reel"}</span>
                </button>
              </div>
              <span className="text-[11px] font-mono text-[#BC9368] px-2">
                {spec.particleMood}
              </span>
            </div>

            {previewMode === "card" ? (
              <InvitationOpeningExperience
                key={`${spec.cardPresetId}-${spec.titleAr}-${spec.particleMood}`}
                variant={spec.openerVariant}
                particleMood={spec.particleMood}
                coupleNames={isAr ? spec.titleAr : spec.titleEn}
                hostsText={reelEnrichment.hostsText || spec.hostsText}
                headline={isAr ? spec.worldNameAr : spec.worldNameEn}
                eventDate={spec.dateHint}
                allowVariantSwitch={!compact}
                showScratchDateReveal={true}
              >
                <div
                  className="p-6 sm:p-8 text-center space-y-4 rounded-b-3xl border-t border-[#BC9368]/30"
                  style={{
                    background: `radial-gradient(circle at top, ${spec.secondaryColor}, ${spec.backgroundColor})`,
                  }}
                >
                  {brandLogoUrl && (
                    <div
                      data-testid="studio-preview-brand-logo"
                      className="w-16 h-16 mx-auto rounded-2xl border-2 p-1.5 bg-black/40 flex items-center justify-center overflow-hidden shadow-lg"
                      style={{ borderColor: effectivePrimaryColor }}
                    >
                      <img src={brandLogoUrl} alt={isAr ? spec.titleAr : spec.titleEn} className="w-full h-full object-contain" />
                    </div>
                  )}
                  <div
                    className="inline-block px-3 py-1 rounded-full text-[11px] font-bold border"
                    style={{
                      color: effectiveAccentColor,
                      borderColor: `${effectivePrimaryColor}66`,
                      backgroundColor: `${effectivePrimaryColor}1F`,
                    }}
                  >
                    {isAr ? spec.worldNameAr : spec.worldNameEn}
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-white font-arabic">
                    {isAr ? spec.titleAr : spec.titleEn}
                  </h3>
                  <p className="text-xs font-bold" style={{ color: effectiveAccentColor }}>
                    {reelEnrichment.blessingText}
                  </p>
                  <p className="text-sm text-[#E5E0DB] leading-relaxed max-w-md mx-auto whitespace-pre-line">
                    {isAr ? spec.verseAr : spec.verseEn}
                  </p>
                  <div className="pt-2 flex flex-wrap justify-center gap-3 text-xs text-[#D4D0CD]">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/45 border border-white/10">
                      <Calendar className="w-3.5 h-3.5 text-[#BC9368]" />
                      <span>{spec.dateHint}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/45 border border-white/10">
                      <MapPin className="w-3.5 h-3.5 text-[#BC9368]" />
                      <span>{spec.venueName}</span>
                    </span>
                  </div>
                </div>
              </InvitationOpeningExperience>
            ) : (
              <VideoReelGenerator
                title={isAr ? spec.titleAr : spec.titleEn}
                subtitle={isAr ? spec.worldNameAr : spec.worldNameEn}
                verse={isAr ? spec.verseAr : spec.verseEn}
                venue={spec.venueName}
                dateStr={spec.dateHint}
                timeStr={reelEnrichment.timeStr}
                hostsText={reelEnrichment.hostsText || spec.hostsText}
                blessingText={reelEnrichment.blessingText}
                closingText={reelEnrichment.closingText}
                etiquetteText={reelEnrichment.etiquetteText}
                particleMood={spec.particleMood}
                occasionType={selectedWorld}
                brandLogoUrl={brandLogoUrl || null}
                accentColor={effectivePrimaryColor}
                secondaryColor={spec.secondaryColor}
                backgroundColor={spec.backgroundColor}
                coverImageUrl={activeWorldObj.heroImage}
                defaultCinemaTheme={cinemaTheme}
                defaultSoundtrack={soundtrackMood}
                onCinemaThemeChange={setCinemaTheme}
                onSoundtrackChange={setSoundtrackMood}
                locale={locale}
                compact={compact}
              />
            )}

            {/* Final Conversion Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <Link
                href={(() => {
                  const baseUrl = spec.createEventUrl || "/events/new";
                  const [pathPart, queryPart = ""] = baseUrl.split("?");
                  const params = new URLSearchParams(queryPart);
                  if (brandLogoUrl) params.set("brandLogo", brandLogoUrl);
                  if (hasCustomBrandColors) {
                    params.set("color", effectivePrimaryColor);
                    params.set("accentColor", effectiveAccentColor);
                  }
                  if (reelEnrichment.hostsText || spec.hostsText) {
                    params.set("hosts", reelEnrichment.hostsText || spec.hostsText);
                  }
                  const qs = params.toString();
                  return qs ? `${pathPart}?${qs}` : baseUrl;
                })()}
                className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-[#BC9368] via-[#D5B490] to-[#977351] text-[#0C0A0A] font-black text-sm shadow-[0_8px_30px_rgba(188,147,104,0.35)] hover:brightness-105 transition"
              >
                <span>
                  {isAr ? "اعتماد التصميم وإصدار رابط الدعوة الآن" : "Use This Design & Create Event Link"}
                </span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
              <Link
                href={`/occasions/${spec.worldSlug}`}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl border border-[#BC9368]/45 bg-[#181512] text-[#E5E0DB] hover:border-[#BC9368] hover:text-white text-sm font-bold transition"
              >
                <span>{isAr ? "دخول عالم المناسبة" : "Explore World"}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
