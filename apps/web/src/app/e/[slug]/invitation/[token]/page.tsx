"use client";

import React, { useEffect, useState, use } from "react";
import { useDirection } from "@/providers/DirectionProvider";
import { InvitationRenderer } from "@/components/InvitationRenderer";
import { InvitationOpeningExperience } from "@/components/invitation/InvitationOpeningExperience";
import { VideoReelGenerator } from "@/components/invitation/VideoReelGenerator";
import { GuestbookWishesWall } from "@/components/invitation/GuestbookWishesWall";
import { BotanicalBloomStage } from "@/components/invitation/BotanicalBloomStage";
import { RoyalInvitationSkeleton, PaperModeTogglePill } from "@/components/invitation/RoyalInvitationSkeleton";
import { resolveOccasionWorld } from "@sharrifna/shared";
import { hasRegisteredShowcase } from "@/components/invitation/TemplateRegistry";
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge } from "@sharrifna/ui";
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle,
  XCircle,
  Sparkles,
  Users,
  AlertCircle,
  Globe,
  Share2,
  Copy,
  QrCode,
  Check,
  Film,
  Download,
  Printer,
  ExternalLink,
} from "lucide-react";

interface PublicInvitationPageProps {
  params: Promise<{ slug: string; token: string }>;
}

export default function PublicInvitationPage({ params }: PublicInvitationPageProps) {
  const { slug, token } = use(params);
  const { locale, setLocale, direction } = useDirection();

  const [invitationData, setInvitationData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [statusDecision, setStatusDecision] = useState<"CONFIRMED" | "DECLINED" | null>(null);
  const [companionsCount, setCompanionsCount] = useState<number>(0);
  const [companionNames, setCompanionNames] = useState<string[]>([]);
  const [dietaryRequirements, setDietaryRequirements] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRsvp, setSubmittedRsvp] = useState<any>(null);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  // Guest Video Story & Rose Bloom trigger state
  const [showVideoStory, setShowVideoStory] = useState(false);
  const [bloomTrigger, setBloomTrigger] = useState(0);
  const [paperMode, setPaperMode] = useState<"ivory" | "dark">("ivory");
  const [activeOpenerVariant, setActiveOpenerVariant] = useState<string | null>(null);

  useEffect(() => {
    async function loadInvitation() {
      setIsLoading(true);
      try {
        let normalizedSlug = slug;
        try {
          normalizedSlug = decodeURIComponent(slug);
        } catch {}
        const res = await fetch(`/api/v1/public/invitations/${token}?slug=${encodeURIComponent(normalizedSlug)}`);
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          setError(errData.error?.message || "Invalid or revoked invitation link");
          return;
        }
        const json = await res.json();
        const data = json.data;
        if (data.event.slug !== slug && data.event.slug !== normalizedSlug) {
          setError(locale === "ar" ? "رابط الدعوة لا يخص هذه الفعالية" : "Invitation link does not belong to this event");
          return;
        }
        setInvitationData(data);

        // Pre-fill existing RSVP if answered
        if (data.guest.rsvpStatus !== "PENDING") {
          setStatusDecision(data.guest.rsvpStatus);
          setCompanionsCount(data.guest.companionsConfirmed || 0);
          if (data.guest.lastRsvp?.companionNames) {
            setCompanionNames(data.guest.lastRsvp.companionNames);
          }
          if (data.guest.lastRsvp?.notes) {
            const rawNotes = data.guest.lastRsvp.notes;
            const dietaryMatch = rawNotes.match(/\[Dietary:\s*([^\]]+)\]/);
            if (dietaryMatch) {
              setDietaryRequirements(dietaryMatch[1]);
              setNotes(rawNotes.replace(/\[Dietary:\s*[^\]]+\]\s*/, "").trim());
            } else {
              setNotes(rawNotes);
            }
          }
        }
      } catch (err: any) {
        setError(err.message || "Failed to load invitation");
      } finally {
        setIsLoading(false);
      }
    }
    loadInvitation();
  }, [token]);

  // Adjust companion name inputs
  const handleCompanionCountChange = (count: number) => {
    setCompanionsCount(count);
    const newNames = [...companionNames];
    if (count > newNames.length) {
      while (newNames.length < count) {
        newNames.push("");
      }
    } else {
      newNames.splice(count);
    }
    setCompanionNames(newNames);
  };

  const handleCompanionNameChange = (index: number, val: string) => {
    const updated = [...companionNames];
    updated[index] = val;
    setCompanionNames(updated);
  };

  const handleCopyCode = (code: string) => {
    if (!code) return;
    navigator.clipboard?.writeText(code).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2500);
    });
  };

  const handleDownloadAdmissionPass = (code: string) => {
    if (!invitationData || !code || typeof document === "undefined") return;
    const { guest: g, event: ev, seating: st } = invitationData;
    const canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 540;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Luxury dark slate background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 960, 540);
    bgGrad.addColorStop(0, "#0C0A0A");
    bgGrad.addColorStop(0.5, "#1B1B1B");
    bgGrad.addColorStop(1, "#252322");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 960, 540);

    // Outer & inner metallic gold border
    ctx.strokeStyle = "#BC9368";
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, 920, 500);
    ctx.strokeStyle = "rgba(213, 180, 144, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(34, 34, 892, 472);

    // INVAILIX luxury header & valid pill
    ctx.fillStyle = "#D5B490";
    ctx.font = "bold 20px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("INVAILIX  •  DIGITAL GATE ADMISSION PASS", 480, 78);

    // Event title
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 36px sans-serif";
    ctx.fillText(ev?.name || "VIP Event", 480, 145);

    // Divider line
    ctx.strokeStyle = "rgba(188, 147, 104, 0.45)";
    ctx.beginPath();
    ctx.moveTo(140, 175);
    ctx.lineTo(820, 175);
    ctx.stroke();

    // Guest Name & Companion count
    ctx.fillStyle = "#BC9368";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText(locale === "ar" ? "حامل التصريح المعتمد" : "AUTHORIZED GUEST", 480, 222);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 34px sans-serif";
    ctx.fillText(g?.name || "Honored Guest", 480, 268);

    const compCount = submittedRsvp?.companionsConfirmed ?? g?.companionsConfirmed ?? 0;
    ctx.fillStyle = "#D4D0CD";
    ctx.font = "20px sans-serif";
    ctx.fillText(
      locale === "ar"
        ? `الضيف الرئيسي${compCount > 0 ? ` + ${compCount} مرافق` : ""}`
        : `Primary Guest${compCount > 0 ? ` + ${compCount} Companion(s)` : ""}`,
      480,
      306
    );

    // Gate Code Box
    ctx.fillStyle = "#0C0A0A";
    ctx.fillRect(250, 336, 460, 94);
    ctx.strokeStyle = "#34C759";
    ctx.lineWidth = 2;
    ctx.strokeRect(250, 336, 460, 94);

    ctx.fillStyle = "#34C759";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText("VERIFIED GATE CODE", 480, 366);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 38px monospace";
    ctx.fillText(code, 480, 412);

    // Venue / Seating Footer
    const seatNote = st?.tableNumber
      ? `Table ${st.tableNumber}`
      : st?.seatNumber
      ? `Seat ${st.seatNumber}`
      : "";
    const footerLine = [
      ev?.venueName,
      ev?.startDateTime ? new Date(ev.startDateTime).toLocaleDateString() : "",
      seatNote,
    ]
      .filter(Boolean)
      .join("  •  ");
    ctx.fillStyle = "#D5B490";
    ctx.font = "18px sans-serif";
    ctx.fillText(footerLine, 480, 478);

    const link = document.createElement("a");
    link.download = `invailix-pass-${code}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const handleDownloadCalendarIcs = () => {
    if (!invitationData || typeof document === "undefined") return;
    const { event: ev } = invitationData;
    const start = ev?.startDateTime ? new Date(ev.startDateTime) : new Date();
    const end = new Date(start.getTime() + 4 * 60 * 60 * 1000);
    const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//INVAILIX//Event Platform//EN",
      "BEGIN:VEVENT",
      `UID:${ev?.slug || token}@invailix`,
      `DTSTAMP:${fmt(new Date())}`,
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      `SUMMARY:${(ev?.name || "INVAILIX Event").replace(/\r?\n/g, " ")}`,
      `LOCATION:${[ev?.venueName, ev?.address].filter(Boolean).join(" - ").replace(/\r?\n/g, " ")}`,
      `DESCRIPTION:INVAILIX Digital Admission & Event Invitation`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([lines], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${ev?.slug || "invailix-event"}.ics`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleSubmitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusDecision) return;

    let normalizedSlug = slug;
    try {
      normalizedSlug = decodeURIComponent(slug);
    } catch {}

    setIsSubmitting(true);
    setRsvpError(null);
    try {
      const res = await fetch(`/api/v1/public/invitations/${token}/rsvp?slug=${encodeURIComponent(normalizedSlug)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: normalizedSlug,
          status: statusDecision,
          companionsConfirmed: statusDecision === "CONFIRMED" ? companionsCount : 0,
          companionNames: statusDecision === "CONFIRMED" ? companionNames : [],
          dietaryRequirements: dietaryRequirements.trim() || undefined,
          notes: notes.trim() || undefined,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        setSubmittedRsvp(json.data);
        // Refresh invitation data to reflect updated guest status & credentials
        const refreshRes = await fetch(`/api/v1/public/invitations/${token}?slug=${encodeURIComponent(normalizedSlug)}`);
        if (refreshRes.ok) {
          const refreshJson = await refreshRes.json();
          setInvitationData(refreshJson.data);
        }
      } else {
        const err = await res.json().catch(() => ({}));
        setRsvpError(err.error?.message || (locale === "ar" ? "فشل تأكيد الرد على الدعوة" : "Failed to submit RSVP"));
      }
    } catch (err: any) {
      setRsvpError(err.message || (locale === "ar" ? "تعذر الاتصال بالخادم، يرجى المحاولة لاحقاً" : "Network error"));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <RoyalInvitationSkeleton locale={locale === "en" ? "en" : "ar"} />;
  }

  if (error || !invitationData) {
    return (
      <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#252322] border border-[#FF3B30]/40 rounded-2xl p-6 text-center space-y-4 shadow-2xl">
          <AlertCircle className="w-12 h-12 text-[#FF3B30] mx-auto" />
          <h2 className="text-lg font-bold text-[#FFFFFF]">
            {locale === "ar" ? "تعذّر فتح الدعوة" : "Invitation Not Found"}
          </h2>
          <p className="text-xs text-[#D4D0CD] leading-relaxed">
            {error || (locale === "ar" ? "هذا الرابط غير صالح أو تم إلغاؤه." : "Invalid or revoked link.")}
          </p>
        </div>
      </div>
    );
  }

  const { guest, event, seating, credential, deadline } = invitationData;
  const brandColor = event.brand?.primaryColor || "#BC9368";
  const activeDisplayCode = submittedRsvp?.displayCode || credential?.displayCode;
  const isConfirmed = submittedRsvp ? submittedRsvp.status === "CONFIRMED" : guest.rsvpStatus === "CONFIRMED";

  return (
    <div className="min-h-screen bg-[#110F0E] text-[#FFFFFF] flex flex-col selection:bg-[#BC9368]/30">
      <BotanicalBloomStage
        particleMood={resolveOccasionWorld(event.eventType).particleMood}
        accentColor={brandColor}
        locale={locale === "en" ? "en" : "ar"}
        bloomTrigger={bloomTrigger}
      >
      {/* Top Bar with Language Switcher */}
      <header className="w-full border-b border-[#5A5759]/30 bg-[#0C0A0A]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: brandColor }} />
            <span className="text-[11px] sm:text-xs font-bold tracking-widest text-[#FFFFFF] truncate">
              <span className="sm:hidden">INVAILIX</span>
              <span className="hidden sm:inline">إنفايليكس | INVAILIX</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <PaperModeTogglePill
              paperMode={paperMode}
              onChange={setPaperMode}
              locale={locale === "en" ? "en" : "ar"}
            />
            <button
              onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
              className="min-h-[34px] flex items-center gap-1 text-xs text-[#D4D0CD] hover:text-[#FFFFFF] bg-[#252322] border border-[#5A5759]/40 px-2 sm:px-2.5 py-1 rounded-lg transition-colors whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5 text-[#BC9368] shrink-0" />
              <span className="sm:hidden">{locale === "ar" ? "EN" : "ع"}</span>
              <span className="hidden sm:inline">{locale === "ar" ? "English" : "العربية"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Luxury Invitation Card */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8 space-y-8">
        {/* Render Interactive Invitation with Opener & Scroll Animations */}
        {(() => {
          const effectiveInvitation = event.invitation || {
            headline: locale === "ar" ? `حفل زفاف ${event.name}` : `Wedding Celebration of ${event.name}`,
            subheadline: locale === "ar" ? "يسعدنا ويشرفنا تواجدكم معنا في ليلة الفرح والمسرات" : "We are honored by your presence",
            body:
              locale === "ar"
                ? "يتشرف الداعي بدعوة سعادتكم الكريمة لمشاركتنا فرحة العمر والاحتفال بهذه الليلة المباركة، وبحضوركم تكتمل مسراتنا."
                : "We cordially invite you to celebrate this joyous occasion with us. Your presence completes our delight.",
            layoutConfig: {
              weddingDetails: {
                groomName: (event as any).groomName || "عبد الله",
                brideName: (event as any).brideName || "نورة",
                hostsText: (event as any).hostsText || (locale === "ar" ? "عائلة آل فهد وآل عبدالعزيز الكرام" : "The Hosts"),
              },
            },
          };
          const weddingGroom = effectiveInvitation?.layoutConfig?.weddingDetails?.groomName;
          const weddingBride = effectiveInvitation?.layoutConfig?.weddingDetails?.brideName;
          const weddingCouple = weddingGroom && weddingBride ? `${weddingGroom} & ${weddingBride}` : undefined;
          const resolvedVariant =
            effectiveInvitation?.layoutConfig?.openerVariant ||
            effectiveInvitation?.template?.openerVariant ||
            effectiveInvitation?.template?.layoutSchema?.openerVariant ||
            "SILK_RIBBON";
          const worldSpec = resolveOccasionWorld(event.eventType);

          return (
            <div className="space-y-4">
              <div className="rounded-3xl overflow-hidden border border-[#BC9368]/40 shadow-2xl">
                {hasRegisteredShowcase(effectiveInvitation?.template?.slug) ? (
                  <InvitationRenderer
                    event={event}
                    brand={event.brand}
                    invitation={effectiveInvitation}
                    paperMode={paperMode}
                    activeOpenerVariant={activeOpenerVariant || resolvedVariant}
                    hideCountdownScratch={true}
                    guest={{
                      ...guest,
                      seating: seating || null,
                    }}
                    onRsvpClick={() => {
                      setStatusDecision("CONFIRMED");
                      document.getElementById("rsvp-decision-section")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    onDeclineClick={() => {
                      setStatusDecision("DECLINED");
                      document.getElementById("rsvp-decision-section")?.scrollIntoView({ behavior: "smooth" });
                    }}
                  />
                ) : (
                <InvitationOpeningExperience
                  variant={resolvedVariant}
                  particleMood={worldSpec.particleMood}
                  showScratchDateReveal={true}
                  showFloatingDock={true}
                  allowVariantSwitch={true}
                  paperMode={paperMode}
                  onPaperModeChange={setPaperMode}
                  onTriggerBloom={() => setBloomTrigger((c) => c + 1)}
                  onVariantChange={(v) => setActiveOpenerVariant(v)}
                  recipientName={guest.name}
                  hostsText={effectiveInvitation?.layoutConfig?.weddingDetails?.hostsText}
                  coupleNames={weddingCouple}
                  couplePhotoUrl={effectiveInvitation?.layoutConfig?.weddingDetails?.couplePhotoUrl}
                  coverImageUrl={
                    effectiveInvitation?.template?.coverSvg ||
                    effectiveInvitation?.template?.layoutSchema?.coverSvg ||
                    null
                  }
                  headline={effectiveInvitation.headline}
                  eventDate={event.startDateTime}
                >
                  <InvitationRenderer
                    event={event}
                    brand={event.brand}
                    invitation={effectiveInvitation}
                    paperMode={paperMode}
                    activeOpenerVariant={activeOpenerVariant || resolvedVariant}
                    hideCountdownScratch={true}
                    guest={{
                      ...guest,
                      seating: seating || null,
                    }}
                    onRsvpClick={() => {
                      setStatusDecision("CONFIRMED");
                      document.getElementById("rsvp-decision-section")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    onDeclineClick={() => {
                      setStatusDecision("DECLINED");
                      document.getElementById("rsvp-decision-section")?.scrollIntoView({ behavior: "smooth" });
                    }}
                  />
                </InvitationOpeningExperience>
                )}
              </div>

              {/* Guest Video Invitation Story Player Toggle */}
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setShowVideoStory((s) => !s)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#252322] hover:bg-[#2F2C2B] border border-[#BC9368]/50 text-xs font-bold text-[#D5B490] hover:text-white transition shadow-lg cursor-pointer"
                >
                  <Film className="w-4 h-4 text-[#BC9368]" />
                  <span>
                    {showVideoStory
                      ? locale === "ar"
                        ? "إخفاء فيديو الدعوة المتحرك"
                        : "Hide Video Story"
                      : locale === "ar"
                      ? "مشاهدة وتنزيل فيديو الدعوة المتحرك"
                      : "Watch & Save Animated Video Reel"}
                  </span>
                </button>
              </div>

              {showVideoStory && (
                <VideoReelGenerator
                  title={weddingCouple || effectiveInvitation.headline || event.name}
                  subtitle={locale === "ar" ? worldSpec.nameAr : worldSpec.nameEn}
                  verse={effectiveInvitation.subheadline || effectiveInvitation.body || ""}
                  venue={event.venueName || ""}
                  dateStr={
                    event.startDateTime
                      ? new Date(event.startDateTime).toLocaleDateString(locale === "ar" ? "ar-SA" : "en-US")
                      : ""
                  }
                  hostsText={effectiveInvitation?.layoutConfig?.weddingDetails?.hostsText || ""}
                  particleMood={worldSpec.particleMood}
                  accentColor={event.brand?.primaryColor || worldSpec.accentColor}
                  secondaryColor={event.brand?.secondaryColor || worldSpec.gradientFrom}
                  backgroundColor={worldSpec.gradientTo}
                  coverImageUrl={effectiveInvitation?.layoutConfig?.weddingDetails?.couplePhotoUrl || worldSpec.heroImage}
                  locale={locale === "en" ? "en" : "ar"}
                />
              )}
            </div>
          );
        })()}

        {/* Personalized Welcome Card */}
        <div className="rounded-3xl bg-[#252322] border border-[#BC9368]/50 shadow-[0_0_30px_rgba(188,147,104,0.1)] overflow-hidden">
          {/* Header Banner */}
          <div className="p-8 sm:p-10 text-center space-y-4 border-b border-[#5A5759]/30 bg-gradient-to-b from-[#1B1B1B] to-[#252322]">
            <span
              className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border"
              style={{ color: brandColor, borderColor: `${brandColor}40`, backgroundColor: `${brandColor}15` }}
            >
              {locale === "ar" ? "دعوة حضور خاصة" : "Personalized Invitation"}
            </span>

            <p className="text-xs text-[#D4D0CD]">
              {locale === "ar" ? "يتشرف الداعي بدعوة الكريم:" : "Cordially invited:"}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF] tracking-tight">{guest.name}</h1>

            {guest.accessType === "VIP" && (
              <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-[#BC9368]/20 text-[#BC9368] border border-[#BC9368]/30">
                VIP ACCESS
              </span>
            )}
          </div>

          {/* Event Details */}
          <div className="p-6 sm:p-8 space-y-6 text-start">
            <div className="space-y-2 text-center sm:text-start">
              <h2 className="text-xl font-bold text-[#FFFFFF]">{event.name}</h2>
              {event.shortDescription && <p className="text-xs text-[#D4D0CD]">{event.shortDescription}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-[#1B1B1B] border border-[#5A5759]/30 flex items-start gap-3">
                <Calendar className="w-4 h-4 text-[#BC9368] shrink-0 mt-0.5" />
                <div>
                  <span className="text-[#ABA49D] block">{locale === "ar" ? "الموعد" : "Date & Time"}</span>
                  <span className="font-semibold text-[#FFFFFF]">
                    {event.startDateTime ? new Date(event.startDateTime).toLocaleString() : "لم يحدد"}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#1B1B1B] border border-[#5A5759]/30 flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#BC9368] shrink-0 mt-0.5" />
                <div>
                  <span className="text-[#ABA49D] block">{locale === "ar" ? "المكان" : "Venue"}</span>
                  <span className="font-semibold text-[#FFFFFF]">{event.venueName || "لم يحدد"}</span>
                  {event.address && <p className="text-[11px] text-[#D4D0CD] mt-0.5">{event.address}</p>}
                </div>
              </div>
            </div>

            {/* Seating Arrangement Card (Phase C & D & Numbered Seating Linkage) */}
            {seating && (
              <div className="p-5 rounded-2xl bg-[#1B1B1B] border border-[#BC9368]/40 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#BC9368] flex items-center gap-1.5">
                    <MapPin className="w-4 h-4" />
                    <span>{locale === "ar" ? "ترتيب الجلوس المخصص" : "Your Seating Arrangement"}</span>
                  </span>
                  {(seating.category || seating.zoneName) && (
                    <Badge variant="gold" className="text-[10px] border-[#BC9368]/30 text-[#BC9368] bg-[#BC9368]/10">
                      {seating.category || seating.zoneName}
                    </Badge>
                  )}
                </div>

                {seating.type === "NUMBERED_SEAT" || seating.rowLabel ? (
                  <div className="space-y-2.5 pt-1">
                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="p-3 rounded-xl bg-[#252322] border border-[#5A5759]/30">
                        <span className="text-[10px] text-[#ABA49D] block uppercase tracking-wider">
                          {locale === "ar" ? "المقصورة / القطاع" : "Section / Tier"}
                        </span>
                        <span className="text-xs font-bold text-[#FFFFFF] line-clamp-1 mt-0.5">
                          {locale === "ar" ? (seating.sectionNameAr || seating.sectionNameEn || "—") : (seating.sectionNameEn || seating.sectionNameAr || "—")}
                        </span>
                      </div>

                      <div className="p-3 rounded-xl bg-[#252322] border border-[#5A5759]/30">
                        <span className="text-[10px] text-[#ABA49D] block uppercase tracking-wider">
                          {locale === "ar" ? "الصف" : "Row"}
                        </span>
                        <span className="text-sm font-bold text-[#FFFFFF] mt-0.5 block">
                          {locale === "ar" ? `صف ${seating.rowLabel}` : `Row ${seating.rowLabel}`}
                        </span>
                      </div>

                      <div className="p-3 rounded-xl bg-[#252322] border border-[#BC9368]/30">
                        <span className="text-[10px] text-[#BC9368] block uppercase tracking-wider">
                          {locale === "ar" ? "المقعد" : "Seat"}
                        </span>
                        <span className="text-sm font-bold text-[#D4AF37] mt-0.5 block">
                          {seating.seatNumber}
                        </span>
                      </div>
                    </div>

                    {seating.gateName && (
                      <div className="p-2.5 rounded-lg bg-[#BC9368]/10 border border-[#BC9368]/20 flex items-center justify-between text-xs text-[#E8C99B]">
                        <span>{locale === "ar" ? "بوابة الدخول المخصصة:" : "Designated Admission Gate:"}</span>
                        <span className="font-bold text-[#FFFFFF]">{seating.gateName}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="p-3.5 rounded-xl bg-[#252322] border border-[#5A5759]/30">
                      <span className="text-[10px] text-[#ABA49D] block uppercase tracking-wider">
                        {locale === "ar" ? "الطاولة" : "Table"}
                      </span>
                      <span className="text-sm font-bold text-[#FFFFFF]">
                        {seating.tableNumber ? `${locale === "ar" ? "طاولة رقم" : "Table"} ${seating.tableNumber}` : seating.tableName || "—"}
                      </span>
                      {seating.tableName && seating.tableNumber && (
                        <span className="text-[11px] text-[#D4D0CD] block mt-0.5">{seating.tableName}</span>
                      )}
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#252322] border border-[#5A5759]/30">
                      <span className="text-[10px] text-[#ABA49D] block uppercase tracking-wider">
                        {locale === "ar" ? "المقعد" : "Seat"}
                      </span>
                      <span className="text-sm font-bold text-[#FFFFFF]">
                        {seating.seatNumber ? `${locale === "ar" ? "مقعد رقم" : "Seat"} ${seating.seatNumber}` : (locale === "ar" ? "جلوس حر" : "Open Seating")}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Event Schedule Timeline */}
            {event.schedules && event.schedules.length > 0 && (
              <div className="p-4 rounded-2xl bg-[#1B1B1B] border border-[#5A5759]/30 space-y-3">
                <h3 className="text-xs font-bold text-[#BC9368] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{locale === "ar" ? "برنامج المناسبة" : "Event Schedule"}</span>
                </h3>
                <div className="divide-y divide-[#5A5759]/20 text-xs">
                  {event.schedules.map((s: any, idx: number) => (
                    <div key={s.id || idx} className="py-2 flex justify-between items-center">
                      <span className="text-[#FFFFFF]">{s.title}</span>
                      <span className="text-mono text-[#BC9368] text-[11px]">{s.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Digital Gate Admission Card (Only when CONFIRMED) */}
            {isConfirmed && activeDisplayCode && (
              <div
                data-testid="guest-digital-admission-pass"
                className="relative overflow-hidden p-6 rounded-3xl bg-gradient-to-b from-[#252322] via-[#1B1B1B] to-[#131110] border-2 border-[#BC9368]/60 shadow-[0_12px_40px_rgba(188,147,104,0.18)] text-center space-y-4"
              >
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#34C759]/15 border border-[#34C759]/40 text-[#34C759] text-[11px] font-bold">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>{locale === "ar" ? "تصريح الدخول الرقمي معتمد" : "Digital Admission Pass Valid"}</span>
                </div>

                <div className="space-y-1">
                  <p className="text-[11px] font-semibold text-[#D5B490] uppercase tracking-wider">
                    {event.name}
                  </p>
                  <h3 className="text-xl font-bold text-[#FFFFFF]">{guest.name}</h3>
                  <p className="text-xs text-[#D4D0CD]">
                    {locale === "ar" ? "عدد الحضور المصرح به:" : "Authorized Entry:"}{" "}
                    <span className="font-bold text-[#BC9368]">
                      1 {locale === "ar" ? "الضيف الرئيسي" : "Primary Guest"}
                      {(submittedRsvp?.companionsConfirmed || guest.companionsConfirmed) > 0 && (
                        <> + {submittedRsvp?.companionsConfirmed || guest.companionsConfirmed} {locale === "ar" ? "مرافقين" : "Companions"}</>
                      )}
                    </span>
                  </p>
                </div>

                {/* Gate Display Code Box */}
                <div className="p-4 rounded-2xl bg-[#0C0A0A] border border-[#BC9368]/40 space-y-2 max-w-sm mx-auto">
                  <span className="text-[10px] text-[#BC9368] font-bold block uppercase tracking-wider">
                    {locale === "ar" ? "رمز التحضير للبوابات (Gate Pass Code)" : "Gate Admission Code"}
                  </span>
                  <div className="flex items-center justify-center gap-2 sm:gap-3">
                    <span className="text-lg sm:text-2xl font-mono font-extrabold text-[#FFFFFF] tracking-wider sm:tracking-widest whitespace-nowrap">
                      {activeDisplayCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(activeDisplayCode)}
                      className="p-1.5 rounded-lg bg-[#252322] border border-[#5A5759]/40 text-[#D4D0CD] hover:text-[#FFFFFF] transition-colors"
                      title={locale === "ar" ? "نسخ الرمز" : "Copy Code"}
                    >
                      {isCopied ? <Check className="w-4 h-4 text-[#34C759]" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Visual QR Code Gate Scanner Badge */}
                  <div className="pt-2 flex items-center justify-center gap-2 text-[10px] text-[#D4D0CD]">
                    <QrCode className="w-3.5 h-3.5 text-[#BC9368]" />
                    <span>{locale === "ar" ? "يرجى إبراز هذا الرمز عند بوابة الدخول" : "Present this code at the gate"}</span>
                  </div>
                </div>

                {/* Quick Pass Utilities: Save PNG Pass, Calendar .ICS, Google Maps, Print */}
                <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadAdmissionPass(activeDisplayCode)}
                    data-testid="download-admission-pass-btn"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#BC9368] hover:bg-[#D5B490] text-[#0C0A0A] text-xs font-bold transition shadow-md cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{locale === "ar" ? "حفظ التصريح (PNG)" : "Save Pass (PNG)"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadCalendarIcs}
                    data-testid="add-to-calendar-btn"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#252322] hover:bg-[#2F2C2B] border border-[#5A5759]/50 hover:border-[#BC9368] text-xs font-bold text-[#FFFFFF] transition cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#BC9368]" />
                    <span>{locale === "ar" ? "أضف للتقويم" : "Add to Calendar"}</span>
                  </button>

                  {(event.venueName || event.address) && (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.address || event.venueName)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#252322] hover:bg-[#2F2C2B] border border-[#5A5759]/50 hover:border-[#BC9368] text-xs font-bold text-[#FFFFFF] transition"
                    >
                      <MapPin className="w-3.5 h-3.5 text-[#BC9368]" />
                      <span>{locale === "ar" ? "الموقع على الخريطة" : "Directions"}</span>
                      <ExternalLink className="w-3 h-3 text-[#D5B490]" />
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#252322] hover:bg-[#2F2C2B] border border-[#5A5759]/50 hover:border-[#BC9368] text-xs font-bold text-[#D4D0CD] hover:text-[#FFFFFF] transition cursor-pointer print:hidden"
                  >
                    <Printer className="w-3.5 h-3.5 text-[#BC9368]" />
                    <span>{locale === "ar" ? "طباعة" : "Print"}</span>
                  </button>
                </div>
              </div>
            )}

            {/* RSVP Decision Section */}
            <div id="rsvp-decision-section" className="pt-4 border-t border-[#5A5759]/30 space-y-4">
              <div className="text-center sm:text-start">
                <h3 className="text-sm font-bold text-[#FFFFFF]">
                  {locale === "ar" ? "تأكيد الحضور (RSVP)" : "Confirm Attendance (RSVP)"}
                </h3>
                <p className="text-xs text-[#D4D0CD] mt-0.5">
                  {locale === "ar"
                    ? "يرجى تحديد موقفكم من الحضور لمساعدة المنظمين في إتمام الترتيبات."
                    : "Please respond to help organizers prepare arrangements."}
                </p>
              </div>

              {/* Deadline Notice if Configured */}
              {deadline?.registrationCloseAt && (
                <div className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                  deadline.isClosed
                    ? "bg-[#FF3B30]/15 border-[#FF3B30]/40 text-[#FF3B30]"
                    : "bg-[#BC9368]/10 border-[#BC9368]/30 text-[#D5B490]"
                }`}>
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>
                    {deadline.isClosed
                      ? locale === "ar"
                        ? "عذراً، انتهت الفترة المحددة لتأكيد أو تعديل الرد على الدعوة."
                        : "The deadline to confirm or modify RSVP for this event has passed."
                      : locale === "ar"
                      ? `آخر موعد لتأكيد الحضور: ${new Date(deadline.registrationCloseAt).toLocaleDateString()}`
                      : `RSVP Deadline: ${new Date(deadline.registrationCloseAt).toLocaleDateString()}`}
                  </span>
                </div>
              )}

              {submittedRsvp ? (
                <div className="p-6 rounded-2xl bg-[#1B1B1B] border border-[#34C759]/50 text-center space-y-3">
                  <CheckCircle className="w-10 h-10 text-[#34C759] mx-auto" />
                  <h4 className="text-sm font-bold text-[#FFFFFF]">
                    {submittedRsvp.status === "CONFIRMED"
                      ? locale === "ar"
                        ? "شَرَّفْتَنا! تم تأكيد حضورك بنجاح"
                        : "Thank you! Attendance confirmed successfully"
                      : locale === "ar"
                      ? "شكراً لتواصلك، نأسف لعدم تمكنك من الحضور"
                      : "Thank you for letting us know"}
                  </h4>
                  <p className="text-xs text-[#D4D0CD]">
                    {submittedRsvp.status === "CONFIRMED" && (
                      <>
                        {locale === "ar" ? "عدد الحضور المسجل:" : "Registered attendees:"}{" "}
                        <span className="text-[#BC9368] font-bold">1 + {submittedRsvp.companionsConfirmed}</span>
                      </>
                    )}
                  </p>

                  {!deadline?.isClosed && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSubmittedRsvp(null)}
                      className="text-xs mt-2"
                    >
                      {locale === "ar" ? "تعديل الرد" : "Update Response"}
                    </Button>
                  )}
                </div>
              ) : (
                <form onSubmit={handleSubmitRsvp} className="space-y-4 text-xs">
                  {rsvpError && (
                    <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 text-xs text-red-200">
                      {rsvpError}
                    </div>
                  )}

                  {/* Status Choice */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      disabled={deadline?.isClosed}
                      onClick={() => setStatusDecision("CONFIRMED")}
                      className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                        statusDecision === "CONFIRMED"
                          ? "bg-[#34C759]/15 border-[#34C759] text-[#FFFFFF]"
                          : "bg-[#1B1B1B] border-[#5A5759]/40 text-[#D4D0CD] hover:border-[#34C759]/50"
                      } ${deadline?.isClosed ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                      <CheckCircle
                        className={`w-5 h-5 ${
                          statusDecision === "CONFIRMED" ? "text-[#34C759]" : "text-[#ABA49D]"
                        }`}
                      />
                      <span className="font-bold">{locale === "ar" ? "يشرفني الحضور" : "Accept with Pleasure"}</span>
                    </button>

                    <button
                      type="button"
                      disabled={deadline?.isClosed}
                      onClick={() => setStatusDecision("DECLINED")}
                      className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                        statusDecision === "DECLINED"
                          ? "bg-[#FF3B30]/15 border-[#FF3B30] text-[#FFFFFF]"
                          : "bg-[#1B1B1B] border-[#5A5759]/40 text-[#D4D0CD] hover:border-[#FF3B30]/50"
                      } ${deadline?.isClosed ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                      <XCircle
                        className={`w-5 h-5 ${
                          statusDecision === "DECLINED" ? "text-[#FF3B30]" : "text-[#ABA49D]"
                        }`}
                      />
                      <span className="font-bold">{locale === "ar" ? "أعتذر عن الحضور" : "Regretfully Decline"}</span>
                    </button>
                  </div>

                  {/* Companions (Only if CONFIRMED and guest.companionsAllowed > 0) */}
                  {statusDecision === "CONFIRMED" && guest.companionsAllowed > 0 && (
                    <div className="p-4 rounded-2xl bg-[#1B1B1B] border border-[#5A5759]/30 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-bold text-[#FFFFFF] block">
                            {locale === "ar" ? "المرافقين المسموح بهم" : "Allowed Companions"}
                          </span>
                          <span className="text-[10px] text-[#BC9368]">
                            {locale === "ar"
                              ? `يحق لك اصطحاب حتى ${guest.companionsAllowed} مرافقين`
                              : `Up to ${guest.companionsAllowed} companion(s) allowed`}
                          </span>
                        </div>

                        <select
                          value={companionsCount}
                          disabled={deadline?.isClosed}
                          onChange={(e) => handleCompanionCountChange(Number(e.target.value))}
                          className="bg-[#252322] border border-[#5A5759]/40 rounded-lg px-3 py-1.5 text-xs text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                        >
                          {Array.from({ length: guest.companionsAllowed + 1 }, (_, i) => (
                            <option key={i} value={i}>
                              {i === 0
                                ? locale === "ar"
                                  ? "بدون مرافقين"
                                  : "Just me"
                                : `${i} ${locale === "ar" ? "مرافق" : "Companion(s)"}`}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Companion Names Inputs */}
                      {companionsCount > 0 && (
                        <div className="space-y-2 pt-2 border-t border-[#5A5759]/20">
                          <label className="text-[11px] text-[#D4D0CD] block">
                            {locale === "ar" ? "أسماء المرافقين:" : "Companion Names:"}
                          </label>
                          {companionNames.map((name, idx) => (
                            <input
                              key={idx}
                              type="text"
                              value={name}
                              disabled={deadline?.isClosed}
                              onChange={(e) => handleCompanionNameChange(idx, e.target.value)}
                              placeholder={`${locale === "ar" ? "اسم المرافق" : "Companion name"} #${idx + 1}`}
                              className="w-full bg-[#252322] border border-[#5A5759]/40 rounded-lg p-2 text-xs text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Dietary Requirements Field */}
                  {statusDecision === "CONFIRMED" && (
                    <div>
                      <label className="block text-[#D4D0CD] mb-1">
                        {locale === "ar" ? "المتطلبات الغذائية أو الحساسية (اختياري)" : "Dietary Requirements or Allergies (Optional)"}
                      </label>
                      <input
                        type="text"
                        value={dietaryRequirements}
                        disabled={deadline?.isClosed}
                        onChange={(e) => setDietaryRequirements(e.target.value)}
                        placeholder={locale === "ar" ? "مثال: نباتي، خالي من الجلوتين، حساسية مكسرات..." : "e.g., Vegetarian, Gluten-free, Nut allergy..."}
                        className="w-full bg-[#1B1B1B] border border-[#5A5759]/40 rounded-xl p-2.5 text-xs text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                      />
                    </div>
                  )}

                  {/* Notes / Special Requests */}
                  {statusDecision && (
                    <div>
                      <label className="block text-[#D4D0CD] mb-1">
                        {locale === "ar" ? "ملاحظات أو تهنئة خاصة (اختياري)" : "Notes or Congratulations (Optional)"}
                      </label>
                      <textarea
                        rows={2}
                        value={notes}
                        disabled={deadline?.isClosed}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder={
                          locale === "ar"
                            ? "اكتب رسالة للداعي..."
                            : "Leave a note for the host..."
                        }
                        className="w-full bg-[#1B1B1B] border border-[#5A5759]/40 rounded-xl p-2.5 text-xs text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                      />
                    </div>
                  )}

                  {statusDecision && !deadline?.isClosed && (
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={isSubmitting}
                      className="w-full py-3 text-xs font-bold"
                    >
                      {isSubmitting
                        ? locale === "ar"
                          ? "جارٍ إرسال الرد..."
                          : "Submitting..."
                        : guest.rsvpStatus !== "PENDING"
                        ? locale === "ar"
                          ? "تحديث تأكيد الرد"
                          : "Update RSVP Response"
                        : locale === "ar"
                        ? "إرسال تأكيد الرد"
                        : "Submit RSVP Response"}
                    </Button>
                  )}
                </form>
              )}
            </div>
          </div>

          {/* Guestbook Wishes & Live Congratulations Wall */}
          <GuestbookWishesWall
            slug={event.slug}
            defaultAuthorName={guest?.name || ""}
            locale={locale === "en" ? "en" : "ar"}
          />
        </div>
      </main>
      </BotanicalBloomStage>
    </div>
  );
}
