"use client";

import React from "react";
import { useDirection } from "@/providers/DirectionProvider";
import { Button, Badge } from "@sharrifna/ui";
import {
  Calendar,
  Clock,
  MapPin,
  Sparkles,
} from "lucide-react";
import { BrandLogo } from "./brand/BrandLogo";

export interface InvitationRendererProps {
  event: {
    id: string;
    name: string;
    slug: string;
    eventType: string;
    accessModel: string;
    startDateTime: string | Date;
    endDateTime?: string | Date | null;
    venueName?: string | null;
    venueAddress?: string | null;
    capacity?: number | null;
    schedules?: Array<{
      id?: string;
      title: string;
      startTime: string;
      endTime?: string;
      description?: string;
    }>;
  };
  brand?: {
    primaryColor?: string | null;
    secondaryColor?: string | null;
    accentColor?: string | null;
    backgroundColor?: string | null;
    textColor?: string | null;
    headingFont?: string | null;
    bodyFont?: string | null;
    backgroundImageUrl?: string | null;
    borderRadiusPreset?: string | null;
    visualStyle?: string | null;
  } | null;
  invitation?: {
    headline?: string | null;
    subheadline?: string | null;
    body?: string | null;
    template?: {
      name: string;
      category: string;
      layoutSchema?: any;
      styleSchema?: any;
    } | null;
  } | null;
  guest?: {
    id: string;
    name: string;
    rsvpStatus: string;
    companionsConfirmed?: number;
    companionNames?: string[];
  } | null;
  onRsvpClick?: () => void;
  onRegisterClick?: () => void;
  onBuyTicketsClick?: () => void;
  previewMode?: boolean;
}

export function InvitationRenderer({
  event,
  brand,
  invitation,
  guest,
  onRsvpClick,
  onRegisterClick,
  onBuyTicketsClick,
  previewMode = false,
}: InvitationRendererProps) {
  const { locale } = useDirection();

  const primary = brand?.primaryColor || "#BC9368";
  const secondary = brand?.secondaryColor || "#252322";
  const accent = brand?.accentColor || "#D5B490";
  const bg = brand?.backgroundColor || "#1B1B1B";
  const text = brand?.textColor || "#FFFFFF";
  const radius = brand?.borderRadiusPreset || "rounded-2xl";

  const eventDate = new Date(event.startDateTime);
  const formattedDate = !isNaN(eventDate.getTime())
    ? eventDate.toLocaleDateString(locale === "ar" ? "ar-SA" : "en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";
  const formattedTime = !isNaN(eventDate.getTime())
    ? eventDate.toLocaleTimeString(locale === "ar" ? "ar-SA" : "en-US", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <div
      className="min-h-[600px] w-full flex flex-col items-center justify-start p-4 sm:p-8 transition-colors duration-300"
      style={{
        backgroundColor: bg,
        color: text,
      }}
    >
      <div className="max-w-3xl w-full space-y-8 text-center">
        <div className="flex flex-col items-center justify-center space-y-2 pt-4">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center border-2 shadow-lg backdrop-blur-md p-2.5"
            style={{
              borderColor: primary,
              backgroundColor: secondary,
            }}
          >
            <BrandLogo variant="icon" width={32} height={42} />
          </div>
          <span
            className="text-xs uppercase tracking-widest font-semibold px-3 py-1 rounded-full border"
            style={{
              borderColor: primary,
              color: accent,
              backgroundColor: secondary,
            }}
          >
            {invitation?.template?.category || "SHARRIFNA LUXURY"}
          </span>
        </div>

        {guest && (
          <div
            className="p-4 rounded-xl border max-w-lg mx-auto"
            style={{
              backgroundColor: secondary,
              borderColor: primary,
            }}
          >
            <p className="text-xs text-[#D4D0CD]">
              {locale === "ar" ? "دعوة خاصة موجهة إلى" : "Personal Invitation For"}
            </p>
            <h3 className="text-xl font-bold mt-1" style={{ color: primary }}>
              {guest.name}
            </h3>
            {guest.rsvpStatus && guest.rsvpStatus !== "PENDING" && (
              <Badge
                variant={guest.rsvpStatus === "CONFIRMED" ? "success" : "danger"}
                className="mt-2 text-xs"
              >
                {guest.rsvpStatus === "CONFIRMED"
                  ? locale === "ar"
                    ? "تم تأكيد الحضور"
                    : "RSVP Confirmed"
                  : locale === "ar"
                  ? "تم الاعتذار عن الحضور"
                  : "RSVP Declined"}
              </Badge>
            )}
          </div>
        )}

        <div className="space-y-4 px-2">
          <h1
            className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight"
            style={{ color: text }}
          >
            {invitation?.headline || event.name}
          </h1>

          {invitation?.subheadline && (
            <h2
              className="text-lg sm:text-xl font-medium tracking-wide"
              style={{ color: accent }}
            >
              {invitation.subheadline}
            </h2>
          )}

          <div className="w-24 h-0.5 mx-auto rounded-full" style={{ backgroundColor: primary }} />

          <p className="text-sm sm:text-base leading-relaxed max-w-2xl mx-auto whitespace-pre-line text-[#D4D0CD]">
            {invitation?.body ||
              (locale === "ar"
                ? "يشرفنا ويسعدنا دعوتكم لحضور هذه المناسبة الاستثنائية ومشاركتنا أبهى اللحظات."
                : "We are deeply honored to invite you to celebrate this distinguished occasion with us.")}
          </p>
        </div>

        <div
          className={"p-6 sm:p-8 border shadow-2xl backdrop-blur-md text-start " + radius}
          style={{
            backgroundColor: secondary,
            borderColor: primary,
          }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="flex items-start gap-4">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                style={{ borderColor: primary, color: primary }}
              >
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs text-[#D4D0CD] block">
                  {locale === "ar" ? "التاريخ واليوم" : "Date & Day"}
                </span>
                <span className="text-sm font-semibold text-white block mt-0.5">
                  {formattedDate}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                style={{ borderColor: primary, color: primary }}
              >
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs text-[#D4D0CD] block">
                  {locale === "ar" ? "الوقت والجدول" : "Time"}
                </span>
                <span className="text-sm font-semibold text-white block mt-0.5">
                  {formattedTime}
                </span>
              </div>
            </div>

            {event.venueName && (
              <div className="flex items-start gap-4 sm:col-span-2 border-t border-[#5A5759]/30 pt-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                  style={{ borderColor: primary, color: primary }}
                >
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-[#D4D0CD] block">
                    {locale === "ar" ? "الموقع والقاعة" : "Venue & Location"}
                  </span>
                  <span className="text-sm font-semibold text-white block mt-0.5">
                    {event.venueName}
                  </span>
                  {event.venueAddress && (
                    <span className="text-xs text-[#D4D0CD] block mt-0.5">
                      {event.venueAddress}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {event.schedules && event.schedules.length > 0 && (
          <div
            className={"p-6 border text-start space-y-4 " + radius}
            style={{
              backgroundColor: secondary,
              borderColor: primary,
            }}
          >
            <h4 className="text-sm font-bold uppercase tracking-wider text-center" style={{ color: primary }}>
              {locale === "ar" ? "برنامج الحفل والفقرات" : "Program Agenda"}
            </h4>
            <div className="space-y-3">
              {event.schedules.map((s, idx) => (
                <div
                  key={s.id || idx}
                  className="flex items-center justify-between p-3 rounded-lg bg-[#1B1B1B]/60 border border-[#5A5759]/20 text-xs"
                >
                  <div className="font-semibold text-white">{s.title}</div>
                  <div className="text-[#BC9368] font-mono">{s.startTime}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!previewMode && (
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            {event.accessModel === "PRIVATE_INVITATION" && onRsvpClick && (
              <Button
                onClick={onRsvpClick}
                className="w-full sm:w-auto px-8 py-3 text-sm font-bold shadow-xl transition-transform hover:scale-105"
                style={{
                  backgroundColor: primary,
                  color: "#0C0A0A",
                }}
              >
                {locale === "ar" ? "تأكيد الحضور (RSVP)" : "Respond to Invitation (RSVP)"}
              </Button>
            )}

            {event.accessModel === "FREE_REGISTRATION" && onRegisterClick && (
              <Button
                onClick={onRegisterClick}
                className="w-full sm:w-auto px-8 py-3 text-sm font-bold shadow-xl transition-transform hover:scale-105"
                style={{
                  backgroundColor: primary,
                  color: "#0C0A0A",
                }}
              >
                {locale === "ar" ? "تسجيل الحضور مجاناً" : "Free Registration"}
              </Button>
            )}

            {event.accessModel === "PAID_TICKETS" && onBuyTicketsClick && (
              <Button
                onClick={onBuyTicketsClick}
                className="w-full sm:w-auto px-8 py-3 text-sm font-bold shadow-xl transition-transform hover:scale-105"
                style={{
                  backgroundColor: primary,
                  color: "#0C0A0A",
                }}
              >
                {locale === "ar" ? "شراء التذاكر" : "Book Tickets"}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}