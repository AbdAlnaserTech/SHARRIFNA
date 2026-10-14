"use client";

import React, { useState } from "react";
import { useDirection } from "@/providers/DirectionProvider";

export const FeatureStrip: React.FC = () => {
  const { locale } = useDirection();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const features = [
    {
      id: "ai",
      titleAr: "تصميم بالذكاء الاصطناعي",
      titleEn: "AI Creative Invitation Design",
      descAr: "دعوات فريدة في دقائق",
      descEn: "Bespoke copy and layouts in minutes",
      // Custom Luxury Line Icon: Multi-star / sparkle
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-7 h-7 sm:w-8 sm:h-8 transition-transform duration-300 group-hover:scale-110"
        >
          {/* Main 4-point star */}
          <path
            d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
            className="text-[#BC9368] group-hover:text-[#D5B490] transition-colors ai-star-pulse"
          />
          {/* Top-right small star */}
          <path
            d="M19 4L19.8 6.2L22 7L19.8 7.8L19 10L18.2 7.8L16 7L18.2 6.2L19 4Z"
            className="text-[#D5B490]/70 group-hover:text-[#FFFFFF] transition-colors"
          />
          {/* Bottom-left small star */}
          <path
            d="M5 16L5.8 17.8L8 18.5L5.8 19.2L5 21L4.2 19.2L2 18.5L4.2 17.8L5 16Z"
            className="text-[#977351] group-hover:text-[#D5B490] transition-colors"
          />
        </svg>
      ),
    },
    {
      id: "guests",
      titleAr: "إدارة الضيوف",
      titleEn: "Smart Guest Management",
      descAr: "تأكيد الحضور بسهولة",
      descEn: "Frictionless RSVP tracking",
      // Custom Luxury Line Icon: Central user surrounded by connected guest nodes
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-7 h-7 sm:w-8 sm:h-8 transition-transform duration-300 group-hover:scale-110"
        >
          <circle cx="12" cy="7" r="3" className="text-[#BC9368] group-hover:text-[#D5B490] transition-colors" />
          <path
            d="M6 19C6 15.6863 8.68629 13 12 13C15.3137 13 18 15.6863 18 19"
            className="text-[#BC9368] group-hover:text-[#D5B490] transition-colors"
          />
          {/* Left satellite node */}
          <circle cx="4" cy="11" r="1.5" className="text-[#D5B490]/70 group-hover:text-[#FFFFFF] transition-colors guest-node-ping" />
          {/* Right satellite node */}
          <circle cx="20" cy="11" r="1.5" className="text-[#D5B490]/70 group-hover:text-[#FFFFFF] transition-colors guest-node-ping" />
          {/* Connection arcs */}
          <path d="M4 14C3.5 15.5 3 17 3 19" strokeDasharray="1.5 2" className="text-[#977351]" />
          <path d="M20 14C20.5 15.5 21 17 21 19" strokeDasharray="1.5 2" className="text-[#977351]" />
        </svg>
      ),
    },
    {
      id: "qr",
      titleAr: "تجربة رقمية متكاملة",
      titleEn: "Integrated Digital Journey",
      descAr: "QR Check-in وتذاكر إلكترونية",
      descEn: "Fast gate check-in and passes",
      // Custom Luxury Line Icon: QR Code Scanner frame
      icon: (
        <div className="relative">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-7 h-7 sm:w-8 sm:h-8 transition-transform duration-300 group-hover:scale-110 text-[#BC9368] group-hover:text-[#D5B490]"
          >
            {/* Top-left corner */}
            <path d="M3 8V5C3 3.89543 3.89543 3 5 3H8" />
            <rect x="5.5" y="5.5" width="3" height="3" fill="currentColor" stroke="none" />
            {/* Top-right corner */}
            <path d="M16 3H19C20.1046 3 21 3.89543 21 5V8" />
            <rect x="15.5" y="5.5" width="3" height="3" fill="currentColor" stroke="none" />
            {/* Bottom-left corner */}
            <path d="M8 21H5C3.89543 21 3 20.1046 3 19V16" />
            <rect x="5.5" y="15.5" width="3" height="3" fill="currentColor" stroke="none" />
            {/* Bottom-right corner & inner matrix */}
            <path d="M21 16V19C21 20.1046 20.1046 21 19 21H16" />
            <path d="M12 9V15M9 12H15" strokeWidth="1.5" />
          </svg>
          {/* Subtle scanning laser sweep on hover */}
          <div className="absolute inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#D5B490] to-transparent opacity-0 group-hover:opacity-100 scan-line-hover" />
        </div>
      ),
    },
    {
      id: "analytics",
      titleAr: "تقارير وتحليلات",
      titleEn: "Executive Telemetry & Reports",
      descAr: "معلومات لحظة بلحظة",
      descEn: "Live real-time operational metrics",
      // Custom Luxury Line Icon: Ascending elegant financial/telemetry bars
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-7 h-7 sm:w-8 sm:h-8 transition-transform duration-300 group-hover:scale-110"
        >
          <path d="M3 20H21" className="text-[#977351]" />
          {/* Bar 1 */}
          <path
            d="M6 20V15"
            strokeWidth="2.2"
            className="text-[#BC9368] transition-all duration-300 group-hover:stroke-[#D5B490] analytics-bar-rise analytics-bar-rise-1"
          />
          {/* Bar 2 */}
          <path
            d="M11 20V11"
            strokeWidth="2.2"
            className="text-[#BC9368] transition-all duration-300 group-hover:stroke-[#D5B490] analytics-bar-rise analytics-bar-rise-2"
          />
          {/* Bar 3 */}
          <path
            d="M16 20V7"
            strokeWidth="2.2"
            className="text-[#D5B490] transition-all duration-300 group-hover:stroke-[#FFFFFF] analytics-bar-rise analytics-bar-rise-3"
          />
          {/* Growth vector curve */}
          <path
            d="M5 13L11 8L16 4L21 2"
            strokeWidth="1.4"
            className="text-[#D5B490]/70 group-hover:text-[#FFFFFF] transition-colors"
          />
        </svg>
      ),
    },
  ];

  return (
    <section className="relative z-20 w-full bg-[#0C0A0A]/85 backdrop-blur-md border-y border-[#BC9368]/20 shadow-[0_12px_40px_rgba(0,0,0,0.85)] feature-strip-reveal">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-[#5A5759]/25" dir="ltr">
          {features.map((f, idx) => (
            <div
              key={f.id}
              dir="rtl"
              tabIndex={0}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => setHoveredIdx(null)}
              className={`group flex items-center gap-4 px-4 sm:px-6 py-2 transition-all duration-300 rounded-xl cursor-default outline-none focus-visible:ring-1 focus-visible:ring-[#BC9368]/50 ${
                hoveredIdx === idx ? "bg-[#252322]/40" : ""
              }`}
            >
              {/* Icon Container with subtle gold ambient reflection */}
              <div className="flex-shrink-0 w-13 h-13 rounded-2xl bg-[#1B1B1B]/80 border border-[#BC9368]/30 group-hover:border-[#D5B490] group-hover:shadow-[0_0_20px_rgba(188,147,104,0.35)] flex items-center justify-center transition-all duration-300 p-2.5">
                {f.icon}
              </div>

              {/* Text Block */}
              <div className="text-start">
                <h3 className="text-sm sm:text-base font-bold text-[#FFFFFF] group-hover:text-[#D5B490] transition-colors font-arabic leading-snug">
                  {locale === "ar" ? f.titleAr : f.titleEn}
                </h3>
                <p className="text-xs text-[#D4D0CD]/80 group-hover:text-[#D4D0CD] transition-colors font-sans mt-0.5">
                  {locale === "ar" ? f.descAr : f.descEn}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
