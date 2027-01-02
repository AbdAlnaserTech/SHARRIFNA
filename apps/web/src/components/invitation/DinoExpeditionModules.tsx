"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Search,
  Brush,
  Shovel,
  Check,
  Sparkles,
  Download,
  Share2,
  Lock,
  Award,
  RotateCcw,
  BookOpen,
} from "lucide-react";
import {
  DINO_PALETTE,
  FOSSIL_PIECES,
  EDUCATIONAL_DISCLAIMER_AR,
  EDUCATIONAL_DISCLAIMER_EN,
  computeRevealFraction,
  isFossilReadyToCollect,
  isWithinSnapTolerance,
  getRevealThreshold,
  renderExplorerCardCanvasPng,
  sanitizeDinoText,
  type DinoDifficulty,
  type FossilPieceId,
} from "./dinoExpeditionModel";

export function FossilBoneSvg({
  id,
  className = "",
  color = "#E8D7B9",
  stroke = "#654332",
}: {
  id: FossilPieceId;
  className?: string;
  color?: string;
  stroke?: string;
}) {
  switch (id) {
    case "skull":
      return (
        <svg viewBox="0 0 110 80" className={className} role="img" aria-label="Skull fossil">
          <path
            d="M16 44 C14 22, 38 12, 66 16 C86 18, 98 30, 96 42 C94 52, 78 56, 62 56 L46 64 C32 64, 18 56, 16 44 Z"
            fill={color}
            stroke={stroke}
            strokeWidth="3"
          />
          <circle cx="64" cy="31" r="8" fill={stroke} opacity="0.82" />
          <ellipse cx="36" cy="36" rx="7" ry="5" fill={stroke} opacity="0.7" />
          <path d="M22 48 L66 49" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "neck":
      return (
        <svg viewBox="0 0 110 110" className={className} role="img" aria-label="Neck vertebrae fossil">
          <path
            d="M28 18 C22 46, 46 82, 86 90"
            fill="none"
            stroke={stroke}
            strokeWidth="20"
            strokeLinecap="round"
          />
          <path
            d="M28 18 C22 46, 46 82, 86 90"
            fill="none"
            stroke={color}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray="10 5"
          />
        </svg>
      );
    case "ribcage":
      return (
        <svg viewBox="0 0 140 100" className={className} role="img" aria-label="Ribcage fossil">
          <path d="M16 26 Q70 8 124 28" fill="none" stroke={stroke} strokeWidth="10" strokeLinecap="round" />
          <path d="M16 26 Q70 8 124 28" fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" />
          {[32, 50, 68, 86, 104].map((x) => (
            <path
              key={x}
              d={`M${x} 22 C${x - 8} 48, ${x - 2} 76, ${x + 8} 84`}
              fill="none"
              stroke={color}
              strokeWidth="8"
              strokeLinecap="round"
            />
          ))}
          {[32, 50, 68, 86, 104].map((x) => (
            <path
              key={`s-${x}`}
              d={`M${x} 22 C${x - 8} 48, ${x - 2} 76, ${x + 8} 84`}
              fill="none"
              stroke={stroke}
              strokeWidth="2"
              strokeLinecap="round"
            />
          ))}
        </svg>
      );
    case "forelimbs":
      return (
        <svg viewBox="0 0 80 100" className={className} role="img" aria-label="Forelimbs fossil">
          <path d="M26 12 L22 50 L28 84" stroke={stroke} strokeWidth="15" strokeLinecap="round" fill="none" />
          <path d="M26 12 L22 50 L28 84" stroke={color} strokeWidth="9" strokeLinecap="round" fill="none" />
          <path d="M54 14 L58 50 L52 84" stroke={stroke} strokeWidth="15" strokeLinecap="round" fill="none" />
          <path d="M54 14 L58 50 L52 84" stroke={color} strokeWidth="9" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "hindlimbs":
      return (
        <svg viewBox="0 0 90 105" className={className} role="img" aria-label="Hindlimbs fossil">
          <path d="M24 14 L18 54 L26 90" stroke={stroke} strokeWidth="18" strokeLinecap="round" fill="none" />
          <path d="M24 14 L18 54 L26 90" stroke={color} strokeWidth="12" strokeLinecap="round" fill="none" />
          <path d="M62 14 L68 54 L60 90" stroke={stroke} strokeWidth="18" strokeLinecap="round" fill="none" />
          <path d="M62 14 L68 54 L60 90" stroke={color} strokeWidth="12" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "tail":
      return (
        <svg viewBox="0 0 130 70" className={className} role="img" aria-label="Tail fossil">
          <path d="M12 18 Q62 32 118 54" stroke={stroke} strokeWidth="14" strokeLinecap="round" fill="none" />
          <path d="M12 18 Q62 32 118 54" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray="11 5" fill="none" />
        </svg>
      );
  }
}

type ExcavationTool = "brush" | "magnifier" | "scraper";

interface InteractiveFossilExcavationProps {
  isAr: boolean;
  difficulty: DinoDifficulty;
  collectedIds: FossilPieceId[];
  onCollectPiece: (id: FossilPieceId) => void;
  onCollectAllAccessible: () => void;
}

const GRID_COLS = 18;
const GRID_ROWS = 12;

export function InteractiveFossilExcavation({
  isAr,
  difficulty,
  collectedIds,
  onCollectPiece,
  onCollectAllAccessible,
}: InteractiveFossilExcavationProps) {
  const [tool, setTool] = useState<ExcavationTool>("brush");
  const [clearedMap, setClearedMap] = useState<Record<string, boolean>>({});
  const [magnifierHint, setMagnifierHint] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isPointerDownRef = useRef(false);

  const paintSandLayer = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.globalCompositeOperation = "source-over";
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, "#DEC098");
    grad.addColorStop(0.5, "#CFA978");
    grad.addColorStop(1, "#BA8F5D");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle deterministic sand grains
    ctx.fillStyle = "rgba(101, 67, 50, 0.16)";
    for (let i = 0; i < 240; i += 1) {
      const gx = (i * 73) % canvas.width;
      const gy = (i * 41) % canvas.height;
      ctx.fillRect(gx, gy, 2.5, 2.5);
    }
    ctx.fillStyle = "rgba(241, 230, 207, 0.25)";
    for (let i = 0; i < 120; i += 1) {
      const gx = (i * 97) % canvas.width;
      const gy = (i * 53) % canvas.height;
      ctx.fillRect(gx, gy, 3, 2);
    }
  }, []);

  useEffect(() => {
    paintSandLayer();
  }, [paintSandLayer]);

  const getRevealForPiece = useCallback(
    (piece: (typeof FOSSIL_PIECES)[number]): number => {
      let total = 0;
      let cleared = 0;
      for (let r = 0; r < GRID_ROWS; r += 1) {
        const yPct = ((r + 0.5) / GRID_ROWS) * 100;
        if (yPct < piece.pitY || yPct > piece.pitY + piece.pitH) continue;
        for (let c = 0; c < GRID_COLS; c += 1) {
          const xPct = ((c + 0.5) / GRID_COLS) * 100;
          if (xPct < piece.pitX || xPct > piece.pitX + piece.pitW) continue;
          total += 1;
          if (clearedMap[`${r}-${c}`]) cleared += 1;
        }
      }
      return computeRevealFraction(cleared, total);
    },
    [clearedMap],
  );

  const wipeAtClientPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const nx = (clientX - rect.left) / rect.width;
    const ny = (clientY - rect.top) / rect.height;
    if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return;

    if (tool === "magnifier") {
      const xPct = nx * 100;
      const yPct = ny * 100;
      const near = FOSSIL_PIECES.find(
        (piece) =>
          xPct >= piece.pitX - 6 &&
          xPct <= piece.pitX + piece.pitW + 6 &&
          yPct >= piece.pitY - 6 &&
          yPct <= piece.pitY + piece.pitH + 6,
      );
      setMagnifierHint(
        near
          ? isAr
            ? `إشارة أحفورة قريبة: ${near.nameAr}`
            : `Fossil signal detected: ${near.nameEn}`
          : isAr
            ? "لا توجد أحفورة مباشرة هنا — واصل البحث"
            : "No fossil directly here — keep scanning",
      );
      return;
    }

    const radius = tool === "scraper" ? 34 : 22;
    const cx = nx * canvas.width;
    const cy = ny * canvas.height;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    const radiusPctX = (radius / canvas.width) * 100;
    const radiusPctY = (radius / canvas.height) * 100;
    setClearedMap((prev) => {
      const next = { ...prev };
      let changed = false;
      for (let r = 0; r < GRID_ROWS; r += 1) {
        const py = ((r + 0.5) / GRID_ROWS) * 100;
        for (let c = 0; c < GRID_COLS; c += 1) {
          const px = ((c + 0.5) / GRID_COLS) * 100;
          if (Math.abs(px - nx * 100) <= radiusPctX && Math.abs(py - ny * 100) <= radiusPctY) {
            const key = `${r}-${c}`;
            if (!next[key]) {
              next[key] = true;
              changed = true;
            }
          }
        }
      }
      return changed ? next : prev;
    });
  };

  const handleCollect = (id: FossilPieceId) => {
    if (collectedIds.includes(id)) return;
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(14);
      } catch {
        // Vibration unavailable
      }
    }
    onCollectPiece(id);
  };

  const handleAutoReveal = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    const allCells: Record<string, boolean> = {};
    for (let r = 0; r < GRID_ROWS; r += 1) {
      for (let c = 0; c < GRID_COLS; c += 1) {
        allCells[`${r}-${c}`] = true;
      }
    }
    setClearedMap(allCells);
    onCollectAllAccessible();
  };

  const thresholdPct = Math.round(getRevealThreshold(difficulty) * 100);

  return (
    <div
      data-testid="fossil-excavation-box"
      className="rounded-3xl border border-[#654332]/35 bg-[#F1E6CF] p-4 shadow-md space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-base font-black text-[#242822]">
            {isAr ? "صندوق التنقيب التفاعلي" : "Interactive Fossil Excavation"}
          </h4>
          <p className="text-[11px] font-semibold text-[#654332]">
            {isAr
              ? `امسح الرمال لكشف القطع الست (المطلوب ${thresholdPct}% لكل قطعة)`
              : `Brush sand to uncover all 6 fossils (${thresholdPct}% required per piece)`}
          </p>
        </div>
        <span className="rounded-full bg-[#47543B] px-3 py-1 text-xs font-black text-[#F1E6CF] tabular-nums">
          {collectedIds.length} / {FOSSIL_PIECES.length}
        </span>
      </div>

      {/* Tool Selector */}
      <div className="grid grid-cols-3 gap-2">
        {(
          [
            { key: "brush", ar: "فرشاة ناعمة", en: "Soft Brush", icon: Brush },
            { key: "magnifier", ar: "عدسة مكبرة", en: "Magnifier", icon: Search },
            { key: "scraper", ar: "إزالة الرمال", en: "Sand Scraper", icon: Shovel },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tool === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTool(item.key)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-[11px] font-bold transition ${
                active
                  ? "border-[#D76A32] bg-[#D76A32] text-white"
                  : "border-[#654332]/25 bg-white text-[#242822]"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{isAr ? item.ar : item.en}</span>
            </button>
          );
        })}
      </div>

      {magnifierHint && (
        <p className="rounded-xl bg-[#47543B]/10 px-3 py-1.5 text-center text-[11px] font-bold text-[#47543B]">
          {magnifierHint}
        </p>
      )}

      {/* Interactive Sand Sandbox */}
      <div className="relative h-64 w-full overflow-hidden rounded-2xl border-4 border-[#654332] bg-[#8E6A48] shadow-inner select-none">
        {/* Buried fossils */}
        {FOSSIL_PIECES.map((piece) => {
          const collected = collectedIds.includes(piece.id);
          return (
            <div
              key={piece.id}
              className="absolute flex items-center justify-center p-1 pointer-events-none"
              style={{
                left: `${piece.pitX}%`,
                top: `${piece.pitY}%`,
                width: `${piece.pitW}%`,
                height: `${piece.pitH}%`,
                opacity: collected ? 0.3 : 1,
              }}
            >
              <FossilBoneSvg id={piece.id} className="w-full h-full drop-shadow" />
            </div>
          );
        })}

        {/* Sand Canvas overlay */}
        <canvas
          ref={canvasRef}
          width={360}
          height={240}
          className="absolute inset-0 h-full w-full touch-none cursor-crosshair"
          onPointerDown={(e) => {
            isPointerDownRef.current = true;
            e.currentTarget.setPointerCapture?.(e.pointerId);
            wipeAtClientPoint(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!isPointerDownRef.current) return;
            wipeAtClientPoint(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            isPointerDownRef.current = false;
          }}
          onPointerCancel={() => {
            isPointerDownRef.current = false;
          }}
        />
      </div>

      {/* Reveal progress & collect buttons */}
      <div className="grid grid-cols-2 gap-2">
        {FOSSIL_PIECES.map((piece) => {
          const reveal = getRevealForPiece(piece);
          const pct = Math.round(reveal * 100);
          const collected = collectedIds.includes(piece.id);
          const ready = isFossilReadyToCollect(reveal, difficulty);
          return (
            <div
              key={piece.id}
              className="rounded-xl border border-[#654332]/20 bg-white p-2.5 text-[11px] space-y-1.5"
            >
              <div className="flex items-center justify-between font-bold text-[#242822]">
                <span>{isAr ? piece.nameAr : piece.nameEn}</span>
                <span className="tabular-nums text-[#654332]">{collected ? "100%" : `${pct}%`}</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#D6B38A]/40 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${collected ? 100 : pct}%`,
                    backgroundColor: collected ? DINO_PALETTE.expeditionGreen : DINO_PALETTE.adventureOrange,
                  }}
                />
              </div>
              <button
                type="button"
                disabled={collected || !ready}
                onClick={() => handleCollect(piece.id)}
                className={`w-full rounded-lg px-2 py-1 text-[10px] font-black transition ${
                  collected
                    ? "bg-[#47543B]/15 text-[#47543B]"
                    : ready
                      ? "bg-[#47543B] text-[#F1E6CF]"
                      : "bg-[#D6B38A]/30 text-[#654332]/60"
                }`}
              >
                {collected
                  ? isAr
                    ? "تم الجمع"
                    : "Collected"
                  : ready
                    ? isAr
                      ? "اجمع الأحفورة"
                      : "Collect Fossil"
                    : isAr
                      ? "امسح المزيد"
                      : "Brush more"}
              </button>
            </div>
          );
        })}
      </div>

      {/* Accessibility auto-reveal + reset */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleAutoReveal}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#47543B] px-3 py-2 text-xs font-black text-[#F1E6CF]"
        >
          <Sparkles className="w-3.5 h-3.5" />
          {isAr ? "اكتشاف تلقائي للجميع (سهولة الوصول)" : "Auto-reveal all (Accessibility)"}
        </button>
        <button
          type="button"
          onClick={() => {
            setClearedMap({});
            paintSandLayer();
          }}
          className="inline-flex items-center gap-1 rounded-xl border border-[#654332]/30 bg-white px-3 py-2 text-xs font-bold text-[#654332]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {isAr ? "إعادة الرمل" : "Reset"}
        </button>
      </div>
    </div>
  );
}

interface DinosaurSkeletonLabProps {
  isAr: boolean;
  difficulty: DinoDifficulty;
  collectedIds: FossilPieceId[];
  placedIds: FossilPieceId[];
  onPlacePiece: (id: FossilPieceId) => void;
  onUnlockAll: () => void;
}

export function DinosaurSkeletonLab({
  isAr,
  difficulty,
  collectedIds,
  placedIds,
  onPlacePiece,
  onUnlockAll,
}: DinosaurSkeletonLabProps) {
  const [selectedPiece, setSelectedPiece] = useState<FossilPieceId | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const isComplete = placedIds.length === FOSSIL_PIECES.length;

  const trySnapAt = (pieceId: FossilPieceId, x: number, y: number) => {
    const spec = FOSSIL_PIECES.find((item) => item.id === pieceId);
    if (!spec) return;
    if (isWithinSnapTolerance(x, y, spec.targetX, spec.targetY, difficulty)) {
      onPlacePiece(pieceId);
      setSelectedPiece(null);
      setFeedback(
        isAr ? `تم تثبيت ${spec.nameAr} في مكانها الصحيح!` : `${spec.nameEn} snapped into place!`,
      );
      return;
    }
    setFeedback(isAr ? "جرّب موضعاً أقرب للهيكل" : "Try closer to its anatomical slot");
  };

  const handleSlotClick = (slotId: FossilPieceId) => {
    if (!selectedPiece) return;
    if (selectedPiece === slotId) {
      onPlacePiece(slotId);
      setSelectedPiece(null);
      const spec = FOSSIL_PIECES.find((item) => item.id === slotId);
      setFeedback(isAr ? `تم تثبيت ${spec?.nameAr || ""}` : `${spec?.nameEn || ""} locked!`);
    } else {
      setFeedback(isAr ? "هذه القطعة تخص موضعاً آخر" : "That bone belongs in a different slot");
    }
  };

  const handleSvgPointerDrop = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!selectedPiece || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 480;
    const y = ((e.clientY - rect.top) / rect.height) * 280;
    trySnapAt(selectedPiece, x, y);
  };

  return (
    <div
      data-testid="skeleton-lab"
      className="rounded-3xl border border-[#47543B]/35 bg-white p-4 shadow-md space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-base font-black text-[#242822]">
            {isAr ? "مختبر تركيب الهياكل" : "Dinosaur Skeleton Lab"}
          </h4>
          <p className="text-[11px] font-semibold text-[#654332]">
            {isAr
              ? "اختر قطعة ثم اضغط موضعها الصحيح على منصة المتحف"
              : "Select a bone, then tap its matching slot on the pedestal"}
          </p>
        </div>
        <span className="rounded-full bg-[#D76A32] px-3 py-1 text-xs font-black text-white tabular-nums">
          {placedIds.length} / {FOSSIL_PIECES.length}
        </span>
      </div>

      {/* Anatomical SVG Board */}
      <div className="relative overflow-hidden rounded-2xl border-2 border-[#654332]/30 bg-[#F1E6CF] p-2">
        <svg
          ref={svgRef}
          viewBox="0 0 480 280"
          className="w-full h-auto"
          onPointerUp={handleSvgPointerDrop}
          role="img"
          aria-label="Sauropod skeleton assembly board"
        >
          {/* Museum pedestal */}
          <rect x="64" y="250" width="352" height="18" rx="6" fill="#654332" />
          {/* Anatomical guide silhouette */}
          <path
            d="M84 54 C118 46, 134 114, 188 134 L318 134 C368 138, 412 162, 434 176"
            fill="none"
            stroke="#B58D60"
            strokeWidth="8"
            strokeDasharray="6 6"
            opacity="0.55"
          />

          {/* Snap target slots & placed bones */}
          {FOSSIL_PIECES.map((spec) => {
            const placed = placedIds.includes(spec.id);
            const activeTarget = selectedPiece === spec.id;
            return (
              <g
                key={spec.id}
                onClick={() => handleSlotClick(spec.id)}
                className="cursor-pointer"
              >
                <circle
                  cx={spec.targetX}
                  cy={spec.targetY}
                  r={placed ? 28 : 26}
                  fill={placed ? "#47543B" : activeTarget ? "#D76A32" : "#FFFFFF"}
                  fillOpacity={placed ? 0.14 : activeTarget ? 0.25 : 0.72}
                  stroke={placed ? "#47543B" : activeTarget ? "#D76A32" : "#654332"}
                  strokeWidth={placed ? 2.5 : 2}
                  strokeDasharray={placed ? undefined : "5 4"}
                />
                {placed ? (
                  <text
                    x={spec.targetX}
                    y={spec.targetY + 5}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="800"
                    fill="#242822"
                  >
                    {isAr ? spec.nameAr : spec.nameEn}
                  </text>
                ) : (
                  <text
                    x={spec.targetX}
                    y={spec.targetY + 4}
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="700"
                    fill="#654332"
                  >
                    {isAr ? spec.nameAr : spec.nameEn}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selectable bone tray */}
      {!isComplete && (
        <div className="grid grid-cols-3 gap-2">
          {FOSSIL_PIECES.map((spec) => {
            const collected = collectedIds.includes(spec.id);
            const placed = placedIds.includes(spec.id);
            const isSel = selectedPiece === spec.id;
            return (
              <button
                key={spec.id}
                type="button"
                disabled={placed}
                onClick={() => {
                  if (!collected) {
                    setFeedback(
                      isAr
                        ? "اجمع هذه القطعة من صندوق التنقيب أولاً أو استخدم التفعيل الكامل"
                        : "Collect this bone in the excavation box first",
                    );
                    return;
                  }
                  setSelectedPiece(spec.id);
                  setFeedback(
                    isAr
                      ? `اضغط الآن على موضع ${spec.nameAr} في الهيكل`
                      : `Now tap the ${spec.nameEn} slot on the skeleton`,
                  );
                }}
                className={`rounded-xl border p-2 flex flex-col items-center gap-1 text-[10px] font-bold transition ${
                  placed
                    ? "border-[#47543B]/30 bg-[#47543B]/10 text-[#47543B]"
                    : isSel
                      ? "border-[#D76A32] bg-[#D76A32]/15 text-[#242822] ring-2 ring-[#D76A32]/40"
                      : collected
                        ? "border-[#654332]/30 bg-[#F1E6CF] text-[#242822]"
                        : "border-dashed border-[#654332]/25 bg-white text-[#654332]/60"
                }`}
              >
                <div className="w-12 h-8 flex items-center justify-center">
                  {collected || placed ? (
                    <FossilBoneSvg id={spec.id} className="w-full h-full" />
                  ) : (
                    <Lock className="w-3.5 h-3.5" />
                  )}
                </div>
                <span>{isAr ? spec.nameAr : spec.nameEn}</span>
              </button>
            );
          })}
        </div>
      )}

      {feedback && (
        <p className="text-center text-xs font-bold text-[#47543B]">{feedback}</p>
      )}

      {collectedIds.length < FOSSIL_PIECES.length && !isComplete && (
        <button
          type="button"
          onClick={onUnlockAll}
          className="w-full rounded-xl border border-[#47543B]/35 bg-[#F1E6CF] px-3 py-2 text-[11px] font-bold text-[#47543B]"
        >
          {isAr
            ? "فتح جميع القطع للتركيب المباشر"
            : "Unlock all bones for direct assembly"}
        </button>
      )}

      {isComplete && (
        <div className="rounded-2xl border-2 border-[#47543B] bg-[#F1E6CF] p-4 space-y-2 text-center">
          <Award className="mx-auto w-7 h-7 text-[#D76A32]" />
          <p className="text-sm font-black text-[#242822]">
            {isAr ? "اكتمل تركيب الهيكل على منصة المتحف!" : "Skeleton Mounted on Museum Pedestal!"}
          </p>
          <p className="text-[11px] leading-relaxed text-[#654332]">
            {isAr ? EDUCATIONAL_DISCLAIMER_AR : EDUCATIONAL_DISCLAIMER_EN}
          </p>
        </div>
      )}
    </div>
  );
}

interface MyDiscoveryMuseumProps {
  isAr: boolean;
  collectedIds: FossilPieceId[];
  museumName: string;
  onMuseumNameChange: (name: string) => void;
}

export function MyDiscoveryMuseum({
  isAr,
  collectedIds,
  museumName,
  onMuseumNameChange,
}: MyDiscoveryMuseumProps) {
  const [activeId, setActiveId] = useState<FossilPieceId>("skull");
  const activePiece = FOSSIL_PIECES.find((p) => p.id === activeId) ?? FOSSIL_PIECES[0]!;
  const isUnlocked = collectedIds.includes(activePiece.id);

  return (
    <div
      data-testid="discovery-museum"
      className="rounded-3xl border border-[#654332]/30 bg-[#F1E6CF] p-4 shadow-md space-y-4"
    >
      <div className="flex items-center gap-2">
        <BookOpen className="w-5 h-5 text-[#47543B]" />
        <div className="flex-1">
          <h4 className="text-base font-black text-[#242822]">
            {museumName || (isAr ? "متحف اكتشافاتي" : "My Discovery Museum")}
          </h4>
          <p className="text-[11px] text-[#654332]">
            {isAr
              ? "يُحفظ التقدم محلياً داخل جهازك دون جمع بيانات الأطفال"
              : "Progress stays locally on your device — zero child data collected"}
          </p>
        </div>
      </div>

      <input
        type="text"
        value={museumName}
        onChange={(e) => onMuseumNameChange(sanitizeDinoText(e.target.value, 48))}
        placeholder={isAr ? "سمّ مجموعتك المتحفية (اختياري)" : "Name your museum collection"}
        className="w-full rounded-xl border border-[#654332]/30 bg-white px-3 py-2 text-xs font-semibold text-[#242822]"
      />

      <div className="grid grid-cols-3 gap-2">
        {FOSSIL_PIECES.map((piece) => {
          const collected = collectedIds.includes(piece.id);
          return (
            <button
              key={piece.id}
              type="button"
              onClick={() => setActiveId(piece.id)}
              className={`rounded-xl border p-2 flex flex-col items-center gap-1 text-[10px] font-bold transition ${
                activeId === piece.id
                  ? "border-[#D76A32] bg-white shadow"
                  : "border-[#654332]/20 bg-white/70"
              }`}
            >
              <div className="w-12 h-8 flex items-center justify-center">
                {collected ? (
                  <FossilBoneSvg id={piece.id} className="w-full h-full" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-[#654332]/50" />
                )}
              </div>
              <span className="truncate">{isAr ? piece.nameAr : piece.nameEn}</span>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[#47543B]/25 bg-white p-3.5 space-y-2 text-center">
        <div className="mx-auto w-24 h-16 flex items-center justify-center">
          <FossilBoneSvg id={activePiece.id} className="w-full h-full" />
        </div>
        <div className="inline-flex items-center gap-1 rounded-full bg-[#47543B]/10 px-2.5 py-0.5 text-[10px] font-black text-[#47543B]">
          {isUnlocked && <Check className="w-3 h-3" />}
          {isUnlocked
            ? isAr
              ? "مكتشفة ومضافة"
              : "Discovered"
            : isAr
              ? "بانتظار التنقيب"
              : "Not discovered yet"}
        </div>
        <p className="text-sm font-black text-[#242822]">
          {isAr ? activePiece.nameAr : activePiece.nameEn}
        </p>
        <p className="text-xs leading-relaxed text-[#654332]">
          {isAr ? activePiece.factAr : activePiece.factEn}
        </p>
      </div>
    </div>
  );
}

interface PaleontologistCardProps {
  isAr: boolean;
  defaultGuestName: string;
  expeditionName: string;
  leaderName: string;
  discoveredCount: number;
  skeletonComplete: boolean;
  dateLabel: string;
}

export function PaleontologistCard({
  isAr,
  defaultGuestName,
  expeditionName,
  leaderName,
  discoveredCount,
  skeletonComplete,
  dateLabel,
}: PaleontologistCardProps) {
  const [guestName, setGuestName] = useState(defaultGuestName);
  const [notice, setNotice] = useState<string | null>(null);

  const handleDownload = () => {
    const dataUrl = renderExplorerCardCanvasPng({
      guestName,
      expeditionName,
      leaderName,
      discoveredCount,
      skeletonComplete,
      dateLabel,
      locale: isAr ? "ar" : "en",
    });
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = "paleontologist-card.png";
    link.click();
    setNotice(isAr ? "تم تنزيل بطاقة عالم الأحافير" : "Explorer card downloaded");
    window.setTimeout(() => setNotice(null), 2500);
  };

  const handleShare = async () => {
    const text = isAr
      ? `بطاقة مستكشف من ${expeditionName} — الأحافير المكتشفة: ${discoveredCount}/${FOSSIL_PIECES.length}`
      : `Explorer Card from ${expeditionName} — Fossils found: ${discoveredCount}/${FOSSIL_PIECES.length}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: expeditionName, text });
        return;
      }
      await navigator.clipboard?.writeText(text);
      setNotice(isAr ? "تم نسخ نص البطاقة" : "Card summary copied");
      window.setTimeout(() => setNotice(null), 2500);
    } catch {
      // User dismissed
    }
  };

  return (
    <div
      data-testid="paleontologist-card"
      className="rounded-3xl border-2 border-[#47543B] bg-[#F1E6CF] p-4 shadow-md space-y-3"
    >
      <div className="rounded-2xl border border-[#654332]/30 bg-white p-4 text-center space-y-2">
        <p className="text-[10px] font-black tracking-widest uppercase text-[#47543B]">
          {isAr ? "بطاقة عالم الأحافير" : "Paleontologist Card"}
        </p>
        <p className="text-lg font-black text-[#242822]">
          {sanitizeDinoText(guestName, 44) || (isAr ? "مستكشف ضيف" : "Guest Explorer")}
        </p>
        <p className="text-xs font-bold text-[#654332]">{expeditionName}</p>
        <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
          <div className="rounded-xl bg-[#F1E6CF] p-2">
            <p className="font-black text-[#D76A32] tabular-nums">
              {discoveredCount} / {FOSSIL_PIECES.length}
            </p>
            <p className="text-[10px] font-bold text-[#654332]">
              {isAr ? "الأحافير المكتشفة" : "Fossils"}
            </p>
          </div>
          <div className="rounded-xl bg-[#F1E6CF] p-2">
            <p className="font-black text-[#47543B]">
              {skeletonComplete ? (isAr ? "مكتمل" : "Complete") : isAr ? "قيد التركيب" : "Pending"}
            </p>
            <p className="text-[10px] font-bold text-[#654332]">
              {isAr ? "الهيكل العظمي" : "Skeleton"}
            </p>
          </div>
        </div>
        <div className="inline-flex items-center gap-1 rounded-full bg-[#D76A32] px-3 py-1 text-[10px] font-black text-white">
          <Award className="w-3 h-3" />
          {isAr ? "ختم اكتشاف موثّق" : "Verified Discovery Seal"}
        </div>
      </div>

      <input
        type="text"
        value={guestName}
        onChange={(e) => setGuestName(e.target.value)}
        placeholder={isAr ? "اسم المدعو على البطاقة (اختياري)" : "Explorer name (optional)"}
        className="w-full rounded-xl border border-[#654332]/30 bg-white px-3 py-2 text-xs font-semibold text-[#242822]"
      />
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#47543B] px-3 py-2.5 text-xs font-black text-[#F1E6CF]"
        >
          <Download className="w-3.5 h-3.5" />
          {isAr ? "تنزيل PNG" : "Download PNG"}
        </button>
        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D76A32] bg-white px-3 py-2.5 text-xs font-black text-[#D76A32]"
        >
          <Share2 className="w-3.5 h-3.5" />
          {isAr ? "مشاركة" : "Share"}
        </button>
      </div>
      {notice && <p className="text-center text-[11px] font-bold text-[#47543B]">{notice}</p>}
    </div>
  );
}
