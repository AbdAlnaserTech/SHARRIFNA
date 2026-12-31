"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { useDirection } from "@/providers/DirectionProvider";
import { InvitationRenderer } from "@/components/InvitationRenderer";
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge, Alert } from "@sharrifna/ui";
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle,
  Ticket,
  UserCheck,
  Globe,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  AlertCircle,
  Shield,
  Film,
  Armchair,
} from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { AttendeeSeatPicker } from "@/components/AttendeeSeatPicker";
import { VideoReelGenerator } from "@/components/invitation/VideoReelGenerator";
import { GuestbookWishesWall } from "@/components/invitation/GuestbookWishesWall";
import { InvitationOpeningExperience } from "@/components/invitation/InvitationOpeningExperience";
import { BotanicalBloomStage } from "@/components/invitation/BotanicalBloomStage";
import { RoyalInvitationSkeleton, PaperModeTogglePill } from "@/components/invitation/RoyalInvitationSkeleton";
import { resolveOccasionWorld, resolveOpenerVariantMedia } from "@sharrifna/shared";
import { hasRegisteredShowcase } from "@/components/invitation/TemplateRegistry";

interface PublicEventPageProps {
  params: Promise<{ slug: string }>;
}

export default function PublicEventPage({ params }: PublicEventPageProps) {
  const { slug } = use(params);
  const { locale, setLocale, direction } = useDirection();
  const ArrowIcon = direction === "rtl" ? ArrowLeft : ArrowRight;

  const [event, setEvent] = useState<any>(null);
  const [ticketTypes, setTicketTypes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Free Registration State
  const [showRegModal, setShowRegModal] = useState(false);
  const [regForm, setRegForm] = useState({ name: "", email: "", mobile: "" });
  const [isSubmittingReg, setIsSubmittingReg] = useState(false);
  const [regSuccess, setRegSuccess] = useState<any>(null);
  const [regError, setRegError] = useState<string | null>(null);

  // Paid Ticket Selection & Checkout State
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [selectedQuantity, setSelectedQuantity] = useState<number>(1);
  const [heldSeats, setHeldSeats] = useState<any[]>([]);
  const [holdToken, setHoldToken] = useState<string | null>(null);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [checkoutBuyer, setCheckoutBuyer] = useState({ name: "", email: "", mobile: "" });
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<any>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  // Payment Execution & Botanical Bloom Trigger State
  const [isPaying, setIsPaying] = useState(false);
  const [paymentSuccessOrder, setPaymentSuccessOrder] = useState<any>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [showVideoStory, setShowVideoStory] = useState(false);
  const [bloomTrigger, setBloomTrigger] = useState(0);
  const [paperMode, setPaperMode] = useState<"ivory" | "dark">(() =>
    slug === "invailix-royal-wedding" ? "dark" : "ivory"
  );
  const [activeOpenerVariant, setActiveOpenerVariant] = useState<string | null>(null);

  useEffect(() => {
    async function loadEventData() {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/v1/public/events/${slug}`);
        if (!res.ok) {
          setError("Event not found or not published");
          return;
        }
        const json = await res.json();
        setEvent(json.data);

        // If event sells tickets or mixed, load tickets
        if (json.data.accessModel === "PAID_TICKETS" || json.data.accessModel === "MIXED") {
          const tRes = await fetch(`/api/v1/public/events/${slug}/tickets`);
          if (tRes.ok) {
            const tJson = await tRes.json();
            setTicketTypes(tJson.data || []);
            if (tJson.data?.length > 0) {
              setSelectedTicketId(tJson.data[0].id);
            }
          }
        }
      } catch (err: any) {
        setError(err.message || "Failed to load event");
      } finally {
        setIsLoading(false);
      }
    }
    loadEventData();
  }, [slug]);

  // Handle Free Registration
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regForm.name.trim()) return;

    setIsSubmittingReg(true);
    setRegError(null);
    try {
      const res = await fetch(`/api/v1/public/events/${slug}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(regForm),
      });

      const json = await res.json();
      if (res.ok) {
        setRegSuccess(json.data);
        // Automatic Ticket-to-Seat Binding for Free Registration
        if (heldSeats.length > 0 && holdToken && json.data?.id) {
          try {
            await fetch(`/api/v1/public/events/${slug}/seats/bind`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                seatIds: heldSeats.map((s) => s.id),
                holdToken,
                registrationId: json.data.id,
              }),
            });
          } catch (bindErr) {
            console.error("Seat binding error for registration:", bindErr);
          }
        }
      } else {
        setRegError(json.error?.message || (locale === "ar" ? "فشل التسجيل في الفعالية" : "Registration failed"));
      }
    } catch (err: any) {
      setRegError(err.message || (locale === "ar" ? "تعذر الاتصال بالخادم، يرجى المحاولة لاحقاً" : "Network error"));
    } finally {
      setIsSubmittingReg(false);
    }
  };

  // Handle Checkout Order Creation (Server Authoritative)
  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicketId || !checkoutBuyer.name.trim() || !checkoutBuyer.email.trim()) return;

    setIsCreatingOrder(true);
    setCheckoutError(null);
    try {
      const res = await fetch(`/api/v1/public/events/${slug}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerName: checkoutBuyer.name.trim(),
          buyerEmail: checkoutBuyer.email.trim(),
          buyerMobile: checkoutBuyer.mobile?.trim() || undefined,
          items: [{ ticketTypeId: selectedTicketId, quantity: selectedQuantity }],
          seatIds: heldSeats.length > 0 ? heldSeats.map((s) => s.id) : undefined,
          holdToken: holdToken || undefined,
        }),
      });

      const json = await res.json();
      if (res.ok) {
        setCreatedOrder(json.data);
      } else {
        setCheckoutError(json.error?.message || (locale === "ar" ? "فشل حجز التذاكر" : "Order reservation failed"));
      }
    } catch (err: any) {
      setCheckoutError(err.message || (locale === "ar" ? "تعذر الاتصال بالخادم، يرجى المحاولة لاحقاً" : "Network error"));
    } finally {
      setIsCreatingOrder(false);
    }
  };

  // Handle Moyasar Live Hosted Checkout OR Local Demo Sandbox Payment
  const isProdRuntime = process.env.NEXT_PUBLIC_ENVIRONMENT === "production";

  const handleMoyasarTicketPay = async () => {
    if (!createdOrder) return;
    setIsPaying(true);
    setPaymentError(null);
    try {
      const res = await fetch("/api/v1/checkout/moyasar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "TICKET_ORDER",
          reference: createdOrder.publicReference,
          returnUrl:
            typeof window !== "undefined"
              ? `${window.location.origin}/e/${slug}?order=${encodeURIComponent(createdOrder.publicReference)}&status=callback`
              : undefined,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        setPaymentError(
          json?.error?.message ||
            (locale === "ar"
              ? "تعذر بدء الدفع عبر بوابة مُيسّر حالياً"
              : "Unable to initiate Moyasar checkout")
        );
        setIsPaying(false);
        return;
      }
      if (json.data?.checkoutUrl) {
        window.location.href = json.data.checkoutUrl;
      }
    } catch (err: any) {
      setPaymentError(err?.message || "Payment network error");
      setIsPaying(false);
    }
  };

  // Handle Mock Payment Execution (Dev/Staging only)
  const handlePayOrder = async (simulateFailure = false) => {
    if (!createdOrder) return;
    setIsPaying(true);
    setPaymentError(null);

    try {
      const res = await fetch(`/api/v1/orders/${createdOrder.publicReference}/payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          simulateFailure,
          seatIds: heldSeats.length > 0 ? heldSeats.map((s) => s.id) : undefined,
          holdToken: holdToken || undefined,
        }),
      });

      const json = await res.json();
      if (res.ok) {
        // Server-authoritative: seats are already atomically bound inside payment transaction
        setPaymentSuccessOrder(json.data);
      } else {
        setPaymentError(json.error?.message || "Payment declined");
      }
    } catch (err: any) {
      setPaymentError(err.message || "Payment network error");
    } finally {
      setIsPaying(false);
    }
  };

  if (isLoading) {
    return <RoyalInvitationSkeleton locale={locale === "en" ? "en" : "ar"} />;
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-[#1B1B1B] text-[#FFFFFF] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#252322] border border-[#FF3B30]/40 rounded-2xl p-6 text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-[#FF3B30] mx-auto" />
          <h2 className="text-lg font-bold text-[#FFFFFF]">
            {locale === "ar" ? "الفعالية غير متاحة" : "Event Unavailable"}
          </h2>
          <p className="text-xs text-[#D4D0CD] leading-relaxed">
            {error || (locale === "ar" ? "هذه الفعالية غير منشورة أو غير متاحة للعامة." : "Event is not published.")}
          </p>
        </div>
      </div>
    );
  }

  const brandColor = event.brand?.primaryColor || "#BC9368";
  const selectedTicket = ticketTypes.find((t) => t.id === selectedTicketId);
  const worldSpec = resolveOccasionWorld(event.eventType);
  const baseInvitation = event.invitation || {
    headline: event.name,
    subheadline:
      locale === "ar"
        ? "في ليلةٍ تزدان بالورود والفرح، تتشرف العائلة بدعوتكم لمشاركتنا البهجة والسرور"
        : "With joyful hearts, we invite you to share in an evening of elegance and celebration",
    body:
      event.shortDescription ||
      (locale === "ar"
        ? "يتشرف الداعون بدعوة سعادتكم لحضور حفلنا المبارك وتناول مأدبة العشاء، وبحضوركم الكريم يتم لنا الفرح والسرور."
        : "We cordially invite you to honor us with your gracious presence on this unforgettable evening."),
    template: {
      slug: "silk-ribbon",
      category: worldSpec.nameAr,
      openerVariant: "SILK_CURTAINS",
      artSvg: resolveOpenerVariantMedia(activeOpenerVariant || "SILK_CURTAINS").posterUrl,
      coverSvg: resolveOpenerVariantMedia(activeOpenerVariant || "SILK_CURTAINS").coverUrl,
    },
    layoutConfig: {
      openerVariant: "SILK_CURTAINS",
      weddingDetails: {
        hostsText:
          locale === "ar"
            ? "عائلة آل فهد وآل منصور الكرام"
            : "The Honorable Hosting Families",
      },
    },
  };
  const isFlagshipRoyalShowcase = slug === "invailix-royal-wedding";
  const effectiveInvitation = isFlagshipRoyalShowcase
    ? {
        ...baseInvitation,
        template: {
          ...(baseInvitation.template || {}),
          artSvg: "/images/themes/royal_showcase_ballroom.webp",
          coverSvg: "/images/themes/royal_showcase_ballroom.webp",
          heroVideoUrl: "/videos/themes/royal_wedding_showcase.mp4",
        },
      }
    : baseInvitation;
  const resolvedOpenerVariant =
    effectiveInvitation?.layoutConfig?.openerVariant ||
    effectiveInvitation?.template?.openerVariant ||
    "SILK_CURTAINS";

  return (
    <div className="min-h-screen bg-[#110F0E] text-[#FFFFFF] flex flex-col selection:bg-[#BC9368]/30">
      <BotanicalBloomStage
        particleMood={worldSpec.particleMood}
        accentColor={brandColor}
        locale={locale === "en" ? "en" : "ar"}
        bloomTrigger={bloomTrigger}
      >
      {/* Top Navbar */}
      <header className="w-full border-b border-[#5A5759]/30 bg-[#0C0A0A]/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2">
          <div className="flex items-center shrink-0">
            <span className="sm:hidden">
              <BrandLogo variant="compact" />
            </span>
            <span className="hidden sm:inline-flex">
              <BrandLogo variant="horizontal" width={140} height={36} />
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <PaperModeTogglePill
              paperMode={paperMode}
              onChange={setPaperMode}
              locale={locale === "en" ? "en" : "ar"}
            />
            <button
              onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
              className="min-h-[34px] flex items-center gap-1 text-xs text-[#D4D0CD] bg-[#252322] border border-[#5A5759]/40 px-2 sm:px-2.5 py-1 rounded-lg cursor-pointer hover:border-[#BC9368] whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5 text-[#BC9368] shrink-0" />
              <span className="sm:hidden">{locale === "ar" ? "EN" : "ع"}</span>
              <span className="hidden sm:inline">{locale === "ar" ? "English" : "العربية"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Hero & Public Info */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 pb-28 space-y-8 text-start">
        {/* Interactive Theatrical Opening + Royal Scrollable Experience */}
        {hasRegisteredShowcase(effectiveInvitation?.template?.slug) ? (
          <div
            data-testid="live-registered-showcase-wrapper"
            className="rounded-3xl overflow-hidden border border-[#BC9368]/45 shadow-[0_25px_75px_rgba(0,0,0,0.8)] bg-[#141210]/95"
          >
            <InvitationRenderer
              event={event}
              brand={event.brand}
              invitation={effectiveInvitation}
              paperMode={paperMode}
              activeOpenerVariant={activeOpenerVariant || resolvedOpenerVariant}
              hideCountdownScratch={true}
              onRsvpClick={() => setShowRegModal(true)}
              onRegisterClick={() => setShowRegModal(true)}
              onBuyTicketsClick={() => {
                if (ticketTypes.length > 0) {
                  setSelectedTicketId(ticketTypes[0].id);
                  setShowCheckoutModal(true);
                }
              }}
            />
          </div>
        ) : (
        <div className="rounded-3xl overflow-hidden border border-[#BC9368]/45 shadow-[0_25px_75px_rgba(0,0,0,0.8)] bg-[#141210]/95">
          <InvitationOpeningExperience
            variant={resolvedOpenerVariant}
            particleMood={worldSpec.particleMood}
            showScratchDateReveal={true}
            showFloatingDock={true}
            allowVariantSwitch={true}
            paperMode={paperMode}
            onPaperModeChange={setPaperMode}
            onTriggerBloom={() => setBloomTrigger((c) => c + 1)}
            onVariantChange={(v) => setActiveOpenerVariant(v)}
            coupleNames={event.name}
            hostsText={
              effectiveInvitation?.layoutConfig?.weddingDetails?.hostsText ||
              (locale === "ar"
                ? "تتشرف العائلة بدعوتكم لحضور هذه الأمسية السعيدة"
                : "Cordially invites you to celebrate with us")
            }
            coverImageUrl={
              effectiveInvitation?.template?.heroVideoUrl
                ? effectiveInvitation?.template?.coverSvg || "/images/themes/royal_showcase_ballroom.webp"
                : resolveOpenerVariantMedia(activeOpenerVariant || resolvedOpenerVariant).coverUrl ||
                  effectiveInvitation?.template?.coverSvg ||
                  "/images/themes/royal_showcase_ballroom.webp"
            }
            openerVideoUrl={effectiveInvitation?.template?.heroVideoUrl || undefined}
            headline={effectiveInvitation.headline || event.name}
            eventDate={event.startDateTime}
          >
            <InvitationRenderer
              event={event}
              brand={event.brand}
              invitation={effectiveInvitation}
              paperMode={paperMode}
              activeOpenerVariant={activeOpenerVariant || resolvedOpenerVariant}
              hideCountdownScratch={true}
              onRegisterClick={() => setShowRegModal(true)}
              onBuyTicketsClick={() => {
                  if (ticketTypes.length > 0) {
                    setSelectedTicketId(ticketTypes[0].id);
                    setShowCheckoutModal(true);
                  }
                }}
              />
            </InvitationOpeningExperience>
          </div>
        )}

        {/* Access CTA Bar for Public Registration & Ticketed Events */}
        {event.accessModel !== "PRIVATE_INVITATION" && (
        <div className="p-6 rounded-2xl bg-[#0C0A0A] border border-[#5A5759]/40 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[#FFFFFF]">
              {event.accessModel === "FREE_REGISTRATION"
                ? locale === "ar"
                  ? "التسجيل مجاني ومتاح الآن"
                  : "Free Registration Open"
                : event.accessModel === "PAID_TICKETS"
                ? locale === "ar"
                  ? "حجز وشراء التذاكر"
                  : "Tickets Available"
                : event.accessModel === "PRIVATE_INVITATION"
                ? locale === "ar"
                  ? "هذه الفعالية بالدعوات الخاصة فقط"
                  : "Private by Invitation Only"
                : locale === "ar"
                ? "خيارات الدخول والتسجيل"
                : "Registration & Tickets"}
            </h3>
            <p className="text-xs text-[#D4D0CD] mt-0.5">
              {event.accessModel === "PRIVATE_INVITATION"
                ? locale === "ar"
                  ? "الدخول مقتصر على حاملي الروابط المخصصة الصادرة من المنظم."
                  : "Admission restricted to guests with verified invitation links."
                : locale === "ar"
                ? "احجز مقعدك الآن واستلم بطاقتك الرقمية فوراً."
                : "Reserve your spot and receive your pass instantly."}
            </p>
          </div>

          <div>
            {event.accessModel === "FREE_REGISTRATION" && (
              <Button variant="primary" onClick={() => setShowRegModal(true)} className="px-6 py-2.5 text-xs font-bold">
                <UserCheck className="w-4 h-4 me-1.5" />
                {locale === "ar" ? "سجّل مجاناً الآن" : "Register Now"}
              </Button>
            )}

            {(event.accessModel === "PAID_TICKETS" || event.accessModel === "MIXED") && (
              <Button
                variant="primary"
                onClick={() => setShowCheckoutModal(true)}
                className="px-6 py-2.5 text-xs font-bold"
              >
                <Ticket className="w-4 h-4 me-1.5" />
                {locale === "ar" ? "شراء التذاكر" : "Get Tickets"}
              </Button>
            )}

            {event.accessModel === "PRIVATE_INVITATION" && (
              <Badge variant="neutral">{locale === "ar" ? "دعوات خاصة فقط" : "Invitation Only"}</Badge>
            )}
          </div>
        </div>
        )}

        {/* Interactive Numbered Seat Map for Theatres, Conferences, Cinemas */}
        <AttendeeSeatPicker
          slug={slug}
          selectedSeatIds={heldSeats.map((s) => s.id)}
          holdToken={holdToken}
          locale={locale}
          onSeatSelect={(seats, token) => {
            setHeldSeats(seats);
            setHoldToken(token);
            if (seats.length > 0) {
              setSelectedQuantity(seats.length);
            }
          }}
          onSeatRelease={() => {
            setHeldSeats([]);
            setHoldToken(null);
          }}
        />

        {/* Event Schedule Timeline */}
        {event.schedules && event.schedules.length > 0 && (
          <Card className="text-start">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#BC9368]" />
                <span>{locale === "ar" ? "برنامج الفعالية" : "Event Schedule"}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-[#5A5759]/20 text-xs">
              {event.schedules.map((s: any, idx: number) => (
                <div key={s.id || idx} className="py-3 flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold text-[#FFFFFF]">{s.title}</h4>
                    {s.description && <p className="text-[#D4D0CD] text-[11px] mt-0.5">{s.description}</p>}
                  </div>
                  <span className="font-mono text-[#BC9368]">{s.time}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Public Video Reel Story Toggle */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setShowVideoStory((s) => !s)}
            className="w-full py-3.5 px-5 rounded-2xl border border-[#BC9368]/45 bg-[#1B1B1B] hover:border-[#BC9368] text-xs sm:text-sm font-bold text-[#D5B490] hover:text-white flex items-center justify-center gap-2 transition cursor-pointer shadow-lg"
          >
            <Film className="w-4 h-4 text-[#BC9368]" />
            <span>
              {showVideoStory
                ? locale === "ar"
                  ? "إخفاء فيديو المناسبة المتحرك"
                  : "Hide Event Video Reel"
                : locale === "ar"
                ? "شاهد وشارك فيديو الفعالية المتحرك"
                : "Watch & Share Animated Event Reel"}
            </span>
          </button>

          {showVideoStory && (
            <VideoReelGenerator
              title={event.name}
              subtitle={event.eventType}
              verse={event.shortDescription || ""}
              venue={event.venueName || ""}
              dateStr={event.startDateTime ? new Date(event.startDateTime).toLocaleDateString(locale === "ar" ? "ar-SA" : "en-US") : ""}
              particleMood={resolveOccasionWorld(event.eventType).particleMood}
              accentColor={brandColor}
              secondaryColor={event.brand?.secondaryColor || "#252322"}
              locale={locale === "en" ? "en" : "ar"}
            />
          )}
        </div>

        {/* Live Wishes & Congratulations Wall */}
        <GuestbookWishesWall
          slug={event.slug || slug}
          locale={locale === "en" ? "en" : "ar"}
        />
      </main>

      {/* MODAL 1: Free Registration Wizard */}
      {showRegModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="bg-[#252322] border border-[#BC9368]/40 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            {regSuccess ? (
              <div className="py-6 text-center space-y-4 text-xs">
                <CheckCircle className="w-12 h-12 text-[#34C759] mx-auto" />
                <h3 className="text-base font-bold text-[#FFFFFF]">
                  {locale === "ar" ? "تم تأكيد تسجيلك بنجاح!" : "Registration Confirmed!"}
                </h3>
                <div className="p-4 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 space-y-1">
                  <span className="text-[#ABA49D] text-[10px] block">
                    {locale === "ar" ? "رقم التصريح الرقمي (Digital Pass):" : "Digital Pass Reference:"}
                  </span>
                  <span className="font-mono text-sm font-bold text-[#BC9368]">{regSuccess.publicReference}</span>
                </div>
                <p className="text-[#D4D0CD]">
                  {locale === "ar" ? "أهلاً بك، تم إدراج اسمك في قائمة حضور الفعالية." : "You have been added to the attendee list."}
                </p>
                <div className="flex flex-col sm:flex-row gap-2 pt-2 justify-center">
                  <Link href={`/tickets/${regSuccess.publicReference}`}>
                    <Button variant="primary" className="w-full sm:w-auto text-xs font-bold">
                      <Ticket className="w-4 h-4 me-1.5" />
                      {locale === "ar" ? "عرض بطاقة الدخول الرقمية (QR)" : "View Digital Pass (QR)"}
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowRegModal(false);
                      setRegSuccess(null);
                    }}
                    className="w-full sm:w-auto text-xs"
                  >
                    {locale === "ar" ? "إغلاق" : "Close"}
                  </Button>
                </div>
              </div>
            ) : (
              <div>
                <h3 className="text-base font-bold text-[#FFFFFF] mb-3">
                  {locale === "ar" ? "التسجيل في الفعالية" : "Register for Event"}
                </h3>
                {regError && (
                  <Alert variant="danger" className="mb-3">
                    {regError}
                  </Alert>
                )}
                {heldSeats.length > 0 && (
                  <div className="p-2.5 rounded-lg bg-[#BC9368]/15 border border-[#BC9368]/30 text-xs mb-3">
                    <span className="text-[#BC9368] font-bold inline-flex items-center gap-1.5 mb-1">
                      <Armchair className="w-3.5 h-3.5" />
                      <span>{locale === "ar" ? "المقاعد المحجوزة في تسجيلك:" : "Reserved seats in registration:"}</span>
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {heldSeats.map((s) => (
                        <span key={s.id} className="px-2 py-0.5 rounded bg-[#1B1B1B] text-[#FFFFFF] text-[11px] font-mono">
                          {s.seatNumber} ({s.sectionNameAr || s.rowLabel})
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <form onSubmit={handleRegisterSubmit} className="space-y-3 text-xs text-start">
                  <div>
                    <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "الاسم الكريم *" : "Name *"}</label>
                    <input
                      type="text"
                      required
                      value={regForm.name}
                      onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                      placeholder={locale === "ar" ? "أحمد" : "Ahmed"}
                      className="w-full bg-[#1B1B1B] border border-[#5A5759]/40 rounded-lg p-2.5 text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                    />
                  </div>

                  <div>
                    <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "البريد الإلكتروني *" : "Email *"}</label>
                    <input
                      type="email"
                      required
                      value={regForm.email}
                      onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                      placeholder="khaled@example.com"
                      className="w-full bg-[#1B1B1B] border border-[#5A5759]/40 rounded-lg p-2.5 text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                    />
                  </div>

                  <div>
                    <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "رقم الجوال" : "Mobile"}</label>
                    <input
                      type="tel"
                      value={regForm.mobile}
                      onChange={(e) => setRegForm({ ...regForm, mobile: e.target.value })}
                      placeholder="+966500000000"
                      className="w-full bg-[#1B1B1B] border border-[#5A5759]/40 rounded-lg p-2.5 text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#5A5759]/30">
                    <Button type="button" variant="secondary" onClick={() => setShowRegModal(false)}>
                      {locale === "ar" ? "إلغاء" : "Cancel"}
                    </Button>
                    <Button type="submit" variant="primary" disabled={isSubmittingReg}>
                      {isSubmittingReg ? (locale === "ar" ? "جارٍ التسجيل..." : "Submitting...") : locale === "ar" ? "تأكيد التسجيل" : "Register"}
                    </Button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL 2: Paid Tickets Checkout & Mock Payment */}
      {showCheckoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="bg-[#252322] border border-[#BC9368]/40 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            {paymentSuccessOrder ? (
              <div className="py-6 text-center space-y-4 text-xs">
                <CheckCircle className="w-12 h-12 text-[#34C759] mx-auto" />
                <h3 className="text-base font-bold text-[#FFFFFF]">
                  {locale === "ar" ? "تم تأكيد الدفع وإصدار التذاكر!" : "Payment Confirmed & E-Tickets Issued!"}
                </h3>
                <div className="p-4 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[#ABA49D]">{locale === "ar" ? "رقم الطلب:" : "Order Reference:"}</span>
                    <span className="font-mono text-[#BC9368] font-bold">{paymentSuccessOrder.publicReference}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#ABA49D]">{locale === "ar" ? "عدد التذاكر الصادرة:" : "Tickets Issued:"}</span>
                    <span className="text-[#FFFFFF] font-bold">{paymentSuccessOrder.tickets?.length || 1}</span>
                  </div>
                </div>

                {paymentSuccessOrder.tickets?.map((t: any, idx: number) => (
                  <div key={idx} className="p-3 rounded-lg bg-[#0C0A0A] border border-[#5A5759]/30 flex justify-between items-center text-start">
                    <div>
                      <span className="font-semibold text-[#FFFFFF] block">{t.holderName}</span>
                      <span className="font-mono text-[10px] text-[#BC9368]">{t.publicReference}</span>
                    </div>
                    <Link href={`/tickets/${t.publicReference}`}>
                      <Button variant="outline" size="sm" className="text-[11px] py-1 px-2.5 h-auto">
                        {locale === "ar" ? "عرض التذكرة" : "View E-Ticket"}
                      </Button>
                    </Link>
                  </div>
                ))}

                <Button
                  variant="primary"
                  onClick={() => {
                    setShowCheckoutModal(false);
                    setCreatedOrder(null);
                    setPaymentSuccessOrder(null);
                  }}
                >
                  {locale === "ar" ? "إغلاق" : "Close"}
                </Button>
              </div>
            ) : createdOrder ? (
              <div className="space-y-4 text-xs text-start">
                <h3 className="text-base font-bold text-[#FFFFFF]">
                  {locale === "ar" ? "سداد قيمة الطلب (Checkout Summary)" : "Complete Order Payment"}
                </h3>

                <div className="p-4 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 space-y-2">
                  <div className="flex justify-between text-[#D4D0CD]">
                    <span>{locale === "ar" ? "التذكرة:" : "Ticket:"}</span>
                    <span className="font-semibold text-[#FFFFFF]">{createdOrder.items?.[0]?.ticketNameSnapshot}</span>
                  </div>
                  <div className="flex justify-between text-[#D4D0CD]">
                    <span>{locale === "ar" ? "الكمية:" : "Quantity:"}</span>
                    <span className="font-semibold text-[#FFFFFF]">{createdOrder.items?.[0]?.quantity}</span>
                  </div>
                  <div className="flex justify-between text-[#D4D0CD]">
                    <span>{locale === "ar" ? "المجموع الفرعي:" : "Subtotal:"}</span>
                    <span>{(createdOrder.subtotalMinor / 100).toFixed(2)} {createdOrder.currency}</span>
                  </div>
                  <div className="flex justify-between text-[#D4D0CD]">
                    <span>{locale === "ar" ? "رسوم خدمة إنفايليكس (5%):" : "Service Fee (5%):"}</span>
                    <span>{(createdOrder.platformFeeMinor / 100).toFixed(2)} {createdOrder.currency}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-[#BC9368] pt-2 border-t border-[#5A5759]/30">
                    <span>{locale === "ar" ? "الإجمالي النهائي:" : "Total Amount:"}</span>
                    <span>{(createdOrder.totalMinor / 100).toFixed(2)} {createdOrder.currency}</span>
                  </div>
                </div>

                {paymentError && (
                  <Alert variant="danger" title={locale === "ar" ? "فشل عملية الدفع" : "Payment Declined"}>
                    {paymentError}
                  </Alert>
                )}

                <div className="space-y-2 pt-2">
                  {isProdRuntime ? (
                    <Button
                      variant="primary"
                      disabled={isPaying}
                      onClick={handleMoyasarTicketPay}
                      className="w-full py-3 font-bold"
                    >
                      {isPaying
                        ? locale === "ar"
                          ? "جارٍ التحويل إلى بوابة الدفع الآمنة..."
                          : "Redirecting to Moyasar..."
                        : locale === "ar"
                        ? "الدفع الآمن عبر مُيسّر (مدى / Apple Pay / Visa)"
                        : "Pay Securely via Moyasar"}
                    </Button>
                  ) : (
                    <>
                      <Button
                        variant="primary"
                        disabled={isPaying}
                        onClick={() => handlePayOrder(false)}
                        className="w-full py-3 font-bold"
                      >
                        {isPaying ? (locale === "ar" ? "جارٍ تأكيد الدفع والتحقق..." : "Processing...") : locale === "ar" ? "سداد ناجح (Mock Payment Success)" : "Pay Now (Mock Success)"}
                      </Button>

                      <Button
                        variant="secondary"
                        disabled={isPaying}
                        onClick={() => handlePayOrder(true)}
                        className="w-full text-xs text-[#FF3B30] border-[#FF3B30]/30 hover:border-[#FF3B30]"
                      >
                        {locale === "ar" ? "محاكاة فشل الدفع (Simulate Card Failure)" : "Simulate Payment Failure"}
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-xs text-start">
                <h3 className="text-base font-bold text-[#FFFFFF]">
                  {locale === "ar" ? "اختيار التذاكر والحجز" : "Select Tickets & Checkout"}
                </h3>

                {checkoutError && (
                  <Alert variant="danger">
                    {checkoutError}
                  </Alert>
                )}

                <form onSubmit={handleCreateOrder} className="space-y-3">
                  <div>
                    <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "فئة التذكرة *" : "Ticket Tier *"}</label>
                    <select
                      value={selectedTicketId || ""}
                      onChange={(e) => setSelectedTicketId(e.target.value)}
                      className="w-full bg-[#1B1B1B] border border-[#5A5759]/40 rounded-lg p-2.5 text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                    >
                      {ticketTypes.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} — {(t.priceMinor / 100).toFixed(2)} {t.currency}
                        </option>
                      ))}
                    </select>
                  </div>

                  {heldSeats.length > 0 && (
                    <div className="p-2.5 rounded-lg bg-[#BC9368]/15 border border-[#BC9368]/30 text-xs">
                      <span className="text-[#BC9368] font-bold inline-flex items-center gap-1.5 mb-1">
                        <Armchair className="w-3.5 h-3.5" />
                        <span>{locale === "ar" ? "المقاعد المحجوزة في طلبك:" : "Reserved seats in order:"}</span>
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {heldSeats.map((s) => (
                          <span key={s.id} className="px-2 py-0.5 rounded bg-[#1B1B1B] text-[#FFFFFF] text-[11px] font-mono">
                            {s.seatNumber}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "العدد المطلوب *" : "Quantity *"}</label>
                    <input
                      type="number"
                      min="1"
                      max={selectedTicket?.maxPerOrder || 10}
                      value={selectedQuantity}
                      onChange={(e) => setSelectedQuantity(Number(e.target.value))}
                      className="w-full bg-[#1B1B1B] border border-[#5A5759]/40 rounded-lg p-2 text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                    />
                  </div>

                  <div className="pt-2 border-t border-[#5A5759]/20 space-y-2">
                    <div>
                      <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "اسم المشتري *" : "Buyer Name *"}</label>
                      <input
                        type="text"
                        required
                        value={checkoutBuyer.name}
                        onChange={(e) => setCheckoutBuyer({ ...checkoutBuyer, name: e.target.value })}
                        placeholder={locale === "ar" ? "أحمد" : "Ahmed"}
                        className="w-full bg-[#1B1B1B] border border-[#5A5759]/40 rounded-lg p-2.5 text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                      />
                    </div>

                    <div>
                      <label className="block text-[#D4D0CD] mb-1">{locale === "ar" ? "البريد الإلكتروني *" : "Buyer Email *"}</label>
                      <input
                        type="email"
                        required
                        value={checkoutBuyer.email}
                        onChange={(e) => setCheckoutBuyer({ ...checkoutBuyer, email: e.target.value })}
                        placeholder="buyer@example.com"
                        className="w-full bg-[#1B1B1B] border border-[#5A5759]/40 rounded-lg p-2.5 text-[#FFFFFF] focus:outline-none focus:border-[#BC9368]"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-3 border-t border-[#5A5759]/30">
                    <Button type="button" variant="secondary" onClick={() => setShowCheckoutModal(false)}>
                      {locale === "ar" ? "إلغاء" : "Cancel"}
                    </Button>
                    <Button type="submit" variant="primary" disabled={isCreatingOrder}>
                      {isCreatingOrder ? (locale === "ar" ? "جارٍ حجز التذاكر..." : "Reserving...") : locale === "ar" ? "حجز ومتابعة الدفع" : "Reserve & Pay"}
                    </Button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
      </BotanicalBloomStage>
    </div>
  );
}
