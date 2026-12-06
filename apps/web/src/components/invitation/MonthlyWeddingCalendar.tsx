"use client";

import React, { useMemo } from "react";
import { Heart } from "lucide-react";

export interface MonthlyWeddingCalendarProps {
  eventDate: string | Date;
  locale?: "ar" | "en";
  variant?: "ivory" | "dark";
  accentColor?: string;
}

const ARABIC_MONTHS = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];

const ENGLISH_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

// Sunday-first columns matching Arabic regional wedding calendars (ح ن ث ر خ ج س)
const ARABIC_WEEKDAYS = ["ح", "ن", "ث", "ر", "خ", "ج", "س"];
const ENGLISH_WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

/**
 * Renders a localized monthly wedding calendar grid with the event day circled
 * in a delicate golden ring + heart ornament (inspired by luxury digital suites).
 */
export function MonthlyWeddingCalendar({
  eventDate,
  locale = "ar",
  variant = "ivory",
  accentColor = "#BC9368",
}: MonthlyWeddingCalendarProps) {
  const isAr = locale === "ar";
  const isIvory = variant === "ivory";

  const { monthLabel, yearNumber, targetDay, cells } = useMemo(() => {
    const parsed = new Date(eventDate);
    const d = Number.isNaN(parsed.getTime()) ? new Date("2026-11-28T20:00:00Z") : parsed;

    const year = d.getUTCFullYear();
    const monthIdx = d.getUTCMonth();
    const dayOfMonth = d.getUTCDate();

    const firstWeekday = new Date(Date.UTC(year, monthIdx, 1)).getUTCDay();
    const totalDays = new Date(Date.UTC(year, monthIdx + 1, 0)).getUTCDate();

    const grid: Array<number | null> = [];
    for (let i = 0; i < firstWeekday; i++) {
      grid.push(null);
    }
    for (let day = 1; day <= totalDays; day++) {
      grid.push(day);
    }
    while (grid.length % 7 !== 0) {
      grid.push(null);
    }

    return {
      monthLabel: isAr ? ARABIC_MONTHS[monthIdx] : ENGLISH_MONTHS[monthIdx],
      yearNumber: year,
      targetDay: dayOfMonth,
      cells: grid,
    };
  }, [eventDate, isAr]);

  const weekdays = isAr ? ARABIC_WEEKDAYS : ENGLISH_WEEKDAYS;

  return (
    <div
      className={`w-full max-w-full overflow-hidden rounded-2xl p-4 sm:p-5 border transition-colors ${
        isIvory
          ? "bg-[#FAF6EE] border-[#D8C7AE]/85 text-[#3B2E22] shadow-sm"
          : "bg-[#16120F] border-[#BC9368]/40 text-[#F4EFE6] shadow-md"
      }`}
      data-testid="monthly-wedding-calendar"
    >
      <div className="text-center mb-3 space-y-2">
        <div
          className={`text-base font-bold font-amiri tracking-wide tabular-nums ${
            isIvory ? "text-[#5C4630]" : "text-[#D5B490]"
          }`}
        >
          {monthLabel} {yearNumber}
        </div>
        {/* Calligraphic Amiri Gold Hairline Divider */}
        <div className="flex items-center justify-center gap-2" aria-hidden="true">
          <span
            className="w-12 h-px"
            style={{ background: `linear-gradient(90deg, transparent, ${accentColor}88)` }}
          />
          <span
            className="w-1.5 h-1.5 rotate-45 border"
            style={{ borderColor: accentColor, backgroundColor: isIvory ? "#FAF6EE" : "#16120F" }}
          />
          <span
            className="w-12 h-px"
            style={{ background: `linear-gradient(90deg, ${accentColor}88, transparent)` }}
          />
        </div>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 gap-1 mb-2 text-center">
        {weekdays.map((wd) => (
          <div
            key={wd}
            className={`text-[10px] font-bold py-1 ${
              isIvory ? "text-[#8A745E]" : "text-[#ABA49D]"
            }`}
          >
            {wd}
          </div>
        ))}
      </div>

      {/* Calendar Days Grid */}
      <div className="grid grid-cols-7 gap-y-1.5 gap-x-1 text-center items-center tabular-nums">
        {cells.map((day, idx) => {
          if (day === null) {
            return <div key={`empty-${idx}`} className="h-8" />;
          }

          const isTarget = day === targetDay;
          return (
            <div key={`day-${day}`} className="h-8 flex items-center justify-center relative">
              {isTarget ? (
                <div
                  className="relative w-8 h-8 rounded-full flex items-center justify-center font-extrabold text-xs shadow-sm motion-safe:animate-pulse tabular-nums"
                  style={{
                    backgroundColor: accentColor,
                    color: "#FFFFFF",
                    boxShadow: `0 0 0 3px ${accentColor}33, 0 0 14px ${accentColor}55`,
                  }}
                  aria-label={isAr ? `يوم الزفاف ${day}` : `Wedding day ${day}`}
                >
                  <span>{day}</span>
                  <Heart
                    className="w-3 h-3 fill-[#B91C1C] text-[#B91C1C] absolute -top-1.5 -right-1 drop-shadow-sm"
                  />
                </div>
              ) : (
                <span
                  className={`text-[11px] font-medium font-mono tabular-nums ${
                    isIvory ? "text-[#6D5B4B]" : "text-[#D4D0CD]/85"
                  }`}
                >
                  {day}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
