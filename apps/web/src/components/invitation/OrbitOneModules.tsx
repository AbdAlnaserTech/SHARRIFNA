"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Rocket,
  RotateCcw,
  SkipForward,
  Download,
  Share2,
  Award,
  Crosshair,
  Shield,
} from "lucide-react";
import {
  ORBIT_PALETTE,
  ORBIT_DESTINATIONS,
  scoreDockingAttempt,
  renderMissionPatchPng,
  sanitizeOrbitText,
  type DestinationKey,
  type MissionPatchConfig,
  type PatchShape,
  type PatchVehicle,
} from "./orbitOneModel";

interface OrbitalLaunchSimulationProps {
  isAr: boolean;
  onClose?: () => void;
}

export function OrbitalLaunchSimulation({ isAr, onClose }: OrbitalLaunchSimulationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [countdownNum, setCountdownNum] = useState<number>(5);
  const [phase, setPhase] = useState<"countdown" | "launch" | "orbit">("countdown");
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setPhase("orbit");
      return;
    }

    setCountdownNum(5);
    setPhase("countdown");
    let count = 5;
    const countTimer = window.setInterval(() => {
      count -= 1;
      if (count <= 0) {
        window.clearInterval(countTimer);
        setCountdownNum(0);
        setPhase("launch");
      } else {
        setCountdownNum(count);
      }
    }, 650);

    return () => window.clearInterval(countTimer);
  }, [runId]);

  useEffect(() => {
    if (phase !== "launch") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();
    const duration = 6200;

    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Sky transitions from launch pad twilight to orbital deep space
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0, ORBIT_PALETTE.deepSpace);
      grad.addColorStop(1, t < 0.55 ? ORBIT_PALETTE.orbitalNavy : "#071225");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Stars fade in
      ctx.fillStyle = `rgba(237,243,247,${Math.min(0.9, t * 1.4)})`;
      for (let i = 0; i < 48; i += 1) {
        ctx.fillRect((i * 89) % canvas.width, (i * 53) % canvas.height, 2, 2);
      }

      // Earth curvature rises into lower third
      if (t > 0.35) {
        const rise = (t - 0.35) / 0.65;
        ctx.fillStyle = "#165094";
        ctx.beginPath();
        ctx.arc(canvas.width / 2, canvas.height + 240 - rise * 140, 290, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = ORBIT_PALETTE.electricCyan;
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      // Rocket body & exhaust plume
      const rocketY = canvas.height - 60 - t * (canvas.height - 150);
      const rx = canvas.width / 2;

      // Engine plume
      ctx.fillStyle = ORBIT_PALETTE.astronautOrange;
      ctx.beginPath();
      ctx.moveTo(rx - 12, rocketY + 36);
      ctx.lineTo(rx + 12, rocketY + 36);
      ctx.lineTo(rx, rocketY + 72 + (Math.sin(now / 40) * 14));
      ctx.closePath();
      ctx.fill();

      // Hull
      ctx.fillStyle = ORBIT_PALETTE.spacecraftWhite;
      ctx.fillRect(rx - 11, rocketY - 12, 22, 48);
      ctx.fillStyle = ORBIT_PALETTE.astronautOrange;
      ctx.fillRect(rx - 11, rocketY + 6, 22, 10);
      ctx.beginPath();
      ctx.moveTo(rx - 11, rocketY - 12);
      ctx.lineTo(rx, rocketY - 34);
      ctx.lineTo(rx + 11, rocketY - 12);
      ctx.closePath();
      ctx.fillStyle = ORBIT_PALETTE.spacecraftWhite;
      ctx.fill();

      if (t < 1) {
        rafId = window.requestAnimationFrame(frame);
      } else {
        setPhase("orbit");
      }
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase]);

  return (
    <div
      data-testid="orbital-launch-sim"
      className="rounded-3xl border border-[#00D9FF]/40 bg-[#050A12] p-4 space-y-3"
    >
      <div className="flex items-center justify-between text-xs">
        <span className="font-mono font-bold text-[#00D9FF]">
          {isAr ? "محاكاة الإطلاق الفضائي (ترفيهية)" : "SIMULATION // ORBITAL ASCENT"}
        </span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setRunId((r) => r + 1)}
            className="inline-flex items-center gap-1 rounded-full bg-[#123B72] px-2.5 py-1 text-[10px] font-bold text-white"
          >
            <RotateCcw className="w-3 h-3" />
            {isAr ? "إعادة" : "Replay"}
          </button>
          <button
            type="button"
            onClick={() => {
              setPhase("orbit");
              onClose?.();
            }}
            className="inline-flex items-center gap-1 rounded-full border border-[#8798AA]/40 px-2.5 py-1 text-[10px] font-bold text-[#EDF3F7]"
          >
            <SkipForward className="w-3 h-3" />
            {isAr ? "تخطي" : "Skip"}
          </button>
        </div>
      </div>

      <div className="relative h-64 w-full overflow-hidden rounded-2xl border border-[#1E3A5F] bg-[#0B1628] flex items-center justify-center">
        <canvas ref={canvasRef} width={380} height={256} className="h-full w-full" />
        {phase === "countdown" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#050A12]/80 text-center">
            <p className="font-mono text-[10px] text-[#8798AA] tracking-widest">
              {isAr ? "العد التنازلي للمحاكاة فقط" : "SIMULATION SEQUENCE"}
            </p>
            <p className="text-6xl font-black font-mono text-[#00D9FF] tabular-nums">{countdownNum}</p>
          </div>
        )}
        {phase === "orbit" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#050A12]/70 p-4 text-center space-y-2">
            <Rocket className="w-9 h-9 text-[#FF6B24]" />
            <p className="text-sm font-black text-[#EDF3F7]">
              {isAr ? "تم الوصول إلى المدار بنجاح" : "ORBIT ACHIEVED"}
            </p>
            <p className="text-[11px] text-[#8798AA]">
              {isAr ? "محاكاة ترفيهية منفصلة عن موعد الحفل الحقيقي" : "Entertainment simulation separate from event date"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

interface OrbitDockingChallengeProps {
  isAr: boolean;
  onBestScoreChange: (score: number) => void;
}

export function OrbitDockingChallenge({ isAr, onBestScoreChange }: OrbitDockingChallengeProps) {
  const [offsets, setOffsets] = useState<[number, number, number]>([-42, 36, -28]);
  const [calmMode, setCalmMode] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(20);
  const [active, setActive] = useState(false);
  const [startedAt, setStartedAt] = useState(0);
  const [result, setResult] = useState<{ totalPoints: number; accuracyPercent: number; success: boolean } | null>(null);
  const [bestScore, setBestScore] = useState(0);

  useEffect(() => {
    try {
      const stored = Number(window.localStorage.getItem("invailix:orbit-docking-best") || "0");
      if (stored > 0) setBestScore(stored);
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    if (!active || calmMode) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [active, calmMode]);

  const start = () => {
    setOffsets([-44, 38, -32]);
    setSecondsLeft(20);
    setResult(null);
    setStartedAt(Date.now());
    setActive(true);
  };

  const lockAlignment = () => {
    const elapsed = Math.max(1, (Date.now() - startedAt) / 1000);
    const res = scoreDockingAttempt({
      ringOffsetsPx: offsets,
      elapsedSeconds: elapsed,
      maxDurationSeconds: 20,
      calmMode,
    });
    setActive(false);
    setResult(res);
    if (res.totalPoints > bestScore) {
      setBestScore(res.totalPoints);
      onBestScoreChange(res.totalPoints);
      try {
        window.localStorage.setItem("invailix:orbit-docking-best", String(res.totalPoints));
      } catch {
        // Ignore
      }
    }
  };

  return (
    <div
      data-testid="orbit-docking-challenge"
      className="rounded-3xl border border-[#1E3A5F] bg-[#0B1628] p-4 space-y-3 text-xs text-[#EDF3F7]"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Crosshair className="w-4 h-4 text-[#00D9FF]" />
          <span className="font-black">
            {isAr ? "تحدي الالتحام المداري" : "Orbit Docking Challenge"}
          </span>
        </div>
        {!calmMode && active && (
          <span className="font-mono font-bold text-[#FF6B24] tabular-nums">{secondsLeft}s</span>
        )}
      </div>

      <label className="flex items-center justify-between rounded-xl border border-[#1E3A5F] bg-[#050A12] px-3 py-2 text-[11px]">
        <span className="text-[#8798AA]">{isAr ? "وضع بدون مؤقت" : "Calm mode (no timer)"}</span>
        <input type="checkbox" checked={calmMode} onChange={(e) => setCalmMode(e.target.checked)} className="accent-[#00D9FF]" />
      </label>

      {active && (
        <div className="space-y-3 py-1">
          {offsets.map((val, idx) => {
            const aligned = Math.abs(val) <= 18;
            return (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between font-mono text-[10px]">
                  <span>{isAr ? `الحلقة ${idx + 1}` : `RING 0${idx + 1}`}</span>
                  <span className={aligned ? "text-[#00D9FF]" : "text-[#FF6B24]"}>
                    {aligned ? (isAr ? "متوازية" : "ALIGNED") : `${val > 0 ? "+" : ""}${val}`}
                  </span>
                </div>
                <input
                  type="range"
                  min={-60}
                  max={60}
                  value={val}
                  onChange={(e) => {
                    const next = [...offsets] as [number, number, number];
                    next[idx] = Number(e.target.value);
                    setOffsets(next);
                  }}
                  className="w-full accent-[#00D9FF]"
                />
              </div>
            );
          })}
          <button
            type="button"
            onClick={lockAlignment}
            className="w-full rounded-xl bg-[#00D9FF] py-2.5 text-xs font-black text-[#050A12]"
          >
            {isAr ? "تثبيت الالتحام" : "Lock Docking"}
          </button>
        </div>
      )}

      {!active && (
        <button
          type="button"
          onClick={start}
          className="w-full rounded-xl bg-[#FF6B24] py-2.5 text-xs font-black text-white"
        >
          {isAr ? "ابدأ مناورة الالتحام" : "Start Docking Maneuver"}
        </button>
      )}

      {result && (
        <div className="rounded-xl border border-[#00D9FF]/40 bg-[#050A12] p-3 text-center space-y-1">
          <p className="font-black text-[#00D9FF]">
            {result.success
              ? isAr
                ? "تم الالتحام بنجاح!"
                : "DOCKING CONFIRMED"
              : isAr
                ? "تم تسجيل المحاولة"
                : "ATTEMPT LOGGED"}
          </p>
          <p className="font-mono text-[11px] text-[#EDF3F7] tabular-nums">
            {result.totalPoints} pts · {result.accuracyPercent}%
          </p>
        </div>
      )}
      {bestScore > 0 && (
        <p className="text-center font-mono text-[10px] text-[#8798AA]">
          {isAr ? `أفضل نتيجة محلية: ${bestScore}` : `Best local score: ${bestScore}`}
        </p>
      )}
    </div>
  );
}

interface MissionPatchDesignerProps {
  isAr: boolean;
  missionName: string;
  config: MissionPatchConfig;
  onChange: (next: MissionPatchConfig) => void;
}

export function MissionPatchDesigner({
  isAr,
  missionName,
  config,
  onChange,
}: MissionPatchDesignerProps) {
  const handleDownload = () => {
    const dataUrl = renderMissionPatchPng({ ...config, missionName: config.missionName || missionName });
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = "mission-patch.png";
    link.click();
  };

  return (
    <div
      data-testid="mission-patch-designer"
      className="rounded-3xl border border-[#1E3A5F] bg-[#0B1628] p-4 space-y-3 text-xs text-[#EDF3F7]"
    >
      <div className="flex items-center gap-2">
        <Shield className="w-4 h-4 text-[#FF6B24]" />
        <span className="font-black">{isAr ? "مصمم شارة المهمة" : "Mission Patch Designer"}</span>
      </div>

      {/* Embroidered SVG preview */}
      <div className="mx-auto w-44 h-44 flex items-center justify-center">
        <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-lg" role="img" aria-label="Mission patch">
          {config.shape === "circle" && (
            <circle cx="100" cy="100" r="88" fill="#123B72" stroke={config.rimColor} strokeWidth="8" />
          )}
          {config.shape === "hexagon" && (
            <polygon points="100,12 178,56 178,144 100,188 22,144 22,56" fill="#123B72" stroke={config.rimColor} strokeWidth="8" />
          )}
          {config.shape === "shield" && (
            <path d="M26 24 L174 24 L174 108 Q166 164 100 188 Q34 164 26 108 Z" fill="#123B72" stroke={config.rimColor} strokeWidth="8" />
          )}
          <circle
            cx="100"
            cy="88"
            r="28"
            fill={ORBIT_DESTINATIONS.find((d) => d.key === config.planet)?.color || "#CFD8E3"}
          />
          {config.planet === "saturn" && (
            <ellipse cx="100" cy="88" rx="46" ry="10" transform="rotate(-14 100 88)" fill="none" stroke="#EDF3F7" strokeWidth="3.5" />
          )}
          {Array.from({ length: config.stars }).map((_, i) => (
            <circle key={i} cx={60 + i * 20} cy={46 + (i % 2 === 0 ? 0 : -6)} r="3.2" fill="#EDF3F7" />
          ))}
          <text x="100" y="138" textAnchor="middle" fill="#EDF3F7" fontSize="13" fontWeight="900">
            {(config.missionName || missionName || "ORBIT ONE").slice(0, 14)}
          </text>
          {config.crewName && (
            <text x="100" y="156" textAnchor="middle" fill="#00D9FF" fontSize="10" fontWeight="700">
              {config.crewName.slice(0, 14)}
            </text>
          )}
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {(["circle", "shield", "hexagon"] as PatchShape[]).map((sh) => (
          <button
            key={sh}
            type="button"
            onClick={() => onChange({ ...config, shape: sh })}
            className={`rounded-lg border py-1.5 text-[10px] font-bold ${
              config.shape === sh ? "border-[#00D9FF] bg-[#00D9FF] text-[#050A12]" : "border-[#1E3A5F] bg-[#050A12]"
            }`}
          >
            {sh}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {(["moon", "mars", "saturn"] as DestinationKey[]).map((pl) => (
          <button
            key={pl}
            type="button"
            onClick={() => onChange({ ...config, planet: pl })}
            className={`rounded-lg border py-1.5 text-[10px] font-bold ${
              config.planet === pl ? "border-[#FF6B24] bg-[#FF6B24] text-white" : "border-[#1E3A5F] bg-[#050A12]"
            }`}
          >
            {pl}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {(["shuttle", "capsule", "station"] as PatchVehicle[]).map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => onChange({ ...config, vehicle: v })}
            className={`rounded-lg border py-1 text-[10px] font-bold ${
              config.vehicle === v ? "border-[#00D9FF] bg-[#123B72]" : "border-[#1E3A5F] bg-[#050A12]"
            }`}
          >
            {v}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <input
          type="text"
          value={config.crewName}
          onChange={(e) => onChange({ ...config, crewName: sanitizeOrbitText(e.target.value, 24) })}
          placeholder={isAr ? "اسم اختياري" : "Optional name"}
          className="rounded-lg border border-[#1E3A5F] bg-[#050A12] px-2.5 py-1.5 text-[11px]"
        />
        <label className="flex items-center justify-between rounded-lg border border-[#1E3A5F] bg-[#050A12] px-2 py-1 text-[10px]">
          <span>{isAr ? "نجوم" : "Stars"}: {config.stars}</span>
          <input type="range" min={0} max={5} value={config.stars} onChange={(e) => onChange({ ...config, stars: Number(e.target.value) })} className="w-12 accent-[#00D9FF]" />
        </label>
      </div>

      <button
        type="button"
        onClick={handleDownload}
        className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#00D9FF] py-2 text-xs font-black text-[#050A12]"
      >
        <Download className="w-3.5 h-3.5" />
        {isAr ? "تحميل الشارة الشفافة (PNG)" : "Download Transparent PNG"}
      </button>
    </div>
  );
}

export function InteractiveEarthWindow({ isAr }: { isAr: boolean }) {
  const [destKey, setDestKey] = useState<DestinationKey>("moon");
  const [panX, setPanX] = useState(0);
  const draggingRef = useRef(false);
  const dest = ORBIT_DESTINATIONS.find((d) => d.key === destKey) ?? ORBIT_DESTINATIONS[0]!;

  return (
    <div className="rounded-3xl border border-[#1E3A5F] bg-[#0B1628] p-4 space-y-3 text-xs text-[#EDF3F7]">
      <p className="font-mono text-[10px] font-bold text-[#00D9FF]">
        {isAr ? "نافذة الأرض التفاعلية (محاكاة فنية ليست بثاً مباشراً)" : "OBSERVATORY // ARTISTIC SIMULATION"}
      </p>
      <div
        className="relative h-44 w-full overflow-hidden rounded-2xl border border-[#1E3A5F] bg-[#050A12] cursor-grab active:cursor-grabbing select-none"
        onPointerDown={() => {
          draggingRef.current = true;
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          setPanX((p) => Math.max(-45, Math.min(45, p + e.movementX * 0.5)));
        }}
      >
        <svg viewBox="0 0 360 180" className="h-full w-full" aria-hidden="true">
          <circle cx={100 + panX} cy="150" r="95" fill="#123B72" stroke="#00D9FF" strokeWidth="3" />
          <path d={`M${120 + panX} 85 Q210 20 295 62`} fill="none" stroke="#FF6B24" strokeWidth="2.5" strokeDasharray="5 5" />
          <circle cx="295" cy="62" r="22" fill={dest.color} />
        </svg>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {ORBIT_DESTINATIONS.map((d) => (
          <button
            key={d.key}
            type="button"
            onClick={() => setDestKey(d.key)}
            className={`rounded-lg border py-1.5 text-[10px] font-bold ${
              destKey === d.key ? "border-[#00D9FF] bg-[#00D9FF] text-[#050A12]" : "border-[#1E3A5F] bg-[#050A12]"
            }`}
          >
            {isAr ? d.nameAr : d.nameEn}
          </button>
        ))}
      </div>
      <div className="rounded-xl border border-[#1E3A5F] bg-[#050A12] p-3 space-y-1">
        <p className="font-black text-[#00D9FF]">{isAr ? dest.nameAr : dest.nameEn}</p>
        <p className="font-mono text-[10px] text-[#8798AA]">{isAr ? dest.distanceLabelAr : dest.distanceLabelEn}</p>
        <p className="text-[11px] leading-relaxed text-[#EDF3F7]">{isAr ? dest.factAr : dest.factEn}</p>
      </div>
    </div>
  );
}

export function AstronautCrewCard({
  isAr,
  commanderName,
  guestName,
  missionName,
  dateLabel,
  bestSimScore,
}: {
  isAr: boolean;
  commanderName: string;
  guestName: string;
  missionName: string;
  dateLabel: string;
  bestSimScore: number;
}) {
  const [notice, setNotice] = useState<string | null>(null);
  const memberId = `ORB-${String(commanderName.length * 137 + missionName.length * 41).padStart(4, "0")}`;

  const handleShare = async () => {
    const text = isAr
      ? `بطاقة طاقم ${missionName} — القائد: ${commanderName} (${memberId})`
      : `Crew Card: ${missionName} — Commander ${commanderName} (${memberId})`;
    try {
      if (navigator.share) {
        await navigator.share({ title: missionName, text });
        return;
      }
      await navigator.clipboard?.writeText(text);
      setNotice(isAr ? "تم نسخ البطاقة" : "Card copied");
      window.setTimeout(() => setNotice(null), 2200);
    } catch {
      // Dismissed
    }
  };

  return (
    <div className="rounded-3xl border border-[#00D9FF]/35 bg-[#0B1628] p-4 space-y-2.5 text-center text-xs text-[#EDF3F7]">
      <Award className="mx-auto w-7 h-7 text-[#FF6B24]" />
      <p className="font-mono text-[10px] text-[#00D9FF] tracking-widest">CREW ID // {memberId}</p>
      <p className="text-lg font-black">{guestName || (isAr ? "عضو الطاقم" : "Crew Member")}</p>
      <p className="text-[11px] text-[#8798AA]">
        {isAr ? `قائد المهمة: ${commanderName}` : `Commander: ${commanderName}`} · {dateLabel}
      </p>
      {bestSimScore > 0 && (
        <p className="font-mono text-[10px] text-[#00D9FF]">
          {isAr ? `أفضل نتيجة التحام: ${bestSimScore}` : `Best docking score: ${bestSimScore}`}
        </p>
      )}
      <button
        type="button"
        onClick={handleShare}
        className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#123B72] py-2 text-xs font-bold text-white"
      >
        <Share2 className="w-3.5 h-3.5" />
        {isAr ? "مشاركة بطاقة رائد الفضاء" : "Share Crew Card"}
      </button>
      {notice && <p className="text-[10px] text-[#00D9FF]">{notice}</p>}
    </div>
  );
}
