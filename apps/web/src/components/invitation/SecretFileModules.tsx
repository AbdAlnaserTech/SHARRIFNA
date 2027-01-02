"use client";

import React, { useState, useRef } from "react";
import {
  Search,
  Lightbulb,
  Link2,
  Lock,
  Unlock,
  CheckCircle2,
  Download,
  Share2,
  Sparkles,
  Award,
} from "lucide-react";
import {
  SECRET_MEDIA,
  SECRET_PALETTE,
  areConnectionsComplete,
  verifySafeCode,
  countFoundClues,
  renderDetectiveCardCanvasPng,
  sanitizeSecretText,
  type CaseScenarioSpec,
  type DetectiveProgress,
} from "./secretFileModel";

export function InteractiveMagnifyingGlass({
  isAr,
  scenario,
  found,
  onFound,
  onHintUsed,
}: {
  isAr: boolean;
  scenario: CaseScenarioSpec;
  found: boolean;
  onFound: () => void;
  onHintUsed: () => void;
}) {
  const [lens, setLens] = useState({ x: 64, y: 80 });
  const [showHint, setShowHint] = useState(false);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const target = { x: 224, y: 120 };

  const moveLens = (clientX: number, clientY: number) => {
    const el = boxRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(320, ((clientX - rect.left) / rect.width) * 320));
    const y = Math.max(0, Math.min(200, ((clientY - rect.top) / rect.height) * 200));
    setLens({ x, y });
    if (Math.hypot(x - target.x, y - target.y) <= 34 && !found) {
      onFound();
    }
  };

  return (
    <div data-testid="magnifying-glass-clue" className="rounded-3xl border border-[#C59A58]/40 bg-[#EFE1C4] p-4 space-y-3 text-[#191C1B]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Search className="w-4 h-4 text-[#AE3434]" />
          <h4 className="text-sm font-black">{isAr ? "الدليل 01 · العدسة المكبرة" : "Clue 01 · Magnifying Glass"}</h4>
        </div>
        {found && (
          <span className="rounded-full bg-[#193D35] px-2.5 py-0.5 text-[10px] font-black text-[#EFE1C4]">
            {isAr ? `الرقم: ${scenario.code[0]}` : `Digit: ${scenario.code[0]}`}
          </span>
        )}
      </div>

      <div
        ref={boxRef}
        className="relative h-48 w-full overflow-hidden rounded-2xl border-2 border-[#593B2B]/40 bg-[#E6D1A8] touch-none select-none cursor-crosshair"
        onPointerDown={(e) => moveLens(e.clientX, e.clientY)}
        onPointerMove={(e) => {
          if (e.buttons === 1 || e.pointerType === "touch") moveLens(e.clientX, e.clientY);
        }}
      >
        <img src={SECRET_MEDIA.magnifier} alt="Parchment clue" className="h-full w-full object-cover opacity-55" />
        {/* Masked secret digit visible ONLY inside circular lens */}
        <svg viewBox="0 0 320 200" className="absolute inset-0 h-full w-full pointer-events-none">
          <defs>
            <clipPath id="secret-lens-clip">
              <circle cx={lens.x} cy={lens.y} r="36" />
            </clipPath>
          </defs>
          <g clipPath="url(#secret-lens-clip)">
            <rect x="0" y="0" width="320" height="200" fill="#FFF4D8" />
            <circle cx={target.x} cy={target.y} r="28" fill="#AE3434" fillOpacity="0.16" stroke="#AE3434" strokeWidth="2.5" />
            <text x={target.x} y={target.y + 12} textAnchor="middle" fontSize="34" fontWeight="900" fill="#AE3434">
              {scenario.code[0]}
            </text>
          </g>
          <circle cx={lens.x} cy={lens.y} r="36" fill="none" stroke="#C59A58" strokeWidth="4" />
        </svg>
      </div>

      {showHint && <p className="text-[11px] font-bold text-[#593B2B] text-center">{isAr ? scenario.clue1HintAr : scenario.clue1HintEn}</p>}
      <div className="flex gap-2 text-[11px]">
        <button
          type="button"
          onClick={() => {
            setShowHint(true);
            onHintUsed();
          }}
          className="flex-1 rounded-xl border border-[#593B2B]/30 bg-white py-2 font-bold text-[#593B2B]"
        >
          {isAr ? "تلميح" : "Hint"}
        </button>
        <button
          type="button"
          onClick={() => {
            setLens({ x: target.x, y: target.y });
            onFound();
          }}
          className="flex-1 rounded-xl bg-[#193D35] py-2 font-bold text-[#EFE1C4]"
        >
          {isAr ? "كشف مباشر (لوحة المفاتيح)" : "Reveal Digit"}
        </button>
      </div>
    </div>
  );
}

export function SecretLightReveal({
  isAr,
  scenario,
  found,
  onFound,
  onHintUsed,
}: {
  isAr: boolean;
  scenario: CaseScenarioSpec;
  found: boolean;
  onFound: () => void;
  onHintUsed: () => void;
}) {
  const [beam, setBeam] = useState({ x: 50, y: 50 });
  const [showHint, setShowHint] = useState(false);

  const starPoints = Array.from({ length: scenario.clue2Count }).map((_, idx) => ({
    x: 18 + (idx % 4) * 21,
    y: idx < 4 ? 32 : 68,
  }));

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setBeam({
      x: Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100)),
      y: Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100)),
    });
  };

  return (
    <div data-testid="secret-light-clue" className="rounded-3xl border border-[#C59A58]/40 bg-[#191C1B] p-4 space-y-3 text-[#EFE1C4]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-[#C59A58]" />
          <h4 className="text-sm font-black">{isAr ? "الدليل 02 · المصباح السري" : "Clue 02 · Secret Light"}</h4>
        </div>
        {found && (
          <span className="rounded-full bg-[#C59A58] px-2.5 py-0.5 text-[10px] font-black text-[#191C1B]">
            {isAr ? `الرقم: ${scenario.code[1]}` : `Digit: ${scenario.code[1]}`}
          </span>
        )}
      </div>

      <div
        className="relative h-44 w-full overflow-hidden rounded-2xl border-2 border-[#C59A58]/40 bg-[#0F1413] touch-none select-none cursor-crosshair"
        onPointerDown={handleMove}
        onPointerMove={(e) => {
          if (e.buttons === 1 || e.pointerType === "touch") handleMove(e);
        }}
      >
        {/* Stars visible inside virtual lamp beam */}
        {starPoints.map((pt, idx) => {
          const dist = Math.hypot(pt.x - beam.x, pt.y - beam.y);
          const lit = found || dist < 34;
          return (
            <div
              key={idx}
              className="absolute -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200"
              style={{ left: `${pt.x}%`, top: `${pt.y}%`, opacity: lit ? 1 : 0.08 }}
            >
              <Sparkles className="w-6 h-6 text-[#E2C083]" />
            </div>
          );
        })}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle 78px at ${beam.x}% ${beam.y}%, rgba(226,192,131,0.22), rgba(15,20,19,0.72) 85%)`,
          }}
        />
      </div>

      {showHint && (
        <p className="text-[11px] font-bold text-[#E2C083] text-center">
          {isAr
            ? `عدد ال${scenario.clue2ShapeLabelAr} يساوي الرقم الثاني (${scenario.clue2Count}).`
            : `Count the ${scenario.clue2ShapeLabelEn}: ${scenario.clue2Count}.`}
        </p>
      )}
      <div className="flex gap-2 text-[11px]">
        <button
          type="button"
          onClick={() => {
            setShowHint(true);
            onHintUsed();
          }}
          className="flex-1 rounded-xl border border-[#C59A58]/40 bg-[#193D35] py-2 font-bold"
        >
          {isAr ? "تلميح" : "Hint"}
        </button>
        <button type="button" onClick={onFound} className="flex-1 rounded-xl bg-[#C59A58] py-2 font-black text-[#191C1B]">
          {isAr ? `تأكيد العدد (${scenario.clue2Count})` : `Confirm Count (${scenario.clue2Count})`}
        </button>
      </div>
    </div>
  );
}

export function EvidenceConnectionBoard({
  isAr,
  scenario,
  found,
  onFound,
}: {
  isAr: boolean;
  scenario: CaseScenarioSpec;
  found: boolean;
  onFound: () => void;
}) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);

  const handleLockClick = (lockId: string) => {
    if (!selectedKey) return;
    const expected = scenario.clue3Pairs.find((p) => p.keyId === selectedKey);
    if (expected && expected.lockId === lockId) {
      const next = { ...matches, [selectedKey]: lockId };
      setMatches(next);
      setSelectedKey(null);
      setNotice(isAr ? "توصيل صحيح بالخيط الأحمر!" : "Correct red-yarn connection!");
      if (areConnectionsComplete(scenario, next)) {
        onFound();
      }
    } else {
      setNotice(isAr ? "جرّب توصيل المفتاح بالقفل المطابق له." : "Match the key shape with its lock.");
    }
  };

  return (
    <div data-testid="evidence-board-clue" className="rounded-3xl border border-[#593B2B]/40 bg-[#EFE1C4] p-4 space-y-3 text-[#191C1B]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link2 className="w-4 h-4 text-[#AE3434]" />
          <h4 className="text-sm font-black">{isAr ? "الدليل 03 · لوحة الأدلة" : "Clue 03 · Evidence Board"}</h4>
        </div>
        {found && (
          <span className="rounded-full bg-[#AE3434] px-2.5 py-0.5 text-[10px] font-black text-white">
            {isAr ? `الرقم: ${scenario.code[2]}` : `Digit: ${scenario.code[2]}`}
          </span>
        )}
      </div>

      <p className="text-[11px] font-semibold text-[#593B2B]">
        {isAr ? "اختر المفتاح ثم القفل المطابق لربطهما بالخيط الأحمر." : "Tap a key, then its matching lock."}
      </p>

      <div className="grid grid-cols-2 gap-3 text-[11px]">
        <div className="space-y-2">
          {scenario.clue3Pairs.map((pair) => {
            const matched = matches[pair.keyId] === pair.lockId;
            const active = selectedKey === pair.keyId;
            return (
              <button
                key={pair.keyId}
                type="button"
                disabled={matched}
                onClick={() => setSelectedKey(pair.keyId)}
                className={`w-full rounded-xl border-2 px-3 py-2 font-bold flex items-center justify-between transition ${
                  matched
                    ? "border-[#193D35] bg-[#193D35] text-[#EFE1C4]"
                    : active
                      ? "border-[#AE3434] bg-[#AE3434]/15"
                      : "border-[#593B2B]/30 bg-white"
                }`}
              >
                <span>{isAr ? pair.keyLabelAr : pair.keyLabelEn}</span>
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: pair.color }} />
              </button>
            );
          })}
        </div>
        <div className="space-y-2">
          {scenario.clue3Pairs.map((pair) => {
            const matched = Object.values(matches).includes(pair.lockId);
            return (
              <button
                key={pair.lockId}
                type="button"
                disabled={matched}
                onClick={() => handleLockClick(pair.lockId)}
                className={`w-full rounded-xl border-2 px-3 py-2 font-bold flex items-center justify-between transition ${
                  matched
                    ? "border-[#AE3434] bg-[#AE3434] text-white"
                    : "border-dashed border-[#593B2B]/40 bg-white"
                }`}
              >
                <span>{isAr ? pair.lockLabelAr : pair.lockLabelEn}</span>
                {matched ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5 text-[#593B2B]" />}
              </button>
            );
          })}
        </div>
      </div>
      {notice && <p className="text-center text-[11px] font-bold text-[#AE3434]">{notice}</p>}
    </div>
  );
}

export function MechanicalSecretSafe({
  isAr,
  scenario,
  solved,
  surpriseMessage,
  surprisePhoto,
  onSolved,
  onHintUsed,
}: {
  isAr: boolean;
  scenario: CaseScenarioSpec;
  solved: boolean;
  surpriseMessage: string;
  surprisePhoto: string;
  onSolved: () => void;
  onHintUsed: () => void;
}) {
  const [digits, setDigits] = useState<[number, number, number]>([0, 0, 0]);
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const stepDial = (index: 0 | 1 | 2, delta: number) => {
    setDigits((prev) => {
      const next = [...prev] as [number, number, number];
      next[index] = (next[index] + delta + 10) % 10;
      return next;
    });
  };

  const tryOpen = () => {
    if (verifySafeCode(scenario, digits)) {
      onSolved();
      setFeedback(null);
    } else {
      setAttempts((a) => a + 1);
      setFeedback(
        isAr
          ? "محاولة رائعة! راجع الأدلة الثلاثة وجرّب مرة أخرى."
          : "Great try! Check the three clues and spin the dials again.",
      );
    }
  };

  return (
    <div data-testid="mechanical-secret-safe" className="rounded-3xl border-2 border-[#C59A58] bg-[#193D35] p-5 text-[#EFE1C4] space-y-4 shadow-xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {solved ? <Unlock className="w-5 h-5 text-[#C59A58]" /> : <Lock className="w-5 h-5 text-[#C59A58]" />}
          <h4 className="text-base font-black">{isAr ? "الخزنة الميكانيكية السرية" : "The Secret Mechanical Safe"}</h4>
        </div>
        <span className="text-[10px] font-bold text-[#E2C083]">
          {isAr ? "لغز ترفيهي فقط" : "Game Puzzle Only"}
        </span>
      </div>

      {/* CSS 3D safe viewport */}
      <div className="relative h-64 w-full overflow-hidden rounded-2xl border-4 border-[#C59A58] bg-[#0F241F]" style={{ perspective: "900px" }}>
        <img
          src={surprisePhoto || SECRET_MEDIA.openSafe}
          alt={isAr ? "المفاجأة داخل الخزنة" : "Gift revealed inside safe"}
          className="h-full w-full object-cover"
        />
        {solved && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#191C1B]/95 via-[#191C1B]/60 to-transparent p-4 text-center">
            <p className="text-xs font-black text-[#E2C083] leading-relaxed">{surpriseMessage}</p>
          </div>
        )}

        {/* Hinged CSS 3D Safe Door */}
        <div
          className="absolute inset-0 bg-[#193D35] flex flex-col items-center justify-center p-4 transition-transform duration-1000 ease-out border-2 border-[#C59A58]/50"
          style={{
            transformOrigin: "left center",
            transform: solved ? "rotateY(-112deg)" : "rotateY(0deg)",
            backfaceVisibility: "hidden",
          }}
        >
          <div className="flex gap-3">
            {([0, 1, 2] as const).map((idx) => (
              <div key={idx} className="flex flex-col items-center gap-1 rounded-2xl border-2 border-[#C59A58] bg-[#191C1B] px-3 py-2">
                <button type="button" onClick={() => stepDial(idx, 1)} className="text-xs font-black text-[#C59A58] px-2">+</button>
                <span className="font-mono text-2xl font-black text-[#EFE1C4] tabular-nums">{digits[idx]}</span>
                <button type="button" onClick={() => stepDial(idx, -1)} className="text-xs font-black text-[#C59A58] px-2">-</button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={tryOpen}
            className="mt-4 rounded-2xl bg-[#C59A58] px-6 py-2.5 text-sm font-black text-[#191C1B] shadow-lg"
          >
            {isAr ? "تدوير المقبض وفتح الخزنة" : "Turn Handle & Open"}
          </button>
          {feedback && <p className="mt-2 text-[11px] font-bold text-[#EFE1C4] text-center">{feedback}</p>}
        </div>
      </div>

      {!solved && attempts >= 2 && (
        <div className="flex gap-2 text-[11px]">
          <button
            type="button"
            onClick={() => {
              onHintUsed();
              setFeedback(
                isAr
                  ? `الرمز يبدأ بالرقم ${scenario.code[0]} وينتهي بالرقم ${scenario.code[2]}.`
                  : `Starts with ${scenario.code[0]} and ends with ${scenario.code[2]}.`,
              );
            }}
            className="flex-1 rounded-xl border border-[#C59A58]/50 py-2 font-bold"
          >
            {isAr ? "تلميح إضافي" : "Extra Hint"}
          </button>
          <button
            type="button"
            onClick={() => {
              setDigits([...scenario.code] as [number, number, number]);
              onSolved();
            }}
            className="flex-1 rounded-xl bg-[#AE3434] py-2 font-black text-white"
          >
            {isAr ? "كشف الحل" : "Reveal Solution"}
          </button>
        </div>
      )}
    </div>
  );
}

export function DetectiveProfileCard({
  isAr,
  guestName,
  caseTitle,
  progress,
  dateLabel,
}: {
  isAr: boolean;
  guestName: string;
  caseTitle: string;
  progress: DetectiveProgress;
  dateLabel: string;
}) {
  const cluesFound = countFoundClues(progress);
  const [notice, setNotice] = useState<string | null>(null);

  const handleDownload = () => {
    const dataUrl = renderDetectiveCardCanvasPng({
      guestName,
      caseTitle,
      cluesFound,
      hintsUsed: progress.hintsUsed,
      solved: progress.safeSolved,
      dateLabel,
      locale: isAr ? "ar" : "en",
    });
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = "detective-file.png";
    link.click();
    setNotice(isAr ? "تم تنزيل شهادة المحقق" : "Detective card downloaded");
    window.setTimeout(() => setNotice(null), 2400);
  };

  const handleShare = async () => {
    const text = isAr
      ? `ملف المحقق: ${caseTitle} — الأدلة المكتشفة ${cluesFound}/3`
      : `Detective File: ${caseTitle} — Clues ${cluesFound}/3`;
    try {
      if (navigator.share) {
        await navigator.share({ title: caseTitle, text });
        return;
      }
      await navigator.clipboard?.writeText(text);
      setNotice(isAr ? "تم نسخ النتيجة" : "Copied");
      window.setTimeout(() => setNotice(null), 2400);
    } catch {
      // Dismissed
    }
  };

  return (
    <div data-testid="detective-profile-card" className="rounded-3xl border-2 border-[#C59A58] bg-[#EFE1C4] p-4 space-y-3 text-center text-[#191C1B]">
      <Award className="mx-auto w-7 h-7 text-[#AE3434]" />
      <p className="text-[10px] font-black uppercase tracking-widest text-[#193D35]">
        {isAr ? "ملف المحقق الشخصي" : "Personal Detective Card"}
      </p>
      <p className="text-lg font-black">{sanitizeSecretText(guestName, 44) || (isAr ? "المحقق الضيف" : "Guest Detective")}</p>
      <p className="text-xs font-bold text-[#593B2B]">
        {isAr ? `الأدلة: ${cluesFound}/3 · التلميحات: ${progress.hintsUsed}` : `Clues: ${cluesFound}/3 · Hints: ${progress.hintsUsed}`}
      </p>
      <span className="inline-block rounded-full px-3 py-1 text-[10px] font-black text-white" style={{ backgroundColor: progress.safeSolved ? SECRET_PALETTE.waxRed : SECRET_PALETTE.antiqueBrass }}>
        {progress.safeSolved ? (isAr ? "قضية مغلقة" : "CASE CLOSED") : isAr ? "قيد التحقيق" : "ACTIVE"}
      </span>
      <div className="grid grid-cols-2 gap-2 pt-1">
        <button type="button" onClick={handleDownload} className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#193D35] py-2 text-xs font-black text-[#EFE1C4]">
          <Download className="w-3.5 h-3.5" />
          PNG
        </button>
        <button type="button" onClick={handleShare} className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#AE3434] bg-white py-2 text-xs font-black text-[#AE3434]">
          <Share2 className="w-3.5 h-3.5" />
          {isAr ? "مشاركة" : "Share"}
        </button>
      </div>
      {notice && <p className="text-[10px] font-bold text-[#193D35]">{notice}</p>}
    </div>
  );
}
