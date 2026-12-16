"use client";

import React from "react";
import { MapPin, Navigation, ExternalLink } from "lucide-react";

export interface VenueRouteMapCardProps {
  venueName: string;
  cityName?: string;
  locale?: "ar" | "en";
  variant?: "ivory" | "dark";
  accentColor?: string;
}

/**
 * Interactive route & location preview card with direct Google Maps navigation link,
 * inspired by tactile luxury wedding stationery map blocks.
 */
export function VenueRouteMapCard({
  venueName,
  cityName = "",
  locale = "ar",
  variant = "ivory",
  accentColor = "#BC9368",
}: VenueRouteMapCardProps) {
  const isAr = locale === "ar";
  const isIvory = variant === "ivory";
  const mapsQuery = encodeURIComponent(cityName ? `${venueName} ${cityName}` : venueName);
  const mapsHref = `https://maps.google.com/?q=${mapsQuery}`;

  return (
    <div
      className={`rounded-2xl p-4 sm:p-5 border space-y-3.5 transition-colors ${
        isIvory
          ? "bg-[#FAF6EE] border-[#D8C7AE]/80 text-[#3B2E22] shadow-sm"
          : "bg-[#141520] border-[#5A5759]/35 text-[#F4EFE6] shadow-md"
      }`}
      data-testid="venue-route-map-card"
    >
      <div className="text-center space-y-1">
        <div
          className={`text-[10px] font-bold uppercase tracking-[0.2em] ${
            isIvory ? "text-[#9A8570]" : "text-[#BC9368]"
          }`}
        >
          {isAr ? "الموقع" : "Location"}
        </div>
        <h4
          className={`text-lg font-extrabold font-arabic ${
            isIvory ? "text-[#3B2E22]" : "text-[#FFFFFF]"
          }`}
        >
          {isAr ? "الطريق إلينا" : "Finding Your Way"}
        </h4>
        <p
          className={`text-xs font-arabic ${
            isIvory ? "text-[#6D5B4B]" : "text-[#D4D0CD]"
          }`}
        >
          {venueName}
          {cityName ? ` · ${cityName}` : ""}
        </p>
      </div>

      {/* Stylized Mini Route Illustration Card */}
      <div
        className={`relative h-36 rounded-xl overflow-hidden border ${
          isIvory
            ? "bg-[#EFE7D8] border-[#D8C7AE]"
            : "bg-[#0D1119] border-[#262C3D]"
        }`}
      >
        {/* Subtle decorative city street grid lines */}
        <svg
          className="absolute inset-0 w-full h-full opacity-55 pointer-events-none"
          viewBox="0 0 360 150"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 35 Q 90 25, 180 55 T 360 40"
            fill="none"
            stroke={isIvory ? "#FFFFFF" : "#1E293B"}
            strokeWidth="8"
          />
          <path
            d="M0 105 Q 110 120, 210 88 T 360 112"
            fill="none"
            stroke={isIvory ? "#FFFFFF" : "#1E293B"}
            strokeWidth="6"
          />
          <path
            d="M65 0 C 85 50, 95 95, 80 150"
            fill="none"
            stroke={isIvory ? "#F8F3EA" : "#172030"}
            strokeWidth="6"
          />
          <path
            d="M255 0 C 245 55, 230 95, 250 150"
            fill="none"
            stroke={isIvory ? "#F8F3EA" : "#172030"}
            strokeWidth="5"
          />
          {/* Dotted golden route guide curve leading to venue */}
          <path
            d="M42 122 C 95 102, 130 90, 180 72"
            fill="none"
            stroke={accentColor}
            strokeWidth="2.5"
            strokeDasharray="5 4"
          />
        </svg>

        {/* Venue Map Marker Pin */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <div className="relative flex items-center justify-center">
            <span
              className="absolute w-11 h-11 rounded-full animate-ping opacity-35"
              style={{ backgroundColor: accentColor }}
            />
            <div
              className="relative w-9 h-9 rounded-full flex items-center justify-center shadow-lg border-2 border-white"
              style={{ backgroundColor: accentColor }}
            >
              <MapPin className="w-4 h-4 text-white" />
            </div>
          </div>
          <span
            className={`mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold shadow-sm border ${
              isIvory
                ? "bg-white/95 text-[#3B2E22] border-[#D8C7AE]"
                : "bg-[#141520]/95 text-[#F4EFE6] border-[#BC9368]/40"
            }`}
          >
            {venueName}
          </span>
        </div>

        {/* Floating Navigation Chip */}
        <div
          className={`absolute bottom-2 right-2 px-2 py-0.5 rounded-md text-[9px] font-semibold flex items-center gap-1 ${
            isIvory
              ? "bg-white/90 text-[#6D5B4B] border border-[#D8C7AE]"
              : "bg-black/75 text-[#D5B490] border border-[#BC9368]/30"
          }`}
        >
          <Navigation className="w-2.5 h-2.5" style={{ color: accentColor }} />
          <span>{isAr ? "موقع الحفل المؤكد" : "Verified Venue Pin"}</span>
        </div>
      </div>

      {/* Open in Google Maps CTA */}
      <a
        href={mapsHref}
        target="_blank"
        rel="noopener noreferrer"
        className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all border ${
          isIvory
            ? "bg-white hover:bg-[#F3ECE0] text-[#4A3825] border-[#C9B395] shadow-sm"
            : "bg-[#1B1F30] hover:bg-[#24293E] text-[#D5B490] border-[#BC9368]/40"
        }`}
      >
        <MapPin className="w-3.5 h-3.5" style={{ color: accentColor }} />
        <span>{isAr ? "افتحوا في خرائط Google" : "Open in Google Maps"}</span>
        <ExternalLink className="w-3 h-3 opacity-75" />
      </a>
    </div>
  );
}
