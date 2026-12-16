"use client";

import React, { useState, useEffect, useTransition } from "react";
import {
  Accessibility,
  AlertTriangle,
  DoorOpen,
  Landmark,
  LayoutGrid,
  RefreshCw,
  SlidersHorizontal,
  Ticket,
  Trash2,
} from "lucide-react";
import {
  type VenueMapDetails,
  type VenueMapOverview,
  type VenueSectionItem,
  type VenueSeatItem,
  type SectionCategory,
  type SeatCategory,
  type VenueLayoutType,
  type StagePosition,
  SECTION_CATEGORY_LABELS,
  SEAT_CATEGORY_LABELS,
  SEAT_STATUS_LABELS,
} from "@sharrifna/shared";

interface VenueMapStudioProps {
  eventId: string;
}

export function VenueMapStudio({ eventId }: VenueMapStudioProps) {
  const [overview, setOverview] = useState<VenueMapOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Gates & Ticket Types for selection
  const [gates, setGates] = useState<Array<{ id: string; name: string }>>([]);
  const [ticketTypes, setTicketTypes] = useState<Array<{ id: string; name: string }>>([]);

  // Modals state
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [showAddSectionModal, setShowAddSectionModal] = useState(false);
  const [showGenerateSeatsModal, setShowGenerateSeatsModal] = useState(false);
  const [selectedSectionIdForGen, setSelectedSectionIdForGen] = useState<string>("");

  // Setup Map Form
  const [mapName, setMapName] = useState("مخطط القاعة الرئيسي");
  const [layoutType, setLayoutType] = useState<VenueLayoutType>("NUMBERED_SEATS");
  const [stagePosition, setStagePosition] = useState<StagePosition>("NORTH");
  const [stageLabelAr, setStageLabelAr] = useState("خشبة المسرح / شاشة العرض");

  // Add Section Form
  const [sectionNameAr, setSectionNameAr] = useState("");
  const [sectionNameEn, setSectionNameEn] = useState("");
  const [sectionCategory, setSectionCategory] = useState<SectionCategory>("ORCHESTRA");
  const [sectionColor, setSectionColor] = useState("#BC9368");
  const [sectionGateId, setSectionGateId] = useState("");
  const [sectionTicketTypeId, setSectionTicketTypeId] = useState("");

  // Batch Seats Generator Form
  const [genRowPrefix, setGenRowPrefix] = useState("A");
  const [genRowCount, setGenRowCount] = useState<number>(5);
  const [genSeatsPerRow, setGenSeatsPerRow] = useState<number>(10);
  const [genCategory, setGenCategory] = useState<SeatCategory>("STANDARD");
  const [genAccessibleIndices, setGenAccessibleIndices] = useState<string>("");
  const [genCompanionIndices, setGenCompanionIndices] = useState<string>("");

  // Fetch Map Overview
  const fetchMapOverview = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`/api/v1/events/${eventId}/venue-map`);
      if (!res.ok) throw new Error("فشل تحميل بيانات مخطط القاعة");
      const json = await res.json();
      setOverview(json.data || null);

      if (json.data?.venueMap) {
        setMapName(json.data.venueMap.name);
        setLayoutType(json.data.venueMap.layoutType);
        setStagePosition(json.data.venueMap.stagePosition);
        setStageLabelAr(json.data.venueMap.stageLabelAr);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load venue map");
    } finally {
      setLoading(false);
    }
  };

  // Fetch Gates & Ticket Types
  const fetchMetadata = async () => {
    try {
      const [gatesRes, ticketsRes] = await Promise.all([
        fetch(`/api/v1/events/${eventId}/gates`),
        fetch(`/api/v1/events/${eventId}/ticket-types`),
      ]);
      if (gatesRes.ok) {
        const gJson = await gatesRes.json();
        setGates(gJson.gates || []);
      }
      if (ticketsRes.ok) {
        const tJson = await ticketsRes.json();
        setTicketTypes(tJson.ticketTypes || tJson.data || []);
      }
    } catch (e) {
      console.warn("Failed to load metadata", e);
    }
  };

  useEffect(() => {
    fetchMapOverview();
    fetchMetadata();
  }, [eventId]);

  // Handler: Save / Upsert Venue Map
  const handleSaveVenueMap = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        const res = await fetch(`/api/v1/events/${eventId}/venue-map`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: mapName,
            layoutType,
            stagePosition,
            stageLabelAr,
            stageLabelEn: "Stage / Screen",
            canvasWidth: 1200,
            canvasHeight: 800,
          }),
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.message || "فشل حفظ إعدادات المخطط");
        }

        setShowSetupModal(false);
        setSuccessMessage("تم حفظ إعدادات مخطط القاعة بنجاح");
        setTimeout(() => setSuccessMessage(null), 4000);
        await fetchMapOverview();
      } catch (err: any) {
        setError(err.message);
      }
    });
  };

  // Handler: Create Section
  const handleCreateSection = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        const res = await fetch(`/api/v1/events/${eventId}/venue-map/sections`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nameAr: sectionNameAr,
            nameEn: sectionNameEn || sectionNameAr,
            category: sectionCategory,
            colorCode: sectionColor,
            gateId: sectionGateId || undefined,
            ticketTypeId: sectionTicketTypeId || undefined,
          }),
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.message || "فشل إضافة المنطقة");
        }

        setShowAddSectionModal(false);
        setSectionNameAr("");
        setSectionNameEn("");
        setSuccessMessage("تم إضافة المنطقة بنجاح");
        setTimeout(() => setSuccessMessage(null), 4000);
        await fetchMapOverview();
      } catch (err: any) {
        setError(err.message);
      }
    });
  };

  // Handler: Batch Generate Seats (ISS-03 Capacity Sync)
  const handleBatchGenerateSeats = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSectionIdForGen) return;

    setError(null);
    startTransition(async () => {
      try {
        const accessibleArr = genAccessibleIndices
          .split(",")
          .map((s) => parseInt(s.trim(), 10))
          .filter((n) => !isNaN(n));
        const companionArr = genCompanionIndices
          .split(",")
          .map((s) => parseInt(s.trim(), 10))
          .filter((n) => !isNaN(n));

        // Generate rows starting from prefix
        const startCharCode = genRowPrefix.charCodeAt(0);
        const rowsPayload = [];

        for (let i = 0; i < genRowCount; i++) {
          const rowLabel =
            genRowPrefix.length === 1 && /[A-Z]/i.test(genRowPrefix)
              ? String.fromCharCode(startCharCode + i)
              : `${genRowPrefix}${i + 1}`;

          rowsPayload.push({
            rowLabel,
            seatCount: genSeatsPerRow,
            category: genCategory,
            startSeatIndex: 1,
            accessibleSeatIndices: accessibleArr,
            companionSeatIndices: companionArr,
          });
        }

        const res = await fetch(`/api/v1/events/${eventId}/venue-map/sections/${selectedSectionIdForGen}/generate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sectionId: selectedSectionIdForGen,
            rows: rowsPayload,
          }),
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.message || "فشل توليد المقاعد");
        }

        const data = await res.json();
        setShowGenerateSeatsModal(false);
        setSuccessMessage(data.message || "تم توليد المقاعد وتحديث الطاقة الاستيعابية بنجاح");
        setTimeout(() => setSuccessMessage(null), 5000);
        await fetchMapOverview();
      } catch (err: any) {
        setError(err.message);
      }
    });
  };

  // Handler: Delete Section
  const handleDeleteSection = async (sectionId: string, sectionName: string) => {
    if (!window.confirm(`هل أنت متأكد من حذف منطقة (${sectionName}) وجميع المقاعد التابعة لها؟`)) return;

    startTransition(async () => {
      try {
        const res = await fetch(`/api/v1/events/${eventId}/venue-map/sections/${sectionId}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error("فشل حذف المنطقة");
        setSuccessMessage("تم حذف المنطقة بنجاح");
        setTimeout(() => setSuccessMessage(null), 4000);
        await fetchMapOverview();
      } catch (err: any) {
        setError(err.message);
      }
    });
  };

  // Handler: Delete Individual Seat
  const handleDeleteSeat = async (seatId: string, seatNumber: string) => {
    if (!window.confirm(`هل تريد حذف المقعد (${seatNumber})؟`)) return;

    startTransition(async () => {
      try {
        const res = await fetch(`/api/v1/events/${eventId}/venue-map/seats/${seatId}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error("فشل حذف المقعد");
        await fetchMapOverview();
      } catch (err: any) {
        setError(err.message);
      }
    });
  };

  const venueMap = overview?.venueMap;
  const stats = overview?.stats;

  if (loading && !overview) {
    return (
      <div className="p-12 text-center text-xs text-[#ABA49D] flex flex-col items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#BC9368] border-t-transparent rounded-full animate-spin mb-3" />
        <p>جاري تحميل محرك المقاعد المرقمة...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-start select-none" dir="rtl">
      {/* Success Notification */}
      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-2">
          <span>✓</span>
          <span>{successMessage}</span>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-[11px] underline">
            إغلاق
          </button>
        </div>
      )}

      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 rounded-2xl bg-[#252322] border border-[#5A5759]/30">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#BC9368]/15 border border-[#BC9368]/40 flex items-center justify-center text-[#BC9368] shrink-0">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#FFFFFF]">
                {venueMap ? venueMap.name : "محرك المقاعد المرقمة ومخطط القاعات الذكي"}
              </h3>
              <p className="text-xs text-[#D4D0CD] mt-0.5">
                إدارة المسارح، دور العرض السينمائي، قاعات المؤتمرات، والمدرجات مع حماية التنافس اللحظية (10 دقائق).
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowSetupModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1B1B1B] hover:bg-[#333130] border border-[#5A5759]/40 text-xs font-bold text-[#D4D0CD] transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#BC9368]" />
            <span>تهيئة المخطط</span>
          </button>
          <button
            onClick={() => setShowAddSectionModal(true)}
            className="px-3.5 py-2 rounded-xl bg-[#BC9368] hover:bg-[#A68158] text-[#1B1B1B] text-xs font-extrabold transition-colors shadow-sm"
          >
            + إضافة منطقة (Zone)
          </button>
          <button
            onClick={fetchMapOverview}
            disabled={isPending}
            className="px-3 py-2 rounded-xl bg-[#1B1B1B] hover:bg-[#333130] border border-[#5A5759]/40 text-xs text-[#D4D0CD]"
            title="تحديث البيانات اللحظية"
            aria-label="تحديث البيانات اللحظية"
          >
            <RefreshCw className={`w-4 h-4 ${isPending ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* KPI Stats Bar */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          <div className="p-3.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 text-center">
            <div className="text-[10px] text-[#ABA49D]">السعة الكلية</div>
            <div className="text-base font-extrabold text-[#FFFFFF] mt-1">{stats.totalCapacity}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 text-center">
            <div className="text-[10px] text-emerald-400">المقاعد المتاحة</div>
            <div className="text-base font-extrabold text-emerald-400 mt-1">{stats.availableCount}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#1B1B1B] border border-amber-500/30 text-center">
            <div className="text-[10px] text-amber-400">معلقة مؤقتاً (سلة)</div>
            <div className="text-base font-extrabold text-amber-400 mt-1">{stats.heldCount}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#1B1B1B] border border-[#BC9368]/30 text-center">
            <div className="text-[10px] text-[#BC9368]">محجوزة ومؤكدة</div>
            <div className="text-base font-extrabold text-[#BC9368] mt-1">{stats.bookedCount}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#1B1B1B] border border-emerald-500/30 text-center">
            <div className="text-[10px] text-emerald-300">تم الحضور (البوابات)</div>
            <div className="text-base font-extrabold text-emerald-300 mt-1">{stats.checkedInCount}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/30 text-center">
            <div className="text-[10px] text-[#E6CFA8]">كبار الشخصيات VIP</div>
            <div className="text-base font-extrabold text-[#E6CFA8] mt-1">{stats.vipCount}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#1B1B1B] border border-sky-500/30 text-center">
            <div className="text-[10px] text-sky-400 inline-flex items-center justify-center gap-1">
              <Accessibility className="w-3 h-3" />
              <span>مقاعد ميسرة</span>
            </div>
            <div className="text-base font-extrabold text-sky-400 mt-1">{stats.accessibleCount}</div>
          </div>
        </div>
      )}

      {/* Visual Venue Canvas */}
      {venueMap && (
        <div className="space-y-6">
          {/* Stage / Screen Visualizer */}
          <div className="w-full py-3 rounded-2xl bg-gradient-to-b from-[#BC9368]/20 via-[#BC9368]/10 to-transparent border-t-2 border-[#BC9368] text-center shadow-inner">
            <span className="text-xs font-bold tracking-widest text-[#E6CFA8]">
              {venueMap.stageLabelAr}
            </span>
          </div>

          {/* Sections List */}
          {venueMap.sections.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-[#1B1B1B] border border-dashed border-[#5A5759]/40 space-y-3">
              <div className="w-12 h-12 mx-auto rounded-xl bg-[#BC9368]/15 border border-[#BC9368]/30 flex items-center justify-center text-[#BC9368]">
                <Landmark className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-[#FFFFFF]">لم يتم إضافة مناطق أو مدرجات حتى الآن</h4>
              <p className="text-xs text-[#D4D0CD] max-w-md mx-auto">
                ابدأ بإضافة أول منطقة (مثل: المقصورة الرئيسية، الشرفة، أو مدرج كبار الشخصيات)، ثم قم بتوليد صفوف المقاعد
                بضغطة واحدة.
              </p>
              <button
                onClick={() => setShowAddSectionModal(true)}
                className="mt-2 px-4 py-2 bg-[#BC9368] text-[#1B1B1B] rounded-xl text-xs font-bold"
              >
                + إضافة منطقة الآن
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {venueMap.sections.map((section) => (
                <div
                  key={section.id}
                  className="p-5 rounded-2xl bg-[#1B1B1B] border border-[#5A5759]/30 space-y-4 shadow-sm"
                >
                  {/* Section Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#5A5759]/30 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: section.colorCode }} />
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-[#FFFFFF]">{section.nameAr}</h4>
                          <span className="text-[11px] text-[#ABA49D]">({section.nameEn})</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#333130] text-[#D4D0CD]">
                            {SECTION_CATEGORY_LABELS[section.category]?.ar || section.category}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-[11px] text-[#D4D0CD] mt-1">
                          <span>
                            الطاقة الاستيعابية: <strong className="text-white">{section.capacity}</strong> مقعداً
                          </span>
                          {section.gateName && (
                            <span className="inline-flex items-center gap-1">
                              <DoorOpen className="w-3.5 h-3.5 text-[#BC9368]" />
                              <span>البوابة المخصصة: {section.gateName}</span>
                            </span>
                          )}
                          {section.ticketTypeName && (
                            <span className="inline-flex items-center gap-1">
                              <Ticket className="w-3.5 h-3.5 text-[#BC9368]" />
                              <span>فئة التذكرة: {section.ticketTypeName}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedSectionIdForGen(section.id);
                          setShowGenerateSeatsModal(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#BC9368]/20 hover:bg-[#BC9368]/30 border border-[#BC9368]/40 text-xs font-bold text-[#E6CFA8] transition-colors"
                      >
                        <LayoutGrid className="w-3.5 h-3.5" />
                        <span>توليد الصفوف والمقاعد</span>
                      </button>
                      <button
                        onClick={() => handleDeleteSection(section.id, section.nameAr)}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs transition-colors"
                        title="حذف المنطقة"
                        aria-label="حذف المنطقة"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Section Seats Grid */}
                  <div className="space-y-2 pt-1">
                    {(() => {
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
                            لا توجد مقاعد في هذه المنطقة بعد. اضغط «توليد الصفوف والمقاعد» لإضافتها تلقائياً.
                          </div>
                        );
                      }

                      return rowEntries.map(([rowLabel, seatsInRow]) => (
                        <div key={rowLabel} className="flex items-center justify-center gap-2">
                          <span className="w-6 text-center text-xs font-mono font-bold text-[#BC9368] shrink-0">
                            {rowLabel}
                          </span>

                          <div className="flex flex-wrap items-center justify-center gap-1.5">
                            {seatsInRow.map((seat) => {
                              const isVip = seat.category === "VIP";
                              const isWheelchair = seat.category === "WHEELCHAIR_ACCESSIBLE";
                              const isCompanion = seat.category === "COMPANION";

                              let buttonStyle = "bg-[#333130] text-[#FFFFFF] border-[#5A5759]/40";
                              let labelText: React.ReactNode = seat.seatIndex.toString();

                              if (seat.status === "BOOKED") {
                                buttonStyle = "bg-[#BC9368] text-[#1B1B1B] font-bold border-[#BC9368]";
                              } else if (seat.status === "CHECKED_IN") {
                                buttonStyle = "bg-emerald-500 text-white font-bold border-emerald-400";
                              } else if (seat.status === "HELD") {
                                buttonStyle = "bg-amber-600/60 text-white border-amber-500";
                              } else if (isWheelchair) {
                                buttonStyle = "bg-sky-800 text-sky-100 border-sky-500";
                                labelText = <Accessibility className="w-3.5 h-3.5" />;
                              } else if (isCompanion) {
                                buttonStyle = "bg-sky-950 text-sky-200 border-sky-400/40";
                              } else if (isVip) {
                                buttonStyle = "bg-[#423628] text-[#E6CFA8] border-[#BC9368]/60";
                              }

                              return (
                                <button
                                  key={seat.id}
                                  type="button"
                                  onClick={() => handleDeleteSeat(seat.id, seat.seatNumber)}
                                  title={`انقر للحذف: ${seat.seatNumber} (${SEAT_CATEGORY_LABELS[seat.category]?.ar || seat.category}) - ${SEAT_STATUS_LABELS[seat.status]?.ar || seat.status}`}
                                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-[10px] sm:text-xs font-mono font-medium flex items-center justify-center border ${buttonStyle} hover:border-rose-400 hover:text-rose-300 transition-all`}
                                >
                                  {labelText}
                                </button>
                              );
                            })}
                          </div>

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
          )}
        </div>
      )}

      {/* MODAL 1: SETUP MAP */}
      {showSetupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg p-6 rounded-2xl bg-[#252322] border border-[#5A5759]/40 space-y-4 shadow-2xl">
            <h4 className="text-base font-bold text-white">إعدادات مخطط القاعة</h4>
            <form onSubmit={handleSaveVenueMap} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#D4D0CD] mb-1 font-bold">اسم المخطط</label>
                <input
                  type="text"
                  value={mapName}
                  onChange={(e) => setMapName(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-[#D4D0CD] mb-1 font-bold">نمط توزيع المقاعد (Mode)</label>
                <select
                  value={layoutType}
                  onChange={(e) => setLayoutType(e.target.value as VenueLayoutType)}
                  className="w-full p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-white"
                >
                  <option value="NUMBERED_SEATS">مقاعد مرقمة (مسرح، سينما، مدرجات)</option>
                  <option value="HYBRID">نمط هجين (طاولات + مقاعد مرقمة للمؤتمرات الكبرى)</option>
                  <option value="TABLES_ONLY">طاولات فقط (مناسبات وزفاف)</option>
                </select>
              </div>

              <div>
                <label className="block text-[#D4D0CD] mb-1 font-bold">موقع المنصة / الشاشة</label>
                <select
                  value={stagePosition}
                  onChange={(e) => setStagePosition(e.target.value as StagePosition)}
                  className="w-full p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-white"
                >
                  <option value="NORTH">أعلى المخطط (شمال)</option>
                  <option value="SOUTH">أسفل المخطط (جنوب)</option>
                  <option value="CENTER">وسط القاعة (مسرح دائري)</option>
                </select>
              </div>

              <div>
                <label className="block text-[#D4D0CD] mb-1 font-bold">عنوان المنصة / الشاشة</label>
                <input
                  type="text"
                  value={stageLabelAr}
                  onChange={(e) => setStageLabelAr(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSetupModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#1B1B1B] text-white"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 rounded-xl bg-[#BC9368] text-[#1B1B1B] font-bold"
                >
                  {isPending ? "جاري الحفظ..." : "حفظ الإعدادات"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD SECTION */}
      {showAddSectionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 rounded-2xl bg-[#252322] border border-[#5A5759]/40 space-y-4 shadow-2xl">
            <h4 className="text-base font-bold text-white">إضافة منطقة جديدة (Zone / Section)</h4>
            <form onSubmit={handleCreateSection} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#D4D0CD] mb-1 font-bold">اسم المنطقة بالعربية</label>
                <input
                  type="text"
                  placeholder="مثال: المقصورة الرئيسية أو الشرفة الملكية"
                  value={sectionNameAr}
                  onChange={(e) => setSectionNameAr(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-[#D4D0CD] mb-1 font-bold">اسم المنطقة بالإنجليزية</label>
                <input
                  type="text"
                  placeholder="e.g. Royal Balcony or Main Orchestra"
                  value={sectionNameEn}
                  onChange={(e) => setSectionNameEn(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-white"
                />
              </div>

              <div>
                <label className="block text-[#D4D0CD] mb-1 font-bold">تصنيف المنطقة</label>
                <select
                  value={sectionCategory}
                  onChange={(e) => setSectionCategory(e.target.value as SectionCategory)}
                  className="w-full p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-white"
                >
                  <option value="ORCHESTRA">المقصورة الرئيسية (Orchestra)</option>
                  <option value="BALCONY">الشرفة العلوية (Balcony)</option>
                  <option value="MEZZANINE">الميزانين (Mezzanine)</option>
                  <option value="BOX_TIER">كبائن VIP خاصة (Box Tier)</option>
                  <option value="AUDITORIUM">المدرج الرئيسي (Auditorium)</option>
                  <option value="VIP_LOUNGE">صالة كبار الشخصيات (VIP Lounge)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#D4D0CD] mb-1 font-bold">لون المنطقة بالمخطط</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={sectionColor}
                      onChange={(e) => setSectionColor(e.target.value)}
                      className="w-9 h-9 rounded-lg bg-transparent border-0 cursor-pointer"
                    />
                    <span className="font-mono text-white text-[11px]">{sectionColor}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[#D4D0CD] mb-1 font-bold">البوابة المخصصة (اختياري)</label>
                  <select
                    value={sectionGateId}
                    onChange={(e) => setSectionGateId(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-white"
                  >
                    <option value="">كافة البوابات</option>
                    {gates.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddSectionModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#1B1B1B] text-white"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 rounded-xl bg-[#BC9368] text-[#1B1B1B] font-bold"
                >
                  {isPending ? "جاري الإضافة..." : "إضافة المنطقة"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: BATCH GENERATE SEATS */}
      {showGenerateSeatsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg p-6 rounded-2xl bg-[#252322] border border-[#5A5759]/40 space-y-4 shadow-2xl">
            <h4 className="text-base font-bold text-white">توليد الصفوف والمقاعد تلقائياً</h4>
            <p className="text-xs text-[#D4D0CD]">
              قم بتوليد صفوف ومقاعد المنطقة دفعة واحدة مع تحديد مقاعد كبار الشخصيات أو ذوي الإعاقة ومرافقيهم.
            </p>

            <form onSubmit={handleBatchGenerateSeats} className="space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[#D4D0CD] mb-1 font-bold">رمز الصف الأول</label>
                  <input
                    type="text"
                    value={genRowPrefix}
                    onChange={(e) => setGenRowPrefix(e.target.value.toUpperCase())}
                    className="w-full p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-white font-mono text-center"
                    required
                  />
                  <span className="text-[10px] text-[#ABA49D] mt-0.5 block">مثال: A أو 1</span>
                </div>

                <div>
                  <label className="block text-[#D4D0CD] mb-1 font-bold">عدد الصفوف</label>
                  <input
                    type="number"
                    min={1}
                    max={26}
                    value={genRowCount}
                    onChange={(e) => setGenRowCount(parseInt(e.target.value, 10) || 1)}
                    className="w-full p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-white text-center"
                    required
                  />
                  <span className="text-[10px] text-[#ABA49D] mt-0.5 block">توليد A, B, C...</span>
                </div>

                <div>
                  <label className="block text-[#D4D0CD] mb-1 font-bold">المقاعد بكل صف</label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={genSeatsPerRow}
                    onChange={(e) => setGenSeatsPerRow(parseInt(e.target.value, 10) || 1)}
                    className="w-full p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-white text-center"
                    required
                  />
                  <span className="text-[10px] text-[#ABA49D] mt-0.5 block">1..N مقعد</span>
                </div>
              </div>

              <div>
                <label className="block text-[#D4D0CD] mb-1 font-bold">الفئة الافتراضية للمقاعد</label>
                <select
                  value={genCategory}
                  onChange={(e) => setGenCategory(e.target.value as SeatCategory)}
                  className="w-full p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-white"
                >
                  <option value="STANDARD">مقعد قياسي (Standard)</option>
                  <option value="VIP">كبار الشخصيات (VIP)</option>
                  <option value="WHEELCHAIR_ACCESSIBLE">مقاعد ميسرة لذوي الإعاقة (Accessible)</option>
                </select>
              </div>

              <div>
                <label className="block text-[#D4D0CD] mb-1 font-bold">
                  أرقام المقاعد المخصصة لذوي الإعاقة (مفصولة بفواصل)
                </label>
                <input
                  type="text"
                  placeholder="مثال: 1, 2"
                  value={genAccessibleIndices}
                  onChange={(e) => setGenAccessibleIndices(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-white font-mono"
                />
                <span className="text-[10px] text-[#ABA49D] mt-0.5 block">
                  سيتم تمييزها باللون الأزرق وفق كود الوصول الميسر.
                </span>
              </div>

              <div>
                <label className="block text-[#D4D0CD] mb-1 font-bold">
                  أرقام مقاعد المرافقين (مفصولة بفواصل)
                </label>
                <input
                  type="text"
                  placeholder="مثال: 3, 4"
                  value={genCompanionIndices}
                  onChange={(e) => setGenCompanionIndices(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#1B1B1B] border border-[#5A5759]/40 text-white font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowGenerateSeatsModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#1B1B1B] text-white"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 rounded-xl bg-[#BC9368] text-[#1B1B1B] font-bold"
                >
                  {isPending ? "جاري التوليد والمزامنة..." : "توليد المقاعد الآن"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
