"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Undo2,
  RotateCcw,
  Download,
  Heart,
  Trash2,
  Search,
  Lock,
  Send,
  Plus,
  Minus,
  Sparkles,
} from "lucide-react";
import {
  COOKIE_SHAPES,
  ICING_COLORS,
  TOPPING_COLORS,
  PRESET_COOKIES,
  sanitizeCookieDesign,
  drawCookieDesign,
  renderCookieKeepsakeCard,
  renderCookieTrayCollage,
  type CookieDesign,
  type CookieTopping,
  type ToppingKind,
  type SavedCookieWish,
} from "./cookieStudioModel";

export interface SweetArrivalCookieStudioProps {
  babyName: string;
  showBabyNameOnExport: boolean;
  dateLabel?: string;
  isAr: boolean;
  isPreview?: boolean;
  refImageUrl: string;
  wishes: SavedCookieWish[];
  onAddWish: (wish: Omit<SavedCookieWish, "id" | "createdAt" | "favorite" | "bakerySpecVersion">) => Promise<{ persisted: boolean }>;
  onToggleFavorite: (id: string) => void;
  onDeleteWish: (id: string) => void;
}

const TOPPING_TOOLS: Array<{ kind: ToppingKind; ar: string; en: string }> = [
  { kind: "sugar_pearl", ar: "لؤلؤ سكر", en: "Pearl" },
  { kind: "mini_flower", ar: "زهرة صغيرة", en: "Flower" },
  { kind: "dot", ar: "نقطة ملونة", en: "Dot" },
  { kind: "icing_swirl", ar: "خط كريمة", en: "Swirl" },
  { kind: "ring", ar: "زخرفة دائرية", en: "Ring" },
  { kind: "initial", ar: "حرف الاسم", en: "Initial" },
];

function CookieMiniThumb({ design }: { design: CookieDesign }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
    drawCookieDesign(ctx, design, c.width / 2, c.height / 2, c.width * 0.36);
  }, [design]);
  return <canvas ref={ref} width={140} height={140} className="w-20 h-20 object-contain mx-auto" />;
}

export function SweetArrivalCookieStudio({
  babyName,
  showBabyNameOnExport,
  dateLabel,
  isAr,
  isPreview = true,
  refImageUrl,
  wishes,
  onAddWish,
  onToggleFavorite,
  onDeleteWish,
}: SweetArrivalCookieStudioProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [role, setRole] = useState<"guest" | "parent">("guest");
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  const [design, setDesign] = useState<CookieDesign>({
    shape: "onesie",
    icing: "vanilla",
    toppings: [
      { id: "init-1", kind: "mini_flower", x: -0.1, y: -0.05, scale: 1, color: "#EEA783" },
      { id: "init-2", kind: "sugar_pearl", x: 0.12, y: 0.08, scale: 0.9, color: "#D7AF69" },
    ],
  });
  const [history, setHistory] = useState<CookieDesign[]>([]);
  const [selectedToppingId, setSelectedToppingId] = useState<string | null>(null);
  const [activeToolColor, setActiveToolColor] = useState<string>(TOPPING_COLORS[1] ?? "#A6BB91");
  const [initialChar, setInitialChar] = useState("ت");

  // Dragging topping state
  const dragRef = useRef<{ active: boolean; id: string | null }>({ active: false, id: null });

  // Guest wish form
  const [senderName, setSenderName] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmNote, setConfirmNote] = useState<string | null>(null);
  const [errorNote, setErrorNote] = useState<string | null>(null);

  // Parent tray filters
  const [search, setSearch] = useState("");
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [activeWishId, setActiveWishId] = useState<string | null>(null);

  const pushHistory = (next: CookieDesign) => {
    setHistory((h) => [...h.slice(-15), design]);
    setDesign(sanitizeCookieDesign(next));
  };

  const handleUndo = () => {
    const prev = history[history.length - 1];
    if (!prev) return;
    setHistory((h) => h.slice(0, -1));
    setDesign(prev);
  };

  const handleReset = () => {
    setHistory((h) => [...h.slice(-15), design]);
    setDesign({ shape: "circle", icing: "vanilla", toppings: [] });
    setSelectedToppingId(null);
  };

  const addTopping = (kind: ToppingKind) => {
    const id = `t-${Date.now()}-${design.toppings.length}`;
    const nextItem: CookieTopping = {
      id,
      kind,
      x: 0,
      y: 0,
      scale: 1,
      color: activeToolColor,
      letter: kind === "initial" ? (initialChar.trim().slice(0, 1) || "ت") : undefined,
    };
    pushHistory({ ...design, toppings: [...design.toppings, nextItem] });
    setSelectedToppingId(id);
  };

  const removeSelectedTopping = () => {
    if (!selectedToppingId) return;
    pushHistory({
      ...design,
      toppings: design.toppings.filter((t) => t.id !== selectedToppingId),
    });
    setSelectedToppingId(null);
  };

  const scaleSelectedTopping = (delta: number) => {
    if (!selectedToppingId) return;
    setDesign((prev) => ({
      ...prev,
      toppings: prev.toppings.map((t) =>
        t.id === selectedToppingId
          ? { ...t, scale: Math.max(0.6, Math.min(1.8, Number((t.scale + delta).toFixed(2)))) }
          : t
      ),
    }));
  };

  // Repaint main preview canvas
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
    // Warm marble backdrop ring
    ctx.fillStyle = "#FCFAF4";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = "rgba(166,187,145,0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(c.width / 2, c.height / 2, c.width * 0.44, 0, Math.PI * 2);
    ctx.stroke();

    drawCookieDesign(ctx, design, c.width / 2, c.height / 2, c.width * 0.34);

    // Highlight selected topping ring
    const sel = design.toppings.find((t) => t.id === selectedToppingId);
    if (sel) {
      const r = c.width * 0.34;
      const sx = c.width / 2 + sel.x * r * 2;
      const sy = c.height / 2 + sel.y * r * 2;
      ctx.strokeStyle = "#684835";
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(sx, sy, 22 * sel.scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }, [design, selectedToppingId]);

  const toNormalized = (clientX: number, clientY: number) => {
    const c = canvasRef.current;
    if (!c) return { x: 0, y: 0 };
    const rect = c.getBoundingClientRect();
    const r = rect.width * 0.34;
    return {
      x: Math.max(-0.42, Math.min(0.42, (clientX - rect.left - rect.width / 2) / (r * 2))),
      y: Math.max(-0.42, Math.min(0.42, (clientY - rect.top - rect.height / 2) / (r * 2))),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = toNormalized(e.clientX, e.clientY);
    const hit = [...design.toppings]
      .reverse()
      .find((t) => Math.hypot(t.x - pt.x, t.y - pt.y) < 0.14 * t.scale);
    if (hit) {
      setSelectedToppingId(hit.id);
      dragRef.current = { active: true, id: hit.id };
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } else {
      setSelectedToppingId(null);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active || !dragRef.current.id) return;
    const pt = toNormalized(e.clientX, e.clientY);
    const targetId = dragRef.current.id;
    setDesign((prev) => ({
      ...prev,
      toppings: prev.toppings.map((t) =>
        t.id === targetId ? { ...t, x: pt.x, y: pt.y } : t
      ),
    }));
  };

  const handlePointerUp = () => {
    dragRef.current = { active: false, id: null };
  };

  const handleDownloadKeepsake = (size: "square" | "story", customWish?: SavedCookieWish) => {
    const out = document.createElement("canvas");
    out.width = 1080;
    out.height = size === "story" ? 1920 : 1080;
    renderCookieKeepsakeCard(out, {
      design: customWish ? customWish.design : design,
      senderName: customWish ? customWish.senderName : senderName.trim() || (isAr ? "محبّكم" : "Guest"),
      babyName: showBabyNameOnExport ? babyName : undefined,
      message: customWish ? customWish.message : message.trim() || (isAr ? "ألف مبروك قدوم المولود" : "Warm congratulations!"),
      dateLabel,
      isAr,
    });
    const link = document.createElement("a");
    link.download = size === "story" ? "sweet-arrival-cookie-1080x1920.png" : "sweet-arrival-cookie-1080x1080.png";
    link.href = out.toDataURL("image/png");
    link.click();
  };

  const handleDownloadTray = () => {
    const out = document.createElement("canvas");
    renderCookieTrayCollage(out, { babyName, wishes, isAr });
    const link = document.createElement("a");
    link.download = "sweet-arrival-cookie-tray-1080x1080.png";
    link.href = out.toDataURL("image/png");
    link.click();
  };

  const handleSubmitCookie = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorNote(null);
    if (!senderName.trim() || !message.trim()) {
      setErrorNote(isAr ? "يرجى كتابة الاسم ورسالة التهنئة قبل الإرسال." : "Please enter your name and wish message.");
      return;
    }
    setSubmitting(true);
    try {
      const safe = sanitizeCookieDesign(design);
      const res = await onAddWish({
        senderName: senderName.trim(),
        message: message.trim(),
        design: safe,
      });
      setConfirmNote(
        res.persisted
          ? isAr ? "أضفت حلاوتك إلى فرحتنا" : "You added your sweetness to our joy!"
          : isAr
            ? "أضفت حلاوتك إلى فرحتنا (معاينة محلية — الحفظ الدائم للوالدين يتطلب جدول cookie_wishes وPostgreSQL)."
            : "Added to local tray preview (permanent storage requires a PostgreSQL cookie_wishes table)."
      );
      setSenderName("");
      setMessage("");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredWishes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return wishes.filter((w) => {
      if (onlyFavs && !w.favorite) return false;
      if (!q) return true;
      return w.senderName.toLowerCase().includes(q) || w.message.toLowerCase().includes(q);
    });
  }, [wishes, search, onlyFavs]);

  const activeWish = wishes.find((w) => w.id === activeWishId) || null;

  return (
    <section
      data-testid="sa-cookie-studio"
      className="rounded-[28px] border border-[#A6BB91]/40 bg-[#FFF4DE] text-[#684835] overflow-hidden shadow-xl"
    >
      {/* Header */}
      <div className="p-5 sm:p-7 border-b border-[#A6BB91]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FCFAF4]">
        <div>
          <p className="text-[11px] font-bold tracking-[0.22em] text-[#7D9668] uppercase">
            {isAr ? "الميزة الحصرية · THE COOKIE DECORATING STUDIO" : "THE COOKIE DECORATING STUDIO"}
          </p>
          <h3 className="mt-1 text-2xl sm:text-3xl font-bold text-[#684835]">
            {isAr ? "استوديو الكوكيز وصينية السعادة" : "Cookie Studio & Family Tray"}
          </h3>
          <p className="mt-1 text-xs text-[#866855]">
            {isAr
              ? "تصميم الكوكيز اختياري وتذكار رقمي — رسائل الضيوف خاصة تماماً ولا تظهر لبقية المدعوين."
              : "Optional digital keepsake — guest messages remain strictly private to the parents."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            data-testid="sa-cookie-role-guest"
            onClick={() => setRole("guest")}
            className={`px-3.5 py-2 rounded-full text-xs font-bold border ${
              role === "guest" ? "bg-[#684835] text-[#FCFAF4] border-[#684835]" : "border-[#684835]/30 text-[#684835]"
            }`}
          >
            {isAr ? "استوديو الضيف" : "Guest Studio"}
          </button>
          {isPreview && (
            <button
              type="button"
              data-testid="sa-cookie-role-parent"
              onClick={() => setRole("parent")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border ${
                role === "parent" ? "bg-[#A6BB91] text-[#2F3B26] border-[#A6BB91]" : "border-[#A6BB91] text-[#556B44]"
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              {isAr ? "صينية السعادة (للوالدين)" : "Family Tray (Parents)"}
              <span className="px-1.5 py-0.5 rounded-full bg-white/70 text-[10px]">{wishes.length}</span>
            </button>
          )}
        </div>
      </div>

      {role === "guest" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Interactive Canvas */}
          <div className="lg:col-span-6 p-5 sm:p-7 flex flex-col items-center justify-center bg-[#FCFAF4] border-b lg:border-b-0 lg:border-e border-[#A6BB91]/20 gap-4">
            <canvas
              ref={canvasRef}
              width={420}
              height={420}
              data-testid="sa-cookie-canvas"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="w-full max-w-[340px] aspect-square rounded-3xl border border-[#A6BB91]/35 shadow-inner cursor-grab active:cursor-grabbing touch-none"
            />
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                data-testid="sa-cookie-undo"
                onClick={handleUndo}
                disabled={history.length === 0}
                className="inline-flex items-center gap-1 rounded-full border border-[#684835]/30 bg-white px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
              >
                <Undo2 className="w-3.5 h-3.5" /> {isAr ? "تراجع" : "Undo"}
              </button>
              <button
                type="button"
                data-testid="sa-cookie-reset"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-full border border-[#684835]/30 bg-white px-3 py-1.5 text-xs font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" /> {isAr ? "إعادة ضبط" : "Reset"}
              </button>
              {selectedToppingId && (
                <>
                  <button type="button" onClick={() => scaleSelectedTopping(0.15)} className="p-1.5 rounded-full bg-[#A6BB91]/30" aria-label="Scale up"><Plus className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={() => scaleSelectedTopping(-0.15)} className="p-1.5 rounded-full bg-[#A6BB91]/30" aria-label="Scale down"><Minus className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={removeSelectedTopping} className="p-1.5 rounded-full bg-rose-100 text-rose-700" aria-label="Delete topping"><Trash2 className="w-3.5 h-3.5" /></button>
                </>
              )}
            </div>

            <div className="flex items-center gap-3 w-full max-w-[340px] rounded-2xl border border-[#A6BB91]/30 bg-[#FFF4DE]/70 p-2">
              <img src={refImageUrl} alt={isAr ? "مرجع الكوكيز وأكياس الكريمة" : "Cookie studio reference"} className="w-14 h-14 rounded-xl object-cover shrink-0" />
              <p className="text-[11px] text-[#7A5B47] leading-relaxed">
                {isAr
                  ? "اسحبي أي زخرفة على القطعة لتحريكها أو كبّريها واحذفيها بسهولة."
                  : "Drag any topping to reposition, resize, or remove it cleanly."}
              </p>
            </div>
          </div>

          {/* 5-Step Controls */}
          <div className="lg:col-span-6 p-5 sm:p-7 space-y-5 text-xs">
            {/* Step Pills */}
            <div className="flex flex-wrap gap-1.5">
              {([
                [1, "1. الشكل"],
                [2, "2. التغطية"],
                [3, "3. التزيين"],
                [4, "4. التهنئة"],
                [5, "5. المعاينة"],
              ] as const).map(([n, label]) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setStep(n)}
                  className={`px-3 py-1.5 rounded-full font-bold border ${
                    step === n ? "bg-[#684835] text-[#FCFAF4] border-[#684835]" : "bg-[#FCFAF4] border-[#A6BB91]/40"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Quick Presets */}
            <div className="space-y-1.5">
              <span className="font-bold text-[#684835] inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#EEA783]" /> {isAr ? "قوالب جاهزة سريعة:" : "Quick Presets:"}
              </span>
              <div className="flex flex-wrap gap-2">
                {PRESET_COOKIES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => pushHistory(p.design)}
                    className="px-3 py-1 rounded-full bg-white border border-[#A6BB91]/45 text-[11px] font-semibold hover:border-[#684835]"
                  >
                    {isAr ? p.ar : p.en}
                  </button>
                ))}
              </div>
            </div>

            {step === 1 && (
              <div className="grid grid-cols-3 gap-2">
                {COOKIE_SHAPES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    data-testid={`sa-shape-${s.id}`}
                    onClick={() => pushHistory({ ...design, shape: s.id })}
                    className={`rounded-xl border py-3 px-2 font-bold ${
                      design.shape === s.id ? "bg-[#684835] text-[#FCFAF4] border-[#684835]" : "bg-white border-[#A6BB91]/35"
                    }`}
                  >
                    {isAr ? s.ar : s.en}
                  </button>
                ))}
              </div>
            )}

            {step === 2 && (
              <div className="grid grid-cols-3 gap-2">
                {ICING_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => pushHistory({ ...design, icing: c.id })}
                    className={`rounded-xl border p-2.5 flex items-center gap-2 font-bold ${
                      design.icing === c.id ? "border-[#684835] ring-2 ring-[#684835]/30 bg-white" : "border-[#A6BB91]/35 bg-white"
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full border" style={{ backgroundColor: c.hex, borderColor: c.border }} />
                    <span>{isAr ? c.ar : c.en}</span>
                  </button>
                ))}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{isAr ? "لون الزخرفة:" : "Color:"}</span>
                  {TOPPING_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setActiveToolColor(hex)}
                      className={`w-6 h-6 rounded-full border-2 ${activeToolColor === hex ? "border-[#684835] scale-110" : "border-[#A6BB91]/40"}`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                  <input
                    type="text"
                    maxLength={1}
                    value={initialChar}
                    onChange={(e) => setInitialChar(e.target.value)}
                    aria-label="Initial letter"
                    className="w-10 text-center rounded-lg border border-[#A6BB91]/50 bg-white py-1 font-bold"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {TOPPING_TOOLS.map((tool) => (
                    <button
                      key={tool.kind}
                      type="button"
                      onClick={() => addTopping(tool.kind)}
                      className="rounded-xl border border-[#A6BB91]/45 bg-white py-2.5 px-2 font-bold hover:bg-[#A6BB91]/20"
                    >
                      + {isAr ? tool.ar : tool.en}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {(step === 4 || step === 5) && (
              <form onSubmit={handleSubmitCookie} className="space-y-3">
                <input
                  type="text"
                  data-testid="sa-cookie-sender"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder={isAr ? "اسمك الكريم" : "Your Name"}
                  className="w-full rounded-xl border border-[#A6BB91]/45 bg-white px-3.5 py-2.5"
                />
                <textarea
                  rows={3}
                  data-testid="sa-cookie-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={isAr ? "اكتبي رسالة تهنئة قصيرة للمولود..." : "Write a short wish message..."}
                  className="w-full rounded-xl border border-[#A6BB91]/45 bg-white px-3.5 py-2.5"
                />
                {errorNote && <p className="text-rose-700 font-semibold">{errorNote}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  data-testid="sa-cookie-submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#684835] py-3 text-sm font-bold text-[#FCFAF4]"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? (isAr ? "جارٍ الإرسال..." : "Sending...") : (isAr ? "إرسال إلى صينية السعادة" : "Send to Cookie Tray")}
                </button>
                {confirmNote && (
                  <p data-testid="sa-cookie-confirmed" className="rounded-xl border border-[#A6BB91] bg-[#A6BB91]/20 p-3 text-[#3E4F33] font-semibold">
                    {confirmNote}
                  </p>
                )}
              </form>
            )}

            <div className="flex flex-wrap gap-2 pt-2 border-t border-[#A6BB91]/25">
              <button
                type="button"
                data-testid="sa-export-cookie-square"
                onClick={() => handleDownloadKeepsake("square")}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#684835]/40 bg-white px-3.5 py-2 font-bold"
              >
                <Download className="w-3.5 h-3.5" /> PNG 1080×1080
              </button>
              <button
                type="button"
                data-testid="sa-export-cookie-story"
                onClick={() => handleDownloadKeepsake("story")}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#A6BB91] bg-[#A6BB91]/20 px-3.5 py-2 font-bold"
              >
                <Download className="w-3.5 h-3.5" /> PNG 1080×1920
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Parents' Private Family Cookie Tray */
        <div className="p-5 sm:p-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 absolute top-1/2 -translate-y-1/2 start-3 text-[#866855]" />
              <input
                type="text"
                data-testid="sa-tray-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isAr ? "بحث باسم المرسل..." : "Search sender..."}
                className="w-full rounded-xl border border-[#A6BB91]/45 bg-white ps-9 pe-3 py-2 text-xs"
              />
            </div>
            <button
              type="button"
              onClick={() => setOnlyFavs((f) => !f)}
              className={`inline-flex items-center gap-1 rounded-full border px-3.5 py-2 text-xs font-bold ${
                onlyFavs ? "bg-[#EEA783] text-white border-[#EEA783]" : "bg-white border-[#A6BB91]/40"
              }`}
            >
              <Heart className="w-3.5 h-3.5" /> {isAr ? "المفضلة فقط" : "Favorites"}
            </button>
            <button
              type="button"
              data-testid="sa-export-tray-btn"
              onClick={handleDownloadTray}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#684835] px-4 py-2 text-xs font-bold text-[#FCFAF4]"
            >
              <Download className="w-3.5 h-3.5" /> {isAr ? "تحميل لوحة الصينية PNG" : "Download Tray PNG"}
            </button>
          </div>

          {activeWish && (
            <div className="rounded-2xl border border-[#684835]/30 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-3">
                <CookieMiniThumb design={activeWish.design} />
                <div>
                  <p className="font-bold text-sm text-[#684835]">{activeWish.senderName}</p>
                  <p className="text-[#866855] mt-1">{activeWish.message}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleDownloadKeepsake("square", activeWish)}
                className="rounded-full border border-[#684835]/35 px-3.5 py-2 font-bold shrink-0"
              >
                {isAr ? "تحميل هذه القطعة" : "Download Cookie"}
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredWishes.map((w) => (
              <div key={w.id} className="rounded-2xl border border-[#A6BB91]/35 bg-[#FCFAF4] p-4 text-center space-y-2">
                <button type="button" onClick={() => setActiveWishId(w.id)} className="w-full">
                  <CookieMiniThumb design={w.design} />
                  <p className="font-bold text-sm text-[#684835] mt-1">{w.senderName}</p>
                  <p className="text-[11px] text-[#866855] line-clamp-2">{w.message}</p>
                </button>
                <div className="flex items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(w.id)}
                    className={`p-1.5 rounded-full ${w.favorite ? "bg-[#EEA783]/25 text-[#D16B3E]" : "text-[#866855]"}`}
                    aria-label="Favorite"
                  >
                    <Heart className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteWish(w.id)}
                    className="p-1.5 rounded-full text-rose-700 hover:bg-rose-50"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
