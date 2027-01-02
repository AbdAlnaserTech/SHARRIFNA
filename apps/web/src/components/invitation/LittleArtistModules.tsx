"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Brush,
  Pencil,
  Highlighter,
  Eraser,
  Undo2,
  Redo2,
  Trash2,
  Circle,
  Square,
  Minus,
  Sparkles,
  CheckCircle2,
  ZoomIn,
  ZoomOut,
  Play,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Lock,
  Unlock,
  Download,
  X,
} from "lucide-react";
import {
  ARTIST_BRUSH_COLORS,
  ARTIST_PALETTE,
  computeMasterpieceSlotPositions,
  sanitizeArtistText,
  renderMasterpieceExportDataUrl,
  buildSimplePdfFromJpegDataUrl,
  type ArtistArtworkContribution,
  type MasterpieceExportFormat,
  type MasterpieceLayoutMode,
  type StencilKey,
} from "./littleArtistModel";

type DrawTool = "brush" | "pencil" | "marker" | "eraser" | "circle" | "rect" | "line" | "stamp";

const STENCILS: ReadonlyArray<{ key: StencilKey; ar: string; en: string }> = [
  { key: "none", ar: "بدون قالب", en: "None" },
  { key: "star", ar: "نجمة", en: "Star" },
  { key: "flower", ar: "زهرة", en: "Flower" },
  { key: "sun", ar: "شمس", en: "Sun" },
  { key: "butterfly", ar: "فراشة", en: "Butterfly" },
  { key: "heart", ar: "قلب", en: "Heart" },
  { key: "house", ar: "منزل", en: "House" },
];

function StencilGuideSvg({ stencil }: { stencil: StencilKey }) {
  if (stencil === "none") return null;
  return (
    <svg
      viewBox="0 0 200 200"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
      aria-hidden="true"
    >
      {stencil === "star" && (
        <polygon
          points="100,20 124,74 182,78 136,116 150,174 100,142 50,174 64,116 18,78 76,74"
          fill="none"
          stroke="#1B2230"
          strokeWidth="3"
          strokeDasharray="6 6"
        />
      )}
      {stencil === "heart" && (
        <path
          d="M100 166 C45 128, 22 92, 26 62 C30 34, 68 28, 100 62 C132 28, 170 34, 174 62 C178 92, 155 128, 100 166 Z"
          fill="none"
          stroke="#1B2230"
          strokeWidth="3"
          strokeDasharray="6 6"
        />
      )}
      {stencil === "sun" && (
        <g fill="none" stroke="#1B2230" strokeWidth="3" strokeDasharray="6 6">
          <circle cx="100" cy="100" r="42" />
          <line x1="100" y1="22" x2="100" y2="46" />
          <line x1="100" y1="154" x2="100" y2="178" />
          <line x1="22" y1="100" x2="46" y2="100" />
          <line x1="154" y1="100" x2="178" y2="100" />
        </g>
      )}
      {stencil === "flower" && (
        <g fill="none" stroke="#1B2230" strokeWidth="3" strokeDasharray="6 6">
          <circle cx="100" cy="100" r="22" />
          <circle cx="100" cy="60" r="22" />
          <circle cx="100" cy="140" r="22" />
          <circle cx="60" cy="100" r="22" />
          <circle cx="140" cy="100" r="22" />
        </g>
      )}
      {stencil === "butterfly" && (
        <g fill="none" stroke="#1B2230" strokeWidth="3" strokeDasharray="6 6">
          <ellipse cx="64" cy="80" rx="34" ry="26" />
          <ellipse cx="136" cy="80" rx="34" ry="26" />
          <ellipse cx="70" cy="130" rx="26" ry="20" />
          <ellipse cx="130" cy="130" rx="26" ry="20" />
          <line x1="100" y1="54" x2="100" y2="152" />
        </g>
      )}
      {stencil === "house" && (
        <g fill="none" stroke="#1B2230" strokeWidth="3" strokeDasharray="6 6">
          <polygon points="36,92 100,34 164,92" />
          <rect x="46" y="92" width="108" height="74" />
          <rect x="86" y="122" width="28" height="44" />
        </g>
      )}
    </svg>
  );
}

interface InteractiveDrawingStudioProps {
  isAr: boolean;
  invitationScope: string;
  guestOwnerId: string;
  defaultGuestName: string;
  submissionsOpen: boolean;
  onSubmitArtwork: (art: ArtistArtworkContribution) => void;
}

export function InteractiveDrawingStudio({
  isAr,
  invitationScope,
  guestOwnerId,
  defaultGuestName,
  submissionsOpen,
  onSubmitArtwork,
}: InteractiveDrawingStudioProps) {
  const draftKey = `invailix:artist-draft:${invitationScope}:${guestOwnerId}`;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tool, setTool] = useState<DrawTool>("brush");
  const [color, setColor] = useState<string>(ARTIST_PALETTE.cobaltBlue);
  const [size, setSize] = useState(8);
  const [stencil, setStencil] = useState<StencilKey>("none");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [authorName, setAuthorName] = useState(defaultGuestName);
  const [showAuthorName, setShowAuthorName] = useState(false);
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  const drawingRef = useRef(false);
  const startPtRef = useRef<{ x: number; y: number } | null>(null);
  const snapshotBeforeShapeRef = useRef<ImageData | null>(null);

  const pushSnapshot = useCallback((dataUrl: string) => {
    setHistory((prev) => {
      const sliced = prev.slice(0, historyIdx + 1);
      const next = [...sliced, dataUrl].slice(-25);
      setHistoryIdx(next.length - 1);
      return next;
    });
    try {
      window.localStorage.setItem(draftKey, dataUrl);
    } catch {
      // Ignore storage quota
    }
  }, [historyIdx, draftKey]);

  const restoreDataUrl = useCallback((dataUrl: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
    img.src = dataUrl;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    try {
      const saved = window.localStorage.getItem(draftKey);
      if (saved) {
        restoreDataUrl(saved);
        setHistory([saved]);
        setHistoryIdx(0);
        return;
      }
    } catch {
      // Ignore
    }
    const blank = canvas.toDataURL("image/png");
    setHistory([blank]);
    setHistoryIdx(0);
  }, [draftKey, restoreDataUrl]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const pt = getPoint(e);
    drawingRef.current = true;
    startPtRef.current = pt;

    if (tool === "stamp") {
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 5; i += 1) {
        const aOuter = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        const aInner = aOuter + Math.PI / 5;
        const rOuter = size * 2.2;
        const rInner = size * 1.0;
        ctx.lineTo(pt.x + Math.cos(aOuter) * rOuter, pt.y + Math.sin(aOuter) * rOuter);
        ctx.lineTo(pt.x + Math.cos(aInner) * rInner, pt.y + Math.sin(aInner) * rInner);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      pushSnapshot(canvas.toDataURL("image/png"));
      drawingRef.current = false;
      return;
    }

    if (tool === "circle" || tool === "rect" || tool === "line") {
      snapshotBeforeShapeRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
      return;
    }

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = tool === "eraser" ? "#FFFFFF" : color;
    ctx.globalAlpha = tool === "marker" ? 0.52 : tool === "pencil" ? 0.8 : 1;
    ctx.lineWidth = tool === "pencil" ? Math.max(2, size * 0.55) : tool === "eraser" ? size * 2.2 : size;
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const pt = getPoint(e);

    if (tool === "circle" || tool === "rect" || tool === "line") {
      const start = startPtRef.current;
      const snap = snapshotBeforeShapeRef.current;
      if (!start || !snap) return;
      ctx.putImageData(snap, 0, 0);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(2, size * 0.8);
      ctx.beginPath();
      if (tool === "line") {
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(pt.x, pt.y);
      } else if (tool === "rect") {
        ctx.rect(start.x, start.y, pt.x - start.x, pt.y - start.y);
      } else {
        const r = Math.hypot(pt.x - start.x, pt.y - start.y);
        ctx.arc(start.x, start.y, r, 0, Math.PI * 2);
      }
      ctx.stroke();
      ctx.restore();
      return;
    }

    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.globalAlpha = 1;
    snapshotBeforeShapeRef.current = null;
    pushSnapshot(canvas.toDataURL("image/png"));
  };

  const handleUndo = () => {
    if (historyIdx <= 0) return;
    const nextIdx = historyIdx - 1;
    const target = history[nextIdx];
    if (!target) return;
    setHistoryIdx(nextIdx);
    restoreDataUrl(target);
  };

  const handleRedo = () => {
    if (historyIdx >= history.length - 1) return;
    const nextIdx = historyIdx + 1;
    const target = history[nextIdx];
    if (!target) return;
    setHistoryIdx(nextIdx);
    restoreDataUrl(target);
  };

  const handleClearConfirmed = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setConfirmClear(false);
    pushSnapshot(canvas.toDataURL("image/png"));
  };

  const handleSubmit = () => {
    if (!submissionsOpen || !consent || !canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL("image/png");
    const art: ArtistArtworkContribution = {
      id: `art-${Date.now().toString(36)}-${guestOwnerId.slice(-4)}`,
      invitationScope,
      guestOwnerId,
      guestDisplayName: sanitizeArtistText(authorName, 36),
      showAuthorName,
      message: sanitizeArtistText(message, 120),
      dataUrl,
      status: "pending", // Private by default until host approves!
      orderIndex: Date.now(),
      createdAt: new Date().toISOString(),
      consentGiven: true,
    };
    onSubmitArtwork(art);
    setSubmittedNotice(
      isAr
        ? "تم حفظ لوحتك بحالة (قيد مراجعة صاحب المعرض) ولن تظهر للضيوف إلا بعد موافقته."
        : "Artwork saved as pending review. It stays private until host approval.",
    );
    setConsent(false);
    window.setTimeout(() => setSubmittedNotice(null), 5000);
  };

  return (
    <div
      data-testid="interactive-drawing-studio"
      className="rounded-3xl border border-[#E5DFD2] bg-white p-4 shadow-md space-y-3"
    >
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-base font-black text-[#1B2230]">
            {isAr ? "مرسم الضيوف التفاعلي" : "Interactive Drawing Studio"}
          </h4>
          <p className="text-[11px] text-[#5A6270]">
            {isAr
              ? "مساحتك مستقلة — تُحفظ مسودتك محلياً قبل الإرسال"
              : "Your private canvas — draft auto-saves locally"}
          </p>
        </div>
        <div className="flex gap-1">
          <button type="button" onClick={handleUndo} disabled={historyIdx <= 0} className="rounded-lg border border-[#E5DFD2] p-1.5 disabled:opacity-40" aria-label="Undo">
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={handleRedo} disabled={historyIdx >= history.length - 1} className="rounded-lg border border-[#E5DFD2] p-1.5 disabled:opacity-40" aria-label="Redo">
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={() => setConfirmClear(true)} className="rounded-lg border border-[#FF647C]/40 p-1.5 text-[#FF647C]" aria-label="Clear">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Tools Row */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
        {(
          [
            { key: "brush", labelAr: "فرشاة", icon: Brush },
            { key: "pencil", labelAr: "رصاص", icon: Pencil },
            { key: "marker", labelAr: "تلوين", icon: Highlighter },
            { key: "eraser", labelAr: "ممحاة", icon: Eraser },
            { key: "circle", labelAr: "دائرة", icon: Circle },
            { key: "rect", labelAr: "مربع", icon: Square },
            { key: "line", labelAr: "خط", icon: Minus },
            { key: "stamp", labelAr: "نجمة", icon: Sparkles },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tool === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTool(item.key)}
              className={`flex flex-col items-center gap-0.5 rounded-xl border py-1.5 text-[9px] font-bold transition ${
                active
                  ? "border-[#2455E6] bg-[#2455E6] text-white"
                  : "border-[#E5DFD2] bg-[#FAF8F2] text-[#1B2230]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{isAr ? item.labelAr : item.key}</span>
            </button>
          );
        })}
      </div>

      {/* Colors & Thickness */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {ARTIST_BRUSH_COLORS.map((c) => (
            <button
              key={c.hex}
              type="button"
              onClick={() => setColor(c.hex)}
              aria-label={isAr ? c.ar : c.en}
              className={`h-7 w-7 rounded-full border-2 transition ${
                color === c.hex ? "scale-110 border-[#1B2230] shadow" : "border-white shadow-sm"
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
        <label className="flex items-center gap-2 text-[10px] font-bold text-[#5A6270]">
          <span>{isAr ? "السماكة" : "Size"}</span>
          <input
            type="range"
            min={2}
            max={28}
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="w-20 accent-[#2455E6]"
          />
        </label>
      </div>

      {/* Optional Tracing Stencils */}
      <div className="flex flex-wrap gap-1">
        {STENCILS.map((st) => (
          <button
            key={st.key}
            type="button"
            onClick={() => setStencil(st.key)}
            className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
              stencil === st.key
                ? "border-[#FF783D] bg-[#FF783D] text-white"
                : "border-[#E5DFD2] bg-[#FAF8F2] text-[#5A6270]"
            }`}
          >
            {isAr ? st.ar : st.en}
          </button>
        ))}
      </div>

      {/* Canvas Container */}
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl border-2 border-[#E5DFD2] bg-white shadow-inner select-none">
        <canvas
          ref={canvasRef}
          width={600}
          height={600}
          className="h-full w-full touch-none cursor-crosshair"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />
        <StencilGuideSvg stencil={stencil} />
      </div>

      {confirmClear && (
        <div className="rounded-xl border border-[#FF647C] bg-[#FF647C]/10 p-3 flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-[#1B2230]">
            {isAr ? "هل تريد مسح اللوحة بالكامل؟" : "Clear the entire canvas?"}
          </span>
          <div className="flex gap-1.5">
            <button type="button" onClick={handleClearConfirmed} className="rounded-lg bg-[#FF647C] px-2.5 py-1 font-bold text-white">
              {isAr ? "مسح" : "Clear"}
            </button>
            <button type="button" onClick={() => setConfirmClear(false)} className="rounded-lg bg-white px-2.5 py-1 font-bold text-[#5A6270]">
              {isAr ? "إلغاء" : "Cancel"}
            </button>
          </div>
        </div>
      )}

      {/* Submission Controls */}
      <div className="space-y-2 text-xs">
        <input
          type="text"
          value={authorName}
          onChange={(e) => setAuthorName(e.target.value)}
          placeholder={isAr ? "اسمك (اختياري)" : "Your name (optional)"}
          className="w-full rounded-xl border border-[#E5DFD2] bg-[#FAF8F2] px-3 py-2 font-semibold"
        />
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={isAr ? "رسالة قصيرة مع الرسمة (اختياري)" : "Short message (optional)"}
          className="w-full rounded-xl border border-[#E5DFD2] bg-[#FAF8F2] px-3 py-2 font-semibold"
        />
        <label className="flex items-center gap-2 text-[11px] font-semibold text-[#5A6270]">
          <input type="checkbox" checked={showAuthorName} onChange={(e) => setShowAuthorName(e.target.checked)} className="accent-[#2455E6]" />
          <span>{isAr ? "أسمح بإظهار اسمي أسفل الرسمة بعد موافقة صاحب المعرض" : "Display my name under my artwork after approval"}</span>
        </label>
        <label className="flex items-center gap-2 text-[11px] font-bold text-[#1B2230]">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="accent-[#2455E6]" />
          <span>{isAr ? "أوافق صراحة على إرسال رسمتي لمعرض هذه الدعوة فقط" : "I consent to submitting this drawing for this invitation only"}</span>
        </label>
        <button
          type="button"
          disabled={!submissionsOpen || !consent}
          onClick={handleSubmit}
          className="w-full rounded-2xl bg-[#2455E6] px-4 py-3 text-sm font-black text-white shadow disabled:opacity-45"
        >
          {submissionsOpen
            ? isAr
              ? "إرسال الرسمة للمراجعة"
              : "Submit Drawing for Review"
            : isAr
              ? "تم إغلاق استقبال الرسومات"
              : "Submissions closed"}
        </button>
        {submittedNotice && (
          <p className="rounded-xl bg-[#A8D98D]/25 px-3 py-2 text-center text-[11px] font-bold text-[#1B2230]">
            {submittedNotice}
          </p>
        )}
      </div>
    </div>
  );
}

interface CollaborativeMasterpieceBoardProps {
  isAr: boolean;
  approvedArtworks: ArtistArtworkContribution[];
  layout: MasterpieceLayoutMode;
  artistName: string;
  artistAge: string;
}

export function CollaborativeMasterpieceBoard({
  isAr,
  approvedArtworks,
  layout,
  artistName,
  artistAge,
}: CollaborativeMasterpieceBoardProps) {
  const [zoom, setZoom] = useState(1);
  const [replayCount, setReplayCount] = useState<number | null>(null);
  const [selectedArt, setSelectedArt] = useState<ArtistArtworkContribution | null>(null);

  const displayed = replayCount !== null ? approvedArtworks.slice(0, replayCount) : approvedArtworks;
  const slots = computeMasterpieceSlotPositions(displayed.length, layout);

  const startReplay = () => {
    if (approvedArtworks.length === 0) return;
    setReplayCount(1);
    let step = 1;
    const id = window.setInterval(() => {
      step += 1;
      if (step > approvedArtworks.length) {
        window.clearInterval(id);
        setReplayCount(null);
      } else {
        setReplayCount(step);
      }
    }, 650);
  };

  return (
    <div
      data-testid="collaborative-masterpiece-board"
      className="rounded-3xl border border-[#E5DFD2] bg-white p-4 shadow-md space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-base font-black text-[#1B2230]">
            {isAr ? "اللوحة الجماعية المعتمدة" : "The Collaborative Masterpiece"}
          </h4>
          <p className="text-[11px] font-semibold text-[#5A6270] tabular-nums">
            {isAr
              ? `${approvedArtworks.length} مساهمة معتمدة`
              : `${approvedArtworks.length} approved artworks`}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.2).toFixed(1))))} className="rounded-lg border border-[#E5DFD2] p-1.5" aria-label="Zoom out">
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.2).toFixed(1))))} className="rounded-lg border border-[#E5DFD2] p-1.5" aria-label="Zoom in">
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={approvedArtworks.length === 0}
            onClick={startReplay}
            className="inline-flex items-center gap-1 rounded-lg bg-[#FF783D] px-2.5 py-1.5 text-[10px] font-bold text-white disabled:opacity-40"
          >
            <Play className="w-3 h-3" />
            {isAr ? "إعادة التجميع" : "Replay"}
          </button>
        </div>
      </div>

      <div className="relative aspect-square w-full overflow-hidden rounded-2xl border-2 border-[#E5DFD2] bg-[#FAF8F2]">
        {displayed.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center space-y-2">
            <Sparkles className="w-7 h-7 text-[#2455E6]/50" />
            <p className="text-xs font-black text-[#1B2230]">
              {isAr
                ? "لا توجد رسومات معتمدة بعد لهذه الدعوة"
                : "No approved artworks yet for this invitation"}
            </p>
            <p className="text-[11px] text-[#5A6270]">
              {isAr
                ? "أرسل رسمتك من مرسم الضيوف ثم اعتمدها من لوحة التحكم لتظهر هنا."
                : "Submit a drawing in the studio and approve it in the host panel to display it here."}
            </p>
          </div>
        ) : (
          <div
            className="relative h-full w-full transition-transform duration-300"
            style={{ transform: `scale(${zoom})`, transformOrigin: "center center" }}
          >
            {layout === "age" && artistAge && (
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-[110px] font-black text-[#2455E6]/10">
                {artistAge}
              </span>
            )}
            {layout === "initial" && artistName && (
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-[110px] font-black text-[#FF647C]/10">
                {artistName.slice(0, 1)}
              </span>
            )}
            {displayed.map((art, i) => {
              const slot = slots[i];
              if (!slot) return null;
              return (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => setSelectedArt(art)}
                  className="absolute -translate-x-1/2 -translate-y-1/2 rounded-lg border-2 border-[#E5DFD2] bg-white p-1 shadow-md transition hover:scale-105"
                  style={{
                    left: `${slot.xPct}%`,
                    top: `${slot.yPct}%`,
                    width: `${slot.sizePct}%`,
                    height: `${slot.sizePct}%`,
                  }}
                >
                  <img src={art.dataUrl} alt={art.showAuthorName ? art.guestDisplayName : "Artwork"} className="h-full w-full object-contain" />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {selectedArt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-4 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <p className="text-xs font-black text-[#1B2230]">
                {selectedArt.showAuthorName && selectedArt.guestDisplayName
                  ? selectedArt.guestDisplayName
                  : isAr
                    ? "مشاركة فنية"
                    : "Guest Artwork"}
              </p>
              <button type="button" onClick={() => setSelectedArt(null)} className="rounded-full bg-[#FAF8F2] p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            <img src={selectedArt.dataUrl} alt="Artwork detail" className="w-full rounded-2xl border border-[#E5DFD2]" />
            {selectedArt.message && (
              <p className="text-xs font-semibold text-[#5A6270] text-center">{selectedArt.message}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

interface HostGalleryModerationPanelProps {
  isAr: boolean;
  artworks: ArtistArtworkContribution[];
  submissionsOpen: boolean;
  layoutMode: MasterpieceLayoutMode;
  exhibitionTitle: string;
  artistName: string;
  artistAge: string;
  hideAge: boolean;
  onToggleSubmissions: () => void;
  onChangeLayout: (layout: MasterpieceLayoutMode) => void;
  onUpdateStatus: (id: string, status: "approved" | "hidden") => void;
  onDelete: (id: string) => void;
  onReorder: (id: string, direction: "up" | "down") => void;
}

export function HostGalleryModerationPanel({
  isAr,
  artworks,
  submissionsOpen,
  layoutMode,
  exhibitionTitle,
  artistName,
  artistAge,
  hideAge,
  onToggleSubmissions,
  onChangeLayout,
  onUpdateStatus,
  onDelete,
  onReorder,
}: HostGalleryModerationPanelProps) {
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const approved = artworks.filter((a) => a.status === "approved");
  const pendingCount = artworks.filter((a) => a.status === "pending").length;

  const handleExport = async (format: MasterpieceExportFormat) => {
    setExportStatus(isAr ? "جارٍ تجهيز النسخة عالية الدقة..." : "Rendering high-res print...");
    const dataUrl = await renderMasterpieceExportDataUrl({
      format,
      artworks: approved,
      layout: layoutMode,
      exhibitionTitle,
      artistName,
      artistAge,
      hideAge,
      locale: isAr ? "ar" : "en",
    });
    if (!dataUrl) {
      setExportStatus(null);
      return;
    }
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `masterpiece-${format}.png`;
    link.click();
    setExportStatus(isAr ? "تم تنزيل اللوحة الجماعية بنجاح" : "Masterpiece exported");
    window.setTimeout(() => setExportStatus(null), 2600);
  };

  const handlePdfExport = async () => {
    setExportStatus(isAr ? "جارٍ إنشاء ملف PDF للطباعة..." : "Building printable PDF...");
    const pngUrl = await renderMasterpieceExportDataUrl({
      format: "story1080x1920",
      artworks: approved,
      layout: layoutMode,
      exhibitionTitle,
      artistName,
      artistAge,
      hideAge,
      locale: isAr ? "ar" : "en",
    });
    if (!pngUrl) return;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const cx = c.getContext("2d");
      if (!cx) return;
      cx.fillStyle = "#FFFFFF";
      cx.fillRect(0, 0, c.width, c.height);
      cx.drawImage(img, 0, 0);
      const jpegUrl = c.toDataURL("image/jpeg", 0.92);
      const pdfBlob = buildSimplePdfFromJpegDataUrl(jpegUrl, 595, 1058, c.width, c.height);
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "masterpiece-print.pdf";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      setExportStatus(isAr ? "تم تنزيل ملف PDF للطباعة" : "Print PDF downloaded");
    };
    img.src = pngUrl;
  };

  return (
    <div
      data-testid="host-moderation-panel"
      className="rounded-3xl border-2 border-[#2455E6]/25 bg-[#FAF8F2] p-4 space-y-3 text-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-black text-[#1B2230]">
            {isAr ? "لوحة تحكم صاحب المعرض" : "Host Gallery Moderation"}
          </h4>
          <p className="text-[10px] font-semibold text-[#5A6270] tabular-nums">
            {isAr
              ? `الإجمالي: ${artworks.length} · معتمدة: ${approved.length} · قيد المراجعة: ${pendingCount}`
              : `Total: ${artworks.length} · Approved: ${approved.length} · Pending: ${pendingCount}`}
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleSubmissions}
          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-bold ${
            submissionsOpen ? "bg-[#A8D98D] text-[#1B2230]" : "bg-[#FF647C] text-white"
          }`}
        >
          {submissionsOpen ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
          {submissionsOpen
            ? isAr
              ? "الاستقبال مفتوح"
              : "Open"
            : isAr
              ? "الاستقبال مغلق"
              : "Closed"}
        </button>
      </div>

      {/* Layout picker */}
      <div className="grid grid-cols-4 gap-1.5">
        {(
          [
            { key: "grid", ar: "شبكة" },
            { key: "heart", ar: "قلب" },
            { key: "age", ar: "العمر" },
            { key: "initial", ar: "الحرف" },
          ] as const
        ).map((opt) => (
          <button
            key={opt.key}
            type="button"
            onClick={() => onChangeLayout(opt.key)}
            className={`rounded-xl border py-1.5 text-[10px] font-bold ${
              layoutMode === opt.key
                ? "border-[#2455E6] bg-[#2455E6] text-white"
                : "border-[#E5DFD2] bg-white text-[#1B2230]"
            }`}
          >
            {isAr ? opt.ar : opt.key}
          </button>
        ))}
      </div>

      {/* Moderation list */}
      {artworks.length > 0 && (
        <div className="max-h-60 overflow-y-auto space-y-2">
          {artworks.map((art) => (
            <div
              key={art.id}
              className="flex items-center gap-2 rounded-xl border border-[#E5DFD2] bg-white p-2"
            >
              <img src={art.dataUrl} alt="Submission" className="h-12 w-12 rounded-lg border object-contain" />
              <div className="flex-1 min-w-0">
                <p className="truncate font-bold text-[#1B2230]">
                  {art.guestDisplayName || (isAr ? "مشارك" : "Guest")}
                </p>
                <p className="text-[10px] font-semibold text-[#5A6270]">
                  {art.status === "approved"
                    ? isAr
                      ? "معتمدة"
                      : "Approved"
                    : art.status === "hidden"
                      ? isAr
                        ? "مخفية"
                        : "Hidden"
                      : isAr
                        ? "قيد المراجعة"
                        : "Pending"}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => onReorder(art.id, "up")} className="p-1 rounded border" aria-label="Up">
                  <ArrowUp className="w-3 h-3" />
                </button>
                <button type="button" onClick={() => onReorder(art.id, "down")} className="p-1 rounded border" aria-label="Down">
                  <ArrowDown className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateStatus(art.id, art.status === "approved" ? "hidden" : "approved")}
                  className="p-1 rounded border text-[#2455E6]"
                  aria-label="Toggle visibility"
                >
                  {art.status === "approved" ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                </button>
                <button type="button" onClick={() => onUpdateStatus(art.id, "approved")} className="p-1 rounded border text-[#2455E6]" aria-label="Approve">
                  <CheckCircle2 className="w-3 h-3" />
                </button>
                <button type="button" onClick={() => onDelete(art.id)} className="p-1 rounded border text-[#FF647C]" aria-label="Delete">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* High-resolution print export */}
      <div className="grid grid-cols-2 gap-1.5 pt-1">
        <button type="button" onClick={() => void handleExport("square3000")} className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#2455E6] px-2.5 py-2 text-[10px] font-bold text-white">
          <Download className="w-3 h-3" />
          3000×3000 PNG
        </button>
        <button type="button" onClick={() => void handleExport("poster3000x4000")} className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#FF783D] px-2.5 py-2 text-[10px] font-bold text-white">
          <Download className="w-3 h-3" />
          3000×4000 PNG
        </button>
        <button type="button" onClick={() => void handleExport("story1080x1920")} className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#2455E6] bg-white px-2.5 py-2 text-[10px] font-bold text-[#2455E6]">
          <Download className="w-3 h-3" />
          1080×1920 Story
        </button>
        <button type="button" onClick={() => void handlePdfExport()} className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#1B2230] bg-white px-2.5 py-2 text-[10px] font-bold text-[#1B2230]">
          <Download className="w-3 h-3" />
          PDF للطباعة
        </button>
      </div>
      {exportStatus && <p className="text-center text-[10px] font-bold text-[#2455E6]">{exportStatus}</p>}
      <p className="text-[10px] text-[#5A6270]">
        {isAr
          ? "تنبيه معماري: في هذه النسخة المحلية، تُحفظ الرسومات داخل المتصفح فقط (معزولة بمعرف الدعوة). المزامنة الفورية بين الأجهزة والتحقق الخادمي تتطلب جدول Prisma ومنافذ API عند ربط قاعدة البيانات."
          : "Architecture note: Artwork submissions are stored locally scoped per invitation until dedicated Prisma tables and API endpoints are connected."}
      </p>
    </div>
  );
}
