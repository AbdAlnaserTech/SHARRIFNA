"use client";

import React, { useState, useRef } from "react";
import {
  Gift,
  Plus,
  Trash2,
  Lock,
  ExternalLink,
  CheckCircle2,
  Upload,
  X,
  Edit3,
} from "lucide-react";

export interface WishlistReservation {
  id: string;
  guestName: string;
  quantity: number;
  createdAt: string;
  received: boolean;
}

export interface BabyWishlistItem {
  id: string;
  skuHint: string;
  title: string;
  description: string;
  imageUrl?: string | null;
  preferredColor: string;
  size: string;
  quantityRequested: number;
  externalUrl?: string | null;
  reservations: WishlistReservation[];
}

export interface BabyBoutiqueWishlistProps {
  isAr: boolean;
  isPreview?: boolean;
  guestSessionName: string;
  items: BabyWishlistItem[];
  isClosed: boolean;
  onToggleClosed: () => void;
  onChangeItems: React.Dispatch<React.SetStateAction<BabyWishlistItem[]>>;
  /** Optional real atomic server callbacks for future PostgreSQL integration */
  onReserveRemote?: (itemId: string, guestName: string) => Promise<void>;
  onCancelRemote?: (itemId: string, reservationId: string) => Promise<void>;
}

export function BabyBoutiqueWishlist({
  isAr,
  isPreview = true,
  guestSessionName,
  items,
  isClosed,
  onToggleClosed,
  onChangeItems,
  onReserveRemote,
  onCancelRemote,
}: BabyBoutiqueWishlistProps) {
  const [role, setRole] = useState<"guest" | "parent">("guest");
  const [reserverName, setReserverName] = useState(guestSessionName || "");
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [myReservations, setMyReservations] = useState<Record<string, string>>({});
  const lockRef = useRef<Set<string>>(new Set());

  // Parent add/edit form
  const [formOpen, setFormOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("");
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [extUrl, setExtUrl] = useState("");
  const [imgUrl, setImgUrl] = useState<string | null>(null);

  const resetForm = () => {
    setEditId(null);
    setTitle("");
    setDescription("");
    setColor("");
    setSize("");
    setQty(1);
    setExtUrl("");
    setImgUrl(null);
    setFormOpen(false);
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (editId) {
      onChangeItems((prev) =>
        prev.map((it) =>
          it.id === editId
            ? {
                ...it,
                title: title.trim(),
                description: description.trim(),
                preferredColor: color.trim(),
                size: size.trim(),
                quantityRequested: Math.max(1, qty),
                externalUrl: extUrl.trim() || null,
                imageUrl: imgUrl,
              }
            : it
        )
      );
    } else {
      onChangeItems((prev) => [
        {
          id: `gift-${Date.now()}-${prev.length}`,
          skuHint: `BB-WISH-${prev.length + 1}`,
          title: title.trim(),
          description: description.trim(),
          preferredColor: color.trim(),
          size: size.trim(),
          quantityRequested: Math.max(1, qty),
          externalUrl: extUrl.trim() || null,
          imageUrl: imgUrl,
          reservations: [],
        },
        ...prev,
      ]);
    }
    resetForm();
  };

  const startEdit = (item: BabyWishlistItem) => {
    setEditId(item.id);
    setTitle(item.title);
    setDescription(item.description);
    setColor(item.preferredColor);
    setSize(item.size);
    setQty(item.quantityRequested);
    setExtUrl(item.externalUrl || "");
    setImgUrl(item.imageUrl || null);
    setFormOpen(true);
  };

  const handleReserve = async (item: BabyWishlistItem) => {
    setNotice(null);
    if (isClosed) {
      setNotice({ type: "err", text: isAr ? "قائمة الهدايا مغلقة حالياً." : "Wishlist is currently closed." });
      return;
    }
    const gName = reserverName.trim() || guestSessionName.trim();
    if (!gName) {
      setNotice({ type: "err", text: isAr ? "أدخلي اسمك الكريم قبل حجز الهدية." : "Please enter your name before reserving." });
      return;
    }
    // Synchronous mutex prevents double-booking on rapid concurrent clicks
    if (lockRef.current.has(item.id)) return;
    if (myReservations[item.id]) {
      setNotice({ type: "err", text: isAr ? "تم حجز هذه الهدية من جلستك مسبقاً." : "Already reserved by your session." });
      return;
    }
    const reservedCount = item.reservations.reduce((sum, r) => sum + r.quantity, 0);
    if (reservedCount >= item.quantityRequested) {
      setNotice({ type: "err", text: isAr ? "اكتملت الكمية المطلوبة لهذه الهدية." : "This gift is fully reserved." });
      return;
    }

    lockRef.current.add(item.id);
    try {
      if (onReserveRemote) {
        await onReserveRemote(item.id, gName);
      }
      const resId = `res-${Date.now()}`;
      let applied = false;
      onChangeItems((prev) =>
        prev.map((it) => {
          if (it.id !== item.id) return it;
          const used = it.reservations.reduce((s, r) => s + r.quantity, 0);
          if (used >= it.quantityRequested) return it;
          applied = true;
          return {
            ...it,
            reservations: [
              ...it.reservations,
              {
                id: resId,
                guestName: gName,
                quantity: 1,
                createdAt: new Date().toISOString(),
                received: false,
              },
            ],
          };
        })
      );
      if (applied) {
        setMyReservations((prev) => ({ ...prev, [item.id]: resId }));
        setNotice({
          type: "ok",
          text: onReserveRemote
            ? isAr ? `تم حجز "${item.title}" بنجاح.` : `Reserved "${item.title}".`
            : isAr
              ? `تم حجز "${item.title}" في المعاينة المحلية (يتطلب جدول wishlist + قفل ذري في PostgreSQL لمنع التزامن بين عدة مستخدمين).`
              : `Reserved "${item.title}" locally (server atomic locking requires PostgreSQL wishlist tables).`,
        });
      }
    } catch {
      setNotice({ type: "err", text: isAr ? "تعذّر إتمام الحجز، حاولي مجدداً." : "Reservation failed." });
    } finally {
      lockRef.current.delete(item.id);
    }
  };

  const handleCancelReservation = async (itemId: string, reservationId: string) => {
    if (onCancelRemote) {
      await onCancelRemote(itemId, reservationId);
    }
    onChangeItems((prev) =>
      prev.map((it) =>
        it.id === itemId
          ? { ...it, reservations: it.reservations.filter((r) => r.id !== reservationId) }
          : it
      )
    );
    setMyReservations((prev) => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
    setNotice({ type: "ok", text: isAr ? "تم إلغاء الحجز وتحديث الكمية المتاحة." : "Reservation canceled." });
  };

  const toggleReceived = (itemId: string, reservationId: string) => {
    onChangeItems((prev) =>
      prev.map((it) =>
        it.id === itemId
          ? {
              ...it,
              reservations: it.reservations.map((r) =>
                r.id === reservationId ? { ...r, received: !r.received } : r
              ),
            }
          : it
      )
    );
  };

  return (
    <section
      data-testid="bb-wishlist"
      className="rounded-[28px] border border-[#812D46]/25 bg-[#FFF4E8] text-[#422B2B] p-5 sm:p-8 shadow-xl space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#B79768]/25 pb-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.22em] text-[#812D46] uppercase">
            {isAr ? "الميزة التجارية الاختيارية · BABY GIFT WISHLIST" : "OPTIONAL · BABY GIFT WISHLIST"}
          </p>
          <h3 className="mt-1 text-2xl font-bold text-[#422B2B]">
            {isAr ? "قائمة أمنيات المولودة" : "Baby Gift Wishlist"}
          </h3>
          <p className="mt-1 text-[11px] text-[#6E5252]">
            {isAr
              ? "حجز الهدية لا يمثل عملية شراء أو دفع أو شحن. لا تظهر أسماء الحاجزين لبقية الضيوف."
              : "Reserving a gift is not a purchase, payment, or shipment. Reserver names remain strictly hidden from guests."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            data-testid="bb-wish-role-guest"
            onClick={() => setRole("guest")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border ${
              role === "guest" ? "bg-[#812D46] text-[#FFF4E8] border-[#812D46]" : "border-[#812D46]/30 text-[#812D46]"
            }`}
          >
            {isAr ? "عرض الضيف" : "Guest View"}
          </button>
          {isPreview && (
            <button
              type="button"
              data-testid="bb-wish-role-parent"
              onClick={() => setRole("parent")}
              className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-bold border ${
                role === "parent" ? "bg-[#422B2B] text-[#FFF4E8] border-[#422B2B]" : "border-[#422B2B]/30 text-[#422B2B]"
              }`}
            >
              <Lock className="w-3 h-3" />
              {isAr ? "إدارة الوالدين" : "Parents Manage"}
            </button>
          )}
        </div>
      </div>

      {role === "guest" && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <input
            type="text"
            data-testid="bb-wish-reserver-name"
            value={reserverName}
            onChange={(e) => setReserverName(e.target.value)}
            placeholder={isAr ? "اسمك لحجز الهدية (خاص للوالدين فقط)" : "Your name to reserve (visible to parents only)"}
            className="flex-1 rounded-xl border border-[#B79768]/40 bg-white px-3.5 py-2 text-xs text-[#422B2B]"
          />
          {isClosed && (
            <span className="text-xs font-bold text-[#812D46]">
              {isAr ? "القائمة مغلقة" : "Wishlist closed"}
            </span>
          )}
        </div>
      )}

      {role === "parent" && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="bb-wish-add-btn"
            onClick={() => {
              resetForm();
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#812D46] px-4 py-2 text-xs font-bold text-[#FFF4E8]"
          >
            <Plus className="w-3.5 h-3.5" />
            {isAr ? "إضافة هدية" : "Add Gift"}
          </button>
          <button
            type="button"
            onClick={onToggleClosed}
            className="rounded-full border border-[#422B2B]/35 px-4 py-2 text-xs font-semibold text-[#422B2B]"
          >
            {isClosed ? (isAr ? "إعادة فتح القائمة" : "Reopen List") : (isAr ? "إغلاق القائمة" : "Close List")}
          </button>
        </div>
      )}

      {role === "parent" && formOpen && (
        <form onSubmit={handleSaveItem} className="rounded-2xl border border-[#B79768]/40 bg-white p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#812D46]">{editId ? (isAr ? "تعديل هدية" : "Edit Gift") : (isAr ? "هدية جديدة" : "New Gift")}</span>
            <button type="button" onClick={resetForm}><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            <input required type="text" placeholder={isAr ? "اسم الهدية" : "Gift name"} value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-lg border border-[#B79768]/40 px-3 py-2" />
            <input type="text" placeholder={isAr ? "اللون المفضل" : "Preferred color"} value={color} onChange={(e) => setColor(e.target.value)} className="rounded-lg border border-[#B79768]/40 px-3 py-2" />
            <input type="text" placeholder={isAr ? "المقاس" : "Size"} value={size} onChange={(e) => setSize(e.target.value)} className="rounded-lg border border-[#B79768]/40 px-3 py-2" />
            <input type="number" min={1} max={20} value={qty} onChange={(e) => setQty(Number(e.target.value))} className="rounded-lg border border-[#B79768]/40 px-3 py-2" />
            <input type="url" placeholder={isAr ? "رابط منتج اختياري" : "Optional product URL"} value={extUrl} onChange={(e) => setExtUrl(e.target.value)} className="rounded-lg border border-[#B79768]/40 px-3 py-2 sm:col-span-2" />
            <input type="text" placeholder={isAr ? "وصف مختصر" : "Short description"} value={description} onChange={(e) => setDescription(e.target.value)} className="rounded-lg border border-[#B79768]/40 px-3 py-2 sm:col-span-2" />
            <label className="inline-flex items-center justify-center gap-1.5 cursor-pointer rounded-lg border border-dashed border-[#812D46]/40 px-3 py-2 text-[#812D46]">
              <Upload className="w-3.5 h-3.5" />
              {isAr ? "صورة الهدية" : "Gift Image"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setImgUrl(URL.createObjectURL(f));
                }}
              />
            </label>
          </div>
          <button type="submit" className="rounded-full bg-[#812D46] px-5 py-2 font-bold text-[#FFF4E8]">
            {isAr ? "حفظ الهدية" : "Save Gift"}
          </button>
        </form>
      )}

      {notice && (
        <div
          data-testid="bb-wish-notice"
          className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-center gap-2 ${
            notice.type === "ok"
              ? "border-emerald-700/30 bg-emerald-50 text-emerald-900"
              : "border-rose-400/40 bg-rose-50 text-rose-800"
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice.text}</span>
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#B79768]/45 p-8 text-center text-xs text-[#6E5252]">
          <Gift className="w-7 h-7 text-[#B79768] mx-auto mb-2" />
          {isAr
            ? "لا توجد هدايا مضافة بعد — لا تُضاف أي منتجات افتراضية في الدعوة المنشورة."
            : "No gifts added yet — zero default items appear on published invites."}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => {
            const reservedQty = item.reservations.reduce((s, r) => s + r.quantity, 0);
            const remaining = Math.max(0, item.quantityRequested - reservedQty);
            const myResId = myReservations[item.id];
            return (
              <div
                key={item.id}
                data-testid={`bb-gift-card-${item.id}`}
                className="rounded-2xl border border-[#B79768]/30 bg-white p-4 space-y-3 flex flex-col justify-between"
              >
                <div className="flex gap-3">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.title} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-[#F3C7B4]/35 flex items-center justify-center shrink-0">
                      <Gift className="w-6 h-6 text-[#812D46]" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-sm text-[#422B2B] truncate">{item.title}</h4>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        remaining > 0 ? "bg-[#F3C7B4]/45 text-[#812D46]" : "bg-stone-200 text-stone-600"
                      }`}>
                        {remaining > 0
                          ? isAr ? `متاح ${remaining} / ${item.quantityRequested}` : `${remaining}/${item.quantityRequested} left`
                          : isAr ? "محجوزة بالكامل" : "Reserved"}
                      </span>
                    </div>
                    {item.description && <p className="text-[11px] text-[#6E5252] mt-1">{item.description}</p>}
                    <p className="text-[10px] text-[#812D46]/80 mt-1">
                      {[item.preferredColor, item.size].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                </div>

                {role === "guest" ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#B79768]/15">
                    {item.externalUrl && (
                      <a href={item.externalUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] text-[#812D46] hover:underline">
                        <ExternalLink className="w-3 h-3" />
                        {isAr ? "رابط مرجعي" : "Reference"}
                      </a>
                    )}
                    {myResId ? (
                      <button
                        type="button"
                        onClick={() => handleCancelReservation(item.id, myResId)}
                        className="ms-auto rounded-full border border-[#812D46]/40 px-3.5 py-1.5 text-[11px] font-semibold text-[#812D46]"
                      >
                        {isAr ? "إلغاء حجزي" : "Cancel Reservation"}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={remaining <= 0 || isClosed}
                        data-testid={`bb-reserve-btn-${item.id}`}
                        onClick={() => handleReserve(item)}
                        className="ms-auto rounded-full bg-[#812D46] px-4 py-1.5 text-[11px] font-bold text-[#FFF4E8] disabled:opacity-40"
                      >
                        {isAr ? "حجز الهدية" : "Reserve Gift"}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2 pt-2 border-t border-[#B79768]/15 text-[11px]">
                    {item.reservations.length > 0 && (
                      <div className="space-y-1">
                        {item.reservations.map((r) => (
                          <div key={r.id} className="flex items-center justify-between bg-[#FFF4E8] rounded-lg px-2.5 py-1.5">
                            <span className="font-semibold text-[#422B2B]">{r.guestName}</span>
                            <button
                              type="button"
                              onClick={() => toggleReceived(item.id, r.id)}
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                r.received ? "bg-emerald-100 text-emerald-800" : "bg-[#DDA5B1]/40 text-[#812D46]"
                              }`}
                            >
                              {r.received ? (isAr ? "تم الاستلام" : "Received") : (isAr ? "تحديد كمستلمة" : "Mark Received")}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-2 justify-end">
                      <button type="button" onClick={() => startEdit(item)} className="inline-flex items-center gap-1 text-[#422B2B]">
                        <Edit3 className="w-3 h-3" /> {isAr ? "تعديل" : "Edit"}
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeItems((prev) => prev.filter((x) => x.id !== item.id))}
                        className="inline-flex items-center gap-1 text-rose-700"
                      >
                        <Trash2 className="w-3 h-3" /> {isAr ? "حذف" : "Delete"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
