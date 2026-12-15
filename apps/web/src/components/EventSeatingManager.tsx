"use client";

import React, { useState, useEffect, useTransition } from "react";
import { Armchair, CheckCircle2, LayoutGrid, MapPin, Shuffle, Utensils } from "lucide-react";
import type {
  EventTableWithGuests,
  SeatingPlanOverview,
  TableShape,
} from "@sharrifna/shared";
import { VenueMapStudio } from "./VenueMapStudio";

interface EventSeatingManagerProps {
  eventId: string;
}

const SHAPE_LABELS: Record<TableShape, { ar: string; icon: string }> = {
  ROUND: { ar: "دائرية", icon: "○" },
  RECTANGULAR: { ar: "مستطيلة", icon: "▭" },
  U_SHAPE: { ar: "شكل U", icon: "⊔" },
  LONG: { ar: "طولية ممتدة", icon: "═" },
  LOUNGE: { ar: "جلسة لاونج", icon: "⌸" },
};

export function EventSeatingManager({ eventId }: EventSeatingManagerProps) {
  const [activeMode, setActiveMode] = useState<"tables" | "numbered" | "hybrid">("tables");
  const [hybridSubTab, setHybridSubTab] = useState<"map" | "tables">("map");
  const [seatingData, setSeatingData] = useState<SeatingPlanOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Modals & form state
  const [showAddTableModal, setShowAddTableModal] = useState(false);
  const [tableNumber, setTableNumber] = useState<number>(1);
  const [tableName, setTableName] = useState("");
  const [capacity, setCapacity] = useState<number>(10);
  const [shape, setShape] = useState<TableShape>("ROUND");
  const [zoneName, setZoneName] = useState("");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  // Guest assignment modal state
  const [assigningGuest, setAssigningGuest] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [targetTableId, setTargetTableId] = useState<string>("");
  const [seatNumber, setSeatNumber] = useState<string>("");
  const [assignNotes, setAssignNotes] = useState<string>("");

  // Search filter
  const [searchQuery, setSearchQuery] = useState("");

  const fetchSeating = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`/api/v1/events/${eventId}/seating`);
      if (!res.ok) {
        throw new Error(`Failed to load seating: ${res.statusText}`);
      }
      const json = await res.json();
      const data: SeatingPlanOverview = json.data || json;
      setSeatingData(data);
      // Auto-suggest next table number
      if (data.tables && data.tables.length > 0) {
        const maxNum = Math.max(...data.tables.map((t) => t.tableNumber), 0);
        setTableNumber(maxNum + 1);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load seating plan");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSeating();
    async function detectVenueLayout() {
      try {
        const res = await fetch(`/api/v1/events/${eventId}/venue-map`);
        if (res.ok) {
          const json = await res.json();
          const lt = json?.data?.venueMap?.layoutType;
          if (lt === "NUMBERED_SEATS") {
            setActiveMode("numbered");
          } else if (lt === "HYBRID") {
            setActiveMode("hybrid");
          }
        }
      } catch {
        // preserve tables default
      }
    }
    detectVenueLayout();
  }, [eventId]);

  const handleCreateTable = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    startTransition(async () => {
      try {
        const res = await fetch(`/api/v1/events/${eventId}/seating`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tableNumber: Number(tableNumber),
            name: tableName,
            capacity: Number(capacity),
            shape,
            zoneName: zoneName || undefined,
            notes: notes || undefined,
          }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || "Failed to create table");
        }

        setTableName("");
        setZoneName("");
        setNotes("");
        setShowAddTableModal(false);
        await fetchSeating();
      } catch (err: any) {
        setFormError(err.message || "Failed to create table");
      }
    });
  };

  const handleDeleteTable = async (tableId: string) => {
    if (!window.confirm("هل أنت متأكد من حذف هذه الطاولة؟ سيتم إلغاء جلوس جميع الضيوف المرتبطين بها.")) return;
    startTransition(async () => {
      try {
        const res = await fetch(`/api/v1/events/${eventId}/seating/tables/${tableId}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error("Failed to delete table");
        await fetchSeating();
      } catch (err: any) {
        setError(err.message);
      }
    });
  };

  const handleAssignGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assigningGuest || !targetTableId) return;

    startTransition(async () => {
      try {
        const res = await fetch(`/api/v1/events/${eventId}/seating/assign`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tableId: targetTableId,
            guestId: assigningGuest.id,
            seatNumber: seatNumber ? parseInt(seatNumber, 10) : undefined,
            notes: assignNotes || undefined,
          }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || "Failed to assign guest to table");
        }

        setAssigningGuest(null);
        setTargetTableId("");
        setSeatNumber("");
        setAssignNotes("");
        await fetchSeating();
      } catch (err: any) {
        setError(err.message);
      }
    });
  };

  const handleUnassignGuest = async (guestId: string) => {
    startTransition(async () => {
      try {
        const res = await fetch(`/api/v1/events/${eventId}/seating/unassign`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ guestId }),
        });
        if (!res.ok) throw new Error("Failed to unassign guest");
        await fetchSeating();
      } catch (err: any) {
        setError(err.message);
      }
    });
  };

  const tables = seatingData?.tables || [];
  const unassignedGuests = seatingData?.unassignedGuests || [];

  const filteredUnassigned = unassignedGuests.filter((g) =>
    g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (g.email && g.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (g.phone && g.phone.includes(searchQuery))
  );

  return (
    <div className="space-y-6">
      {/* Seating System Mode Switcher */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-slate-100 border border-slate-200 w-fit">
        <button
          type="button"
          onClick={() => setActiveMode("tables")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeMode === "tables"
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Utensils className="w-3.5 h-3.5" />
          <span>طاولات المناسبات والولائم (TABLES_ONLY)</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveMode("numbered")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeMode === "numbered"
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>المقاعد المرقمة والمدرجات (NUMBERED_SEATS)</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveMode("hybrid")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeMode === "hybrid"
              ? "bg-amber-600 text-white shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span>نظام هجين متكامل (HYBRID: Tables + Seats)</span>
        </button>
      </div>

      {activeMode === "hybrid" && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                <h3 className="text-sm font-bold text-amber-900">نظام إدارة الجلوس الهجين (Hybrid Seating Engine)</h3>
              </div>
              <p className="text-xs text-amber-700 mt-0.5">
                تدمج هذه الفعالية بين المقاعد المرقمة للمدرج والمسرح وبين طاولات الولائم والضيافة المخصصة لكبار الشخصيات.
              </p>
            </div>
            <div className="flex items-center gap-1.5 p-1 bg-amber-100 rounded-lg border border-amber-300">
              <button
                type="button"
                onClick={() => setHybridSubTab("map")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold transition-all ${
                  hybridSubTab === "map" ? "bg-amber-700 text-white shadow-xs" : "text-amber-900 hover:text-black"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>مخطط المقاعد المرقمة</span>
              </button>
              <button
                type="button"
                onClick={() => setHybridSubTab("tables")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold transition-all ${
                  hybridSubTab === "tables" ? "bg-amber-700 text-white shadow-xs" : "text-amber-900 hover:text-black"
                }`}
              >
                <Utensils className="w-3.5 h-3.5" />
                <span>طاولات الولائم والضيوف</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {activeMode === "numbered" || (activeMode === "hybrid" && hybridSubTab === "map") ? (
        <VenueMapStudio eventId={eventId} />
      ) : (
        <>
          {/* Header & KPI Summary */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div>
              <h2 className="text-xl font-bold text-slate-900">مخطط توزيع الطاولات والمقاعد</h2>
              <p className="text-sm text-slate-500 mt-1">
                ترتيب الصالة، توزيع الضيوف على الطاولات، وضمان الطاقة الاستيعابية الدقيقة.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowAddTableModal(true)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg text-sm transition-colors shadow-sm"
              >
                + إضافة طاولة جديدة
              </button>
            </div>
          </div>

      {/* KPI Cards */}
      {seatingData && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-xs text-slate-500">عدد الطاولات</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{tables.length}</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-xs text-slate-500">إجمالي المقاعد المتاحة</div>
            <div className="text-2xl font-bold text-indigo-600 mt-1">{seatingData.totalCapacity}</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-xs text-slate-500">الضيوف الموزعون</div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">
              {seatingData.totalSeated}
              <span className="text-xs text-slate-400 font-normal mr-1">
                ({seatingData.totalCapacity > 0 ? Math.round((seatingData.totalSeated / seatingData.totalCapacity) * 100) : 0}%)
              </span>
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-xs text-slate-500">ضيوف بدون طاولة</div>
            <div className={`text-2xl font-bold mt-1 ${seatingData.unassignedCount > 0 ? "text-amber-600" : "text-slate-400"}`}>
              {seatingData.unassignedCount}
            </div>
          </div>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="text-xs underline">إغلاق</button>
        </div>
      )}

      {/* Main Grid: Tables on Right/Center, Unassigned Guests on Left */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tables Section (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">طاولات الصالة ({tables.length})</h3>
            <span className="text-xs text-slate-500">
              {tables.filter((t) => t.assignedGuests.length >= t.capacity).length} طاولة مكتملة
            </span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-400">جاري تحميل مخطط الطاولات...</div>
          ) : tables.length === 0 ? (
            <div className="text-center py-12 bg-white border border-dashed border-slate-300 rounded-xl">
              <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
                <Utensils className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-semibold text-slate-700">لم تتم إضافة أي طاولات بعد</h4>
              <p className="text-xs text-slate-500 mt-1">
                ابدأ بإنشاء طاولات القاعة وتحديد سعتها وشكلها لتوزيع الضيوف بسهولة.
              </p>
              <button
                onClick={() => setShowAddTableModal(true)}
                className="mt-3 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm"
              >
                + إضافة أول طاولة
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tables.map((table) => {
                const isFull = table.assignedGuests.length >= table.capacity;
                const fillPercent = Math.min(100, Math.round((table.assignedGuests.length / table.capacity) * 100));
                const shapeInfo = SHAPE_LABELS[table.shape] || SHAPE_LABELS.ROUND;

                return (
                  <div
                    key={table.id}
                    className={`bg-white border rounded-xl p-4 shadow-sm transition-all ${
                      isFull ? "border-amber-300 bg-amber-50/20" : "border-slate-200"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900">
                            #{table.tableNumber} {table.name}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                            {shapeInfo.icon} {shapeInfo.ar}
                          </span>
                        </div>
                        {table.zoneName && (
                          <div className="inline-flex items-center gap-1 text-xs text-indigo-600 font-medium mt-0.5">
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span>{table.zoneName}</span>
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => handleDeleteTable(table.id)}
                        disabled={isPending}
                        className="text-xs text-slate-400 hover:text-rose-600"
                        title="حذف الطاولة"
                      >
                        ✕
                      </button>
                    </div>

                    {/* Capacity meter */}
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                        <span>السعة:</span>
                        <span className={`font-semibold ${isFull ? "text-amber-700" : "text-slate-700"}`}>
                          {table.assignedGuests.length} من {table.capacity} مقاعد {isFull && "(مكتملة)"}
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isFull ? "bg-amber-500" : fillPercent > 70 ? "bg-indigo-500" : "bg-emerald-500"
                          }`}
                          style={{ width: `${fillPercent}%` }}
                        />
                      </div>
                    </div>

                    {/* Seated Guests List */}
                    <div className="mt-4 pt-3 border-t border-slate-100">
                      <div className="text-xs font-medium text-slate-600 mb-2">الضيوف الجالسون:</div>
                      {table.assignedGuests.length === 0 ? (
                        <div className="text-xs text-slate-400 italic py-1">لا يوجد ضيوف على هذه الطاولة بعد</div>
                      ) : (
                        <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                          {table.assignedGuests.map((seat) => (
                            <div
                              key={seat.id}
                              className="flex items-center justify-between text-xs bg-slate-50 p-1.5 rounded border border-slate-100"
                            >
                              <div className="flex items-center gap-1.5 truncate">
                                {seat.seatNumber && (
                                  <span className="font-mono text-indigo-600 font-bold bg-indigo-50 px-1 rounded">
                                    #{seat.seatNumber}
                                  </span>
                                )}
                                <span className="font-medium text-slate-800 truncate">{seat.guestName}</span>
                              </div>
                              <button
                                onClick={() => handleUnassignGuest(seat.guestId)}
                                disabled={isPending}
                                className="text-rose-500 hover:text-rose-700 text-xs px-1 hover:underline shrink-0"
                                title="إلغاء الجلوس"
                              >
                                إلغاء
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Unassigned Guests Tray (1 col) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm h-fit">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-bold text-slate-900">ضيوف بانتظار المقعد</h3>
            <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold">
              {unassignedGuests.length}
            </span>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            الضيوف المسجلون الذين لم يتم توزيعهم على أي طاولة بعد.
          </p>

          {/* Search box */}
          <div className="mb-3">
            <input
              type="text"
              placeholder="بحث بالاسم أو الهاتف..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* Guests list */}
          {filteredUnassigned.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs">
              {unassignedGuests.length === 0 ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>جميع الضيوف لديهم مقاعد مخصصة</span>
                </span>
              ) : (
                "لا توجد نتائج مطابقة للبحث."
              )}
            </div>
          ) : (
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {filteredUnassigned.map((guest) => (
                <div
                  key={guest.id}
                  className="flex items-center justify-between p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-xs transition-colors"
                >
                  <div className="truncate">
                    <div className="font-semibold text-slate-800 truncate">{guest.name}</div>
                    {(guest.phone || guest.email) && (
                      <div className="text-slate-500 text-[11px] font-mono mt-0.5" dir="ltr">
                        {guest.phone || guest.email}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      setAssigningGuest({ id: guest.id, name: guest.name });
                      if (tables.length > 0 && !targetTableId) {
                        // Default to first non-full table
                        const available = tables.find((t) => t.assignedGuests.length < t.capacity);
                        if (available) setTargetTableId(available.id);
                      }
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded text-xs shrink-0 shadow-sm"
                  >
                    <span>جلوس</span>
                    <Armchair className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Table Modal */}
      {showAddTableModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-lg font-bold text-slate-900">إضافة طاولة جديدة</h3>
              <button
                onClick={() => setShowAddTableModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded mb-4">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateTable} className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">رقم الطاولة *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={tableNumber}
                    onChange={(e) => setTableNumber(parseInt(e.target.value, 10))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">سعة المقاعد *</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    required
                    value={capacity}
                    onChange={(e) => setCapacity(parseInt(e.target.value, 10))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">اسم الطاولة / التسمية *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: طاولة كبار الشخصيات A"
                  value={tableName}
                  onChange={(e) => setTableName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">شكل الطاولة *</label>
                  <select
                    value={shape}
                    onChange={(e) => setShape(e.target.value as TableShape)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500"
                  >
                    {Object.entries(SHAPE_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.icon} {v.ar}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">المنطقة / الجناح</label>
                  <input
                    type="text"
                    placeholder="مثال: الجناح الملكي"
                    value={zoneName}
                    onChange={(e) => setZoneName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">ملاحظات</label>
                <textarea
                  rows={2}
                  placeholder="ملاحظات ترتيبية خاصة بالطاولة..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddTableModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-medium hover:bg-slate-50"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm"
                >
                  {isPending ? "جاري الإضافة..." : "إنشاء الطاولة"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Guest Modal */}
      {assigningGuest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900">تخصيص مقعد للضيف</h3>
              <button
                onClick={() => setAssigningGuest(null)}
                className="text-slate-400 hover:text-slate-600 text-lg"
              >
                ✕
              </button>
            </div>

            <div className="mb-4 bg-slate-50 p-3 rounded-lg text-xs">
              <span className="text-slate-500">الضيف:</span>
              <div className="font-bold text-slate-900 text-sm mt-0.5">{assigningGuest.name}</div>
            </div>

            <form onSubmit={handleAssignGuest} className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">اختر الطاولة *</label>
                <select
                  required
                  value={targetTableId}
                  onChange={(e) => setTargetTableId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">-- حدد الطاولة --</option>
                  {tables.map((t) => {
                    const isFull = t.assignedGuests.length >= t.capacity;
                    return (
                      <option key={t.id} value={t.id} disabled={isFull}>
                        #{t.tableNumber} {t.name} ({t.assignedGuests.length}/{t.capacity} {isFull ? "- مكتملة" : ""})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">رقم المقعد (اختياري)</label>
                <input
                  type="number"
                  min="1"
                  placeholder="مثال: 4"
                  value={seatNumber}
                  onChange={(e) => setSeatNumber(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">ملاحظات المقعد</label>
                <input
                  type="text"
                  placeholder="مثال: بالقرب من المسرح"
                  value={assignNotes}
                  onChange={(e) => setAssignNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAssigningGuest(null)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-medium hover:bg-slate-50"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isPending || !targetTableId}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm disabled:opacity-50"
                >
                  {isPending ? "جاري التخصيص..." : "تأكيد الجلوس"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
}
