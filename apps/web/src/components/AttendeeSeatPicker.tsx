"use client";

import React, { useState, useEffect, useRef } from "react";
import { Accessibility, AlertTriangle, Armchair, DoorOpen } from "lucide-react";
import {
  type VenueMapDetails,
  type VenueSectionItem,
  type VenueSeatItem,
  type SeatCategory,
  type SeatStatus,
  SEAT_CATEGORY_LABELS,
  SEAT_STATUS_LABELS,
} from "@sharrifna/shared";

interface AttendeeSeatPickerProps {
  slug: string;
  maxSelection?: number;
  selectedSeatIds: string[];
  holdToken?: string | null;
  onSeatSelect: (seats: Array<{ id: string; seatNumber: string; category: SeatCategory; sectionName: string }>, token: string) => void;
  onSeatRelease?: () => void;
  locale?: "ar" | "en";
}

export function AttendeeSeatPicker({
  slug,
  maxSelection = 4,
  selectedSeatIds,
  holdToken: initialHoldToken = null,
  onSeatSelect,
  onSeatRelease,
  locale = "ar",
}: AttendeeSeatPickerProps) {
  const [venueMap, setVenueMap] = useState<VenueMapDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [holdToken, setHoldToken] = useState<string | null>(initialHoldToken);
  const [holdExpiresAt, setHoldExpiresAt] = useState<Date | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [isHolding, setIsHolding] = useState(false);
  const [selectedSeats, setSelectedSeats] = useState<
    Array<{ id: string; seatNumber: string; category: SeatCategory; sectionName: string }>
  >([]);

  // Local device identifier for hold session
  const [holderId] = useState<string>(() => {
    if (typeof window !== "undefined") {
      let id = localStorage.getItem("sharrifna_holder_id");
      if (!id) {
        id = `usr_${Math.random().toString(36).substring(2, 11)}_${Date.now()}`;
        localStorage.setItem("sharrifna_holder_id", id);
      }
      return id;
    }
    return `usr_${Math.random().toString(36).substring(2, 11)}`;
  });

  // Fetch Public Seat Map
  const fetchSeatMap = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`/api/v1/public/events/${slug}/seat-map`);
      if (!res.ok) {
        throw new Error("Failed to load venue map");
      }
      const json = await res.json();
      if (json.data && json.data.venueMap) {
        setVenueMap(json.data.venueMap);
      } else {
        setVenueMap(null);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load seat map");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSeatMap();
  }, [slug]);

  // Countdown timer for 10-minute hold
  useEffect(() => {
    if (!holdExpiresAt) return;

    const timer = setInterval(() => {
      const diff = Math.max(0, Math.floor((holdExpiresAt.getTime() - Date.now()) / 1000));
      setRemainingSeconds(diff);
      if (diff <= 0) {
        clearInterval(timer);
        // Hold expired: reset selection and re-fetch map
        setHoldToken(null);
        setSelectedSeats([]);
        if (onSeatRelease) onSeatRelease();
        fetchSeatMap();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [holdExpiresAt]);

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Seat click handler
  const handleSeatClick = async (seat: VenueSeatItem, section: VenueSectionItem) => {
    // If not available, cannot pick
    if (seat.status !== "AVAILABLE") return;

    const isAlreadySelected = selectedSeats.some((s) => s.id === seat.id);

    let nextSeatIds: string[];
    let nextSelectedSeats: typeof selectedSeats;

    if (isAlreadySelected) {
      // Unselect
      nextSelectedSeats = selectedSeats.filter((s) => s.id !== seat.id);
      nextSeatIds = nextSelectedSeats.map((s) => s.id);
    } else {
      // Check maximum seats limit
      if (selectedSeats.length >= maxSelection) {
        setError(
          locale === "ar"
            ? `الحد الأقصى لاختيار المقاعد هو ${maxSelection} مقاعد في العملية الواحدة`
            : `Maximum ${maxSelection} seats allowed per order`
        );
        return;
      }
      const newEntry = {
        id: seat.id,
        seatNumber: seat.seatNumber,
        category: seat.category,
        sectionName: locale === "ar" ? section.nameAr : section.nameEn,
      };
      nextSelectedSeats = [...selectedSeats, newEntry];
      nextSeatIds = nextSelectedSeats.map((s) => s.id);
    }

    if (nextSeatIds.length === 0) {
      // Release existing hold
      if (holdToken) {
        await fetch(`/api/v1/public/events/${slug}/seats/release`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ seatIds: selectedSeats.map((s) => s.id), holdToken }),
        }).catch(() => {});
      }
      setSelectedSeats([]);
      setHoldToken(null);
      setHoldExpiresAt(null);
      if (onSeatRelease) onSeatRelease();
      fetchSeatMap();
      return;
    }

    // Call atomic hold endpoint (ISS-01 & ISS-02)
    setIsHolding(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/public/events/${slug}/seats/hold`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          seatIds: nextSeatIds,
          holderIdentifier: holderId,
          ttlMinutes: 10,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (res.status === 409) {
          throw new Error(
            locale === "ar"
              ? data.message || "المقعد محجوز مسبقاً أو قيد الحجز بواسطة عميل آخر"
              : "Seat was just reserved by another customer"
          );
        }
        throw new Error(data.message || "Failed to hold seats");
      }

      // Success
      const newToken = data.data.holdToken;
      const expires = new Date(data.data.holdExpiresAt);
      setHoldToken(newToken);
      setHoldExpiresAt(expires);
      setSelectedSeats(nextSelectedSeats);

      onSeatSelect(nextSelectedSeats, newToken);

      // Refresh map to visually mark held
      fetchSeatMap();
    } catch (err: any) {
      setError(err.message || "Could not reserve seat");
      fetchSeatMap();
    } finally {
      setIsHolding(false);
    }
  };

  if (loading && !venueMap) {
    return (
      <div className="p-12 text-center text-xs text-[#ABA49D] flex flex-col items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#BC9368] border-t-transparent rounded-full animate-spin mb-3" />
        <p>{locale === "ar" ? "جاري تحميل مخطط القاعة والمقاعد المتاحة..." : "Loading venue seat map..."}</p>
      </div>
    );
  }

  if (!venueMap || venueMap.sections.length === 0) {
    return null; // Event does not have numbered seating configured
  }

  return (
    <div className="space-y-6 text-start select-none" dir={locale === "ar" ? "rtl" : "ltr"}>
      {/* Header & 10-Minute Hold Timer Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 rounded-2xl bg-[#252322] border border-[#5A5759]/30">
        <div>
          <h3 className="text-base font-bold text-[#FFFFFF] flex items-center gap-2">
            <Armchair className="w-4 h-4 text-[#BC9368]" />
            <span>{locale === "ar" ? "اختيار المقاعد المرقمة" : "Select Your Seats"}</span>
          </h3>
          <p className="text-xs text-[#D4D0CD] mt-0.5">
            {locale === "ar"
              ? "انقر على المقعد لحجزه في سلتك لمدة 10 دقائق"
              : "Tap any available seat to hold it for 10 minutes"}
          </p>
        </div>

        {/* Countdown Timer */}
        {holdToken && remainingSeconds > 0 && (
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#BC9368]/15 border border-[#BC9368]/40 text-[#BC9368]">
            <span className="w-2 h-2 rounded-full bg-[#BC9368] animate-ping" />
            <span className="text-xs font-bold">{locale === "ar" ? "مهلة الحجز:" : "Hold timer:"}</span>
            <span className="text-sm font-mono font-extrabold text-[#FFFFFF]">{formatCountdown(remainingSeconds)}</span>
          </div>
        )}
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={() => {
              setError(null);
              fetchSeatMap();
            }}
            className="text-[11px] underline text-rose-400 font-bold hover:text-rose-200"
          >
            {locale === "ar" ? "تحديث المخطط" : "Refresh"}
          </button>
        </div>
      )}

      {/* Color Legend */}
      <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/20 text-[11px] text-[#D4D0CD]">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-[#333130] border border-[#5A5759]/40" />
          <span>{locale === "ar" ? "متاح" : "Available"}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-[#BC9368] text-[#1B1B1B] flex items-center justify-center font-bold text-[9px]">
            ★
          </div>
          <span>{locale === "ar" ? "كبار الشخصيات VIP" : "VIP"}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-sky-600 text-[#FFFFFF] flex items-center justify-center">
            <Accessibility className="w-3 h-3" />
          </div>
          <span>{locale === "ar" ? "ذوي الإعاقة (ميسر)" : "Accessible"}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-emerald-500 text-[#FFFFFF] flex items-center justify-center font-bold text-[9px]">
            ✓
          </div>
          <span>{locale === "ar" ? "اختيارك" : "Selected"}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-[#1B1B1B] border border-amber-500/40 opacity-50" />
          <span>{locale === "ar" ? "معلق مؤقتاً" : "Held"}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-[#161514] opacity-30" />
          <span>{locale === "ar" ? "محجوز" : "Booked"}</span>
        </div>
      </div>

      {/* Stage / Screen Indicator */}
      <div className="w-full py-2.5 rounded-xl bg-gradient-to-b from-[#BC9368]/20 via-[#BC9368]/10 to-transparent border-t-2 border-[#BC9368] text-center">
        <span className="text-xs font-bold tracking-widest text-[#E6CFA8]">
          {locale === "ar" ? venueMap.stageLabelAr : venueMap.stageLabelEn}
        </span>
      </div>

      {/* Interactive Venue Map Canvas / Grid */}
      <div className="overflow-x-auto p-4 sm:p-8 rounded-2xl bg-[#1B1B1B] border border-[#5A5759]/30 min-h-[300px] flex flex-col items-center">
        <div className="w-full max-w-4xl space-y-8">
          {venueMap.sections.map((section) => (
            <div key={section.id} className="space-y-4">
              {/* Section Header */}
              <div className="flex items-center justify-between border-b border-[#5A5759]/30 pb-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: section.colorCode }} />
                  <span className="text-sm font-bold text-[#FFFFFF]">
                    {locale === "ar" ? section.nameAr : section.nameEn}
                  </span>
                  <span className="text-[10px] text-[#ABA49D]">({section.capacity} مقعداً)</span>
                </div>
                {section.gateName && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-[#BC9368] bg-[#BC9368]/10 px-2 py-0.5 rounded-full border border-[#BC9368]/30">
                    <DoorOpen className="w-3 h-3" />
                    <span>{section.gateName}</span>
                  </span>
                )}
              </div>

              {/* Seats Grid Grouped by Row */}
              <div className="space-y-2">
                {(() => {
                  // Group seats by rowLabel
                  const rowsMap = new Map<string, VenueSeatItem[]>();
                  for (const seat of section.seats || []) {
                    const existing = rowsMap.get(seat.rowLabel) || [];
                    existing.push(seat);
                    rowsMap.set(seat.rowLabel, existing);
                  }

                  const rowEntries = Array.from(rowsMap.entries());
                  if (rowEntries.length === 0) {
                    return (
                      <div className="py-6 text-center text-xs text-[#ABA49D]">
                        {locale === "ar" ? "لا توجد مقاعد مولدة في هذه المنطقة" : "No seats in this section"}
                      </div>
                    );
                  }

                  return rowEntries.map(([rowLabel, seatsInRow]) => (
                    <div key={rowLabel} className="flex items-center justify-center gap-2">
                      {/* Row Label */}
                      <span className="w-6 text-center text-xs font-mono font-bold text-[#BC9368] shrink-0">
                        {rowLabel}
                      </span>

                      {/* Row Seats */}
                      <div className="flex flex-wrap items-center justify-center gap-1.5">
                        {seatsInRow.map((seat) => {
                          const isSelected = selectedSeats.some((s) => s.id === seat.id);
                          const isAvailable = seat.status === "AVAILABLE";
                          const isVip = seat.category === "VIP";
                          const isWheelchair = seat.category === "WHEELCHAIR_ACCESSIBLE";
                          const isCompanion = seat.category === "COMPANION";

                          let buttonStyle = "bg-[#333130] text-[#FFFFFF] hover:border-[#BC9368] border-[#5A5759]/40";
                          let labelText: React.ReactNode = seat.seatIndex.toString();

                          if (isSelected) {
                            buttonStyle = "bg-emerald-500 text-white font-bold border-emerald-400 scale-105 shadow-md shadow-emerald-500/30";
                            labelText = "✓";
                          } else if (seat.status === "BOOKED" || seat.status === "CHECKED_IN") {
                            buttonStyle = "bg-[#181716] text-[#ABA49D] border-transparent opacity-30 cursor-not-allowed";
                          } else if (seat.status === "HELD") {
                            buttonStyle = "bg-amber-950/40 text-amber-500/60 border-amber-500/30 cursor-not-allowed";
                          } else if (seat.status === "BLOCKED") {
                            buttonStyle = "bg-rose-950/20 text-rose-500/40 border-transparent cursor-not-allowed";
                          } else if (isWheelchair) {
                            buttonStyle = "bg-sky-900/60 text-sky-200 border-sky-500/50 hover:bg-sky-800";
                            labelText = <Accessibility className="w-3.5 h-3.5" />;
                          } else if (isCompanion) {
                            buttonStyle = "bg-sky-950/40 text-sky-300 border-sky-500/30 hover:bg-sky-900/40";
                          } else if (isVip) {
                            buttonStyle = "bg-[#423628] text-[#E6CFA8] border-[#BC9368]/60 hover:bg-[#574633]";
                          }

                          return (
                            <button
                              key={seat.id}
                              type="button"
                              role="button"
                              tabIndex={isAvailable || isSelected ? 0 : -1}
                              disabled={!isAvailable && !isSelected}
                              onClick={() => handleSeatClick(seat, section)}
                              title={`${seat.seatNumber} (${SEAT_CATEGORY_LABELS[seat.category]?.ar || seat.category}) - ${SEAT_STATUS_LABELS[seat.status]?.ar || seat.status}`}
                              aria-label={`Seat ${seat.seatNumber}, Category ${seat.category}, Status ${seat.status}`}
                              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-[10px] sm:text-xs font-mono font-medium flex items-center justify-center transition-all duration-150 border ${buttonStyle} active:scale-95 touch-manipulation`}
                            >
                              {labelText}
                            </button>
                          );
                        })}
                      </div>

                      {/* Mirror Row Label on right for easy tracking */}
                      <span className="w-6 text-center text-xs font-mono font-bold text-[#BC9368] shrink-0">
                        {rowLabel}
                      </span>
                    </div>
                  ));
                })()}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Selected Seats Floating Bar */}
      {selectedSeats.length > 0 && (
        <div className="p-4 rounded-2xl bg-[#252322] border border-[#BC9368]/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs text-[#D4D0CD]">
              {locale === "ar" ? "المقاعد المختارة (محجوزة مؤقتاً بالسلة):" : "Selected seats (on hold):"}
            </div>
            <div className="flex flex-wrap gap-2">
              {selectedSeats.map((s) => (
                <span
                  key={s.id}
                  className="px-2.5 py-1 rounded-lg bg-[#1B1B1B] border border-[#BC9368]/40 text-xs font-bold text-[#BC9368] flex items-center gap-1.5"
                >
                  <span>{s.sectionName} — {s.seatNumber}</span>
                  {s.category === "VIP" && <span className="text-[10px] text-amber-400">★</span>}
                  {s.category === "WHEELCHAIR_ACCESSIBLE" && <Accessibility className="w-3 h-3 text-sky-400" />}
                </span>
              ))}
            </div>
          </div>

          <div className="text-end">
            <span className="text-xs text-emerald-400 font-bold flex items-center gap-1 justify-end">
              <span>✓</span>
              <span>
                {locale === "ar"
                  ? `تم حجز ${selectedSeats.length} مقاعد بنجاح`
                  : `${selectedSeats.length} seats reserved`}
              </span>
            </span>
            <span className="text-[11px] text-[#ABA49D]">
              {locale === "ar" ? "يتم تثبيتها تلقائياً عند إتمام الطلب" : "Confirmed upon checkout completion"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
