"use client";

import React, { useState } from "react";
import { useDirection } from "@/providers/DirectionProvider";
import { Calendar, Download, ExternalLink, Check } from "lucide-react";

export interface AddToCalendarProps {
  title: string;
  description?: string;
  location?: string;
  startDateTime: string | Date;
  endDateTime?: string | Date | null;
  className?: string;
  primaryColor?: string;
}

export function AddToCalendar({
  title,
  description,
  location,
  startDateTime,
  endDateTime,
  className = "",
  primaryColor = "#BC9368",
}: AddToCalendarProps) {
  const { locale } = useDirection();
  const [downloaded, setDownloaded] = useState(false);

  const startDate = new Date(startDateTime);
  const isValidDate = !isNaN(startDate.getTime());

  // Default end date: 3 hours after start if not provided
  const endDate = endDateTime && !isNaN(new Date(endDateTime).getTime())
    ? new Date(endDateTime)
    : new Date(startDate.getTime() + 3 * 60 * 60 * 1000);

  const formatUtc = (date: Date) => {
    return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  };

  const googleCalendarUrl = isValidDate
    ? `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
        title
      )}&dates=${formatUtc(startDate)}/${formatUtc(endDate)}&details=${encodeURIComponent(
        description || title
      )}&location=${encodeURIComponent(location || "")}`
    : "#";

  const handleDownloadIcs = () => {
    if (!isValidDate) return;

    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//INVAILIX//Event Calendar//AR",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `SUMMARY:${title}`,
      `DESCRIPTION:${(description || title).replace(/\n/g, "\\n")}`,
      location ? `LOCATION:${location}` : "",
      `DTSTART:${formatUtc(startDate)}`,
      `DTEND:${formatUtc(endDate)}`,
      `DTSTAMP:${formatUtc(new Date())}`,
      `UID:invailix-${startDate.getTime()}-${Math.random().toString(36).substring(2, 9)}@invailix.com`,
      "STATUS:CONFIRMED",
      "END:VEVENT",
      "END:VCALENDAR",
    ]
      .filter(Boolean)
      .join("\r\n");

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${title.replace(/\s+/g, "_")}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 3000);
  };

  if (!isValidDate) return null;

  return (
    <div className={`flex flex-wrap items-center justify-center gap-2 ${className}`}>
      {/* Google Calendar Web Link */}
      <a
        href={googleCalendarUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#1B1B1B] border border-[#5A5759]/40 hover:border-[#BC9368] text-[#D4D0CD] hover:text-white transition-all shadow-sm"
      >
        <Calendar className="w-3.5 h-3.5" style={{ color: primaryColor }} />
        <span>{locale === "ar" ? "تقويم Google" : "Google Calendar"}</span>
        <ExternalLink className="w-3 h-3 opacity-60" />
      </a>

      {/* Apple / Outlook / Generic iCal file download */}
      <button
        type="button"
        onClick={handleDownloadIcs}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#1B1B1B] border border-[#5A5759]/40 hover:border-[#BC9368] text-[#D4D0CD] hover:text-white transition-all shadow-sm cursor-pointer"
      >
        {downloaded ? (
          <>
            <Check className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-emerald-300">
              {locale === "ar" ? "تم التحميل!" : "Downloaded!"}
            </span>
          </>
        ) : (
          <>
            <Download className="w-3.5 h-3.5" style={{ color: primaryColor }} />
            <span>{locale === "ar" ? "تقويم Apple / ملف iCal" : "Apple / iCal File"}</span>
          </>
        )}
      </button>
    </div>
  );
}
