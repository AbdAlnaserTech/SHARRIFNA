"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Wrench,
  Zap,
  Flag,
  RotateCcw,
  Download,
  Share2,
  ChevronLeft,
  ChevronRight,
  SkipForward,
  Trophy,
} from "lucide-react";
import {
  GP_COLOR_SWATCHES,
  evaluateReactionMs,
  renderDriverCardCanvas,
  sanitizeGpText,
  type GpCarConfig,
  type GpStripePattern,
  type GpWheelStyle,
} from "./grandPrixModel";

/* ============================================================================
 * 1. CUSTOM RACING GARAGE (Layered original SVG car + angle toggle)
 * ========================================================================== */

export function CustomRacingGarage({
  car,
  onChangeCar,
  isAr,
}: {
  car: GpCarConfig;
  onChangeCar: (next: GpCarConfig) => void;
  isAr: boolean;
}) {
  const [angle, setAngle] = useState<"top" | "side">("top");

  return (
    <section
      id="gp-garage"
      className="rounded-3xl p-4 sm:p-6 border border-[#FF5900]/45 bg-[#14161B] space-y-5 shadow-2xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold tracking-wider text-[#C6FF00] inline-flex items-center gap-1.5">
            <Wrench className="w-3.5 h-3.5" />
            CUSTOM RACING GARAGE
          </p>
          <h3 className="text-2xl font-extrabold text-[#F5F5F5]">
            {isAr ? "صمّم سيارة السباق الخاصة بك" : "Design Your Race Car"}
          </h3>
        </div>
        <div className="inline-flex rounded-full bg-black/50 p-1 border border-[#BFC5CB]/25 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setAngle("top")}
            className={`px-3 py-1 rounded-full cursor-pointer ${
              angle === "top" ? "bg-[#FF5900] text-[#101114]" : "text-[#BFC5CB]"
            }`}
          >
            {isAr ? "علوي" : "Top"}
          </button>
          <button
            type="button"
            onClick={() => setAngle("side")}
            className={`px-3 py-1 rounded-full cursor-pointer ${
              angle === "side" ? "bg-[#FF5900] text-[#101114]" : "text-[#BFC5CB]"
            }`}
          >
            {isAr ? "جانبي" : "Side"}
          </button>
        </div>
      </div>

      {/* Live Multi-Layer SVG Preview (Zero commercial brand logos) */}
      <div className="relative rounded-2xl border border-[#BFC5CB]/25 bg-[#0C0D10] p-4 flex flex-col items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,89,0,0.18),transparent_65%)]" />
        {angle === "top" ? (
          <svg viewBox="0 0 260 320" className="relative z-10 w-52 h-64 transition-transform" aria-label="Custom Race Car Top View">
            {/* Tires */}
            <rect x="42" y="54" width="32" height="58" rx="8" fill="#1F2229" stroke="#BFC5CB" strokeWidth="1.5" />
            <rect x="186" y="54" width="32" height="58" rx="8" fill="#1F2229" stroke="#BFC5CB" strokeWidth="1.5" />
            <rect x="34" y="200" width="38" height="68" rx="8" fill="#1F2229" stroke="#BFC5CB" strokeWidth="1.5" />
            <rect x="188" y="200" width="38" height="68" rx="8" fill="#1F2229" stroke="#BFC5CB" strokeWidth="1.5" />
            {/* Front & Rear Wings */}
            <rect x="52" y="18" width="156" height="22" rx="6" fill={car.bodyColor} stroke="#BFC5CB" strokeWidth="2" />
            <rect x="58" y="278" width="144" height="20" rx="5" fill="#1F2229" stroke={car.stripeColor} strokeWidth="2" />
            {/* Chassis */}
            <rect x="78" y="34" width="104" height="246" rx="44" fill={car.bodyColor} stroke="#BFC5CB" strokeWidth="2.5" />
            {/* Stripe Pattern */}
            {car.pattern === "dual_stripe" && (
              <>
                <rect x="114" y="38" width="11" height="238" fill={car.stripeColor} />
                <rect x="135" y="38" width="11" height="238" fill={car.stripeColor} />
              </>
            )}
            {car.pattern === "chevron" && (
              <path d="M130 56 L172 104 L172 126 L130 78 L88 126 L88 104 Z" fill={car.stripeColor} />
            )}
            {car.pattern === "checkered" && (
              <g fill={car.stripeColor}>
                <rect x="98" y="218" width="16" height="16" />
                <rect x="130" y="218" width="16" height="16" />
                <rect x="114" y="234" width="16" height="16" />
                <rect x="146" y="234" width="16" height="16" />
              </g>
            )}
            {/* Cockpit Helmet */}
            <circle cx="130" cy="154" r="24" fill={car.helmetColor} stroke="#F5F5F5" strokeWidth="2.5" />
            <path d="M114 146 Q130 136 146 146" stroke="#C6FF00" strokeWidth="3" fill="none" />
            {/* Car Number */}
            <text x="130" y="96" textAnchor="middle" fill="#101114" fontSize="18" fontWeight="900" fontFamily="monospace">
              {sanitizeGpText(car.number || "07", 3)}
            </text>
          </svg>
        ) : (
          <svg viewBox="0 0 360 150" className="relative z-10 w-full max-w-[330px] h-40" aria-label="Custom Race Car Side View">
            <path d="M38 102 L82 68 L220 64 L318 88 L330 106 L38 106 Z" fill={car.bodyColor} stroke="#BFC5CB" strokeWidth="2.5" />
            <rect x="28" y="54" width="22" height="36" rx="4" fill="#1F2229" stroke={car.stripeColor} strokeWidth="2" />
            {car.pattern !== "solid" && <path d="M88 86 L285 94" stroke={car.stripeColor} strokeWidth="6" strokeDasharray={car.pattern === "checkered" ? "10 8" : undefined} />}
            {/* Helmet */}
            <circle cx="182" cy="58" r="16" fill={car.helmetColor} stroke="#F5F5F5" strokeWidth="2" />
            {/* Wheels */}
            {[96, 266].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="108" r="28" fill="#1F2229" stroke="#BFC5CB" strokeWidth="2.5" />
                {car.wheelStyle === "aero" && <circle cx={cx} cy="108" r="13" fill={car.stripeColor} />}
                {car.wheelStyle === "twin_spoke" && (
                  <g stroke="#BFC5CB" strokeWidth="3">
                    <line x1={cx - 14} y1="108" x2={cx + 14} y2="108" />
                    <line x1={cx} y1="94" x2={cx} y2="122" />
                  </g>
                )}
                {car.wheelStyle === "turbo_disc" && (
                  <circle cx={cx} cy="108" r="16" fill="none" stroke={car.stripeColor} strokeWidth="4" strokeDasharray="7 5" />
                )}
              </g>
            ))}
            <text x="148" y="96" fill="#101114" fontSize="16" fontWeight="900" fontFamily="monospace">
              #{sanitizeGpText(car.number || "07", 3)}
            </text>
          </svg>
        )}
        <p className="relative z-10 text-xs font-bold text-[#BFC5CB] mt-2">
          #{sanitizeGpText(car.number || "07", 3)} {car.driverName ? `· ${sanitizeGpText(car.driverName, 24)}` : ""}
        </p>
      </div>

      {/* Controls */}
      <div className="grid sm:grid-cols-2 gap-3 text-xs">
        <div className="space-y-1.5">
          <span className="font-bold text-[#BFC5CB]">{isAr ? "لون جسم السيارة" : "Body Color"}</span>
          <div className="flex flex-wrap gap-1.5">
            {GP_COLOR_SWATCHES.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={hex}
                onClick={() => onChangeCar({ ...car, bodyColor: hex })}
                className={`w-6 h-6 rounded-full border-2 cursor-pointer ${car.bodyColor === hex ? "border-white scale-110" : "border-white/20"}`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="font-bold text-[#BFC5CB]">{isAr ? "لون الخطوط الرياضية" : "Stripe Color"}</span>
          <div className="flex flex-wrap gap-1.5">
            {GP_COLOR_SWATCHES.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={hex}
                onClick={() => onChangeCar({ ...car, stripeColor: hex })}
                className={`w-6 h-6 rounded-full border-2 cursor-pointer ${car.stripeColor === hex ? "border-white scale-110" : "border-white/20"}`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="font-bold text-[#BFC5CB]">{isAr ? "لون الخوذة" : "Helmet Color"}</span>
          <div className="flex flex-wrap gap-1.5">
            {GP_COLOR_SWATCHES.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={hex}
                onClick={() => onChangeCar({ ...car, helmetColor: hex })}
                className={`w-6 h-6 rounded-full border-2 cursor-pointer ${car.helmetColor === hex ? "border-white scale-110" : "border-white/20"}`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="font-bold text-[#BFC5CB]">{isAr ? "تصميم العجلات" : "Wheels"}</span>
          <div className="flex gap-1.5">
            {(
              [
                ["aero", isAr ? "أيرو" : "Aero"],
                ["twin_spoke", isAr ? "مزدوج" : "Spoke"],
                ["turbo_disc", isAr ? "توربو" : "Turbo"],
              ] as Array<[GpWheelStyle, string]>
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => onChangeCar({ ...car, wheelStyle: k })}
                className={`px-2.5 py-1.5 rounded-xl border font-bold cursor-pointer ${
                  car.wheelStyle === k ? "bg-[#C6FF00] text-[#101114] border-[#C6FF00]" : "bg-[#101114] text-[#BFC5CB] border-[#BFC5CB]/25"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <select
          value={car.pattern}
          onChange={(e) => onChangeCar({ ...car, pattern: e.target.value as GpStripePattern })}
          className="rounded-xl bg-[#101114] border border-[#BFC5CB]/25 px-3 py-2 text-[#F5F5F5]"
        >
          <option value="dual_stripe">{isAr ? "خطان رياضيان" : "Dual Stripe"}</option>
          <option value="chevron">{isAr ? "سهم السرعة" : "Chevron"}</option>
          <option value="checkered">{isAr ? "علم مربعات" : "Checkered"}</option>
          <option value="solid">{isAr ? "لون ساده" : "Solid"}</option>
        </select>

        <div className="grid grid-cols-3 gap-2">
          <input
            type="text"
            maxLength={3}
            value={car.number}
            onChange={(e) => onChangeCar({ ...car, number: e.target.value.replace(/\D/g, "").slice(0, 2) })}
            placeholder="07"
            className="rounded-xl bg-[#101114] border border-[#BFC5CB]/25 px-2.5 py-2 text-center font-mono font-bold text-[#C6FF00]"
          />
          <input
            type="text"
            value={car.driverName}
            onChange={(e) => onChangeCar({ ...car, driverName: e.target.value })}
            placeholder={isAr ? "اسم السائق (اختياري)" : "Driver Name"}
            className="col-span-2 rounded-xl bg-[#101114] border border-[#BFC5CB]/25 px-3 py-2 text-[#F5F5F5]"
          />
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * 2. REACTION TIME CHALLENGE (5 red lights + real performance.now() timer)
 * ========================================================================== */

export function ReactionTimeChallenge({
  bestMs,
  onNewBest,
  isAr,
}: {
  bestMs: number | null;
  onNewBest: (ms: number) => void;
  isAr: boolean;
}) {
  const [phase, setPhase] = useState<"idle" | "arming" | "ready" | "result" | "false_start">("idle");
  const [litCount, setLitCount] = useState(0);
  const [lastMs, setLastMs] = useState<number | null>(null);
  const goTimeRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const startRound = () => {
    clearTimers();
    setPhase("arming");
    setLitCount(0);
    setLastMs(null);
    goTimeRef.current = null;

    for (let i = 1; i <= 5; i++) {
      timersRef.current.push(
        window.setTimeout(() => setLitCount(i), i * 480)
      );
    }
    // Real random delay between 1.2s and 3.4s after 5th red light turns on
    const randomDelay = 1200 + Math.floor(Math.random() * 2200);
    timersRef.current.push(
      window.setTimeout(() => {
        setLitCount(0);
        goTimeRef.current = performance.now();
        setPhase("ready");
      }, 5 * 480 + randomDelay)
    );
  };

  const handleTap = () => {
    if (phase === "arming") {
      clearTimers();
      setPhase("false_start");
      return;
    }
    if (phase === "ready") {
      const res = evaluateReactionMs(true, goTimeRef.current, performance.now());
      if (res.status === "valid" && typeof res.ms === "number") {
        setLastMs(res.ms);
        setPhase("result");
        if (bestMs === null || res.ms < bestMs) {
          onNewBest(res.ms);
        }
      }
    }
  };

  return (
    <div className="rounded-2xl p-4 sm:p-5 border border-[#FF5900]/40 bg-[#0C0D10] space-y-4 text-center">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-[#FF5900] inline-flex items-center gap-1.5">
          <Zap className="w-4 h-4" />
          {isAr ? "تحدي سرعة الاستجابة" : "REACTION TIME CHALLENGE"}
        </span>
        {bestMs !== null && (
          <span className="text-xs font-mono font-bold text-[#C6FF00]">
            {isAr ? `الأفضل: ${bestMs} ms` : `Best: ${bestMs} ms`}
          </span>
        )}
      </div>

      {/* 5 Starting Lights */}
      <div className="flex justify-center gap-3 py-3">
        {[1, 2, 3, 4, 5].map((idx) => (
          <span
            key={idx}
            className={`w-9 h-9 rounded-full border-2 transition-all ${
              litCount >= idx
                ? "bg-[#FF2400] border-[#FFD166] shadow-[0_0_24px_rgba(255,36,0,0.85)]"
                : "bg-[#1A1C22] border-[#BFC5CB]/25"
            }`}
          />
        ))}
      </div>

      {(phase === "arming" || phase === "ready") ? (
        <button
          type="button"
          onClick={handleTap}
          className={`w-full py-5 rounded-2xl text-base font-extrabold cursor-pointer transition ${
            phase === "ready"
              ? "bg-[#C6FF00] text-[#101114]"
              : "bg-[#FF5900]/25 border border-[#FF5900] text-[#F5F5F5]"
          }`}
        >
          {phase === "ready"
            ? isAr
              ? "انطلق الآن! اضغط!"
              : "GO! TAP NOW!"
            : isAr
            ? "انتظر انطفاء الإشارات..."
            : "Wait for lights out..."}
        </button>
      ) : (
        <div className="space-y-3">
          {phase === "false_start" && (
            <p className="text-sm font-extrabold text-[#FF5900]">
              {isAr ? "انطلاق مبكر! حاول مرة أخرى" : "FALSE START! Try again"}
            </p>
          )}
          {phase === "result" && lastMs !== null && (
            <p className="text-2xl font-mono font-extrabold text-[#C6FF00]">
              {lastMs} ms
            </p>
          )}
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={startRound}
              className="px-5 py-2.5 rounded-xl bg-[#FF5900] text-[#101114] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {phase === "idle"
                ? isAr
                  ? "ابدأ التحدي"
                  : "Start Challenge"
                : isAr
                ? "إعادة المحاولة"
                : "Retry"}
            </button>
            <button
              type="button"
              onClick={() => { clearTimers(); setPhase("idle"); setLitCount(0); }}
              className="px-3.5 py-2.5 rounded-xl bg-white/10 text-[#BFC5CB] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
              {isAr ? "تجاوز" : "Skip"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 3. MINI RACING GAME (12s Canvas game using user's custom car + stops on unmount)
 * ========================================================================== */

interface Obstacle {
  x: number;
  y: number;
  kind: "star" | "cone";
  hit: boolean;
}

export function MiniRacingGame({
  car,
  onFinishScore,
  isAr,
}: {
  car: GpCarConfig;
  onFinishScore: (score: number) => void;
  isAr: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [running, setRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(12);
  const [finished, setFinished] = useState(false);
  const carLaneXRef = useRef(150);

  useEffect(() => {
    if (!running || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 300;
    const h = 340;
    canvas.width = w;
    canvas.height = h;

    const startMs = performance.now();
    const durationMs = 12_000;
    let frameId = 0;
    let spawnTimer = 0;
    let currentScore = 0;
    let roadOffset = 0;
    const obstacles: Obstacle[] = [];

    const step = (now: number) => {
      const elapsed = now - startMs;
      const remSec = Math.max(0, Math.ceil((durationMs - elapsed) / 1000));
      setTimeLeft(remSec);

      if (elapsed >= durationMs) {
        setRunning(false);
        setFinished(true);
        setScore(currentScore);
        onFinishScore(currentScore);
        return;
      }

      spawnTimer += 1;
      if (spawnTimer % 28 === 0) {
        const laneX = 48 + Math.floor(Math.random() * 4) * 68;
        obstacles.push({
          x: laneX,
          y: -24,
          kind: Math.random() < 0.58 ? "star" : "cone",
          hit: false,
        });
      }

      // Draw track
      ctx.fillStyle = "#181A20";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#FF5900";
      ctx.fillRect(0, 0, 10, h);
      ctx.fillRect(w - 10, 0, 10, h);

      roadOffset = (roadOffset + 6) % 44;
      ctx.fillStyle = "rgba(191,197,203,0.45)";
      for (let y = -44 + roadOffset; y < h; y += 44) {
        ctx.fillRect(w / 2 - 3, y, 6, 22);
      }

      // Obstacles & stars
      const carX = carLaneXRef.current;
      const carY = h - 58;
      obstacles.forEach((o) => {
        o.y += 5;
        if (!o.hit && Math.abs(o.x - carX) < 28 && Math.abs(o.y - carY) < 34) {
          o.hit = true;
          if (o.kind === "star") {
            currentScore += 1;
            setScore(currentScore);
          } else {
            currentScore = Math.max(0, currentScore - 1);
            setScore(currentScore);
          }
        }
        if (o.hit) return;
        if (o.kind === "star") {
          ctx.fillStyle = "#C6FF00";
          ctx.beginPath();
          ctx.arc(o.x, o.y, 11, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = "#FF5900";
          ctx.beginPath();
          ctx.moveTo(o.x, o.y - 12);
          ctx.lineTo(o.x + 12, o.y + 12);
          ctx.lineTo(o.x - 12, o.y + 12);
          ctx.closePath();
          ctx.fill();
        }
      });

      // Custom player race car
      ctx.fillStyle = car.bodyColor;
      ctx.strokeStyle = car.stripeColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(carX - 18, carY - 28, 36, 56, 10);
      ctx.fill();
      ctx.stroke();

      frameId = window.requestAnimationFrame(step);
    };

    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "ArrowLeft") carLaneXRef.current = Math.max(36, carLaneXRef.current - 36);
      if (ev.key === "ArrowRight") carLaneXRef.current = Math.min(w - 36, carLaneXRef.current + 36);
    };
    window.addEventListener("keydown", onKey);
    frameId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("keydown", onKey);
    };
  }, [running, car.bodyColor, car.stripeColor, onFinishScore]);

  return (
    <div className="rounded-2xl p-4 border border-[#C6FF00]/35 bg-[#0C0D10] space-y-3 text-center">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <span className="text-[#C6FF00] inline-flex items-center gap-1.5">
          <Flag className="w-4 h-4" />
          {isAr ? "سباق الـ 12 ثانية" : "12s MINI-RACE"}
        </span>
        <span className="font-mono text-[#F5F5F5]">
          {isAr ? `النجوم: ${score} · الوقت: ${timeLeft}s` : `Stars: ${score} · ${timeLeft}s`}
        </span>
      </div>

      {running ? (
        <div className="space-y-2.5 flex flex-col items-center">
          <canvas ref={canvasRef} className="w-full max-w-[300px] rounded-xl border border-[#FF5900]/60" />
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => { carLaneXRef.current = Math.max(36, carLaneXRef.current - 44); }}
              className="px-6 py-2.5 rounded-xl bg-[#FF5900] text-[#101114] font-extrabold cursor-pointer"
              aria-label="Move Left"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => { carLaneXRef.current = Math.min(264, carLaneXRef.current + 44); }}
              className="px-6 py-2.5 rounded-xl bg-[#FF5900] text-[#101114] font-extrabold cursor-pointer"
              aria-label="Move Right"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {finished && (
            <p className="text-sm font-extrabold text-[#C6FF00]">
              {isAr ? `عبرت خط النهاية! نتيجتك الفعلية: ${score} نجمة` : `Finish Line! Score: ${score} stars`}
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              carLaneXRef.current = 150;
              setScore(0);
              setTimeLeft(12);
              setFinished(false);
              setRunning(true);
            }}
            className="px-5 py-2.5 rounded-xl bg-[#C6FF00] text-[#101114] text-xs font-extrabold cursor-pointer"
          >
            {finished ? (isAr ? "العب جولة أخرى" : "Race Again") : isAr ? "ابدأ السباق المصغّر" : "Start Mini-Race"}
          </button>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 4. DRIVER LICENSE CARD EXPORTER (1080x1350 PNG + Share)
 * ========================================================================== */

export function DriverCardExporter({
  car,
  raceTitle,
  dateLabel,
  reactionBestMs,
  miniRaceScore,
  isAr,
}: {
  car: GpCarConfig;
  raceTitle: string;
  dateLabel: string;
  reactionBestMs: number | null;
  miniRaceScore: number | null;
  isAr: boolean;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    renderDriverCardCanvas(ref.current, {
      car,
      raceTitle,
      dateLabel,
      reactionBestMs,
      miniRaceScore,
      isAr,
    });
  }, [car, raceTitle, dateLabel, reactionBestMs, miniRaceScore, isAr]);

  const downloadPng = () => {
    if (!ref.current) return;
    const a = document.createElement("a");
    a.href = ref.current.toDataURL("image/png");
    a.download = `grand-prix-driver-${car.number || "07"}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const sharePng = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.share && ref.current) {
        const blob = await new Promise<Blob | null>((r) => ref.current?.toBlob((b) => r(b), "image/png"));
        if (blob) {
          await navigator.share({
            title: raceTitle,
            files: [new File([blob], "driver-card.png", { type: "image/png" })],
          });
        }
      }
    } catch {
      // ignore cancel
    }
  };

  return (
    <div className="rounded-3xl p-4 sm:p-6 border border-[#C6FF00]/35 bg-[#14161B] space-y-4 text-center">
      <p className="text-[11px] font-bold text-[#C6FF00] inline-flex items-center gap-1.5">
        <Trophy className="w-4 h-4" />
        {isAr ? "بطاقة السائق الشخصية" : "PERSONAL DRIVER CARD"}
      </p>
      <canvas ref={ref} className="w-full max-w-[260px] mx-auto aspect-[1080/1350] rounded-2xl border-2 border-[#FF5900]/60 shadow-2xl" />
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" onClick={downloadPng} className="px-4 py-2 rounded-xl bg-[#FF5900] text-[#101114] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer">
          <Download className="w-3.5 h-3.5" />
          {isAr ? "تنزيل PNG" : "Download PNG"}
        </button>
        <button type="button" onClick={() => void sharePng()} className="px-4 py-2 rounded-xl border border-[#BFC5CB]/40 text-[#F5F5F5] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
          <Share2 className="w-3.5 h-3.5" />
          {isAr ? "مشاركة" : "Share"}
        </button>
      </div>
      <p className="text-[10px] text-[#BFC5CB]/60">
        {isAr ? "لا تُنشر نتائج الأطفال على أي لوحة عامة." : "Results remain private on your device — never published to a public leaderboard."}
      </p>
    </div>
  );
}
