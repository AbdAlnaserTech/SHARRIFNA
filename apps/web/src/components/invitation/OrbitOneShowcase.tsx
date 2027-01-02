"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import dynamic from "next/dynamic";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  RotateCcw,
  SkipForward,
  SlidersHorizontal,
  Upload,
  MapPin,
  Share2,
  Check,
  CheckCircle2,
  Package,
  X,
  Globe,
  Eye,
  EyeOff,
  Power,
  Compass,
  Radio,
  Rocket,
} from "lucide-react";
import { AddToCalendar } from "./AddToCalendar";
import {
  ORBIT_MEDIA,
  ORBIT_PALETTE,
  ORBIT_STATIONS,
  FUTURE_ORBIT_KIT_ITEMS,
  computeCollectiveProgress,
  formatTMinusCountdown,
  sanitizeOrbitText,
  isSafeHttpUrl,
  type CollectiveRsvpRecord,
  type MissionPatchConfig,
  type OrbitMediaSlot,
  type OrbitStationKey,
} from "./orbitOneModel";

const OrbitalLaunchSimulation = dynamic(
  () => import("./OrbitOneModules").then((m) => m.OrbitalLaunchSimulation),
  { ssr: false },
);
const OrbitDockingChallenge = dynamic(
  () => import("./OrbitOneModules").then((m) => m.OrbitDockingChallenge),
  { ssr: false },
);
const MissionPatchDesigner = dynamic(
  () => import("./OrbitOneModules").then((m) => m.MissionPatchDesigner),
  { ssr: false },
);
const InteractiveEarthWindow = dynamic(
  () => import("./OrbitOneModules").then((m) => m.InteractiveEarthWindow),
  { ssr: false },
);
const AstronautCrewCard = dynamic(
  () => import("./OrbitOneModules").then((m) => m.AstronautCrewCard),
  { ssr: false },
);

export interface OrbitOneRsvpPayload {
  status: "CONFIRMED" | "DECLINED";
  companionsConfirmed: number;
  guestName: string;
  wish?: string;
}

export interface OrbitOneShowcaseProps {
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
  cityAr?: string | null;
  cityEn?: string | null;
  addressAr?: string | null;
  addressEn?: string | null;
  mapUrl?: string | null;
  eventDate: string;
  timezone?: string | null;
  guestNameProp?: string | null;
  closingMessageAr?: string | null;
  closingMessageEn?: string | null;
  notesAr?: string | null;
  notesEn?: string | null;
  customPhotoUrl?: string | null;
  heroVideoUrl?: string | null;
  fontFamilyCss?: string | null;
  viewportMode?: "mobile" | "tablet";
  defaultPaperMode?: "ivory" | "dark";
  isPreview?: boolean;
  storageScope?: string | null;
  disableLocalDraftOverwrite?: boolean;
  onToggleLocale?: (nextLocale: "ar" | "en") => void;
  onRsvpConfirm?: (payload?: OrbitOneRsvpPayload) => void | Promise<void>;
}

export function OrbitOneShowcase({
  titleAr,
  headlineAr,
  hostsAr,
  hostsEn,
  poemAr,
  venueAr,
  cityAr,
  addressAr,
  mapUrl,
  eventDate,
  timezone,
  guestNameProp,
  closingMessageAr,
  closingMessageEn,
  notesAr,
  notesEn,
  customPhotoUrl,
  heroVideoUrl,
  fontFamilyCss,
  viewportMode = "mobile",
  isPreview = false,
  storageScope,
  onToggleLocale,
  onRsvpConfirm,
}: OrbitOneShowcaseProps) {
  const [locale, setLocale] = useState<"ar" | "en">("ar");
  const isAr = locale === "ar";
  const scopeKey = `invailix:orbit-one:${storageScope || "default"}`;

  // Opener switches: POWER, NAVIGATION, COMMUNICATION
  const [stage, setStage] = useState<"console" | "video" | "brief" | "hub">("console");
  const [switches, setSwitches] = useState({ power: false, nav: false, comms: false });
  const allSystemsOn = switches.power && switches.nav && switches.comms;

  // Video state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [videoMuted, setVideoMuted] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);

  // Editor & simulation modal
  const [showEditor, setShowEditor] = useState(false);
  const [showLaunchSim, setShowLaunchSim] = useState(false);
  const [activeStation, setActiveStation] = useState<OrbitStationKey>("commander");

  // Dynamic editable state
  const [commanderName, setCommanderName] = useState(sanitizeOrbitText(headlineAr, 48) || "فارس");
  const [missionNumber, setMissionNumber] = useState("8");
  const [hideAge, setHideAge] = useState(false);
  const [missionTitle, setMissionTitle] = useState(sanitizeOrbitText(titleAr, 64) || "ORBIT ONE");
  const [inviteMessage, setInviteMessage] = useState(
    sanitizeOrbitText(poemAr, 240) ||
      "مركز القيادة جاهز لإطلاق مهمتنا المدارية. انضم إلينا في يوم استثنائي مليء بالاستكشاف.",
  );
  const [guestName, setGuestName] = useState(sanitizeOrbitText(guestNameProp, 44));
  const [eventDateState, setEventDateState] = useState(eventDate);
  const [venueName, setVenueName] = useState(sanitizeOrbitText(venueAr, 80) || "الخبر");
  const [addressText, setAddressText] = useState(sanitizeOrbitText(addressAr || cityAr || "", 120));
  const [customMapUrl, setCustomMapUrl] = useState(mapUrl || "");
  const [commanderPhoto, setCommanderPhoto] = useState<string>(customPhotoUrl || ORBIT_MEDIA.helmet);
  const [mediaOverrides, setMediaOverrides] = useState<Partial<Record<OrbitMediaSlot, string>>>({});
  const [customVideo, setCustomVideo] = useState<string>(heroVideoUrl || ORBIT_MEDIA.video);
  const [primaryColor, setPrimaryColor] = useState<string>(ORBIT_PALETTE.electricCyan);
  const [accentColor, setAccentColor] = useState<string>(ORBIT_PALETTE.astronautOrange);
  const [targetCrewCount, setTargetCrewCount] = useState(12);
  const [showCollectivePercent, setShowCollectivePercent] = useState(true);
  const [collectiveEnabled, setCollectiveEnabled] = useState(true);
  const [manualLaunchOverride, setManualLaunchOverride] = useState(false);
  const [enableSim, setEnableSim] = useState(true);
  const [enableGames, setEnableGames] = useState(true);
  const [hiddenStations, setHiddenStations] = useState<Record<string, boolean>>({});
  const [bestSimScore, setBestSimScore] = useState(0);

  const [patchConfig, setPatchConfig] = useState<MissionPatchConfig>({
    shape: "circle",
    rimColor: ORBIT_PALETTE.astronautOrange,
    planet: "moon",
    vehicle: "shuttle",
    stars: 3,
    crewName: "",
    missionName: "ORBIT ONE",
  });

  // Collective RSVP progress records (scoped per invitation, zero fake RSVPs!)
  const [rsvpRecords, setRsvpRecords] = useState<CollectiveRsvpRecord[]>([]);
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(`${scopeKey}:rsvps`);
      if (raw) {
        const parsed = JSON.parse(raw) as CollectiveRsvpRecord[];
        if (Array.isArray(parsed)) setRsvpRecords(parsed);
      }
    } catch {
      // Ignore
    }
  }, [scopeKey]);

  const collective = useMemo(
    () => computeCollectiveProgress(rsvpRecords, targetCrewCount, manualLaunchOverride),
    [rsvpRecords, targetCrewCount, manualLaunchOverride],
  );

  // T-MINUS event countdown
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const countdown = useMemo(() => formatTMinusCountdown(eventDateState, nowMs), [eventDateState, nowMs]);

  // RSVP form
  const [rsvpName, setRsvpName] = useState(sanitizeOrbitText(guestNameProp, 48));
  const [rsvpStatus, setRsvpStatus] = useState<"CONFIRMED" | "DECLINED">("CONFIRMED");
  const [rsvpCompanions, setRsvpCompanions] = useState(1);
  const [rsvpNotes, setRsvpNotes] = useState("");
  const [rsvpDone, setRsvpDone] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  const mediaOf = (slot: OrbitMediaSlot): string => mediaOverrides[slot] || ORBIT_MEDIA[slot];

  const handleToggleLocale = () => {
    const next = isAr ? "en" : "ar";
    setLocale(next);
    onToggleLocale?.(next);
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const safeName = sanitizeOrbitText(rsvpName, 60) || (isAr ? "عضو طاقم" : "Crew Member");
    await onRsvpConfirm?.({
      status: rsvpStatus,
      companionsConfirmed: rsvpStatus === "CONFIRMED" ? rsvpCompanions : 0,
      guestName: safeName,
      wish: sanitizeOrbitText(rsvpNotes, 180) || undefined,
    });
    const nextRecord: CollectiveRsvpRecord = {
      guestKey: safeName.toLowerCase(),
      status: rsvpStatus,
      updatedAt: new Date().toISOString(),
    };
    setRsvpRecords((prev) => {
      const updated = [...prev.filter((r) => r.guestKey !== nextRecord.guestKey), nextRecord];
      try {
        window.localStorage.setItem(`${scopeKey}:rsvps`, JSON.stringify(updated));
      } catch {
        // Ignore
      }
      return updated;
    });
    setRsvpDone(true);
  };

  const handleShare = async () => {
    const text = isAr
      ? `دعوة إلى مهمة ${missionTitle} — القائد: ${commanderName}`
      : `Mission invite: ${missionTitle} — Commander ${commanderName}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: missionTitle, text, url: window.location.href });
        return;
      }
      await navigator.clipboard?.writeText(`${text} ${window.location.href}`);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2200);
    } catch {
      // Dismissed
    }
  };

  const dateDisplay = useMemo(() => {
    const d = new Date(eventDateState);
    if (!Number.isFinite(d.getTime())) return eventDateState;
    return d.toLocaleDateString(isAr ? "ar-SA" : "en-US", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: timezone || "Asia/Riyadh",
    });
  }, [eventDateState, isAr, timezone]);

  const resolvedMapHref = isSafeHttpUrl(customMapUrl)
    ? customMapUrl
    : `https://maps.google.com/?q=${encodeURIComponent(addressText || venueName || "Khobar")}`;

  const containerWidth = viewportMode === "tablet" ? "max-w-[740px]" : "max-w-[440px]";

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      data-testid="orbit-one-showcase"
      style={{
        fontFamily: fontFamilyCss || undefined,
        ["--orbit-primary" as string]: primaryColor,
        ["--orbit-accent" as string]: accentColor,
      }}
      className={`relative mx-auto w-full ${containerWidth} overflow-hidden rounded-[2rem] border border-[#1E3A5F] bg-[#050A12] text-[#EDF3F7] shadow-2xl`}
    >
      {/* Top Telemetry Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-[#1E3A5F] bg-[#0B1628] px-4 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <Rocket className="w-4 h-4 shrink-0 text-[#00D9FF]" />
          <span className="truncate font-mono text-xs font-bold tracking-wider">{missionTitle}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={handleToggleLocale} className="inline-flex items-center gap-1 rounded-full border border-[#1E3A5F] px-2.5 py-1 text-[10px] font-bold text-[#00D9FF]">
            <Globe className="w-3 h-3" />
            {isAr ? "EN" : "عربي"}
          </button>
          {stage === "hub" && (
            <button type="button" onClick={() => setShowEditor((p) => !p)} className="inline-flex items-center gap-1 rounded-full bg-[#FF6B24] px-2.5 py-1 text-[10px] font-bold text-white">
              <SlidersHorizontal className="w-3 h-3" />
              {isAr ? "تخصيص" : "Edit"}
            </button>
          )}
        </div>
      </div>

      {/* STAGE 1: 3-Switch Mission Control Console */}
      {stage === "console" && (
        <section data-testid="orbit-console-opener" className="relative min-h-[600px] flex flex-col justify-between p-6 bg-[#050A12]">
          <img src={mediaOf("airlock")} alt="Airlock" className="absolute inset-0 h-full w-full object-cover opacity-30" />
          <div className="relative z-10 text-center space-y-2 pt-4">
            <p className="font-mono text-[11px] tracking-[0.25em] text-[#00D9FF]">ORBIT ONE // LOCKED</p>
            <h1 className="text-2xl font-black text-[#EDF3F7]">
              {isAr ? "مركز القيادة الفضائية" : "Mission Control Console"}
            </h1>
            <p className="text-xs text-[#8798AA]">
              {isAr ? "فعّل الأنظمة الثلاثة لفتح البوابة المدارية" : "Engage all three subsystems to unlock the airlock"}
            </p>
          </div>

          <div className="relative z-10 space-y-3 my-6">
            {(
              [
                { key: "power", code: "POWER", ar: "الطاقة الرئيسية", icon: Power },
                { key: "nav", code: "NAVIGATION", ar: "نظام الملاحة", icon: Compass },
                { key: "comms", code: "COMMUNICATION", ar: "الاتصالات", icon: Radio },
              ] as const
            ).map((sys) => {
              const Icon = sys.icon;
              const on = switches[sys.key];
              return (
                <button
                  key={sys.key}
                  type="button"
                  onClick={() => setSwitches((prev) => ({ ...prev, [sys.key]: !prev[sys.key] }))}
                  className={`w-full flex items-center justify-between rounded-2xl border-2 px-4 py-4 transition ${
                    on
                      ? "border-[#00D9FF] bg-[#123B72]/80 shadow-[0_0_24px_rgba(0,217,255,0.28)]"
                      : "border-[#1E3A5F] bg-[#0B1628]/90"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-5 h-5 ${on ? "text-[#00D9FF]" : "text-[#8798AA]"}`} />
                    <div className="text-start">
                      <p className="font-mono text-xs font-bold tracking-widest">{sys.code}</p>
                      <p className="text-[11px] text-[#8798AA]">{isAr ? sys.ar : sys.code}</p>
                    </div>
                  </div>
                  <span className={`font-mono text-[10px] font-black px-2.5 py-1 rounded-full ${on ? "bg-[#00D9FF] text-[#050A12]" : "bg-[#1E3A5F] text-[#8798AA]"}`}>
                    {on ? "ONLINE" : "STANDBY"}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative z-10 space-y-2">
            <button
              type="button"
              disabled={!allSystemsOn}
              onClick={() => setStage("video")}
              className="w-full rounded-2xl bg-[#FF6B24] py-3.5 text-sm font-black text-white shadow-lg disabled:opacity-35 transition"
            >
              {isAr ? "ابدأ المهمة" : "Initiate Mission"}
            </button>
            <button type="button" onClick={() => setStage("hub")} className="w-full rounded-xl border border-[#1E3A5F] bg-[#0B1628]/80 py-2 text-xs font-bold text-[#8798AA]">
              {isAr ? "تخطي مباشر إلى مركز الملاحة" : "Skip directly to mission hub"}
            </button>
          </div>
        </section>
      )}

      {/* STAGE 2: Airlock Opening Video */}
      {stage === "video" && (
        <section data-testid="orbit-video-stage" className="relative h-[580px] flex flex-col justify-between bg-[#050A12]">
          {!videoFailed ? (
            <video
              ref={videoRef}
              src={customVideo}
              poster={mediaOf("airlock")}
              autoPlay
              muted={videoMuted}
              playsInline
              onEnded={() => setStage("brief")}
              onError={() => setVideoFailed(true)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <img src={mediaOf("airlock")} alt="Airlock" className="absolute inset-0 h-full w-full object-cover" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#050A12]/90 via-transparent to-[#050A12]/40" />

          <div className="relative z-10 flex items-center justify-between p-4">
            <span className="font-mono text-[10px] rounded-full bg-[#123B72] px-3 py-1 font-bold text-[#00D9FF]">AIRLOCK SEQUENCE</span>
            <button type="button" onClick={() => setStage("brief")} className="inline-flex items-center gap-1 rounded-full bg-black/60 px-3 py-1.5 text-[11px] font-bold">
              <SkipForward className="w-3.5 h-3.5" />
              {isAr ? "تخطي" : "Skip"}
            </button>
          </div>
          <div className="relative z-10 p-5 space-y-3">
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => { const el = videoRef.current; if (!el) return; if (el.paused) { void el.play().catch(() => {}); setVideoPlaying(true); } else { el.pause(); setVideoPlaying(false); } }} className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-2 text-xs font-bold backdrop-blur">
                {videoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {videoPlaying ? (isAr ? "إيقاف" : "Pause") : isAr ? "تشغيل" : "Play"}
              </button>
              <button type="button" onClick={() => setVideoMuted((p) => !p)} className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-2 text-xs font-bold backdrop-blur">
                {videoMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                {videoMuted ? (isAr ? "صوت" : "Sound") : isAr ? "كتم" : "Mute"}
              </button>
              <button type="button" onClick={() => { const el = videoRef.current; if (!el) return; el.currentTime = 0; void el.play().catch(() => {}); setVideoPlaying(true); }} className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-2 text-xs font-bold backdrop-blur">
                <RotateCcw className="w-3.5 h-3.5" />
                {isAr ? "إعادة" : "Replay"}
              </button>
            </div>
            <button type="button" onClick={() => setStage("brief")} className="w-full rounded-2xl bg-[#00D9FF] py-3 text-sm font-black text-[#050A12]">
              {isAr ? "عرض بيانات المهمة" : "Open Mission Briefing"}
            </button>
          </div>
        </section>
      )}

      {/* STAGE 3: Mission Commander Brief */}
      {stage === "brief" && (
        <section data-testid="orbit-brief-reveal" className="relative min-h-[540px] flex flex-col items-center justify-center p-6 text-center bg-[#050A12]">
          <img src={mediaOf("missionControl")} alt="Mission control" className="absolute inset-0 h-full w-full object-cover opacity-25" />
          <div className="relative z-10 w-full max-w-xs rounded-3xl border border-[#00D9FF]/45 bg-[#0B1628]/95 p-6 space-y-3 shadow-2xl">
            <img src={commanderPhoto} alt={commanderName} className="mx-auto h-24 w-24 rounded-full border-2 border-[#00D9FF] object-cover" />
            <p className="font-mono text-[10px] tracking-widest text-[#00D9FF]">{isAr ? "قائد الرحلة" : "COMMANDER"}</p>
            <h2 className="text-3xl font-black">{commanderName}</h2>
            {!hideAge && missionNumber && (
              <p className="font-mono text-xs text-[#FF6B24] font-bold">
                {isAr ? `رقم المهمة: ${missionNumber}` : `MISSION #${missionNumber}`}
              </p>
            )}
            <p className="text-xs text-[#8798AA]">{missionTitle}</p>
            <button type="button" onClick={() => setStage("hub")} className="w-full rounded-2xl bg-[#FF6B24] py-3 text-sm font-black text-white">
              {isAr ? "دخول نظام الملاحة المداري" : "Enter Orbital Navigation"}
            </button>
          </div>
        </section>
      )}

      {/* STAGE 4: Orbital Navigation Hub */}
      {stage === "hub" && (
        <div data-testid="orbit-navigation-hub" className="space-y-4 p-4 pb-8">
          {/* Central Earth Orbital SVG Navigator */}
          <div className="rounded-3xl border border-[#1E3A5F] bg-[#0B1628] p-4 space-y-3">
            <div className="relative mx-auto w-56 h-56">
              <svg viewBox="0 0 220 220" className="w-full h-full" aria-hidden="true">
                <circle cx="110" cy="110" r="68" fill="none" stroke="#1E3A5F" strokeWidth="1.5" strokeDasharray="4 4" />
                <circle cx="110" cy="110" r="88" fill="none" stroke="#123B72" strokeWidth="1.5" />
                <circle cx="110" cy="110" r="34" fill="#123B72" stroke="#00D9FF" strokeWidth="2.5" />
                <text x="110" y="114" textAnchor="middle" fill="#EDF3F7" fontSize="9" fontWeight="900">EARTH</text>
                {ORBIT_STATIONS.filter((st) => !hiddenStations[st.key]).map((st) => {
                  const rad = (st.angleDeg * Math.PI) / 180;
                  const x = 110 + Math.cos(rad) * st.ringRadius;
                  const y = 110 + Math.sin(rad) * st.ringRadius;
                  const active = activeStation === st.key;
                  return (
                    <g key={st.key}>
                      <circle cx={x} cy={y} r={active ? 8 : 5.5} fill={active ? "#FF6B24" : "#00D9FF"} />
                    </g>
                  );
                })}
              </svg>
            </div>
            <div className="flex flex-wrap justify-center gap-1.5">
              {ORBIT_STATIONS.filter((st) => !hiddenStations[st.key]).map((st) => (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => {
                    setActiveStation(st.key);
                    document.getElementById(`orbit-st-${st.key}`)?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold font-mono transition ${
                    activeStation === st.key ? "bg-[#00D9FF] text-[#050A12]" : "bg-[#050A12] text-[#8798AA] border border-[#1E3A5F]"
                  }`}
                >
                  {isAr ? st.labelAr : st.labelEn}
                </button>
              ))}
            </div>
          </div>

          {/* Collective Mission Launch Progress */}
          {collectiveEnabled && (
            <div data-testid="collective-mission-launch" className="rounded-3xl border border-[#00D9FF]/35 bg-[#0B1628] p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-black text-[#00D9FF]">
                  {isAr ? "تقدم الإطلاق الجماعي" : "Collective Mission Launch"}
                </span>
                {showCollectivePercent && (
                  <span className="font-mono font-bold text-[#FF6B24] tabular-nums">
                    {collective.percent}%
                  </span>
                )}
              </div>
              <div className="h-3 w-full rounded-full bg-[#050A12] border border-[#1E3A5F] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#00D9FF] to-[#FF6B24] transition-all duration-500"
                  style={{ width: `${collective.percent}%` }}
                />
              </div>
              <p className="text-[11px] font-semibold text-[#EDF3F7]">
                {isAr ? collective.stageLabelAr : collective.stageLabelEn}
              </p>
              <p className="text-[10px] text-[#8798AA]">
                {isAr
                  ? "يُحسب فقط من تأكيدات الحضور الفريدة دون إظهار أسماء المشاركين. المزامنة الخادمية بين جميع الأجهزة تتطلب ربط قاعدة البيانات."
                  : "Counted from unique confirmed RSVPs anonymously. Cross-device persistence requires DB API wiring."}
              </p>
              {enableSim && (
                <button
                  type="button"
                  onClick={() => setShowLaunchSim((p) => !p)}
                  className="w-full rounded-xl bg-[#FF6B24] py-2 text-xs font-black text-white"
                >
                  {showLaunchSim
                    ? isAr
                      ? "إغلاق محاكاة الإطلاق"
                      : "Close Simulation"
                    : collective.unlocked
                      ? isAr
                        ? "تشغيل محاكاة الإطلاق المداري"
                        : "Launch Orbital Simulation"
                      : isAr
                        ? "معاينة محاكاة الإطلاق (متاح للجميع)"
                        : "Preview Launch Simulation"}
                </button>
              )}
              {showLaunchSim && <OrbitalLaunchSimulation isAr={isAr} onClose={() => setShowLaunchSim(false)} />}
            </div>
          )}

          {/* COMMANDER */}
          {!hiddenStations.commander && (
            <section id="orbit-st-commander" className="overflow-hidden rounded-3xl border border-[#1E3A5F] bg-[#0B1628]">
              <img src={mediaOf("helmet")} alt={commanderName} className="h-52 w-full object-cover" />
              <div className="p-4 space-y-1">
                <p className="font-mono text-[10px] text-[#00D9FF]">COMMANDER</p>
                <h3 className="text-xl font-black">{commanderName}</h3>
                {!hideAge && missionNumber && (
                  <p className="text-xs text-[#FF6B24] font-bold">
                    {isAr ? `رقم المهمة ${missionNumber}` : `Mission #${missionNumber}`}
                  </p>
                )}
              </div>
            </section>
          )}

          {/* BRIEFING */}
          {!hiddenStations.briefing && (
            <section id="orbit-st-briefing" className="rounded-3xl border border-[#1E3A5F] bg-[#0B1628] p-4 space-y-3">
              <img src={mediaOf("cockpit")} alt="Cockpit" className="h-44 w-full rounded-2xl object-cover" />
              {guestName && <p className="text-xs font-bold text-[#00D9FF]">{isAr ? `إلى عضو الطاقم: ${guestName}` : `To Crew: ${guestName}`}</p>}
              <p className="text-xs leading-relaxed text-[#EDF3F7]">{inviteMessage}</p>
              {(hostsAr || hostsEn) && <p className="text-[11px] font-bold text-[#8798AA]">{isAr ? hostsAr : hostsEn}</p>}
            </section>
          )}

          {/* SPACECRAFT & EARTH WINDOW */}
          {!hiddenStations.spacecraft && (
            <section id="orbit-st-spacecraft" className="space-y-3">
              <img src={mediaOf("rocket")} alt="Rocket hangar" className="h-52 w-full rounded-3xl object-cover border border-[#1E3A5F]" />
              <InteractiveEarthWindow isAr={isAr} />
            </section>
          )}

          {/* FLIGHT SIMULATOR & PATCH */}
          {enableGames && !hiddenStations.simulator && (
            <section id="orbit-st-simulator" className="space-y-3">
              <OrbitDockingChallenge isAr={isAr} onBestScoreChange={setBestSimScore} />
              <MissionPatchDesigner isAr={isAr} missionName={missionTitle} config={patchConfig} onChange={setPatchConfig} />
            </section>
          )}

          {/* CREW CARD */}
          {!hiddenStations.crew && (
            <section id="orbit-st-crew" className="space-y-3">
              <img src={mediaOf("lounge")} alt="Crew lounge" className="h-44 w-full rounded-3xl object-cover border border-[#1E3A5F]" />
              <AstronautCrewCard
                isAr={isAr}
                commanderName={commanderName}
                guestName={guestName}
                missionName={missionTitle}
                dateLabel={dateDisplay}
                bestSimScore={bestSimScore}
              />
            </section>
          )}

          {/* LAUNCH TIME (T-MINUS) */}
          {!hiddenStations.launchTime && (
            <section id="orbit-st-launchTime" data-testid="orbit-tminus-countdown" className="rounded-3xl border border-[#00D9FF]/40 bg-[#0B1628] p-4 text-center space-y-3">
              <p className="font-mono text-[10px] tracking-[0.2em] text-[#00D9FF]">T-MINUS // {timezone || "Asia/Riyadh"}</p>
              {countdown.expired ? (
                <p className="text-lg font-black text-[#FF6B24]">{isAr ? "موعد الإطلاق الآن!" : "LIFTOFF TIME!"}</p>
              ) : (
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { val: countdown.days, ar: "يوم", en: "D" },
                    { val: countdown.hours, ar: "ساعة", en: "H" },
                    { val: countdown.minutes, ar: "دقيقة", en: "M" },
                    { val: countdown.seconds, ar: "ثانية", en: "S" },
                  ].map((u) => (
                    <div key={u.en} className="rounded-xl border border-[#1E3A5F] bg-[#050A12] py-2">
                      <p className="font-mono text-xl font-black text-[#00D9FF] tabular-nums">{String(u.val).padStart(2, "0")}</p>
                      <p className="text-[10px] text-[#8798AA]">{isAr ? u.ar : u.en}</p>
                    </div>
                  ))}
                </div>
              )}
              <p className="text-xs font-bold">{dateDisplay}</p>
              {(notesAr || notesEn) && <p className="text-[11px] text-[#8798AA]">{isAr ? notesAr : notesEn}</p>}
              <AddToCalendar title={missionTitle} description={inviteMessage} location={addressText || venueName} startDateTime={eventDateState} primaryColor={primaryColor} />
            </section>
          )}

          {/* COORDINATES */}
          {!hiddenStations.coordinates && (
            <section id="orbit-st-coordinates" className="rounded-3xl border border-[#1E3A5F] bg-[#0B1628] p-4 space-y-3">
              <img src={mediaOf("observatory")} alt={venueName} className="h-44 w-full rounded-2xl object-cover" />
              <div className="text-xs space-y-1">
                <p className="font-mono text-[10px] text-[#00D9FF]">COORDINATES</p>
                <p className="font-black">{venueName}</p>
                {addressText && <p className="text-[#8798AA]">{addressText}</p>}
              </div>
              <div className="flex gap-2">
                <a href={resolvedMapHref} target="_blank" rel="noopener noreferrer" className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-[#00D9FF] py-2.5 text-xs font-black text-[#050A12]">
                  <MapPin className="w-3.5 h-3.5" />
                  {isAr ? "الاتجاهات" : "Directions"}
                </a>
                <button type="button" onClick={handleShare} className="inline-flex items-center gap-1 rounded-xl border border-[#1E3A5F] bg-[#050A12] px-3 py-2.5 text-xs font-bold">
                  {shareCopied ? <Check className="w-3.5 h-3.5 text-[#00D9FF]" /> : <Share2 className="w-3.5 h-3.5" />}
                  {shareCopied ? (isAr ? "نُسخ" : "Copied") : isAr ? "مشاركة" : "Share"}
                </button>
              </div>
            </section>
          )}

          {/* JOIN MISSION RSVP */}
          {!hiddenStations.join && (
            <section id="orbit-st-join" data-testid="orbit-rsvp-section" className="rounded-3xl border border-[#1E3A5F] bg-[#0B1628] p-4 space-y-3">
              <p className="font-mono text-[10px] text-[#FF6B24]">JOIN MISSION // RSVP</p>
              {!rsvpDone ? (
                <form onSubmit={handleRsvpSubmit} className="space-y-2.5 text-xs">
                  <input type="text" required value={rsvpName} onChange={(e) => setRsvpName(e.target.value)} placeholder={isAr ? "الاسم" : "Crew member name"} className="w-full rounded-xl border border-[#1E3A5F] bg-[#050A12] px-3 py-2 font-semibold" />
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => setRsvpStatus("CONFIRMED")} className={`rounded-xl border py-2 font-black ${rsvpStatus === "CONFIRMED" ? "bg-[#00D9FF] text-[#050A12]" : "bg-[#050A12] border-[#1E3A5F]"}`}>
                      {isAr ? "أنضم للطاقم" : "Confirmed"}
                    </button>
                    <button type="button" onClick={() => setRsvpStatus("DECLINED")} className={`rounded-xl border py-2 font-black ${rsvpStatus === "DECLINED" ? "bg-[#8798AA] text-[#050A12]" : "bg-[#050A12] border-[#1E3A5F]"}`}>
                      {isAr ? "أعتذر" : "Unable"}
                    </button>
                  </div>
                  {rsvpStatus === "CONFIRMED" && (
                    <label className="flex items-center justify-between rounded-xl border border-[#1E3A5F] bg-[#050A12] px-3 py-2">
                      <span>{isAr ? "عدد المرافقين" : "Companions"}</span>
                      <input type="number" min={0} max={10} value={rsvpCompanions} onChange={(e) => setRsvpCompanions(Math.max(0, Number(e.target.value) || 0))} className="w-16 rounded border border-[#1E3A5F] bg-[#0B1628] px-2 py-1 text-center font-mono" />
                    </label>
                  )}
                  <textarea rows={2} value={rsvpNotes} onChange={(e) => setRsvpNotes(e.target.value)} placeholder={isAr ? "ملاحظات اختيارية" : "Notes (optional)"} className="w-full rounded-xl border border-[#1E3A5F] bg-[#050A12] px-3 py-2" />
                  <button type="submit" className="w-full rounded-2xl bg-[#FF6B24] py-3 text-sm font-black text-white">
                    {isAr ? "تأكيد الانضمام إلى الطاقم" : "Confirm Crew Join"}
                  </button>
                </form>
              ) : (
                <div className="rounded-2xl border border-[#00D9FF]/50 bg-[#050A12] p-5 text-center space-y-2">
                  <CheckCircle2 className="mx-auto w-9 h-9 text-[#00D9FF]" />
                  <p className="text-xs font-black text-[#EDF3F7]">
                    {isAr ? "مرحباً بك ضمن طاقم المهمة المدارية!" : "Welcome aboard the orbital crew!"}
                  </p>
                  <button type="button" onClick={() => setRsvpDone(false)} className="text-[11px] text-[#00D9FF] underline">
                    {isAr ? "تعديل" : "Edit"}
                  </button>
                </div>
              )}
              {(closingMessageAr || closingMessageEn) && <p className="text-center text-xs text-[#8798AA]">{isAr ? closingMessageAr : closingMessageEn}</p>}
            </section>
          )}

          {/* Extensible Future Kit Schema */}
          <div className="rounded-3xl border border-[#1E3A5F] bg-[#0B1628] p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-[#00D9FF]" />
              <h4 className="text-xs font-black">{isAr ? "تجهيزات المهمة المستقبلية (هيكل قابل للتوسع)" : "Future Mission Kit Schema"}</h4>
            </div>
            <img src={mediaOf("astronautKit")} alt="Mission kit case" className="h-44 w-full rounded-2xl object-cover" />
            <ul className="grid grid-cols-1 gap-1.5 text-[11px]">
              {FUTURE_ORBIT_KIT_ITEMS.map((item) => (
                <li key={item.id} className="flex items-center justify-between rounded-lg border border-[#1E3A5F] bg-[#050A12] px-2.5 py-1.5">
                  <span className="font-bold">{isAr ? item.titleAr : item.titleEn}</span>
                  <span className="text-[10px] text-[#8798AA]">{isAr ? "قريباً" : "Planned"}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="text-center pt-2">
            <button type="button" onClick={() => { setSwitches({ power: false, nav: false, comms: false }); setStage("console"); }} className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#8798AA] hover:text-[#00D9FF]">
              <RotateCcw className="w-3.5 h-3.5" />
              {isAr ? "إعادة تشغيل مركز القيادة" : "Reboot Mission Console"}
            </button>
          </div>
          {isPreview && <p className="text-center text-[10px] text-[#8798AA]">{isAr ? "وضع المعاينة النشط" : "Preview mode"}</p>}
        </div>
      )}

      {/* LIVE EDITOR DRAWER */}
      {showEditor && (
        <div data-testid="orbit-editor-drawer" className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-[480px] max-h-[82vh] overflow-y-auto rounded-t-3xl border-t-4 border-[#00D9FF] bg-[#0B1628] p-5 shadow-2xl space-y-3 text-xs text-[#EDF3F7]">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black">{isAr ? "محرر المهمة المدارية" : "Orbit One Editor"}</h3>
            <button type="button" onClick={() => setShowEditor(false)} className="rounded-full bg-[#050A12] p-1.5">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span>{isAr ? "قائد الرحلة" : "Commander"}</span>
              <input type="text" value={commanderName} onChange={(e) => setCommanderName(e.target.value)} className="w-full rounded-xl border border-[#1E3A5F] bg-[#050A12] px-2.5 py-1.5" />
            </label>
            <label className="space-y-1">
              <span>{isAr ? "العمر / رقم المهمة" : "Age / Mission #"}</span>
              <div className="flex gap-1">
                <input type="text" value={missionNumber} onChange={(e) => setMissionNumber(e.target.value)} className="w-full rounded-xl border border-[#1E3A5F] bg-[#050A12] px-2.5 py-1.5" />
                <button type="button" onClick={() => setHideAge((p) => !p)} className="rounded-xl border border-[#1E3A5F] bg-[#050A12] px-2">
                  {hideAge ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </label>
          </div>
          <label className="block space-y-1">
            <span>{isAr ? "اسم المهمة" : "Mission title"}</span>
            <input type="text" value={missionTitle} onChange={(e) => setMissionTitle(e.target.value)} className="w-full rounded-xl border border-[#1E3A5F] bg-[#050A12] px-2.5 py-1.5" />
          </label>
          <label className="block space-y-1">
            <span>{isAr ? "رسالة الدعوة" : "Invite message"}</span>
            <textarea rows={2} value={inviteMessage} onChange={(e) => setInviteMessage(e.target.value)} className="w-full rounded-xl border border-[#1E3A5F] bg-[#050A12] px-2.5 py-1.5" />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span>{isAr ? "اسم المدعو" : "Guest"}</span>
              <input type="text" value={guestName} onChange={(e) => setGuestName(e.target.value)} className="w-full rounded-xl border border-[#1E3A5F] bg-[#050A12] px-2.5 py-1.5" />
            </label>
            <label className="space-y-1">
              <span>{isAr ? "العدد المستهدف" : "Target crew"}</span>
              <input type="number" min={1} max={500} value={targetCrewCount} onChange={(e) => setTargetCrewCount(Math.max(1, Number(e.target.value) || 1))} className="w-full rounded-xl border border-[#1E3A5F] bg-[#050A12] px-2.5 py-1.5 font-mono" />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span>{isAr ? "التاريخ والوقت" : "Launch Date"}</span>
              <input type="datetime-local" value={eventDateState.slice(0, 16)} onChange={(e) => setEventDateState(e.target.value)} className="w-full rounded-xl border border-[#1E3A5F] bg-[#050A12] px-2 py-1.5" />
            </label>
            <label className="space-y-1">
              <span>{isAr ? "الموقع" : "Venue"}</span>
              <input type="text" value={venueName} onChange={(e) => setVenueName(e.target.value)} className="w-full rounded-xl border border-[#1E3A5F] bg-[#050A12] px-2.5 py-1.5" />
            </label>
          </div>
          <label className="block space-y-1">
            <span>{isAr ? "رابط الخريطة" : "Map URL"}</span>
            <input type="url" value={customMapUrl} onChange={(e) => setCustomMapUrl(e.target.value)} className="w-full rounded-xl border border-[#1E3A5F] bg-[#050A12] px-2.5 py-1.5" />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-dashed border-[#00D9FF] bg-[#050A12] py-2">
              <Upload className="w-3.5 h-3.5" />
              {isAr ? "صورة القائد" : "Photo"}
              <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setCommanderPhoto(URL.createObjectURL(f)); }} />
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-dashed border-[#00D9FF] bg-[#050A12] py-2">
              <Upload className="w-3.5 h-3.5" />
              {isAr ? "استبدال الفيديو" : "Video"}
              <input type="file" accept="video/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setCustomVideo(URL.createObjectURL(f)); setVideoFailed(false); } }} />
            </label>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {(["airlock", "missionControl", "helmet", "cockpit", "rocket", "lounge", "astronautKit", "observatory"] as OrbitMediaSlot[]).map((slot, idx) => (
              <label key={slot} className="cursor-pointer rounded border border-[#1E3A5F] bg-[#050A12] py-1 text-center text-[10px]">
                {isAr ? `صورة ${idx + 1}` : `Img ${idx + 1}`}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setMediaOverrides((p) => ({ ...p, [slot]: URL.createObjectURL(f) })); }} />
              </label>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex items-center justify-between rounded-xl bg-[#050A12] px-3 py-2 border border-[#1E3A5F]">
              <span>{isAr ? "اللون الأساسي" : "Primary"}</span>
              <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="h-6 w-8" />
            </label>
            <label className="flex items-center justify-between rounded-xl bg-[#050A12] px-3 py-2 border border-[#1E3A5F]">
              <span>{isAr ? "لون اللمسة" : "Accent"}</span>
              <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-6 w-8" />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <label className="flex items-center justify-between rounded-xl bg-[#050A12] px-2.5 py-2 border border-[#1E3A5F]">
              <span>{isAr ? "الإطلاق الجماعي" : "Collective"}</span>
              <input type="checkbox" checked={collectiveEnabled} onChange={(e) => setCollectiveEnabled(e.target.checked)} className="accent-[#00D9FF]" />
            </label>
            <label className="flex items-center justify-between rounded-xl bg-[#050A12] px-2.5 py-2 border border-[#1E3A5F]">
              <span>{isAr ? "إظهار النسبة" : "Show %"}</span>
              <input type="checkbox" checked={showCollectivePercent} onChange={(e) => setShowCollectivePercent(e.target.checked)} className="accent-[#00D9FF]" />
            </label>
            <label className="flex items-center justify-between rounded-xl bg-[#050A12] px-2.5 py-2 border border-[#1E3A5F]">
              <span>{isAr ? "إطلاق يدوي" : "Manual Launch"}</span>
              <input type="checkbox" checked={manualLaunchOverride} onChange={(e) => setManualLaunchOverride(e.target.checked)} className="accent-[#FF6B24]" />
            </label>
            <label className="flex items-center justify-between rounded-xl bg-[#050A12] px-2.5 py-2 border border-[#1E3A5F]">
              <span>{isAr ? "الألعاب والشارة" : "Games & Patch"}</span>
              <input type="checkbox" checked={enableGames} onChange={(e) => setEnableGames(e.target.checked)} className="accent-[#00D9FF]" />
            </label>
            <label className="flex items-center justify-between rounded-xl bg-[#050A12] px-2.5 py-2 border border-[#1E3A5F] col-span-2">
              <span>{isAr ? "تفعيل محاكاة الإطلاق" : "Enable Launch Sim"}</span>
              <input type="checkbox" checked={enableSim} onChange={(e) => setEnableSim(e.target.checked)} className="accent-[#00D9FF]" />
            </label>
          </div>
          <div className="flex flex-wrap gap-1">
            {ORBIT_STATIONS.map((st) => {
              const hidden = Boolean(hiddenStations[st.key]);
              return (
                <button key={st.key} type="button" onClick={() => setHiddenStations((p) => ({ ...p, [st.key]: !p[st.key] }))} className={`rounded-full border px-2 py-0.5 text-[10px] ${hidden ? "bg-[#050A12] text-[#8798AA] line-through border-[#1E3A5F]" : "bg-[#00D9FF] text-[#050A12] border-[#00D9FF]"}`}>
                  {isAr ? st.labelAr : st.labelEn}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
