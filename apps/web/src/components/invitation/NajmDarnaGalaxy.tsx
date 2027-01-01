"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  Search,
  Trash2,
  Download,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  List,
  Orbit,
  Sparkles,
  Lock,
  Send,
  FileJson,
  X,
} from "lucide-react";
import { seededUnit } from "./najmDarnaAstronomy";

export interface NajmWishStar {
  id: string;
  senderName: string;
  message: string;
  color: string;
  createdAt: string;
  /** Deterministic orbital coordinates in 3D unit sphere */
  theta: number;
  phi: number;
  radius: number;
}

export interface NajmDarnaGalaxyProps {
  babyName: string;
  isAr: boolean;
  isPreview?: boolean;
  reducedMotion: boolean;
  wishes: NajmWishStar[];
  onAddWish: (wish: Omit<NajmWishStar, "id" | "createdAt" | "theta" | "phi" | "radius">) => Promise<{ persisted: boolean }>;
  onDeleteWish: (id: string) => void;
  /** If true, Parents' dashboard tab can be opened directly (preview/host only) */
  allowParentDashboard: boolean;
}

const STAR_COLORS = [
  { id: "champagne", hex: "#D7BB87", ar: "شامبانيا", en: "Champagne" },
  { id: "sky", hex: "#B9D9EF", ar: "سماوي", en: "Sky Blue" },
  { id: "pearl", hex: "#F8F7F2", ar: "لؤلؤي", en: "Pearl" },
  { id: "silver", hex: "#BFCAD8", ar: "فضي", en: "Silver" },
  { id: "ivory", hex: "#F1E6D4", ar: "عاجي", en: "Ivory" },
];

export function buildDeterministicWishCoords(seedIndex: number): Pick<NajmWishStar, "theta" | "phi" | "radius"> {
  const s = seedIndex + 1;
  return {
    theta: seededUnit(s * 3.17) * Math.PI * 2,
    phi: (seededUnit(s * 7.31) - 0.5) * Math.PI * 0.65,
    radius: 0.42 + seededUnit(s * 11.13) * 0.48,
  };
}

export function NajmDarnaGalaxy({
  babyName,
  isAr,
  isPreview = true,
  reducedMotion,
  wishes,
  onAddWish,
  onDeleteWish,
  allowParentDashboard,
}: NajmDarnaGalaxyProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [viewRole, setViewRole] = useState<"guest" | "parent">("guest");
  const [mode2D, setMode2D] = useState<boolean>(reducedMotion);
  const [parentListMode, setParentListMode] = useState<boolean>(false);

  // Guest submission state (completely separate from RSVP!)
  const [senderName, setSenderName] = useState("");
  const [wishMessage, setWishMessage] = useState("");
  const [selectedColor, setSelectedColor] = useState<string>(STAR_COLORS[0]?.hex ?? "#D7BB87");
  const [submitting, setSubmitting] = useState(false);
  const [submitNotice, setSubmitNotice] = useState<null | { persisted: boolean; text: string }>(null);
  const [formError, setFormError] = useState("");

  // Interactive 3D camera state
  const [yaw, setYaw] = useState(0.45);
  const [pitch, setPitch] = useState(0.24);
  const [zoom, setZoom] = useState(1);
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  // Shooting star launch animation (0..1)
  const [shootProgress, setShootProgress] = useState<number | null>(null);
  const shootColorRef = useRef<string>(STAR_COLORS[0]?.hex ?? "#D7BB87");

  // Parent dashboard filters & selection
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedWishId, setSelectedWishId] = useState<string | null>(null);
  const projectedHitsRef = useRef<Array<{ id: string; x: number; y: number; r: number }>>([]);

  useEffect(() => {
    if (reducedMotion) setMode2D(true);
  }, [reducedMotion]);

  // Animate shooting star smoothly after a wish is added
  useEffect(() => {
    if (shootProgress === null) return;
    if (reducedMotion) {
      setShootProgress(null);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const duration = 1200;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setShootProgress(t);
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setShootProgress(null);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [shootProgress !== null, reducedMotion]); // eslint-disable-line react-hooks/exhaustive-deps

  // Ambient stars (always unnamed decorative dust)
  const ambientStars = useMemo(() => {
    return Array.from({ length: 120 }, (_, i) => ({
      theta: seededUnit(i + 1) * Math.PI * 2,
      phi: (seededUnit(i + 199) - 0.5) * Math.PI * 0.85,
      radius: 0.28 + seededUnit(i + 399) * 0.72,
      size: 0.9 + seededUnit(i + 599) * 1.8,
      alpha: 0.25 + seededUnit(i + 799) * 0.55,
      tint: i % 5 === 0 ? "#D7BB87" : i % 3 === 0 ? "#B9D9EF" : "#F8F7F2",
    }));
  }, []);

  const filteredWishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return wishes;
    return wishes.filter(
      (w) =>
        w.senderName.toLowerCase().includes(q) ||
        w.message.toLowerCase().includes(q)
    );
  }, [wishes, searchQuery]);

  const selectedWish = useMemo(
    () => wishes.find((w) => w.id === selectedWishId) || null,
    [wishes, selectedWishId]
  );

  const projectPoint = useCallback(
    (theta: number, phi: number, radius: number, w: number, h: number) => {
      const baseR = Math.min(w, h) * 0.41 * zoom;
      if (mode2D) {
        return {
          x: w / 2 + Math.cos(theta) * Math.cos(phi * 0.75) * radius * baseR,
          y: h / 2 + Math.sin(theta) * Math.cos(phi * 0.75) * radius * baseR * 0.72,
          depth: 0,
          scale: 1,
        };
      }
      const x0 = radius * Math.cos(phi) * Math.cos(theta);
      const y0 = radius * Math.sin(phi);
      const z0 = radius * Math.cos(phi) * Math.sin(theta);

      // Rotate yaw around Y
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const x1 = x0 * cy - z0 * sy;
      const z1 = x0 * sy + z0 * cy;

      // Rotate pitch around X
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      const y2 = y0 * cp - z1 * sp;
      const z2 = y0 * sp + z1 * cp;

      const persp = 2.4 / (2.4 + z2);
      return {
        x: w / 2 + x1 * baseR * persp,
        y: h / 2 + y2 * baseR * persp,
        depth: z2,
        scale: persp,
      };
    },
    [mode2D, yaw, pitch, zoom]
  );

  const paintGalaxy = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      // Deep midnight radial backdrop
      const bg = ctx.createRadialGradient(w / 2, h / 2, w * 0.03, w / 2, h / 2, Math.max(w, h) * 0.65);
      bg.addColorStop(0, "#1A375D");
      bg.addColorStop(0.45, "#10243E");
      bg.addColorStop(1, "#06101E");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle spiral orbital ellipses
      ctx.save();
      ctx.strokeStyle = "rgba(185,217,239,0.12)";
      ctx.lineWidth = Math.max(1, w * 0.0014);
      [0.38, 0.64, 0.88].forEach((frac, idx) => {
        ctx.beginPath();
        ctx.ellipse(
          w / 2,
          h / 2,
          Math.min(w, h) * 0.41 * zoom * frac,
          Math.min(w, h) * 0.25 * zoom * frac,
          mode2D ? -0.15 : Math.sin(yaw * 0.35 + idx) * 0.14,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      });
      ctx.restore();

      // Ambient unnamed dust stars
      ambientStars.forEach((s) => {
        const pt = projectPoint(s.theta, s.phi, s.radius, w, h);
        const r = Math.max(0.7, s.size * pt.scale * (w / 560));
        ctx.globalAlpha = Math.max(0.12, Math.min(0.85, s.alpha * pt.scale));
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // Wish stars: unnamed glow points in guest mode, clickable labeled stars ONLY in parent mode
      const hits: Array<{ id: string; x: number; y: number; r: number }> = [];
      const renderWishes = viewRole === "parent" ? filteredWishes : wishes;
      const sortedWishes = [...renderWishes].sort((a, b) => {
        const pa = projectPoint(a.theta, a.phi, a.radius, w, h);
        const pb = projectPoint(b.theta, b.phi, b.radius, w, h);
        return pb.depth - pa.depth;
      });

      sortedWishes.forEach((wish) => {
        const pt = projectPoint(wish.theta, wish.phi, wish.radius, w, h);
        const isSelected = viewRole === "parent" && wish.id === selectedWishId;
        const r = Math.max(3.5, (isSelected ? 8.2 : 5.4) * pt.scale * (w / 540));

        // Soft constellation line toward baby's central star (parent view or subtle glint)
        if (isSelected) {
          ctx.strokeStyle = `${wish.color}88`;
          ctx.lineWidth = Math.max(1.2, w * 0.002);
          ctx.beginPath();
          ctx.moveTo(w / 2, h / 2);
          ctx.lineTo(pt.x, pt.y);
          ctx.stroke();
        }

        const glow = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, r * 3.6);
        glow.addColorStop(0, `${wish.color}EE`);
        glow.addColorStop(0.35, `${wish.color}55`);
        glow.addColorStop(1, `${wish.color}00`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r * 3.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#F8F7F2";
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r * 0.62, 0, Math.PI * 2);
        ctx.fill();

        if (viewRole === "parent") {
          hits.push({ id: wish.id, x: pt.x, y: pt.y, r: Math.max(14, r * 2.2) });
          if (isSelected || w >= 900) {
            ctx.fillStyle = "rgba(248,247,242,0.86)";
            ctx.font = `500 ${Math.round(Math.max(10, w * 0.02))}px "Tajawal", sans-serif`;
            ctx.textAlign = "center";
            ctx.fillText(wish.senderName.slice(0, 18), pt.x, pt.y - r * 1.9);
          }
        }
      });

      projectedHitsRef.current = hits;

      // Central Baby Star
      const centerR = Math.min(w, h) * 0.078;
      const cGlow = ctx.createRadialGradient(w / 2, h / 2, centerR * 0.1, w / 2, h / 2, centerR * 3.1);
      cGlow.addColorStop(0, "rgba(215,187,135,0.95)");
      cGlow.addColorStop(0.4, "rgba(185,217,239,0.34)");
      cGlow.addColorStop(1, "rgba(16,36,62,0)");
      ctx.fillStyle = cGlow;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, centerR * 3.1, 0, Math.PI * 2);
      ctx.fill();

      // 8-point subtle central star emblem
      ctx.fillStyle = "#FFF7E4";
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const rr = i % 2 === 0 ? centerR : centerR * 0.44;
        const ang = (i * Math.PI) / 8 - Math.PI / 2;
        const sx = w / 2 + Math.cos(ang) * rr;
        const sy = h / 2 + Math.sin(ang) * rr;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fill();

      ctx.direction = isAr ? "rtl" : "ltr";
      ctx.textAlign = "center";
      ctx.fillStyle = "#F8F7F2";
      ctx.font = `700 ${Math.round(Math.max(13, w * 0.036))}px "Amiri", "Tajawal", serif`;
      ctx.fillText(babyName || (isAr ? "نجم دارنا" : "Najm Darna"), w / 2, h / 2 + centerR * 1.48);

      // Shooting star trail after adding a wish
      if (shootProgress !== null) {
        const t = shootProgress;
        const sx = w * (0.1 + t * 0.42);
        const sy = h * (0.85 - Math.sin(t * Math.PI) * 0.48 - t * 0.16);
        const tx = sx - w * 0.11;
        const ty = sy + h * 0.08;
        const trail = ctx.createLinearGradient(tx, ty, sx, sy);
        trail.addColorStop(0, "rgba(255,255,255,0)");
        trail.addColorStop(1, shootColorRef.current);
        ctx.strokeStyle = trail;
        ctx.lineWidth = Math.max(2, w * 0.005);
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(sx, sy);
        ctx.stroke();

        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(3, w * 0.008), 0, Math.PI * 2);
        ctx.fill();
      }
    },
    [ambientStars, babyName, filteredWishes, isAr, mode2D, projectPoint, selectedWishId, shootProgress, viewRole, wishes, yaw, zoom]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    paintGalaxy(ctx, canvas.width, canvas.height);
  }, [paintGalaxy]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (mode2D) return;
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active || mode2D) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    setYaw((y) => y + dx * 0.008);
    setPitch((p) => Math.max(-1.1, Math.min(1.1, p + dy * 0.006)));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (viewRole !== "parent" || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    const cx = (e.clientX - rect.left) * scaleX;
    const cy = (e.clientY - rect.top) * scaleY;
    const hit = projectedHitsRef.current.find(
      (h) => Math.hypot(h.x - cx, h.y - cy) <= h.r
    );
    if (hit) setSelectedWishId(hit.id);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!senderName.trim() || !wishMessage.trim()) {
      setFormError(
        isAr ? "يرجى كتابة الاسم ورسالة التهنئة لإضافة نجمتك." : "Please enter your name and wish message."
      );
      return;
    }
    setSubmitting(true);
    try {
      shootColorRef.current = selectedColor;
      const result = await onAddWish({
        senderName: senderName.trim(),
        message: wishMessage.trim(),
        color: selectedColor,
      });
      setShootProgress(0);
      setSenderName("");
      setWishMessage("");
      setSubmitNotice({
        persisted: result.persisted,
        text: result.persisted
          ? isAr
            ? "أصبحت أمنيتك نجمة في عالم صغيرنا"
            : "Your wish has become a star in our little one's universe."
          : isAr
            ? "أصبحت أمنيتك نجمة في عالم صغيرنا (معاينة محلية — لحفظها في الخادم يلزم إضافة جدول wishes وربط PostgreSQL)"
            : "Your wish became a star (local preview — server persistence requires a wishes DB table + PostgreSQL).",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadGalaxyPng = () => {
    const out = document.createElement("canvas");
    out.width = 1080;
    out.height = 1080;
    const ctx = out.getContext("2d");
    if (!ctx) return;
    paintGalaxy(ctx, 1080, 1080);
    ctx.direction = isAr ? "rtl" : "ltr";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(215,187,135,0.82)";
    ctx.font = `600 22px "Tajawal", sans-serif`;
    ctx.fillText(
      isAr
        ? `مجرة العائلة · ${wishes.length} ${wishes.length === 1 ? "أمنية مضيئة" : "أمنيات مضيئة"}`
        : `Family Wish Galaxy · ${wishes.length} Glowing Wishes`,
      540,
      1020
    );
    const link = document.createElement("a");
    link.download = "najm-darna-galaxy-1080x1080.png";
    link.href = out.toDataURL("image/png");
    link.click();
  };

  const handleExportJson = () => {
    const payload = {
      template: "newborn-celestial-moon",
      babyName,
      exportedAt: new Date().toISOString(),
      wishes: wishes.map(({ senderName: s, message, color, createdAt }) => ({
        senderName: s,
        message,
        color,
        createdAt,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "najm-darna-wishes.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div
      data-testid="nd-galaxy"
      className="relative rounded-[28px] border border-[#BFCAD8]/25 bg-[#0A192D]/95 overflow-hidden shadow-2xl"
    >
      {/* Header & Privacy Tabs */}
      <div className="p-5 sm:p-7 border-b border-[#BFCAD8]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.22em] text-[#B9D9EF] uppercase">
            {isAr ? "الميزة الحصرية الأولى · FAMILY WISH GALAXY" : "EXCLUSIVE · FAMILY WISH GALAXY"}
          </p>
          <h3 className="mt-1 text-2xl sm:text-3xl font-bold text-[#F8F7F2]">
            {isAr ? "مجرة العائلة" : "Family Wish Galaxy"}
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-[#BFCAD8]/80 max-w-xl">
            {isAr
              ? "كل تهنئة تضيف نجمة جديدة تدور حول اسم مولودنا — رسائل الضيوف خاصة تماماً ولا تظهر لبقية المدعوين."
              : "Every wish adds a glowing star around our baby's name — messages stay strictly private to the parents."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="nd-galaxy-role-guest"
            onClick={() => setViewRole("guest")}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold transition border ${
              viewRole === "guest"
                ? "bg-[#D7BB87] text-[#10243E] border-[#D7BB87]"
                : "bg-transparent text-[#F1E6D4] border-[#BFCAD8]/30 hover:border-[#D7BB87]/60"
            }`}
          >
            {isAr ? "بوابة الضيف" : "Guest View"}
          </button>
          {allowParentDashboard && (
            <button
              type="button"
              data-testid="nd-galaxy-role-parent"
              onClick={() => setViewRole("parent")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition border ${
                viewRole === "parent"
                  ? "bg-[#B9D9EF] text-[#10243E] border-[#B9D9EF]"
                  : "bg-transparent text-[#B9D9EF] border-[#B9D9EF]/35 hover:border-[#B9D9EF]"
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              {isAr ? "لوحة الوالدين للمجرة" : "Parents Dashboard"}
              <span className="px-1.5 py-0.5 rounded-full bg-[#10243E]/40 text-[10px]">
                {wishes.length}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Main Galaxy Canvas + Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 relative bg-[#06101E]">
          <canvas
            ref={canvasRef}
            width={640}
            height={440}
            data-testid="nd-galaxy-canvas"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            onClick={handleCanvasClick}
            className={`w-full h-[300px] sm:h-[380px] object-contain block touch-none ${
              mode2D ? "cursor-default" : "cursor-grab active:cursor-grabbing"
            }`}
          />

          {/* Canvas Floating Controls */}
          <div className="absolute bottom-3 inset-x-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <div className="flex items-center gap-1.5 pointer-events-auto">
              <button
                type="button"
                aria-label={isAr ? "تكبير" : "Zoom in"}
                onClick={() => setZoom((z) => Math.min(1.65, Number((z + 0.15).toFixed(2))))}
                className="p-2 rounded-full bg-[#10243E]/85 border border-[#BFCAD8]/30 text-[#F8F7F2] hover:border-[#D7BB87]"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label={isAr ? "تصغير" : "Zoom out"}
                onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.15).toFixed(2))))}
                className="p-2 rounded-full bg-[#10243E]/85 border border-[#BFCAD8]/30 text-[#F8F7F2] hover:border-[#D7BB87]"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label={isAr ? "إعادة الضبط" : "Reset view"}
                onClick={() => {
                  setYaw(0.45);
                  setPitch(0.24);
                  setZoom(1);
                }}
                className="p-2 rounded-full bg-[#10243E]/85 border border-[#BFCAD8]/30 text-[#F8F7F2] hover:border-[#D7BB87]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              data-testid="nd-galaxy-mode-toggle"
              onClick={() => setMode2D((m) => !m)}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#10243E]/90 border border-[#BFCAD8]/30 text-[11px] font-medium text-[#B9D9EF] hover:border-[#D7BB87]"
            >
              <Orbit className="w-3.5 h-3.5" />
              {mode2D
                ? isAr ? "الوضع: 2D خفيف" : "Mode: 2D Light"
                : isAr ? "الوضع: 3D تفاعلي" : "Mode: 3D Interactive"}
            </button>
          </div>

          {viewRole === "guest" && (
            <div className="px-4 py-2.5 bg-[#081526]/90 border-t border-[#BFCAD8]/15 flex items-center gap-2 text-[11px] text-[#BFCAD8]/85">
              <Lock className="w-3.5 h-3.5 text-[#D7BB87] shrink-0" />
              <span>
                {isAr
                  ? "خصوصية تامة: النجوم المعروضة زخرفية ولا تُعرض أسماء أو رسائل بقية الضيوف للمدعوين."
                  : "Strict privacy: displayed stars never expose other guests' names or wish messages."}
              </span>
            </div>
          )}
        </div>

        {/* Right Side: Guest Form OR Parents Dashboard */}
        <div className="lg:col-span-5 p-5 sm:p-6 bg-[#10243E]/70 border-t lg:border-t-0 lg:border-s border-[#BFCAD8]/15 flex flex-col justify-between gap-4">
          {viewRole === "guest" ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center gap-2 text-[#D7BB87] text-xs font-semibold">
                <Sparkles className="w-4 h-4" />
                {isAr ? "أضف نجمتك الخاصة (مستقلة عن تأكيد الحضور)" : "Add Your Star (Separate from RSVP)"}
              </div>
              <div>
                <label className="block text-xs text-[#F1E6D4]/90 mb-1.5">
                  {isAr ? "اسمك الكريم" : "Your Name"}
                </label>
                <input
                  type="text"
                  data-testid="nd-wish-name"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder={isAr ? "مثال: خالتك سارة العتيبي" : "e.g. Aunt Sara Al-Otaibi"}
                  className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#0A192D] px-3.5 py-2.5 text-sm text-[#F8F7F2] placeholder:text-[#BFCAD8]/40 focus:outline-none focus:border-[#D7BB87]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#F1E6D4]/90 mb-1.5">
                  {isAr ? "رسالة التهنئة للمولود" : "Your Wish Message"}
                </label>
                <textarea
                  rows={3}
                  data-testid="nd-wish-message"
                  value={wishMessage}
                  onChange={(e) => setWishMessage(e.target.value)}
                  placeholder={isAr ? "بارك الله لكم في الموهوب وجعله من الصالحين..." : "May he bring endless light and joy..."}
                  className="w-full rounded-xl border border-[#BFCAD8]/30 bg-[#0A192D] px-3.5 py-2.5 text-sm text-[#F8F7F2] placeholder:text-[#BFCAD8]/40 focus:outline-none focus:border-[#D7BB87]"
                />
              </div>
              <div>
                <span className="block text-xs text-[#F1E6D4]/90 mb-2">
                  {isAr ? "لون نجمتك" : "Star Color"}
                </span>
                <div className="flex flex-wrap gap-2">
                  {STAR_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedColor(c.hex)}
                      aria-label={isAr ? c.ar : c.en}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] border transition ${
                        selectedColor === c.hex
                          ? "border-[#F8F7F2] bg-white/10 text-[#F8F7F2]"
                          : "border-[#BFCAD8]/25 text-[#BFCAD8]/80 hover:border-[#BFCAD8]/60"
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: c.hex, boxShadow: `0 0 8px ${c.hex}` }}
                      />
                      {isAr ? c.ar : c.en}
                    </button>
                  ))}
                </div>
              </div>

              {formError && (
                <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-400/30 rounded-lg px-3 py-2">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                data-testid="nd-wish-submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-l from-[#D7BB87] via-[#F1E6D4] to-[#B9D9EF] px-5 py-3 text-sm font-bold text-[#10243E] hover:opacity-95 disabled:opacity-60 transition"
              >
                <Send className="w-4 h-4" />
                {submitting
                  ? isAr ? "جارٍ إطلاق النجمة..." : "Launching star..."
                  : isAr ? "أضف نجمتك" : "Add Your Star"}
              </button>

              {submitNotice && (
                <div
                  data-testid="nd-wish-confirmation"
                  className="rounded-xl border border-[#D7BB87]/40 bg-[#D7BB87]/10 px-3.5 py-3 text-xs text-[#F1E6D4] leading-relaxed"
                >
                  {submitNotice.text}
                </div>
              )}

              {isPreview && (
                <p className="text-[11px] text-[#BFCAD8]/65 leading-relaxed">
                  {isAr
                    ? "ملاحظة شفافية: تعمل المجرة في وضع المعاينة المحلية. الحفظ الدائم على الخادم يتطلب إضافة جدول wishes وAPI مخصص في PostgreSQL."
                    : "Transparency note: running in local preview. Server persistence requires a wishes table and PostgreSQL API route."}
                </p>
              )}
            </form>
          ) : (
            <div className="space-y-3 h-full flex flex-col">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-[#F8F7F2]">
                  {isAr ? "رسائل التهاني الخاصة بالوالدين" : "Private Parent Messages"}
                </h4>
                <button
                  type="button"
                  onClick={() => setParentListMode((m) => !m)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] border border-[#BFCAD8]/30 text-[#B9D9EF] hover:border-[#D7BB87]"
                >
                  <List className="w-3 h-3" />
                  {parentListMode
                    ? isAr ? "عرض النجوم" : "Star View"
                    : isAr ? "قائمة نصية" : "Text List"}
                </button>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#BFCAD8]/60 absolute top-1/2 -translate-y-1/2 start-3" />
                <input
                  type="text"
                  data-testid="nd-galaxy-search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isAr ? "بحث باسم المرسل..." : "Search by sender name..."}
                  className="w-full rounded-xl border border-[#BFCAD8]/25 bg-[#0A192D] ps-9 pe-3 py-2 text-xs text-[#F8F7F2] placeholder:text-[#BFCAD8]/45 focus:outline-none focus:border-[#D7BB87]"
                />
              </div>

              {selectedWish && !parentListMode && (
                <div className="rounded-xl border border-[#D7BB87]/45 bg-[#0A192D] p-3 text-xs space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#D7BB87]">{selectedWish.senderName}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedWishId(null)}
                      aria-label={isAr ? "إغلاق" : "Close"}
                      className="text-[#BFCAD8]/70 hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[#F8F7F2]/90 leading-relaxed">{selectedWish.message}</p>
                </div>
              )}

              <div className="flex-1 max-h-[200px] overflow-y-auto space-y-2 pe-1">
                {filteredWishes.length === 0 ? (
                  <p className="text-xs text-[#BFCAD8]/60 py-6 text-center">
                    {isAr
                      ? "لا توجد تهانٍ مطابقة بعد. أضف نجمة تجريبية من بوابة الضيف."
                      : "No matching wishes yet. Add a preview wish from Guest View."}
                  </p>
                ) : (
                  filteredWishes.map((w) => (
                    <div
                      key={w.id}
                      className={`rounded-xl border p-3 text-xs transition ${
                        selectedWishId === w.id
                          ? "border-[#D7BB87] bg-[#D7BB87]/10"
                          : "border-[#BFCAD8]/20 bg-[#0A192D]/80"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedWishId(w.id)}
                          className="inline-flex items-center gap-2 font-semibold text-[#F8F7F2] hover:text-[#D7BB87]"
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: w.color }}
                          />
                          {w.senderName}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteWish(w.id)}
                          aria-label={isAr ? "حذف الرسالة" : "Delete message"}
                          className="text-rose-300/80 hover:text-rose-200 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="mt-1.5 text-[#BFCAD8]/85 leading-relaxed">{w.message}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#BFCAD8]/15">
                <button
                  type="button"
                  data-testid="nd-galaxy-download-png"
                  onClick={handleDownloadGalaxyPng}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D7BB87]/50 bg-[#D7BB87]/10 px-3 py-2 text-[11px] font-semibold text-[#F1E6D4] hover:bg-[#D7BB87]/20"
                >
                  <Download className="w-3.5 h-3.5" />
                  {isAr ? "تحميل المجرة PNG" : "Galaxy PNG"}
                </button>
                <button
                  type="button"
                  data-testid="nd-galaxy-export-json"
                  onClick={handleExportJson}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#B9D9EF]/40 bg-[#B9D9EF]/10 px-3 py-2 text-[11px] font-semibold text-[#B9D9EF] hover:bg-[#B9D9EF]/20"
                >
                  <FileJson className="w-3.5 h-3.5" />
                  {isAr ? "تصدير الرسائل JSON" : "Export JSON"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
