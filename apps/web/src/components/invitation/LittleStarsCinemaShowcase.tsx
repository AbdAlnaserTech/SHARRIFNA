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
  X,
  Navigation,
  Copy,
  Check,
  CheckCircle2,
  Share2,
  Globe,
  MapPin,
  Download,
  Film,
  Upload,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Ticket,
  EyeOff,
  Eye,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import {
  CINEMA_EVENT_LABELS,
  CINEMA_PALETTE,
  buildCinemaTicketCode,
  createCinemaSeatGrid,
  renderCinemaTicketCanvas,
  type CinemaEventKind,
  type CinemaSeat,
} from "./littleStarsCinemaModel";
import {
  CinemaAudienceMessages,
  CinemaPosterMaker,
  CinemaSeatSelector,
  type AudienceMessage,
} from "./LittleStarsCinemaModules";

const IMG = {
  marquee: "/images/templates/little-stars-cinema/01-marquee-entrance.webp",
  director: "/images/templates/little-stars-cinema/02-director-chair.webp",
  theater: "/images/templates/little-stars-cinema/03-theater-hall.webp",
  popcorn: "/images/templates/little-stars-cinema/04-popcorn.webp",
  projector: "/images/templates/little-stars-cinema/05-projector.webp",
  posterWall: "/images/templates/little-stars-cinema/06-poster-wall.webp",
  tickets: "/images/templates/little-stars-cinema/07-tickets-velvet.webp",
  screenBeam: "/images/templates/little-stars-cinema/08-screen-beam.webp",
} as const;

const DEFAULT_VIDEO = "/videos/themes/reel_little_stars_cinema.mp4";

export type LscSectionKey =
  | "marquee"
  | "ticket"
  | "poster"
  | "showtimes"
  | "countdown"
  | "memories"
  | "seats"
  | "messages"
  | "rsvp";

const DEFAULT_SECTIONS: LscSectionKey[] = [
  "marquee",
  "ticket",
  "poster",
  "showtimes",
  "countdown",
  "memories",
  "seats",
  "messages",
  "rsvp",
];

interface MemorySlide {
  id: string;
  url: string;
  caption: string;
}

export interface LittleStarsCinemaShowcaseProps {
  titleAr?: string;
  titleEn?: string;
  headlineAr?: string;
  headlineEn?: string;
  hostsAr?: string;
  hostsEn?: string;
  poemAr?: string;
  poemEn?: string;
  venueAr?: string;
  venueEn?: string;
  cityAr?: string;
  cityEn?: string;
  eventDate?: string;
  dateStrAr?: string;
  dateStrEn?: string;
  timeStrAr?: string;
  timeStrEn?: string;
  mapUrl?: string | null;
  timezone?: string | null;
  guestNameProp?: string | null;
  ageLabelAr?: string | null;
  ageLabelEn?: string | null;
  closingMessageAr?: string | null;
  closingMessageEn?: string | null;
  notesAr?: string | null;
  notesEn?: string | null;
  accentColor?: string;
  customPhotoUrl?: string | null;
  heroVideoUrl?: string | null;
  fontFamilyCss?: string;
  locale?: "ar" | "en";
  viewportMode?: "mobile" | "tablet";
  isPreview?: boolean;
  storageScope?: string;
  disableLocalDraftOverwrite?: boolean;
  onToggleLocale?: (nextLocale: "ar" | "en") => void;
  onRsvpConfirm?: () => void;
}

function computeCountdown(iso: string) {
  const target = new Date(iso).getTime();
  if (!Number.isFinite(target)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, done: false };
  }
  const diff = Math.max(0, target - Date.now());
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1_000),
    done: diff === 0,
  };
}

export function LittleStarsCinemaShowcase({
  headlineAr = "",
  headlineEn = "",
  hostsAr = "",
  hostsEn = "",
  poemAr = "",
  poemEn = "",
  venueAr = "",
  venueEn = "",
  cityAr = "",
  cityEn = "",
  eventDate = "2027-05-14T16:30:00.000Z",
  dateStrAr = "",
  dateStrEn = "",
  timeStrAr = "",
  timeStrEn = "",
  mapUrl = "",
  timezone = "Asia/Riyadh",
  guestNameProp = "",
  ageLabelAr = "",
  ageLabelEn = "",
  closingMessageAr = "",
  closingMessageEn = "",
  notesAr = "",
  notesEn = "",
  customPhotoUrl = null,
  heroVideoUrl = null,
  fontFamilyCss,
  locale: initialLocale = "ar",
  viewportMode = "mobile",
  isPreview = true,
  storageScope = "preview",
  disableLocalDraftOverwrite = false,
  onToggleLocale,
  onRsvpConfirm,
}: LittleStarsCinemaShowcaseProps) {
  const [locale, setLocale] = useState<"ar" | "en">(initialLocale);
  const isAr = locale === "ar";
  const dir = isAr ? "rtl" : "ltr";

  useEffect(() => {
    setLocale(initialLocale);
  }, [initialLocale]);

  // Intro state: countdown 3-2-1 -> video -> revealed
  const [introPhase, setIntroPhase] = useState<"countdown" | "video" | "revealed">("countdown");
  const [leaderNum, setLeaderNum] = useState<number>(3);
  const [videoTime, setVideoTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [videoError, setVideoError] = useState(false);
  const [ticketTorn, setTicketTorn] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Editable core fields
  const [eventKind, setEventKind] = useState<CinemaEventKind>("birthday");
  const [childName, setChildName] = useState(isPreview ? "ريّان" : "");
  const [movieTitle, setMovieTitle] = useState(
    headlineAr || headlineEn || (isPreview ? "فيلم العمر" : "")
  );
  const [ageLabel, setAgeLabel] = useState(
    ageLabelAr || ageLabelEn || (isPreview ? "6 سنوات" : "")
  );
  const [hostsName, setHostsName] = useState(
    hostsAr || hostsEn || (isPreview ? "عائلة طارق وسارة" : "")
  );
  const [guestName, setGuestName] = useState(guestNameProp || (isPreview ? "ضيفنا الكريم" : ""));
  const [welcomeText, setWelcomeText] = useState(
    poemAr || poemEn || (isPreview ? "يسرنا دعوتكم لحضور العرض الأول لفيلم العمر" : "")
  );
  const [venueText, setVenueText] = useState(
    venueAr || venueEn || (isPreview ? "قاعة السينما الخاصة — جدة" : "")
  );
  const [cityText, setCityText] = useState(cityAr || cityEn || (isPreview ? "جدة" : ""));
  const [eventDateState, setEventDateState] = useState(eventDate);
  const [tzState, setTzState] = useState(timezone || "Asia/Riyadh");
  const [mapUrlState, setMapUrlState] = useState(mapUrl || "");
  const [notesText, setNotesText] = useState(notesAr || notesEn || "");
  const [closingText, setClosingText] = useState(
    closingMessageAr || closingMessageEn || (isPreview ? "شكراً لحضوركم العرض الأول" : "")
  );
  const [starPhotoUrl, setStarPhotoUrl] = useState<string | null>(customPhotoUrl);
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(null);
  const [sectionOrder, setSectionOrder] = useState<LscSectionKey[]>(DEFAULT_SECTIONS);
  const [editorOpen, setEditorOpen] = useState(false);

  // Memories Filmstrip
  const [memoriesEnabled, setMemoriesEnabled] = useState(true);
  const [memories, setMemories] = useState<MemorySlide[]>([]);

  // Seat Map
  const [seatMapEnabled, setSeatMapEnabled] = useState(true);
  const [seatMapMode, setSeatMapMode] = useState<"fun_home" | "real_db">("fun_home");
  const [seats, setSeats] = useState<CinemaSeat[]>(() => createCinemaSeatGrid(4, 3));
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(null);

  // Messages
  const [messages, setMessages] = useState<AudienceMessage[]>([]);

  // RSVP
  const [rsvpName, setRsvpName] = useState(guestNameProp || "");
  const [rsvpStatus, setRsvpStatus] = useState<"ATTENDING" | "DECLINED" | null>(null);
  const [rsvpCompanions, setRsvpCompanions] = useState(1);
  const [rsvpDone, setRsvpDone] = useState(false);
  const [copiedAddr, setCopiedAddr] = useState(false);

  // Film-leader 3-2-1 countdown auto-starts video once
  useEffect(() => {
    if (introPhase !== "countdown") return;
    const t = window.setTimeout(() => {
      if (leaderNum > 1) {
        setLeaderNum((n) => n - 1);
      } else {
        setIntroPhase("video");
        window.setTimeout(() => {
          videoRef.current?.play().catch(() => {});
        }, 60);
      }
    }, 680);
    return () => window.clearTimeout(t);
  }, [introPhase, leaderNum]);

  // Countdown tick
  const [rem, setRem] = useState(() => computeCountdown(eventDate));
  useEffect(() => {
    setRem(computeCountdown(eventDateState));
    const id = window.setInterval(() => setRem(computeCountdown(eventDateState)), 1000);
    return () => window.clearInterval(id);
  }, [eventDateState]);

  useEffect(() => {
    if (disableLocalDraftOverwrite) {
      if (headlineAr || headlineEn) setMovieTitle(isAr ? headlineAr || headlineEn : headlineEn || headlineAr);
      if (hostsAr || hostsEn) setHostsName(isAr ? hostsAr || hostsEn : hostsEn || hostsAr);
      if (venueAr || venueEn) setVenueText(isAr ? venueAr || venueEn : venueEn || venueAr);
      if (eventDate) setEventDateState(eventDate);
      if (mapUrl) setMapUrlState(mapUrl);
      if (guestNameProp) setGuestName(guestNameProp);
    }
  }, [disableLocalDraftOverwrite, headlineAr, headlineEn, hostsAr, hostsEn, venueAr, venueEn, eventDate, mapUrl, guestNameProp, isAr]);

  const ticketCode = useMemo(
    () => buildCinemaTicketCode(storageScope, guestName || "guest"),
    [storageScope, guestName]
  );

  const formattedDate = useMemo(() => {
    if (isAr && dateStrAr) return dateStrAr;
    if (!isAr && dateStrEn) return dateStrEn;
    const d = new Date(eventDateState);
    if (Number.isNaN(d.getTime())) return "";
    try {
      return d.toLocaleDateString(isAr ? "ar-SA" : "en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: tzState || "Asia/Riyadh",
      });
    } catch {
      return d.toISOString().slice(0, 10);
    }
  }, [eventDateState, tzState, isAr, dateStrAr, dateStrEn]);

  const formattedTime = useMemo(() => {
    if (isAr && timeStrAr) return timeStrAr;
    if (!isAr && timeStrEn) return timeStrEn;
    const d = new Date(eventDateState);
    if (Number.isNaN(d.getTime())) return "";
    try {
      return d.toLocaleTimeString(isAr ? "ar-SA" : "en-US", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: tzState || "Asia/Riyadh",
      });
    } catch {
      return "";
    }
  }, [eventDateState, tzState, isAr, timeStrAr, timeStrEn]);

  const activeVideoSrc = customVideoUrl || heroVideoUrl || DEFAULT_VIDEO;
  const eventKindMeta = CINEMA_EVENT_LABELS.find((k) => k.key === eventKind) || CINEMA_EVENT_LABELS[0]!;
  const containerMaxW = viewportMode === "tablet" ? "max-w-3xl" : "max-w-xl";

  const handleReplayIntro = () => {
    setLeaderNum(3);
    setVideoTime(0);
    setVideoError(false);
    setIntroPhase("countdown");
  };

  const handleDownloadTicket = () => {
    const c = document.createElement("canvas");
    renderCinemaTicketCanvas(c, {
      guestName: guestName || (isAr ? "ضيفنا الكريم" : "Honored Guest"),
      movieTitle: movieTitle || (isAr ? "فيلم العمر" : "The Premiere"),
      ticketCode,
      dateLabel: formattedDate,
      venueLabel: venueText,
      seatLabel: selectedSeatId
        ? isAr
          ? `المقعد: ${selectedSeatId}`
          : `Seat: ${selectedSeatId}`
        : undefined,
      verificationNote: isPreview
        ? isAr
          ? "معاينة — يرتبط التوثيق بدعوة حية"
          : "Preview — real token on live invite"
        : isAr
        ? "للتحقق عند الدخول"
        : "Verify at entrance",
      isAr,
    });
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = `cinema-ticket-${ticketCode}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleAddMemoryPhotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const additions = files.map((file, idx) => ({
      id: `mem_${Date.now()}_${idx}`,
      url: URL.createObjectURL(file),
      caption: "",
    }));
    setMemories((prev) => [...prev, ...additions]);
  };

  const moveSection = (key: LscSectionKey, delta: -1 | 1) => {
    setSectionOrder((prev) => {
      const idx = prev.indexOf(key);
      const t = idx + delta;
      if (idx < 0 || t < 0 || t >= prev.length) return prev;
      const copy = [...prev];
      const tmp = copy[idx]!;
      copy[idx] = copy[t]!;
      copy[t] = tmp;
      return copy;
    });
  };

  const resolvedMapHref =
    mapUrlState && /^https?:\/\//i.test(mapUrlState)
      ? mapUrlState
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          [venueText, cityText].filter(Boolean).join(" ") || "Jeddah Cinema Hall"
        )}`;

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText([venueText, cityText].filter(Boolean).join(" - "));
      setCopiedAddr(true);
      window.setTimeout(() => setCopiedAddr(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpStatus || !rsvpName.trim()) return;
    setRsvpDone(true);
    try {
      window.localStorage.setItem(
        `invailix:little_stars_cinema:${storageScope}:rsvp`,
        JSON.stringify({
          name: rsvpName.trim(),
          status: rsvpStatus,
          companions: rsvpStatus === "ATTENDING" ? rsvpCompanions : 0,
          seat: selectedSeatId,
          ticketCode,
        })
      );
    } catch {
      // ignore
    }
    onRsvpConfirm?.();
  };

  const renderSection = (key: LscSectionKey) => {
    switch (key) {
      case "marquee":
        return (
          <section
            key={key}
            id="lsc-marquee"
            className="relative rounded-3xl overflow-hidden border border-[#FFD166]/45 shadow-2xl"
          >
            <img
              src={IMG.marquee}
              alt={isAr ? "مدخل السينما الفاخرة" : "Cinema Marquee Entrance"}
              className="w-full h-[460px] sm:h-[520px] object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#111116]/90 via-transparent to-[#111116]/35" />
            {/* Blank glowing marquee canopy overlay */}
            <div className="absolute inset-x-[12%] top-[33%] text-center px-3 py-2">
              <p className="text-[10px] sm:text-xs font-extrabold tracking-widest text-[#A71930] uppercase">
                {isAr ? eventKindMeta.ar : eventKindMeta.en}
              </p>
              <h2 className="text-lg sm:text-2xl font-extrabold font-amiri text-[#111116] truncate">
                {movieTitle || (isAr ? "فيلم العمر" : "Premiere Night")}
              </h2>
              <p className="text-[11px] sm:text-xs font-bold text-[#A71930] truncate">
                {isAr ? `بطولة ${childName}` : `Starring ${childName}`}
              </p>
            </div>
            <div className="absolute bottom-5 inset-x-5 text-center space-y-1">
              <p className="text-xs font-bold text-[#FFD166]">{welcomeText}</p>
              {ageLabel && <p className="text-sm font-extrabold text-[#FFF8EC]">{ageLabel}</p>}
            </div>
          </section>
        );

      case "ticket":
        return (
          <section
            key={key}
            id="lsc-ticket"
            className="relative rounded-3xl overflow-hidden border border-[#FFD166]/40 bg-[#18070B] shadow-2xl"
          >
            <div className="relative h-48 overflow-hidden">
              <img src={IMG.tickets} alt={isAr ? "تذكرة السينما" : "Cinema Tickets"} className="w-full h-full object-cover object-center opacity-80" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#18070B] via-[#18070B]/40 to-transparent" />
            </div>
            <div className="p-4 sm:p-6 -mt-8 relative z-10 space-y-4">
              <div className="flex items-stretch rounded-2xl overflow-hidden border-2 border-[#FFD166] shadow-2xl bg-[#FFF8EC] text-[#111116]">
                <div className="flex-1 p-4 space-y-1.5">
                  <p className="text-[10px] font-extrabold tracking-widest text-[#A71930]">
                    {isAr ? "تذكرة الدخول الشخصية" : "PERSONAL PREMIERE TICKET"}
                  </p>
                  <h3 className="text-xl font-extrabold font-amiri text-[#111116]">
                    {guestName || (isAr ? "ضيفنا الكريم" : "Honored Guest")}
                  </h3>
                  <p className="text-xs font-bold text-[#A71930]">{movieTitle}</p>
                  <p className="text-[11px] text-[#3A3A44]">
                    {[formattedDate, selectedSeatId ? (isAr ? `مقعد ${selectedSeatId}` : `Seat ${selectedSeatId}`) : ""]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTicketTorn(true)}
                  className={`w-28 border-s-2 border-dashed border-[#A71930] p-3 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                    ticketTorn ? "translate-x-2 rotate-3 opacity-60 bg-[#F3E7D2]" : "bg-[#FFF8EC] hover:bg-[#FDEBC8]"
                  }`}
                  aria-label={isAr ? "مزّق التذكرة للدخول" : "Tear Ticket Stub"}
                >
                  <Ticket className="w-5 h-5 text-[#A71930] mb-1" />
                  <span className="text-[10px] font-mono font-extrabold text-[#111116]">{ticketCode}</span>
                  <span className="text-[9px] font-bold text-[#A71930] mt-1">
                    {ticketTorn ? (isAr ? "تم الدخول" : "TORN") : isAr ? "اسحب/اضغط" : "TAP TO TEAR"}
                  </span>
                </button>
              </div>
              <div className="flex flex-wrap gap-2 justify-center">
                <button
                  type="button"
                  onClick={handleDownloadTicket}
                  className="px-4 py-2 rounded-xl bg-[#FFD166] text-[#111116] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  {isAr ? "تنزيل التذكرة PNG" : "Download Ticket PNG"}
                </button>
                <span className="text-[10px] text-[#C9CDD4]/75 self-center">
                  {isAr
                    ? "رقم تحقق حقيقي دون QR وهمي"
                    : "Unique ticket ref — zero fake QR"}
                </span>
              </div>
            </div>
          </section>
        );

      case "poster":
        return (
          <CinemaPosterMaker
            key={key}
            childName={childName}
            movieTitle={movieTitle}
            ageLabel={ageLabel}
            hostsName={hostsName}
            dateLabel={formattedDate}
            initialPhotoUrl={starPhotoUrl}
            onPhotoChange={setStarPhotoUrl}
            isAr={isAr}
          />
        );

      case "showtimes":
        return (
          <section
            key={key}
            id="lsc-showtimes"
            className="rounded-3xl overflow-hidden border border-[#C9CDD4]/25 bg-[#15151C] shadow-2xl"
          >
            <div className="grid sm:grid-cols-2">
              <img src={IMG.director} alt={isAr ? "كرسي المخرج والكلاكيت" : "Director Chair"} className="w-full h-52 sm:h-full object-cover" />
              <div className="p-5 space-y-3">
                <p className="text-[11px] font-bold text-[#FFD166]">
                  {isAr ? "جدول عروض السينما" : "SHOWTIME SCHEDULE"}
                </p>
                <h3 className="text-xl font-bold font-amiri text-[#FFF8EC]">
                  {formattedDate || (isAr ? "يُحدد من المحرر" : "Set Date in Editor")}
                </h3>
                {formattedTime && <p className="text-sm font-bold text-[#A71930]">{formattedTime} ({tzState})</p>}
                {venueText && <p className="text-xs text-[#C9CDD4]">{[venueText, cityText].filter(Boolean).join(" — ")}</p>}
                {notesText && <p className="text-[11px] text-[#FFD166]/85">{notesText}</p>}
                <div className="pt-1 flex items-center gap-2">
                  <img src={IMG.popcorn} alt="Popcorn" className="w-12 h-12 rounded-xl object-cover border border-[#FFD166]/40" />
                  <p className="text-[11px] text-[#FFF8EC]/85">
                    {isAr ? "ضيافة الفشار والحلوى بانتظار أبطال العرض" : "Fresh popcorn & treats await our little stars"}
                  </p>
                </div>
              </div>
            </div>
          </section>
        );

      case "countdown":
        return (
          <section
            key={key}
            id="lsc-countdown"
            className="rounded-3xl p-5 border border-[#FFD166]/35 bg-[#111116] text-center space-y-3 shadow-xl"
          >
            <p className="text-[11px] font-bold text-[#FFD166] inline-flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5" />
              {isAr ? "العد التنازلي بإطارات الفيلم" : "FILM-FRAME COUNTDOWN"}
            </p>
            <div className="grid grid-cols-4 gap-2 py-2 border-y-4 border-dashed border-[#C9CDD4]/30">
              {[
                { v: rem.days, ar: "يوم", en: "Days" },
                { v: rem.hours, ar: "ساعة", en: "Hours" },
                { v: rem.minutes, ar: "دقيقة", en: "Mins" },
                { v: rem.seconds, ar: "ثانية", en: "Secs" },
              ].map((u) => (
                <div key={u.en} className="rounded-xl bg-[#A71930] py-3 px-1 border border-[#FFD166]/50">
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#FFD166] tabular-nums">
                    {String(u.v).padStart(2, "0")}
                  </div>
                  <div className="text-[11px] font-bold text-[#FFF8EC]">{isAr ? u.ar : u.en}</div>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-[#C9CDD4]/70">{tzState}</p>
          </section>
        );

      case "memories":
        if (!memoriesEnabled) return null;
        return (
          <section
            key={key}
            id="lsc-memories"
            className="rounded-3xl p-4 sm:p-5 border border-[#C9CDD4]/25 bg-[#15151C] space-y-3 shadow-xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold font-amiri text-[#FFD166]">
                {isAr ? "شريط ذكريات النجم" : "Memories Film Strip"}
              </h3>
              <div className="flex gap-2">
                <label className="px-3 py-1.5 rounded-xl bg-[#A71930] text-[#FFF8EC] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {isAr ? "إضافة صور" : "Add Photos"}
                  <input type="file" accept="image/*" multiple onChange={handleAddMemoryPhotos} className="hidden" />
                </label>
                <button
                  type="button"
                  onClick={() => setMemoriesEnabled(false)}
                  className="px-2.5 py-1.5 rounded-xl bg-white/10 text-[#C9CDD4] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  {isAr ? "إخفاء" : "Hide"}
                </button>
              </div>
            </div>
            {memories.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#FFD166]/35 p-5 text-center space-y-2">
                <img src={IMG.posterWall} alt="Poster Wall" className="w-full h-36 object-cover rounded-xl opacity-75" />
                <p className="text-xs text-[#C9CDD4]">
                  {isAr
                    ? "أضف صور ذكريات الطفل لعرضها داخل شريط فيلم متحرك مع وصف لكل صورة (فارغ افتراضياً للخصوصية)."
                    : "Upload child memory photos to show inside a swipeable film strip (empty by default for privacy)."}
                </p>
              </div>
            ) : (
              <div className="flex gap-3 overflow-x-auto py-3 px-2 border-y-4 border-dashed border-[#C9CDD4]/35 bg-[#0D0D12] rounded-xl">
                {memories.map((m) => (
                  <div key={m.id} className="shrink-0 w-44 space-y-1.5">
                    <div className="relative">
                      <img src={m.url} alt={m.caption || "Memory"} className="w-44 h-44 object-cover rounded-lg border-2 border-[#FFD166]/50" />
                      <button
                        type="button"
                        onClick={() => setMemories((prev) => prev.filter((x) => x.id !== m.id))}
                        className="absolute top-1.5 end-1.5 p-1 rounded-full bg-black/70 text-[#FFD166] cursor-pointer"
                        aria-label="Remove memory"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={m.caption}
                      onChange={(e) =>
                        setMemories((prev) =>
                          prev.map((x) => (x.id === m.id ? { ...x, caption: e.target.value } : x))
                        )
                      }
                      placeholder={isAr ? "وصف الذكرى..." : "Caption..."}
                      className="w-full rounded-lg bg-[#1A1A22] px-2 py-1 text-[11px] text-[#FFF8EC] border border-[#C9CDD4]/20"
                    />
                  </div>
                ))}
              </div>
            )}
          </section>
        );

      case "seats":
        if (!seatMapEnabled) return null;
        return (
          <CinemaSeatSelector
            key={key}
            seats={seats}
            onChangeSeats={setSeats}
            guestKey={guestName || "guest"}
            mode={seatMapMode}
            selectedSeatId={selectedSeatId}
            onSelectSeat={setSelectedSeatId}
            isAr={isAr}
          />
        );

      case "messages":
        return (
          <CinemaAudienceMessages
            key={key}
            messages={messages}
            onChangeMessages={setMessages}
            isHostViewAllowed={isPreview}
            isAr={isAr}
          />
        );

      case "rsvp":
        return (
          <section
            key={key}
            id="lsc-rsvp"
            className="rounded-3xl p-5 border border-[#FFD166]/35 bg-[#15151C] space-y-4 shadow-2xl"
          >
            <div className="space-y-2 text-xs text-[#FFF8EC]">
              <div className="flex items-center gap-2 text-[#FFD166] font-bold">
                <MapPin className="w-4 h-4" />
                <span>{isAr ? "الموقع وتأكيد الحضور" : "Location & RSVP"}</span>
              </div>
              <p className="text-[#C9CDD4]">{[venueText, cityText].filter(Boolean).join(" — ")}</p>
              <div className="flex flex-wrap gap-2">
                <a
                  href={resolvedMapHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-[#A71930] text-[#FFF8EC] font-bold inline-flex items-center gap-1"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  Google Maps
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopyAddress()}
                  className="px-3 py-1.5 rounded-xl bg-white/10 text-[#FFF8EC] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedAddr ? <Check className="w-3.5 h-3.5 text-[#FFD166]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedAddr ? (isAr ? "تم النسخ" : "Copied") : isAr ? "نسخ العنوان" : "Copy"}
                </button>
              </div>
              <AddToCalendar
                title={movieTitle || "Little Stars Cinema"}
                description={welcomeText}
                location={[venueText, cityText].filter(Boolean).join(" - ")}
                startDateTime={eventDateState}
                primaryColor={CINEMA_PALETTE.red}
              />
            </div>

            <form onSubmit={handleRsvpSubmit} className="space-y-3 border-t border-[#C9CDD4]/15 pt-4 text-xs">
              <input
                type="text"
                required
                value={rsvpName}
                onChange={(e) => setRsvpName(e.target.value)}
                placeholder={isAr ? "اسم الضيف" : "Guest name"}
                className="w-full rounded-xl bg-[#111116] border border-[#C9CDD4]/25 px-3 py-2.5 text-[#FFF8EC]"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRsvpStatus("ATTENDING")}
                  className={`py-2.5 rounded-xl font-bold border cursor-pointer ${
                    rsvpStatus === "ATTENDING"
                      ? "bg-[#FFD166] text-[#111116] border-[#FFD166]"
                      : "bg-[#111116] text-[#FFF8EC] border-[#C9CDD4]/25"
                  }`}
                >
                  {isAr ? "تأكيد الحضور" : "Attending"}
                </button>
                <button
                  type="button"
                  onClick={() => setRsvpStatus("DECLINED")}
                  className={`py-2.5 rounded-xl font-bold border cursor-pointer ${
                    rsvpStatus === "DECLINED"
                      ? "bg-[#A71930] text-[#FFF8EC] border-[#FFD166]"
                      : "bg-[#111116] text-[#FFF8EC] border-[#C9CDD4]/25"
                  }`}
                >
                  {isAr ? "الاعتذار" : "Decline"}
                </button>
              </div>
              {rsvpStatus === "ATTENDING" && (
                <div className="flex items-center justify-between text-[#FFF8EC]">
                  <span>{isAr ? "عدد المرافقين" : "Companions"}</span>
                  <input
                    type="number"
                    min={0}
                    max={15}
                    value={rsvpCompanions}
                    onChange={(e) => setRsvpCompanions(Number(e.target.value) || 0)}
                    className="w-20 rounded-xl bg-[#111116] border border-[#C9CDD4]/25 px-2 py-1 text-center text-[#FFF8EC]"
                  />
                </div>
              )}
              <button
                type="submit"
                disabled={!rsvpStatus || !rsvpName.trim()}
                className="w-full py-2.5 rounded-xl bg-[#FFD166] text-[#111116] font-extrabold disabled:opacity-50 cursor-pointer"
              >
                {isAr ? "إرسال الرد" : "Confirm RSVP"}
              </button>
              {rsvpDone && (
                <p className="flex items-center gap-1.5 font-bold text-[#FFD166]">
                  <CheckCircle2 className="w-4 h-4" />
                  {isAr
                    ? `تم تسجيل ردك بنجاح${selectedSeatId ? ` — مقعد ${selectedSeatId}` : ""}.`
                    : "Your RSVP was recorded."}
                </p>
              )}
            </form>
          </section>
        );
    }
  };

  return (
    <div
      dir={dir}
      style={{
        backgroundColor: CINEMA_PALETTE.charcoal,
        color: CINEMA_PALETTE.ivory,
        fontFamily: fontFamilyCss || undefined,
      }}
      className="relative w-full min-h-[720px] rounded-3xl overflow-hidden shadow-2xl border border-[#FFD166]/30"
    >
      {/* Top Bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between gap-2 px-3 py-2.5 bg-[#111116]/90 backdrop-blur-md border-b border-[#FFD166]/20">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = locale === "ar" ? "en" : "ar";
              setLocale(next);
              onToggleLocale?.(next);
            }}
            className="px-2.5 py-1.5 rounded-full bg-white/10 text-[11px] font-bold text-[#FFF8EC] inline-flex items-center gap-1 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#FFD166]" />
            {isAr ? "EN" : "عربي"}
          </button>
          {introPhase !== "revealed" && (
            <button
              type="button"
              onClick={() => setIntroPhase("revealed")}
              className="px-2.5 py-1.5 rounded-full bg-[#A71930] text-[11px] font-bold text-[#FFF8EC] inline-flex items-center gap-1 cursor-pointer"
            >
              <SkipForward className="w-3 h-3" />
              {isAr ? "تخطي للدعوة" : "Skip Intro"}
            </button>
          )}
        </div>
        {isPreview && (
          <button
            type="button"
            onClick={() => setEditorOpen(true)}
            className="px-3 py-1.5 rounded-full bg-[#FFD166] text-[#111116] text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {isAr ? "تخصيص" : "Customize"}
          </button>
        )}
      </div>

      {/* PHASE 1: Film-Leader 3-2-1 Countdown */}
      {introPhase === "countdown" && (
        <div className="relative min-h-[640px] flex flex-col items-center justify-center bg-[#09090D] p-6 text-center overflow-hidden">
          <img src={IMG.projector} alt="Projector" className="absolute inset-0 w-full h-full object-cover opacity-25" />
          <div className="relative z-10 flex flex-col items-center gap-5">
            <div className="w-36 h-36 rounded-full border-4 border-[#FFD166] flex items-center justify-center bg-black/60 shadow-[0_0_50px_rgba(255,209,102,0.4)]">
              <span className="text-7xl font-extrabold font-mono text-[#FFD166]">{leaderNum}</span>
            </div>
            <p className="text-xs font-bold tracking-widest text-[#C9CDD4]">
              {isAr ? "بدأ العد التنازلي للعرض الأول" : "PREMIERE COUNTDOWN"}
            </p>
            <button
              type="button"
              onClick={() => setIntroPhase("video")}
              className="px-4 py-2 rounded-full bg-[#A71930] text-xs font-bold text-[#FFF8EC] cursor-pointer"
            >
              {isAr ? "تشغيل العرض الآن" : "Play Reel Now"}
            </button>
          </div>
        </div>
      )}

      {/* PHASE 2: Cinematic Video with Dynamic Screen Overlay at 5.2s+ */}
      {introPhase === "video" && (
        <div className="relative min-h-[620px] flex items-center justify-center bg-black overflow-hidden">
          {!videoError ? (
            <video
              ref={videoRef}
              src={activeVideoSrc}
              poster={IMG.screenBeam}
              playsInline
              autoPlay
              muted={isMuted}
              onTimeUpdate={(e) => setVideoTime(e.currentTarget.currentTime)}
              onEnded={() => setIntroPhase("revealed")}
              onError={() => setVideoError(true)}
              className="w-full max-h-[680px] object-cover"
            />
          ) : (
            <img src={IMG.screenBeam} alt="Cinema Screen" className="w-full max-h-[640px] object-cover" />
          )}

          {/* Perspective-projected child photo + title on the illuminated blank screen */}
          {(videoTime >= 5.2 || videoError) && (
            <div className="pointer-events-none absolute inset-x-[24%] top-[39%] h-[17%] flex items-center justify-center gap-2 px-2 text-center text-[#111116]">
              {starPhotoUrl && (
                <img
                  src={starPhotoUrl}
                  alt={childName}
                  className="h-full max-h-16 aspect-square object-cover rounded-md border border-[#A71930]/60 shadow"
                />
              )}
              <div className="leading-tight">
                <p className="text-[9px] font-bold text-[#A71930]">{isAr ? "بطولة" : "STARRING"}</p>
                <p className="text-sm sm:text-base font-extrabold font-amiri text-[#111116]">{childName}</p>
                <p className="text-[9px] font-bold text-[#3A3A44]">{ageLabel}</p>
              </div>
            </div>
          )}

          <div className="absolute bottom-4 inset-x-4 flex items-center justify-between gap-2 bg-[#111116]/85 backdrop-blur-md px-3.5 py-2.5 rounded-2xl border border-[#FFD166]/35">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const v = videoRef.current;
                  if (!v) return;
                  if (isPlaying) {
                    v.pause();
                    setIsPlaying(false);
                  } else {
                    v.play().catch(() => {});
                    setIsPlaying(true);
                  }
                }}
                aria-label={isPlaying ? "Pause" : "Play"}
                className="p-2 rounded-full bg-white/15 text-[#FFF8EC] cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                aria-label={isMuted ? "Unmute" : "Mute"}
                className="p-2 rounded-full bg-white/15 text-[#FFF8EC] cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={handleReplayIntro}
                aria-label="Replay"
                className="p-2 rounded-full bg-white/15 text-[#FFF8EC] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setIntroPhase("revealed")}
              className="px-4 py-1.5 rounded-full bg-[#FFD166] text-[#111116] text-xs font-extrabold cursor-pointer"
            >
              {isAr ? "الدخول إلى القاعة" : "Enter Theater"}
            </button>
          </div>
        </div>
      )}

      {/* PHASE 3: Revealed Full Experience */}
      {introPhase === "revealed" && (
        <div className={`mx-auto ${containerMaxW} px-3.5 sm:px-5 py-6 space-y-6`}>
          {sectionOrder.map((k) => renderSection(k))}

          {/* Grand Finale */}
          <section className="relative rounded-3xl overflow-hidden border border-[#FFD166]/45 shadow-2xl min-h-[380px] flex items-end">
            <img src={IMG.screenBeam} alt="Premiere Finale" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#111116] via-[#111116]/35 to-transparent" />
            <div className="relative z-10 w-full p-6 text-center space-y-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold font-amiri text-[#FFD166]">
                {closingText || (isAr ? "شكراً لحضوركم العرض الأول" : "Thank you for joining our premiere")}
              </h2>
              <p className="text-sm font-bold text-[#FFF8EC]">
                {hostsName}
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleReplayIntro}
                  className="px-4 py-2 rounded-full bg-white/15 border border-[#FFF8EC]/30 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {isAr ? "إعادة العرض" : "Replay"}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadTicket}
                  className="px-4 py-2 rounded-full bg-[#FFD166] text-[#111116] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Ticket className="w-3.5 h-3.5" />
                  {isAr ? "تنزيل التذكرة" : "Ticket PNG"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (typeof navigator !== "undefined" && navigator.share) {
                      void navigator.share({ title: movieTitle, url: window.location.href }).catch(() => {});
                    }
                  }}
                  className="px-4 py-2 rounded-full bg-[#A71930] text-[#FFF8EC] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  {isAr ? "مشاركة" : "Share"}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Live Editor Drawer */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm">
          <div className="w-full max-w-md h-full bg-[#15151C] border-s border-[#FFD166]/40 p-5 overflow-y-auto space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-[#FFD166]/25 pb-3">
              <h3 className="text-lg font-bold font-amiri text-[#FFD166]">
                {isAr ? "محرر ليلة سينما الصغار" : "Little Stars Cinema Editor"}
              </h3>
              <button type="button" onClick={() => setEditorOpen(false)} className="p-1.5 rounded-full bg-white/10 cursor-pointer" aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            </div>

            <select
              value={eventKind}
              onChange={(e) => setEventKind(e.target.value as CinemaEventKind)}
              className="w-full rounded-xl bg-[#111116] border border-[#FFD166]/30 px-3 py-2 text-[#FFF8EC]"
            >
              {CINEMA_EVENT_LABELS.map((k) => (
                <option key={k.key} value={k.key}>
                  {isAr ? k.ar : k.en}
                </option>
              ))}
            </select>

            <input value={childName} onChange={(e) => setChildName(e.target.value)} placeholder={isAr ? "اسم الطفل" : "Child Name"} className="w-full rounded-xl bg-[#111116] border border-[#C9CDD4]/25 px-3 py-2 text-[#FFF8EC]" />
            <input value={movieTitle} onChange={(e) => setMovieTitle(e.target.value)} placeholder={isAr ? "عنوان الفيلم" : "Movie Title"} className="w-full rounded-xl bg-[#111116] border border-[#C9CDD4]/25 px-3 py-2 text-[#FFF8EC]" />
            <input value={ageLabel} onChange={(e) => setAgeLabel(e.target.value)} placeholder={isAr ? "العمر" : "Age"} className="w-full rounded-xl bg-[#111116] border border-[#C9CDD4]/25 px-3 py-2 text-[#FFF8EC]" />
            <input value={hostsName} onChange={(e) => setHostsName(e.target.value)} placeholder={isAr ? "المضيفون" : "Hosts"} className="w-full rounded-xl bg-[#111116] border border-[#C9CDD4]/25 px-3 py-2 text-[#FFF8EC]" />
            <input value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder={isAr ? "اسم المدعو (للتذكرة)" : "Guest Name"} className="w-full rounded-xl bg-[#111116] border border-[#C9CDD4]/25 px-3 py-2 text-[#FFF8EC]" />
            <input value={venueText} onChange={(e) => setVenueText(e.target.value)} placeholder={isAr ? "الموقع" : "Venue"} className="w-full rounded-xl bg-[#111116] border border-[#C9CDD4]/25 px-3 py-2 text-[#FFF8EC]" />
            <input value={mapUrlState} onChange={(e) => setMapUrlState(e.target.value)} placeholder="Google Maps URL" className="w-full rounded-xl bg-[#111116] border border-[#C9CDD4]/25 px-3 py-2 text-[#FFF8EC]" />
            <div className="grid grid-cols-2 gap-2">
              <input value={eventDateState} onChange={(e) => setEventDateState(e.target.value)} placeholder="ISO Date" className="rounded-xl bg-[#111116] border border-[#C9CDD4]/25 px-3 py-2 text-[#FFF8EC]" />
              <input value={tzState} onChange={(e) => setTzState(e.target.value)} placeholder="Asia/Riyadh" className="rounded-xl bg-[#111116] border border-[#C9CDD4]/25 px-3 py-2 text-[#FFF8EC]" />
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <label className="px-3 py-1.5 rounded-xl bg-[#A71930] cursor-pointer inline-flex items-center gap-1">
                <Upload className="w-3.5 h-3.5" />
                {isAr ? "رفع فيديو" : "Upload Video"}
                <input type="file" accept="video/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) setCustomVideoUrl(URL.createObjectURL(f)); }} className="hidden" />
              </label>
              <button
                type="button"
                onClick={() => setMemoriesEnabled((v) => !v)}
                className="px-3 py-1.5 rounded-xl bg-white/10 inline-flex items-center gap-1 cursor-pointer"
              >
                {memoriesEnabled ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {isAr ? "شريط الذكريات" : "Memories Strip"}
              </button>
            </div>

            <div className="border-t border-[#C9CDD4]/15 pt-3 space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={seatMapEnabled} onChange={(e) => setSeatMapEnabled(e.target.checked)} />
                <span>{isAr ? "تفعيل خريطة المقاعد" : "Enable Seat Map"}</span>
              </label>
              {seatMapEnabled && (
                <div className="flex gap-2">
                  <button type="button" onClick={() => setSeatMapMode("fun_home")} className={`px-2.5 py-1 rounded-lg border ${seatMapMode === "fun_home" ? "bg-[#FFD166] text-[#111116]" : "border-[#C9CDD4]/25"}`}>
                    {isAr ? "ترفيهي رمزي" : "Fun Home"}
                  </button>
                  <button type="button" onClick={() => setSeatMapMode("real_db")} className={`px-2.5 py-1 rounded-lg border ${seatMapMode === "real_db" ? "bg-[#A71930] text-white" : "border-[#C9CDD4]/25"}`}>
                    {isAr ? "قاعة حقيقية" : "Theater Mode"}
                  </button>
                  <button type="button" onClick={() => setSeats(createCinemaSeatGrid(5, 4))} className="px-2.5 py-1 rounded-lg bg-white/10 inline-flex items-center gap-1">
                    <Plus className="w-3 h-3" /> 5×8
                  </button>
                </div>
              )}
            </div>

            <div className="border-t border-[#C9CDD4]/15 pt-3 space-y-1.5">
              <p className="font-bold text-[#FFD166]">{isAr ? "ترتيب الأقسام" : "Section Order"}</p>
              {sectionOrder.map((sk, idx) => (
                <div key={sk} className="flex items-center justify-between bg-white/5 rounded-xl px-2.5 py-1">
                  <span>{sk}</span>
                  <div className="flex gap-1">
                    <button type="button" disabled={idx === 0} onClick={() => moveSection(sk, -1)} className="p-1 disabled:opacity-30 cursor-pointer" aria-label="Up"><ArrowUp className="w-3 h-3" /></button>
                    <button type="button" disabled={idx === sectionOrder.length - 1} onClick={() => moveSection(sk, 1)} className="p-1 disabled:opacity-30 cursor-pointer" aria-label="Down"><ArrowDown className="w-3 h-3" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
