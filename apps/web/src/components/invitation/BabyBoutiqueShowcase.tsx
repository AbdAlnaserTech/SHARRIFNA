"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  RotateCcw,
  SkipForward,
  SlidersHorizontal,
  Upload,
  ArrowUp,
  ArrowDown,
  Navigation,
  Copy,
  Check,
  CheckCircle2,
  Share2,
  Globe,
  ShieldCheck,
  Lock,
  X,
  Eye,
  EyeOff,
  MapPin,
  Clock,
  Users,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import {
  BabyBoutiqueWishlist,
  type BabyWishlistItem,
} from "./BabyBoutiqueWishlist";

export type BbUsageMode = "full" | "announcement_only" | "reception_only";
export type BbWardrobeKey = "dress" | "bonnet" | "booties" | "blanket" | "pram";
export type BbSectionKey =
  | "wardrobe"
  | "embroidery"
  | "mother"
  | "countdown"
  | "hospitality"
  | "wishlist"
  | "officialCard"
  | "location"
  | "rsvp";

export interface BbProgramItem {
  id: string;
  time: string;
  titleAr: string;
  titleEn: string;
}

export interface BbRsvpPayload {
  status: "CONFIRMED" | "DECLINED";
  companionsConfirmed: number;
  guestName: string;
  wish?: string;
}

export interface BabyBoutiqueShowcaseProps {
  titleAr: string;
  titleEn: string;
  headlineAr: string;
  headlineEn: string;
  hostsAr: string;
  hostsEn: string;
  poemAr: string;
  poemEn: string;
  venueAr: string;
  venueEn: string;
  cityAr?: string;
  cityEn?: string;
  addressAr?: string;
  addressEn?: string;
  mapUrl?: string | null;
  eventDate: string;
  timezone?: string;
  guestNameProp?: string | null;
  closingMessageAr?: string | null;
  closingMessageEn?: string | null;
  notesAr?: string | null;
  notesEn?: string | null;
  customPhotoUrl?: string | null;
  heroVideoUrl?: string | null;
  fontFamilyCss?: string;
  viewportMode?: "mobile" | "tablet";
  defaultPaperMode?: "ivory" | "dark";
  isPreview?: boolean;
  storageScope?: string;
  disableLocalDraftOverwrite?: boolean;
  onToggleLocale?: (nextLocale: "ar" | "en") => void;
  onRsvpConfirm?: (payload?: BbRsvpPayload) => void | Promise<void>;
}

const DEFAULT_MEDIA = {
  boutiqueFacade: "/images/templates/newborn-baby-boutique/01-boutique-facade.webp",
  wardrobe: "/images/templates/newborn-baby-boutique/02-wardrobe.webp",
  flatlayBlanket: "/images/templates/newborn-baby-boutique/03-flatlay-blanket.webp",
  bowStage: "/images/templates/newborn-baby-boutique/04-bow-stage.webp",
  hospitality: "/images/templates/newborn-baby-boutique/05-hospitality.webp",
  invitationCard: "/images/templates/newborn-baby-boutique/06-invitation-card.webp",
  finaleAtrium: "/images/templates/newborn-baby-boutique/07-finale-atrium.webp",
  video: "/videos/themes/reel_baby_boutique.mp4",
};

const DEFAULT_SECTION_ORDER: BbSectionKey[] = [
  "wardrobe",
  "embroidery",
  "mother",
  "countdown",
  "hospitality",
  "wishlist",
  "officialCard",
  "location",
  "rsvp",
];

function computeRemaining(targetIso: string, tz: string) {
  const target = new Date(targetIso).getTime();
  const now = Date.now();
  const diff = Number.isFinite(target) ? Math.max(0, target - now) : 0;
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1_000);
  let formatted = targetIso;
  try {
    formatted = new Intl.DateTimeFormat("ar-SA", {
      timeZone: tz || "Asia/Riyadh",
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(targetIso));
  } catch {
    formatted = targetIso;
  }
  return { days, hours, minutes, seconds, ended: diff <= 0, formatted };
}

export function BabyBoutiqueShowcase({
  titleAr,
  titleEn,
  hostsAr,
  venueAr,
  cityAr,
  addressAr,
  mapUrl,
  eventDate,
  timezone = "Asia/Riyadh",
  guestNameProp,
  closingMessageAr,
  closingMessageEn,
  notesAr,
  customPhotoUrl,
  heroVideoUrl,
  isPreview = true,
  onToggleLocale,
  onRsvpConfirm,
}: BabyBoutiqueShowcaseProps) {
  const [locale, setLocale] = useState<"ar" | "en">("ar");
  const isAr = locale === "ar";
  const dir = isAr ? "rtl" : "ltr";

  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const fn = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.("change", fn);
    return () => mq.removeEventListener?.("change", fn);
  }, []);

  // Scene progression
  const [stage, setStage] = useState<"opening" | "video" | "invitation">("opening");
  const [ribbonPull, setRibbonPull] = useState(0);
  const [untying, setUntying] = useState(false);
  const dragRef = useRef<{ active: boolean; startX: number }>({ active: false, startX: 0 });

  // Video
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [videoError, setVideoError] = useState(false);

  // Customization
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorTab, setEditorTab] = useState<"data" | "privacy" | "venue" | "layout">("data");

  const [usageMode, setUsageMode] = useState<BbUsageMode>("full");
  const [babyName, setBabyName] = useState("جود");
  const [familyName, setFamilyName] = useState("عائلة آل منصور");
  const [parentsNames, setParentsNames] = useState(hostsAr || "نورة وعبدالله");
  const [customGuestName, setCustomGuestName] = useState(guestNameProp || "");
  const [inviteTitle, setInviteTitle] = useState("دعوة استقبال المولودة");
  const [inviteText, setInviteText] = useState("الحمد لله على جميل عطاياه، أشرقت دنيانا بقدوم أميرتنا ويسعدنا مشاركتكم فرحتنا");
  const [parentsNote, setParentsNote] = useState("من لحظة قدومكِ أصبح بيتنا بستان توليب وبهجة.");
  const [customVenue, setCustomVenue] = useState(venueAr || "قاعة البوتيك · حي السفارات");
  const [customCity, setCustomCity] = useState(cityAr || "الرياض");
  const [customAddress, setCustomAddress] = useState(addressAr || "حي السفارات، الرياض، المملكة العربية السعودية");
  const [customNotes, setCustomNotes] = useState(notesAr || "نرحب بالأهل والأحباب بكل محبة.");
  const [customMapUrl, setCustomMapUrl] = useState(
    mapUrl || `https://maps.google.com/?q=${encodeURIComponent(venueAr || "Riyadh Saudi Arabia")}`
  );
  const [customDateIso, setCustomDateIso] = useState(eventDate || "2027-10-08T18:00:00+03:00");
  const [customTz, setCustomTz] = useState(timezone || "Asia/Riyadh");
  const [customClosing, setCustomClosing] = useState(closingMessageAr || "صغيرتنا أجمل هدايا العمر\nشكراً لمشاركتنا فرحتنا");

  // Privacy & birth vitals (hidden by default in live published invites!)
  const [hidePeoplePhotos, setHidePeoplePhotos] = useState(false);
  const [showBirthVitals, setShowBirthVitals] = useState(isPreview);
  const [showWishlistSection, setShowWishlistSection] = useState(isPreview);
  const [birthDateIso, setBirthDateIso] = useState("2027-09-25");
  const [birthWeight, setBirthWeight] = useState("3.1 كجم");
  const [birthHeight, setBirthHeight] = useState("49 سم");

  // Empty default program so we never assume unconfirmed services!
  const [program, setProgram] = useState<BbProgramItem[]>([
    { id: "p1", time: "06:00 م", titleAr: "موعد الاستقبال", titleEn: "Guest Arrival" },
    { id: "p2", time: "07:00 م", titleAr: "الضيافة والقهوة السعودية", titleEn: "Saudi Coffee & Sweets" },
  ]);

  // Gift wishlist (zero default products in published live invitations!)
  const [wishlistItems, setWishlistItems] = useState<BabyWishlistItem[]>(() =>
    isPreview
      ? [
          {
            id: "demo-1",
            skuHint: "BB-WISH-DEMO-1",
            title: "طقم ملابس قطني مطرّز بالتوليب",
            description: "مقاس 0–3 أشهر باللون العاجي أو الوردي الهادئ (مثال للمعاينة فقط).",
            preferredColor: "عاجي / وردي",
            size: "0–3 أشهر",
            quantityRequested: 1,
            reservations: [],
          },
        ]
      : []
  );
  const [wishlistClosed, setWishlistClosed] = useState(false);

  // Interactive Wardrobe selection
  const [activeWardrobe, setActiveWardrobe] = useState<BbWardrobeKey>("dress");

  // Media overrides
  const [customImages, setCustomImages] = useState<Partial<Record<keyof typeof DEFAULT_MEDIA, string>>>(() =>
    customPhotoUrl ? { bowStage: customPhotoUrl } : {}
  );
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(heroVideoUrl || null);
  const blobUrlsRef = useRef<string[]>([]);
  useEffect(() => {
    const urls = blobUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const [sectionOrder, setSectionOrder] = useState<BbSectionKey[]>(DEFAULT_SECTION_ORDER);
  const [hiddenSections, setHiddenSections] = useState<Record<string, boolean>>({});

  // Countdown
  const [countdown, setCountdown] = useState(() => computeRemaining(customDateIso, customTz));
  useEffect(() => {
    const t = window.setInterval(() => setCountdown(computeRemaining(customDateIso, customTz)), 1000);
    return () => window.clearInterval(t);
  }, [customDateIso, customTz]);

  // RSVP (strictly separate from wishlist!)
  const [rsvpName, setRsvpName] = useState(guestNameProp || "");
  const [rsvpStatus, setRsvpStatus] = useState<"CONFIRMED" | "DECLINED">("CONFIRMED");
  const [rsvpCompanions, setRsvpCompanions] = useState(1);
  const [rsvpWish, setRsvpWish] = useState("");
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpWrapped, setRsvpWrapped] = useState(false);
  const [rsvpMsg, setRsvpMsg] = useState<string | null>(null);
  const [copiedAddr, setCopiedAddr] = useState(false);
  const [sharedOk, setSharedOk] = useState(false);

  const handleImageUpload = (key: keyof typeof DEFAULT_MEDIA, file: File | null) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    blobUrlsRef.current.push(url);
    setCustomImages((prev) => ({ ...prev, [key]: url }));
  };

  const handleVideoUpload = (file: File | null) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    blobUrlsRef.current.push(url);
    setCustomVideoUrl(url);
    setVideoError(false);
  };

  const resolvedMedia = useMemo(
    () => ({
      boutiqueFacade: customImages.boutiqueFacade || DEFAULT_MEDIA.boutiqueFacade,
      wardrobe: customImages.wardrobe || DEFAULT_MEDIA.wardrobe,
      flatlayBlanket: customImages.flatlayBlanket || DEFAULT_MEDIA.flatlayBlanket,
      bowStage: customImages.bowStage || DEFAULT_MEDIA.bowStage,
      hospitality: customImages.hospitality || DEFAULT_MEDIA.hospitality,
      invitationCard: customImages.invitationCard || DEFAULT_MEDIA.invitationCard,
      finaleAtrium: customImages.finaleAtrium || DEFAULT_MEDIA.finaleAtrium,
      video: customVideoUrl || DEFAULT_MEDIA.video,
    }),
    [customImages, customVideoUrl]
  );

  // Untie velvet bow opening -> play video at 1.8s so bow close-up isn't duplicated
  const triggerUntie = () => {
    if (untying) return;
    if (reducedMotion) {
      setStage("invitation");
      return;
    }
    setUntying(true);
    setRibbonPull(100);
    window.setTimeout(() => {
      setStage("video");
      setUntying(false);
      setRibbonPull(0);
    }, 950);
  };

  const handleRibbonPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    dragRef.current = { active: true, startX: e.clientX };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const handleRibbonPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current.active || untying) return;
    const dx = Math.min(100, Math.abs(e.clientX - dragRef.current.startX));
    setRibbonPull(dx);
    if (dx >= 48) {
      dragRef.current.active = false;
      triggerUntie();
    }
  };
  const handleRibbonPointerUp = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    if (ribbonPull >= 36) triggerUntie();
    else setRibbonPull(0);
  };

  useEffect(() => {
    if (stage !== "video") return;
    const v = videoRef.current;
    if (!v) return;
    const go = () => {
      if (v.currentTime < 1.2) {
        try {
          v.currentTime = 1.8;
        } catch {
          // ignore
        }
      }
      v.play().then(() => setVideoPlaying(true)).catch(() => setVideoPlaying(false));
    };
    if (v.readyState >= 1) go();
    else v.addEventListener("loadedmetadata", go, { once: true });
  }, [stage]);

  const replayVideoFromStart = () => {
    setStage("video");
    window.setTimeout(() => {
      const v = videoRef.current;
      if (!v) return;
      try {
        v.currentTime = 0;
      } catch {
        // ignore
      }
      v.play().then(() => setVideoPlaying(true)).catch(() => setVideoPlaying(false));
    }, 80);
  };

  const handleToggleLocale = () => {
    const next = isAr ? "en" : "ar";
    setLocale(next);
    onToggleLocale?.(next);
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim() || rsvpSubmitting) return;
    setRsvpSubmitting(true);
    try {
      const payload: BbRsvpPayload = {
        status: rsvpStatus,
        companionsConfirmed: rsvpStatus === "CONFIRMED" ? rsvpCompanions : 0,
        guestName: rsvpName.trim(),
        wish: rsvpWish.trim() || undefined,
      };
      if (onRsvpConfirm) {
        await onRsvpConfirm(payload);
        setRsvpWrapped(true);
        setRsvpMsg(isAr ? `شكراً ${rsvpName.trim()}، تم تأكيد ردك بكل حب.` : `Thank you ${rsvpName.trim()}, reply recorded.`);
      } else {
        setRsvpWrapped(true);
        setRsvpMsg(
          isAr
            ? `معاينة محلية: ${rsvpName.trim()} — لا يتم الحفظ في الخادم دون رابط ضيف وقاعدة بيانات PostgreSQL.`
            : `Local preview for ${rsvpName.trim()} — server save requires a live guest token + PostgreSQL.`
        );
      }
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(customAddress);
    } catch {
      // ignore
    }
    setCopiedAddr(true);
    window.setTimeout(() => setCopiedAddr(false), 2000);
  };

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: titleAr, text: `${babyName} · ${customVenue}`, url });
        setSharedOk(true);
        return;
      } catch {
        // fallback copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // ignore
    }
    setSharedOk(true);
    window.setTimeout(() => setSharedOk(false), 2200);
  };

  const moveSection = (key: BbSectionKey, delta: -1 | 1) => {
    setSectionOrder((prev) => {
      const idx = prev.indexOf(key);
      const target = idx + delta;
      if (idx === -1 || target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const cur = copy[idx];
      const nxt = copy[target];
      if (!cur || !nxt) return prev;
      copy[idx] = nxt;
      copy[target] = cur;
      return copy;
    });
  };

  const isSectionVisible = (key: BbSectionKey): boolean => {
    if (hiddenSections[key]) return false;
    if (key === "wishlist" && !showWishlistSection) return false;
    if (usageMode === "announcement_only") {
      if (key === "countdown" || key === "rsvp" || key === "hospitality" || key === "officialCard") {
        return false;
      }
    }
    if (usageMode === "reception_only") {
      if (key === "embroidery" || key === "mother") return false;
    }
    return true;
  };

  const wardrobeItems: Array<{
    key: BbWardrobeKey;
    labelAr: string;
    labelEn: string;
    titleAr: string;
    titleEn: string;
    detail: string;
  }> = [
    {
      key: "dress",
      labelAr: "الفستان",
      labelEn: "Dress",
      titleAr: "بطاقة اسم المولودة المطرّز",
      titleEn: "Embroidered Baby Name",
      detail: babyName,
    },
    {
      key: "bonnet",
      labelAr: "القبعة",
      labelEn: "Bonnet",
      titleAr: "تاريخ الولادة",
      titleEn: "Birth Date",
      detail: showBirthVitals ? birthDateIso : (isAr ? "مخفي لحماية الخصوصية" : "Hidden for privacy"),
    },
    {
      key: "booties",
      labelAr: "الحذاء",
      labelEn: "Booties",
      titleAr: "الوزن والطول",
      titleEn: "Weight & Length",
      detail: showBirthVitals
        ? `${birthWeight} · ${birthHeight}`
        : (isAr ? "مخفي حتى موافقة الوالدين" : "Hidden until parent approval"),
    },
    {
      key: "blanket",
      labelAr: "البطانية",
      labelEn: "Blanket",
      titleAr: "رسالة الوالدين",
      titleEn: "Parents' Note",
      detail: parentsNote,
    },
    {
      key: "pram",
      labelAr: "عربة المولودة",
      labelEn: "Pram",
      titleAr: "تفاصيل الاستقبال",
      titleEn: "Reception Details",
      detail: `${customVenue} · ${countdown.formatted}`,
    },
  ];
  const selectedWardrobe = wardrobeItems.find((w) => w.key === activeWardrobe) ?? wardrobeItems[0]!;

  // ==========================================================
  // SCENE 01: PULL THE VELVET CHERRY BOW
  // ==========================================================
  if (stage === "opening") {
    return (
      <div
        dir={dir}
        data-testid="bb-opening"
        className="relative w-full min-h-[82vh] sm:min-h-[88vh] rounded-[28px] overflow-hidden bg-[#2E1A1E] text-[#FFF4E8] flex flex-col items-center justify-center shadow-2xl border border-[#B79768]/30"
      >
        <img
          src={resolvedMedia.boutiqueFacade}
          alt={isAr ? "واجهة بوتيك أميرتنا" : "Baby Boutique facade"}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ${
            untying ? "brightness-110 scale-[1.03] opacity-85" : "opacity-45"
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#2E1A1E]/75 via-[#422B2B]/50 to-[#2E1A1E]/85" />

        {/* Velvet ribbon parting bands */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 start-0 w-1/2 bg-[#812D46]/88 transition-transform duration-1000 border-e border-[#B79768]/40"
          style={{ transform: `translateX(${untying ? -100 : -ribbonPull * 0.45}%)` }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-y-0 end-0 w-1/2 bg-[#812D46]/88 transition-transform duration-1000 border-s border-[#B79768]/40"
          style={{ transform: `translateX(${untying ? 100 : ribbonPull * 0.45}%)` }}
        />

        {/* Interactive SVG Velvet Bow */}
        <div className="relative z-10 flex flex-col items-center px-6 text-center space-y-5">
          <button
            type="button"
            data-testid="bb-pull-bow"
            onPointerDown={handleRibbonPointerDown}
            onPointerMove={handleRibbonPointerMove}
            onPointerUp={handleRibbonPointerUp}
            onClick={triggerUntie}
            aria-label={isAr ? "اسحبي طرف الفيونكة لفتح الدعوة" : "Pull the ribbon bow to open invitation"}
            className="cursor-grab active:cursor-grabbing touch-none focus:outline-none group"
          >
            <svg
              viewBox="0 0 260 150"
              className={`w-56 sm:w-72 h-auto drop-shadow-[0_14px_30px_rgba(0,0,0,0.45)] transition-transform duration-700 ${
                untying ? "scale-110 opacity-0" : "group-hover:scale-105"
              }`}
            >
              {/* Left Loop */}
              <path d="M122 68 C78 16, 18 24, 24 70 C30 104, 88 94, 122 76 Z" fill="#812D46" stroke="#DDA5B1" strokeWidth="1.5" />
              {/* Right Loop */}
              <path d="M138 68 C182 16, 242 24, 236 70 C230 104, 172 94, 138 76 Z" fill="#812D46" stroke="#DDA5B1" strokeWidth="1.5" />
              {/* Tails */}
              <path d="M120 78 L86 142 L106 130 L126 84 Z" fill="#682035" />
              <path d="M140 78 L174 142 L154 130 L134 84 Z" fill="#682035" />
              {/* Knot */}
              <rect x="116" y="58" width="28" height="28" rx="9" fill="#9E3B58" stroke="#B79768" strokeWidth="1.8" />
            </svg>
          </button>

          <div className="space-y-2 max-w-md">
            <p className="text-[11px] font-bold tracking-[0.26em] text-[#DDA5B1] uppercase">
              {isAr ? "بوتيك أميرتنا · BABY BOUTIQUE" : "THE FIRST LITTLE COLLECTION"}
            </p>
            <h1
              className="text-3xl sm:text-5xl font-bold text-[#FFF4E8] leading-snug"
              style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}
            >
              {isAr ? "وصلتنا هدية بحجم الحياة" : "A gift the size of life has arrived"}
            </h1>
            <p className="text-sm text-[#F3C7B4]">
              {isAr ? "اسحبي طرف الفيونكة لاكتشافها" : "Pull the velvet bow to discover her boutique"}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              data-testid="bb-open-direct"
              onClick={triggerUntie}
              className="rounded-full bg-[#FFF4E8] px-6 py-2.5 text-sm font-bold text-[#812D46] shadow-lg hover:bg-[#F3C7B4]"
            >
              {isAr ? "افتحي البوتيك" : "Open Boutique"}
            </button>
            <button
              type="button"
              data-testid="bb-skip-intro"
              onClick={() => setStage("invitation")}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#FFF4E8]/45 px-5 py-2.5 text-xs font-semibold text-[#FFF4E8]"
            >
              <SkipForward className="w-3.5 h-3.5" />
              {isAr ? "تخطي المقدمة" : "Skip Intro"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================
  // SCENE 02: CINEMATIC VIDEO
  // ==========================================================
  if (stage === "video") {
    return (
      <div
        dir={dir}
        data-testid="bb-video"
        className="relative w-full min-h-[78vh] rounded-[28px] overflow-hidden bg-[#2A181C] border border-[#B79768]/30 shadow-2xl flex items-center justify-center"
      >
        {!videoError ? (
          <video
            ref={videoRef}
            src={resolvedMedia.video}
            poster={resolvedMedia.finaleAtrium}
            playsInline
            muted={videoMuted}
            preload="metadata"
            onEnded={() => setStage("invitation")}
            onError={() => setVideoError(true)}
            className="w-full h-[78vh] max-h-[820px] object-cover"
          />
        ) : (
          <img src={resolvedMedia.finaleAtrium} alt={titleAr} className="w-full h-[78vh] max-h-[820px] object-cover" />
        )}
        <div className="absolute bottom-6 inset-x-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const v = videoRef.current;
                if (!v) return;
                if (v.paused) v.play().then(() => setVideoPlaying(true)).catch(() => {});
                else { v.pause(); setVideoPlaying(false); }
              }}
              className="p-2.5 rounded-full bg-[#FFF4E8]/90 text-[#812D46]"
            >
              {videoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setVideoMuted((m) => !m)}
              className="p-2.5 rounded-full bg-[#FFF4E8]/90 text-[#812D46]"
            >
              {videoMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={replayVideoFromStart}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4E8]/90 px-3.5 py-2 text-xs font-semibold text-[#812D46]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {isAr ? "إعادة" : "Replay"}
            </button>
          </div>
          <button
            type="button"
            data-testid="bb-video-skip"
            onClick={() => setStage("invitation")}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#812D46] px-5 py-2.5 text-xs font-bold text-[#FFF4E8]"
          >
            <SkipForward className="w-4 h-4" />
            {isAr ? "الدخول إلى الدعوة" : "Enter Invitation"}
          </button>
        </div>
      </div>
    );
  }

  // ==========================================================
  // FULL BOUTIQUE EXPERIENCE
  // ==========================================================
  const renderSection = (key: BbSectionKey) => {
    if (!isSectionVisible(key)) return null;

    switch (key) {
      case "wardrobe":
        return (
          <section
            key="wardrobe"
            data-testid="bb-wardrobe"
            className="rounded-[28px] border border-[#B79768]/30 bg-[#FFF4E8] text-[#422B2B] overflow-hidden shadow-xl"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
              <div className="lg:col-span-6 relative">
                <img
                  src={resolvedMedia.wardrobe}
                  alt={isAr ? "خزانة ملابس أميرتنا" : "Baby boutique wardrobe"}
                  className="w-full h-full min-h-[320px] max-h-[540px] object-cover"
                />
              </div>
              <div className="lg:col-span-6 p-6 sm:p-10 space-y-5">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.22em] text-[#812D46] uppercase">
                    {isAr ? "الميزة الحصرية · خزانة أميرتنا" : "INTERACTIVE WARDROBE"}
                  </p>
                  <h3 className="mt-1 text-2xl sm:text-3xl font-bold text-[#422B2B]">
                    {isAr ? "اختاري قطعة لاكتشاف التفاصيل" : "Select a piece to reveal details"}
                  </h3>
                </div>

                {/* Accessible visible garment buttons */}
                <div className="flex flex-wrap gap-2">
                  {wardrobeItems.map((w) => (
                    <button
                      key={w.key}
                      type="button"
                      data-testid={`bb-wardrobe-btn-${w.key}`}
                      onClick={() => setActiveWardrobe(w.key)}
                      className={`px-4 py-2 rounded-full text-xs font-bold border transition ${
                        activeWardrobe === w.key
                          ? "bg-[#812D46] text-[#FFF4E8] border-[#812D46] shadow"
                          : "bg-white text-[#422B2B] border-[#B79768]/35 hover:border-[#812D46]"
                      }`}
                    >
                      {isAr ? w.labelAr : w.labelEn}
                    </button>
                  ))}
                </div>

                <div
                  data-testid="bb-wardrobe-detail"
                  className="rounded-2xl border border-[#B79768]/40 bg-white p-5 space-y-1 shadow-inner transition-all"
                >
                  <p className="text-xs font-semibold text-[#812D46]">
                    {isAr ? selectedWardrobe.titleAr : selectedWardrobe.titleEn}
                  </p>
                  <p
                    className="text-xl sm:text-2xl font-bold text-[#422B2B] leading-relaxed"
                    style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}
                  >
                    {selectedWardrobe.detail}
                  </p>
                </div>

                {/* Complete text fallback summary */}
                <div className="grid grid-cols-2 gap-2 text-[11px] text-[#6E5252]">
                  {wardrobeItems.map((w) => (
                    <div key={`txt-${w.key}`} className="border-s border-[#DDA5B1] ps-2">
                      <span className="font-bold text-[#422B2B]">{isAr ? w.labelAr : w.labelEn}:</span>{" "}
                      <span>{w.detail}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );

      case "embroidery":
        return (
          <section
            key="embroidery"
            data-testid="bb-embroidery"
            className="flex justify-center"
          >
            <div className="relative w-full max-w-[540px] rounded-[28px] overflow-hidden border border-[#B79768]/35 shadow-2xl">
              <img
                src={resolvedMedia.flatlayBlanket}
                alt={isAr ? "بطانية مطرزة بالتوليب" : "Tulip embroidered blanket"}
                className="w-full h-auto block"
              />
              {/* Cherry-thread embroidered connected name directly inside the blank embroidered blanket frame */}
              <div className="absolute bottom-[13%] inset-x-[40%] h-[16%] flex items-center justify-center px-2 text-center">
                <span
                  data-testid="bb-baby-name"
                  className="text-2xl sm:text-4xl font-bold text-[#812D46] tracking-normal break-words max-w-full"
                  style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}
                >
                  {babyName}
                </span>
              </div>
            </div>
          </section>
        );

      case "mother":
        return (
          <section
            key="mother"
            data-testid="bb-mother"
            className="rounded-[28px] border border-[#B79768]/30 bg-white text-[#422B2B] overflow-hidden shadow-xl"
          >
            <div className={`grid grid-cols-1 ${!hidePeoplePhotos ? "lg:grid-cols-12" : ""}`}>
              {!hidePeoplePhotos && (
                <div className="lg:col-span-6 relative bg-[#FFF4E8]">
                  <img
                    src={resolvedMedia.bowStage}
                    alt={isAr ? "منصة البوتيك والفيونكة" : "Boutique stage and bow"}
                    className="w-full h-full min-h-[280px] max-h-[460px] object-cover"
                  />
                  {!customImages.bowStage && (
                    <span className="absolute bottom-3 start-3 rounded-full bg-[#422B2B]/85 px-3 py-1 text-[10px] text-[#FFF4E8]">
                      {isAr ? "يمكن للأم رفع صورتها الخاصة من التخصيص" : "Mother may upload a private photo"}
                    </span>
                  )}
                </div>
              )}
              <div className={`${!hidePeoplePhotos ? "lg:col-span-6" : "max-w-2xl mx-auto text-center"} p-8 sm:p-12 flex flex-col justify-center space-y-4`}>
                <p className="text-[11px] font-bold tracking-[0.22em] text-[#812D46] uppercase">
                  {isAr ? "رسالة الوالدين · حضن الأم" : "PARENTS' LETTER"}
                </p>
                <p className="text-lg sm:text-xl leading-relaxed text-[#422B2B]" style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}>
                  “{parentsNote}”
                </p>
                <p className="text-xs font-bold text-[#B79768]">— {parentsNames} · {familyName}</p>
              </div>
            </div>
          </section>
        );

      case "countdown":
        return (
          <section
            key="countdown"
            data-testid="bb-countdown"
            className="relative rounded-[28px] overflow-hidden border border-[#B79768]/30 bg-[#3B2127] text-[#FFF4E8] p-6 sm:p-10 text-center shadow-2xl"
          >
            <img src={resolvedMedia.bowStage} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover opacity-22" />
            <div className="relative z-10 space-y-6">
              <div>
                <p className="text-[11px] font-bold tracking-[0.22em] text-[#DDA5B1] uppercase">
                  {isAr ? "عداد الاستقبال · بطاقات البوتيك" : "RECEPTION COUNTDOWN"}
                </p>
                <h3 className="mt-1 text-2xl sm:text-3xl font-bold text-[#FFF4E8]">
                  {countdown.ended
                    ? isAr ? "أهلاً بكم في استقبال أميرتنا" : "Welcome to our celebration today!"
                    : isAr ? "نعدّ اللحظات لاستقبالكم" : "Counting down to meet you"}
                </h3>
              </div>

              {/* 4 Silk-Hung Garment Tags */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
                {[
                  { id: "d", val: countdown.days, ar: "الأيام", en: "Days" },
                  { id: "h", val: countdown.hours, ar: "الساعات", en: "Hours" },
                  { id: "m", val: countdown.minutes, ar: "الدقائق", en: "Minutes" },
                  { id: "s", val: countdown.seconds, ar: "الثواني", en: "Seconds" },
                ].map((u) => (
                  <div key={u.id} className="flex flex-col items-center">
                    <span className="w-px h-6 bg-[#DDA5B1]/75" />
                    <div className="w-24 sm:w-28 rounded-t-md rounded-b-2xl border border-[#B79768]/60 bg-[#FFF4E8] text-[#422B2B] py-4 px-2 shadow-xl transition-transform hover:-translate-y-1">
                      <span className="w-2.5 h-2.5 rounded-full border border-[#B79768] block mx-auto mb-2" />
                      <span className="text-3xl font-bold tabular-nums text-[#812D46] block">
                        {String(u.val).padStart(2, "0")}
                      </span>
                      <span className="text-[11px] font-semibold text-[#6E5252]">
                        {isAr ? u.ar : u.en}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-[#F3C7B4]/90">{countdown.formatted} ({customTz})</p>
            </div>
          </section>
        );

      case "hospitality":
        return (
          <section
            key="hospitality"
            data-testid="bb-hospitality"
            className="rounded-[28px] border border-[#B79768]/30 bg-[#FFF4E8] text-[#422B2B] overflow-hidden shadow-xl"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <img src={resolvedMedia.hospitality} alt={isAr ? "ضيافة أميرتنا" : "Boutique hospitality"} className="w-full h-full min-h-[280px] max-h-[460px] object-cover" />
              </div>
              <div className="lg:col-span-6 p-6 sm:p-10 space-y-4 flex flex-col justify-center">
                <p className="text-[11px] font-bold tracking-[0.22em] text-[#812D46] uppercase">
                  {isAr ? "كتالوج الضيافة" : "HOSPITALITY CATALOGUE"}
                </p>
                <h3 className="text-2xl font-bold">{isAr ? "برنامج الاستقبال" : "Reception Program"}</h3>
                <div className="space-y-2">
                  {program.map((p) => (
                    <div key={p.id} className="flex items-center justify-between gap-2 rounded-xl border border-[#B79768]/25 bg-white px-3.5 py-2.5 text-xs">
                      <span className="font-semibold">{isAr ? p.titleAr : p.titleEn}</span>
                      <span className="font-bold text-[#812D46] inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3.5 h-3.5" /> {p.time}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-[#6E5252]">{customNotes}</p>
              </div>
            </div>
          </section>
        );

      case "wishlist":
        return (
          <BabyBoutiqueWishlist
            key="wishlist"
            isAr={isAr}
            isPreview={isPreview}
            guestSessionName={customGuestName || rsvpName}
            items={wishlistItems}
            isClosed={wishlistClosed}
            onToggleClosed={() => setWishlistClosed((c) => !c)}
            onChangeItems={setWishlistItems}
          />
        );

      case "officialCard":
        return (
          <section key="officialCard" data-testid="bb-official-card" className="flex justify-center">
            <div className="relative w-full max-w-[540px] rounded-[24px] overflow-hidden shadow-2xl border border-[#B79768]/35">
              <img src={resolvedMedia.invitationCard} alt={isAr ? "بطاقة الدعوة الرسمية" : "Official invitation card"} className="w-full h-auto block" />
              <div className="absolute inset-x-[22%] inset-y-[26%] flex flex-col items-center justify-center text-center text-[#422B2B] p-2 overflow-hidden">
                {customGuestName.trim() && (
                  <p className="text-[10px] sm:text-xs font-bold text-[#812D46] mb-1 break-words max-w-full">
                    {isAr ? `إلى ${customGuestName}` : `Dear ${customGuestName}`}
                  </p>
                )}
                <p className="text-[10px] sm:text-xs text-[#B79768] font-semibold">{inviteTitle}</p>
                <h4
                  className="text-2xl sm:text-4xl font-bold text-[#812D46] my-1 break-words max-w-full"
                  style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}
                >
                  {babyName}
                </h4>
                <p className="text-[10px] sm:text-xs text-[#422B2B]/90 leading-relaxed line-clamp-3 break-words">
                  {inviteText}
                </p>
                <div className="mt-2.5 pt-2 border-t border-[#B79768]/35 w-full space-y-0.5 text-[10px] sm:text-[11px]">
                  <p className="font-bold text-[#422B2B]">{countdown.formatted}</p>
                  <p className="text-[#812D46]">{[customVenue, customCity].filter(Boolean).join(" · ")}</p>
                  {familyName && <p className="text-[#6E5252]">{familyName}</p>}
                </div>
              </div>
            </div>
          </section>
        );

      case "location":
        return (
          <section key="location" data-testid="bb-location" className="rounded-[28px] border border-[#B79768]/30 bg-white text-[#422B2B] p-6 sm:p-9 shadow-xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <p className="text-[11px] font-bold tracking-[0.22em] text-[#812D46] uppercase">
                  {isAr ? "عنوان البوتيك" : "BOUTIQUE ADDRESS"}
                </p>
                <h3 className="text-2xl font-bold">{customVenue}</h3>
                <p className="text-xs sm:text-sm text-[#6E5252] flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#812D46]" /> {customAddress}
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <a href={customMapUrl} target="_blank" rel="noreferrer" data-testid="bb-maps-link" className="inline-flex items-center gap-1.5 rounded-full bg-[#812D46] px-4 py-2 text-xs font-bold text-[#FFF4E8]">
                  <Navigation className="w-3.5 h-3.5" /> {isAr ? "خرائط Google" : "Google Maps"}
                </a>
                <button type="button" onClick={handleCopyAddress} className="inline-flex items-center gap-1.5 rounded-full border border-[#812D46]/35 px-4 py-2 text-xs font-semibold text-[#812D46]">
                  {copiedAddr ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedAddr ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "نسخ العنوان" : "Copy Address")}
                </button>
                <AddToCalendar
                  title={isAr ? `استقبال ${babyName} — بوتيك أميرتنا` : `${babyName} — Baby Boutique`}
                  description={inviteText}
                  location={customAddress}
                  startDateTime={customDateIso}
                  primaryColor="#812D46"
                />
              </div>
            </div>
          </section>
        );

      case "rsvp":
        return (
          <section key="rsvp" data-testid="bb-rsvp" className="rounded-[28px] border border-[#812D46]/25 bg-[#FFF4E8] text-[#422B2B] p-6 sm:p-10 shadow-xl">
            <div className="max-w-xl mx-auto space-y-4">
              <div className="text-center space-y-1">
                <p className="text-[11px] font-bold tracking-[0.22em] text-[#812D46] uppercase">
                  {isAr ? "تأكيد الحضور · مستقل عن قائمة الهدايا" : "RSVP · SEPARATE FROM WISHLIST"}
                </p>
                <h3 className="text-2xl font-bold">{isAr ? "يسعدنا تشريفكم" : "Confirm Attendance"}</h3>
              </div>

              <form onSubmit={handleRsvpSubmit} className={`space-y-3 rounded-2xl border p-5 bg-white transition-all duration-700 ${
                rsvpWrapped ? "border-[#812D46] ring-4 ring-[#812D46]/15" : "border-[#B79768]/35"
              }`}>
                <input required type="text" data-testid="bb-rsvp-name" value={rsvpName} onChange={(e) => setRsvpName(e.target.value)} placeholder={isAr ? "اسم المدعو الكريم" : "Guest Name"} className="w-full rounded-xl border border-[#B79768]/40 px-3.5 py-2.5 text-sm" />
                <div className="grid grid-cols-2 gap-2.5">
                  <button type="button" onClick={() => setRsvpStatus("CONFIRMED")} className={`rounded-xl border py-2.5 text-xs font-bold ${rsvpStatus === "CONFIRMED" ? "bg-[#812D46] text-[#FFF4E8] border-[#812D46]" : "border-[#B79768]/40"}`}>
                    {isAr ? "تأكيد الحضور" : "Attending"}
                  </button>
                  <button type="button" onClick={() => setRsvpStatus("DECLINED")} className={`rounded-xl border py-2.5 text-xs font-bold ${rsvpStatus === "DECLINED" ? "bg-[#DDA5B1] text-[#422B2B] border-[#DDA5B1]" : "border-[#B79768]/40"}`}>
                    {isAr ? "اعتذار" : "Decline"}
                  </button>
                </div>
                {rsvpStatus === "CONFIRMED" && (
                  <label className="flex items-center justify-between text-xs rounded-xl border border-[#B79768]/30 px-3.5 py-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold"><Users className="w-3.5 h-3.5 text-[#812D46]" />{isAr ? "المرافقون" : "Companions"}</span>
                    <select value={rsvpCompanions} onChange={(e) => setRsvpCompanions(Number(e.target.value))} className="border rounded px-2 py-1">
                      {[0, 1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </label>
                )}
                <textarea rows={2} value={rsvpWish} onChange={(e) => setRsvpWish(e.target.value)} placeholder={isAr ? "رسالة تهنئة اختيارية..." : "Optional wish..."} className="w-full rounded-xl border border-[#B79768]/40 px-3.5 py-2 text-xs" />
                <button type="submit" disabled={rsvpSubmitting} data-testid="bb-rsvp-submit" className="w-full rounded-full bg-[#812D46] py-3 text-sm font-bold text-[#FFF4E8]">
                  {rsvpSubmitting ? (isAr ? "جارٍ الحفظ..." : "Saving...") : (isAr ? "تأكيد الرد" : "Submit RSVP")}
                </button>
                {rsvpMsg && (
                  <div data-testid="bb-rsvp-confirmed" className="rounded-xl border border-[#812D46]/30 bg-[#FFF4E8] p-3 text-xs text-[#422B2B] flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#812D46] shrink-0 mt-0.5" />
                    <span>{rsvpMsg}</span>
                  </div>
                )}
              </form>
            </div>
          </section>
        );
    }
  };

  return (
    <div dir={dir} data-testid="bb-invitation" className="w-full space-y-8 pb-12">
      {/* Toolbar */}
      <div className="rounded-2xl border border-[#B79768]/30 bg-[#FFF4E8]/95 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[#422B2B] shadow-sm">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#812D46]" />
          <span className="text-sm font-bold">{isAr ? titleAr || "بوتيك أميرتنا" : titleEn || "Baby Boutique"}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={replayVideoFromStart} className="inline-flex items-center gap-1.5 rounded-full border border-[#812D46]/35 px-3 py-1.5 text-xs font-semibold text-[#812D46]">
            <Play className="w-3.5 h-3.5" /> {isAr ? "الفيديو" : "Film"}
          </button>
          <button type="button" onClick={handleToggleLocale} className="inline-flex items-center gap-1.5 rounded-full border border-[#812D46]/35 px-3 py-1.5 text-xs font-semibold text-[#812D46]">
            <Globe className="w-3.5 h-3.5" /> {isAr ? "English" : "العربية"}
          </button>
          <button type="button" data-testid="bb-editor-toggle" onClick={() => setEditorOpen((o) => !o)} className="inline-flex items-center gap-1.5 rounded-full bg-[#812D46] px-3.5 py-1.5 text-xs font-bold text-[#FFF4E8]">
            <SlidersHorizontal className="w-3.5 h-3.5" /> {isAr ? "تخصيص" : "Customize"}
          </button>
        </div>
      </div>

      {/* Inline Editor */}
      {editorOpen && (
        <div data-testid="bb-editor" className="rounded-[24px] border border-[#812D46]/35 bg-[#FFF4E8] text-[#422B2B] p-5 shadow-xl space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-sm">{isAr ? "محرر بوتيك أميرتنا" : "Baby Boutique Editor"}</h4>
            <button type="button" onClick={() => setEditorOpen(false)}><X className="w-4 h-4" /></button>
          </div>
          <div className="flex flex-wrap gap-2 border-b border-[#B79768]/25 pb-2.5">
            {([
              ["data", "البيانات"],
              ["privacy", "الخصوصية والوسائط"],
              ["venue", "الموعد والمكان"],
              ["layout", "الأوضاع والأقسام"],
            ] as const).map(([id, ar]) => (
              <button key={id} type="button" onClick={() => setEditorTab(id)} className={`px-3.5 py-1.5 rounded-full font-semibold ${editorTab === id ? "bg-[#812D46] text-[#FFF4E8]" : "bg-white text-[#422B2B]"}`}>
                {ar}
              </button>
            ))}
          </div>

          {editorTab === "data" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              <input type="text" data-testid="bb-input-babyname" value={babyName} onChange={(e) => setBabyName(e.target.value)} placeholder={isAr ? "اسم المولودة" : "Baby Name"} className="rounded-lg border border-[#B79768]/40 bg-white px-3 py-2" />
              <input type="text" value={familyName} onChange={(e) => setFamilyName(e.target.value)} placeholder={isAr ? "اسم العائلة" : "Family Name"} className="rounded-lg border border-[#B79768]/40 bg-white px-3 py-2" />
              <input type="text" value={parentsNames} onChange={(e) => setParentsNames(e.target.value)} placeholder={isAr ? "الوالدان" : "Parents"} className="rounded-lg border border-[#B79768]/40 bg-white px-3 py-2" />
              <input type="text" value={customGuestName} onChange={(e) => setCustomGuestName(e.target.value)} placeholder={isAr ? "اسم المدعو" : "Guest Name"} className="rounded-lg border border-[#B79768]/40 bg-white px-3 py-2" />
              <input type="text" value={birthWeight} onChange={(e) => setBirthWeight(e.target.value)} placeholder={isAr ? "الوزن" : "Weight"} className="rounded-lg border border-[#B79768]/40 bg-white px-3 py-2" />
              <input type="text" value={birthHeight} onChange={(e) => setBirthHeight(e.target.value)} placeholder={isAr ? "الطول" : "Length"} className="rounded-lg border border-[#B79768]/40 bg-white px-3 py-2" />
              <input type="text" value={inviteTitle} onChange={(e) => setInviteTitle(e.target.value)} placeholder={isAr ? "عنوان الدعوة" : "Invite Title"} className="rounded-lg border border-[#B79768]/40 bg-white px-3 py-2" />
              <input type="text" value={inviteText} onChange={(e) => setInviteText(e.target.value)} placeholder={isAr ? "نص الدعوة" : "Invite Text"} className="rounded-lg border border-[#B79768]/40 bg-white px-3 py-2 sm:col-span-2" />
            </div>
          )}

          {editorTab === "privacy" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-4">
                <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
                  <input type="checkbox" checked={hidePeoplePhotos} onChange={(e) => setHidePeoplePhotos(e.target.checked)} />
                  <ShieldCheck className="w-3.5 h-3.5 text-[#812D46]" /> {isAr ? "وضع بدون أشخاص" : "No-people mode"}
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={showBirthVitals} onChange={(e) => setShowBirthVitals(e.target.checked)} />
                  <Lock className="w-3.5 h-3.5 text-[#B79768]" /> {isAr ? "إظهار بيانات الولادة الدقيقة" : "Show exact birth details"}
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={showWishlistSection} onChange={(e) => setShowWishlistSection(e.target.checked)} />
                  {isAr ? "تفعيل قائمة أمنيات الهدايا" : "Enable gift wishlist"}
                </label>
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-full border border-[#812D46]/35 bg-white px-3.5 py-2 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> {isAr ? "رفع صورة شخصية" : "Upload Photo"}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload("bowStage", e.target.files?.[0] || null)} />
                </label>
                <label className="inline-flex items-center gap-1.5 rounded-full border border-[#812D46]/35 bg-white px-3.5 py-2 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> {isAr ? "رفع فيديو (معاينة محلية)" : "Upload Video"}
                  <input type="file" accept="video/mp4,video/webm" className="hidden" onChange={(e) => handleVideoUpload(e.target.files?.[0] || null)} />
                </label>
              </div>
            </div>
          )}

          {editorTab === "venue" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              <input type="datetime-local" value={customDateIso.slice(0, 16)} onChange={(e) => setCustomDateIso(`${e.target.value}:00+03:00`)} className="rounded-lg border border-[#B79768]/40 bg-white px-3 py-2" />
              <input type="text" value={customVenue} onChange={(e) => setCustomVenue(e.target.value)} placeholder={isAr ? "القاعة" : "Venue"} className="rounded-lg border border-[#B79768]/40 bg-white px-3 py-2" />
              <input type="text" value={customCity} onChange={(e) => setCustomCity(e.target.value)} placeholder={isAr ? "المدينة" : "City"} className="rounded-lg border border-[#B79768]/40 bg-white px-3 py-2" />
              <input type="url" value={customMapUrl} onChange={(e) => setCustomMapUrl(e.target.value)} placeholder="Google Maps URL" className="rounded-lg border border-[#B79768]/40 bg-white px-3 py-2 sm:col-span-2" />
              <input type="text" value={customNotes} onChange={(e) => setCustomNotes(e.target.value)} placeholder={isAr ? "ملاحظات" : "Notes"} className="rounded-lg border border-[#B79768]/40 bg-white px-3 py-2" />
            </div>
          )}

          {editorTab === "layout" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {(["full", "announcement_only", "reception_only"] as BbUsageMode[]).map((m) => (
                  <button key={m} type="button" onClick={() => setUsageMode(m)} className={`px-3.5 py-1.5 rounded-full border font-bold ${usageMode === m ? "bg-[#812D46] text-[#FFF4E8]" : "bg-white text-[#422B2B]"}`}>
                    {m === "full" ? (isAr ? "بشارة مع استقبال" : "Full") : m === "announcement_only" ? (isAr ? "بشارة فقط" : "Announcement") : (isAr ? "استقبال فقط" : "Reception")}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {sectionOrder.map((sec, idx) => (
                  <div key={sec} className="flex items-center justify-between bg-white rounded-lg border px-3 py-1.5">
                    <span className={hiddenSections[sec] ? "line-through opacity-50" : "font-semibold"}>{sec}</span>
                    <div className="flex gap-1">
                      <button type="button" onClick={() => moveSection(sec, -1)} disabled={idx === 0}><ArrowUp className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => moveSection(sec, 1)} disabled={idx === sectionOrder.length - 1}><ArrowDown className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => setHiddenSections((p) => ({ ...p, [sec]: !p[sec] }))}>
                        {hiddenSections[sec] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main ordered sections */}
      <div className="space-y-8">{sectionOrder.map((k) => renderSection(k))}</div>

      {/* Finale */}
      <section data-testid="bb-finale" className="relative rounded-[28px] overflow-hidden border border-[#B79768]/35 bg-[#2E1A1E] min-h-[440px] flex items-end shadow-2xl">
        <img src={resolvedMedia.finaleAtrium} alt={isAr ? "مشهد استقبال البوتيك الكامل" : "Full boutique reception atrium"} className="absolute inset-0 w-full h-full object-cover opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2E1A1E]/92 via-[#2E1A1E]/40 to-transparent" />
        <div className="relative z-10 w-full p-8 sm:p-12 text-center text-[#FFF4E8] space-y-3">
          <p className="text-[11px] font-bold tracking-[0.24em] text-[#DDA5B1] uppercase">{isAr ? "ختام الرحلة" : "FINALE"}</p>
          <h3 className="text-3xl sm:text-5xl font-bold whitespace-pre-line leading-snug" style={{ fontFamily: `"Amiri", "Tajawal", Georgia, serif` }}>
            {isAr ? customClosing : closingMessageEn || "Our little one is life's sweetest gift\nThank you for celebrating with us"}
          </h3>
          <p className="text-2xl font-bold text-[#F3C7B4]">{babyName}</p>
          <div className="pt-3 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => setStage("opening")} className="inline-flex items-center gap-1.5 rounded-full border border-[#FFF4E8]/45 px-5 py-2.5 text-xs font-semibold">
              <RotateCcw className="w-3.5 h-3.5" /> {isAr ? "إعادة المشاهدة" : "Replay"}
            </button>
            <button type="button" onClick={handleShare} className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4E8] px-5 py-2.5 text-xs font-bold text-[#812D46]">
              {sharedOk ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
              {sharedOk ? (isAr ? "تم نسخ الرابط" : "Copied") : (isAr ? "مشاركة الدعوة" : "Share")}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
