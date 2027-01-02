"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Gift,
  Palette,
  Download,
  Share2,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  Lock,
  Plus,
  Trash2,
  ShieldCheck,
  SkipForward,
} from "lucide-react";
import {
  EID_CARD_DESIGNS,
  EID_ENVELOPE_COLORS,
  EID_PALETTE,
  HIDDEN_SWEETS,
  normalizeGuestKey,
  renderEidGreetingCardCanvas,
  resolveActiveGuestEidiyah,
  sanitizeEidText,
  type EidCardDesignKey,
  type EidEnvelopeColor,
  type EidiyahConfig,
  type EidiyahSurprise,
  type EidiyahSurpriseKind,
} from "./eidWonderlandModel";

const EIDIYA_IMG = "/images/templates/anime-eid-wonderland/04-eidiya-envelopes.webp";

function triggerDownloadDataUrl(dataUrl: string, fileName: string) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/* ============================================================================
 * 1. THE DIGITAL EIDIYAH (5 geometric envelopes + strict per-guest isolation)
 * ========================================================================== */

interface EidiyaProps {
  config: EidiyahConfig;
  onChangeConfig: (next: EidiyahConfig) => void;
  activeGuestName: string;
  storageKeyPrefix: string;
  isEditorAllowed: boolean;
  isAr: boolean;
}

const SURPRISE_KIND_LABELS: Record<EidiyahSurpriseKind, { ar: string; en: string }> = {
  greeting_card: { ar: "بطاقة تهنئة شخصية", en: "Personal Greeting Card" },
  written_note: { ar: "رسالة مكتوبة", en: "Written Note" },
  family_photo: { ar: "صورة عائلية", en: "Family Photo" },
  symbolic_voucher: { ar: "قسيمة هدية رمزية (غير مالية)", en: "Symbolic Gift Voucher" },
  family_challenge: { ar: "تحدٍ عائلي ممتع", en: "Family Challenge" },
  voice_message: { ar: "رسالة صوتية", en: "Voice Message" },
};

export function EidWonderlandEidiyaCorner({
  config,
  onChangeConfig,
  activeGuestName,
  storageKeyPrefix,
  isEditorAllowed,
  isAr,
}: EidiyaProps) {
  const [viewMode, setViewMode] = useState<"guest" | "host">("guest");
  const guestKey = normalizeGuestKey(activeGuestName);
  const choiceStorageKey = `${storageKeyPrefix}:eidiya_choice:${guestKey}`;

  const [chosenEnvelope, setChosenEnvelope] = useState<EidEnvelopeColor | null>(null);
  const [isOpening, setIsOpening] = useState(false);

  // New per-guest form state (host dashboard only)
  const [newGuestName, setNewGuestName] = useState("");
  const [newKind, setNewKind] = useState<EidiyahSurpriseKind>("written_note");
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(choiceStorageKey) as EidEnvelopeColor | null;
      if (saved && EID_ENVELOPE_COLORS.some((e) => e.key === saved)) {
        setChosenEnvelope(saved);
      } else {
        setChosenEnvelope(null);
      }
    } catch {
      setChosenEnvelope(null);
    }
  }, [choiceStorageKey]);

  // STRICT ISOLATION: only resolves active guest's assigned surprise
  const activeSurprise = resolveActiveGuestEidiyah(config, guestKey);

  const handlePickEnvelope = (envKey: EidEnvelopeColor) => {
    if (chosenEnvelope) return;
    setIsOpening(true);
    window.setTimeout(() => {
      setChosenEnvelope(envKey);
      setIsOpening(false);
      try {
        window.localStorage.setItem(choiceStorageKey, envKey);
      } catch {
        // ignore storage quota errors
      }
    }, 480);
  };

  const handleAddPerGuest = () => {
    const cleanGuest = sanitizeEidText(newGuestName, 40);
    const cleanTitle = sanitizeEidText(newTitle, 60);
    const cleanBody = sanitizeEidText(newBody, 220);
    if (!cleanGuest || !cleanBody) return;
    const key = normalizeGuestKey(cleanGuest);
    const surprise: EidiyahSurprise = {
      id: `eidiyah_${key}`,
      kind: newKind,
      titleAr: cleanTitle || SURPRISE_KIND_LABELS[newKind].ar,
      titleEn: cleanTitle || SURPRISE_KIND_LABELS[newKind].en,
      bodyAr: cleanBody,
      bodyEn: cleanBody,
    };
    onChangeConfig({
      ...config,
      mode: "per_guest",
      perGuestMap: { ...config.perGuestMap, [key]: surprise },
    });
    setNewGuestName("");
    setNewTitle("");
    setNewBody("");
  };

  const handleRemovePerGuest = (key: string) => {
    const nextMap = { ...config.perGuestMap };
    delete nextMap[key];
    onChangeConfig({ ...config, perGuestMap: nextMap });
  };

  const chosenMeta = chosenEnvelope
    ? EID_ENVELOPE_COLORS.find((e) => e.key === chosenEnvelope) || EID_ENVELOPE_COLORS[0]!
    : null;

  return (
    <section
      id="ew-eidiya"
      className="relative rounded-3xl overflow-hidden border shadow-2xl"
      style={{
        backgroundColor: "#1C1238",
        borderColor: "rgba(244,196,87,0.35)",
      }}
    >
      <div className="relative h-52 sm:h-64 w-full overflow-hidden">
        <img
          src={EIDIYA_IMG}
          alt={isAr ? "أظرف العيدية الرقمية" : "Digital Eidiya Envelopes"}
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1C1238] via-[#1C1238]/45 to-transparent" />
        <div className="absolute bottom-4 inset-x-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-[#14A8A2]/25 border border-[#14A8A2]/60 text-[#FFF1D6]">
              <Gift className="w-3.5 h-3.5" />
              <span>{isAr ? "ركن الهدايا · العيدية الرقمية" : "Gift Corner · Digital Eidiya"}</span>
            </div>
            <h3 className="text-2xl font-bold font-amiri text-[#F4C457] mt-1">
              {isAr ? "اختر ظرف عيديتك" : "Pick Your Eidiya Envelope"}
            </h3>
          </div>
          {isEditorAllowed && (
            <div className="inline-flex rounded-full bg-black/50 p-1 border border-[#F4C457]/30">
              <button
                type="button"
                onClick={() => setViewMode("guest")}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                  viewMode === "guest" ? "bg-[#14A8A2] text-[#FFF1D6]" : "text-[#FFF1D6]/75"
                }`}
              >
                {isAr ? "عرض الضيف" : "Guest"}
              </button>
              <button
                type="button"
                onClick={() => setViewMode("host")}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition inline-flex items-center gap-1 ${
                  viewMode === "host" ? "bg-[#F4C457] text-[#27174B]" : "text-[#FFF1D6]/75"
                }`}
              >
                <Lock className="w-3 h-3" />
                {isAr ? "إعدادات المضيف" : "Host"}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="p-4 sm:p-6 space-y-5">
        <div className="flex items-start gap-2 rounded-2xl bg-[#172B59]/70 border border-[#14A8A2]/35 px-3.5 py-2.5 text-[11px] text-[#FFF1D6]/90">
          <ShieldCheck className="w-4 h-4 text-[#14A8A2] shrink-0 mt-0.5" />
          <p>
            {isAr
              ? "العيدية تذكار رقمي رمزي ومفاجأة عائلية فقط — لا تتضمن أي تحويلات مالية أو أرصدة أو جوائز نقدية."
              : "This Eidiya is a symbolic digital keepsake only — no financial transfers, balances, or cash prizes."}
          </p>
        </div>

        {viewMode === "guest" ? (
          <>
            {!chosenEnvelope ? (
              <div className="space-y-4">
                <p className="text-xs sm:text-sm text-[#FFF1D6]/85 text-center">
                  {isAr
                    ? "اختر واحداً من الأظرف الخمسة المطرّزة — سيتم حفظ اختيارك تلقائياً دون أن يتغير عند إعادة فتح الصفحة."
                    : "Choose one of the 5 embossed envelopes — your choice stays locked when you reload."}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {EID_ENVELOPE_COLORS.map((env) => (
                    <button
                      key={env.key}
                      type="button"
                      disabled={isOpening}
                      onClick={() => handlePickEnvelope(env.key)}
                      className="group relative rounded-2xl p-3 border-2 transition-transform hover:-translate-y-1 active:scale-95 text-center cursor-pointer disabled:opacity-60"
                      style={{
                        backgroundColor: env.fill,
                        borderColor: env.border,
                        color: env.text,
                      }}
                    >
                      <svg viewBox="0 0 80 54" className="w-full h-11 mb-1.5" aria-hidden="true">
                        <rect x="2" y="2" width="76" height="50" rx="6" fill="none" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2" />
                        <path d="M2 4 L40 31 L78 4" fill="none" stroke="currentColor" strokeOpacity="0.7" strokeWidth="2.5" />
                        <circle cx="40" cy="30" r="6" fill={env.border} />
                      </svg>
                      <span className="block text-[11px] font-bold">
                        {isAr ? env.labelAr : env.labelEn}
                      </span>
                    </button>
                  ))}
                </div>
                {isOpening && (
                  <p className="text-center text-xs font-bold text-[#F4C457] animate-pulse">
                    {isAr ? "جارٍ فتح الظرف والكشف عن مفاجأتك..." : "Unfolding your envelope..."}
                  </p>
                )}
              </div>
            ) : (
              <div
                data-testid="eidiyah-revealed-card"
                className="rounded-3xl p-5 sm:p-6 border-2 text-center space-y-3 shadow-xl transition-all"
                style={{
                  backgroundColor: EID_PALETTE.cream,
                  borderColor: chosenMeta?.border || EID_PALETTE.lanternGold,
                  color: EID_PALETTE.deepViolet,
                }}
              >
                <div
                  className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full"
                  style={{
                    backgroundColor: chosenMeta?.fill || EID_PALETTE.turquoise,
                    color: chosenMeta?.text || EID_PALETTE.cream,
                  }}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{isAr ? `الظرف المختار: ${chosenMeta?.labelAr}` : `Chosen: ${chosenMeta?.labelEn}`}</span>
                </div>
                <p className="text-xl sm:text-2xl font-bold font-amiri text-[#27174B]">
                  {isAr
                    ? `عيديتك وصلت يا ${activeGuestName || "ضيفنا الكريم"}`
                    : `Your Eidiya has arrived, ${activeGuestName || "Dear Guest"}`}
                </p>
                <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#27174B]/10 text-[#27174B]">
                  {isAr ? SURPRISE_KIND_LABELS[activeSurprise.kind].ar : SURPRISE_KIND_LABELS[activeSurprise.kind].en}
                </span>
                <h4 className="text-base font-bold text-[#14A8A2]">
                  {isAr ? activeSurprise.titleAr : activeSurprise.titleEn}
                </h4>
                <p className="text-sm leading-relaxed text-[#27174B]/90 max-w-md mx-auto">
                  {isAr ? activeSurprise.bodyAr : activeSurprise.bodyEn}
                </p>
                {activeSurprise.photoUrl && (
                  <img
                    src={activeSurprise.photoUrl}
                    alt={activeSurprise.titleAr}
                    className="w-full max-w-xs mx-auto rounded-2xl border border-[#F4C457] object-cover max-h-56"
                  />
                )}
              </div>
            )}
          </>
        ) : (
          <div className="space-y-4 rounded-2xl bg-black/30 p-4 border border-[#F4C457]/25">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onChangeConfig({ ...config, mode: "general" })}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                  config.mode === "general"
                    ? "bg-[#14A8A2] border-[#14A8A2] text-[#FFF1D6]"
                    : "border-[#FFF1D6]/25 text-[#FFF1D6]/80"
                }`}
              >
                {isAr ? "مفاجأة عامة لجميع المدعوين" : "General for All Guests"}
              </button>
              <button
                type="button"
                onClick={() => onChangeConfig({ ...config, mode: "per_guest" })}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                  config.mode === "per_guest"
                    ? "bg-[#F4C457] border-[#F4C457] text-[#27174B]"
                    : "border-[#FFF1D6]/25 text-[#FFF1D6]/80"
                }`}
              >
                {isAr ? "مفاجأة مختلفة لكل مدعو" : "Unique per Guest"}
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={config.generalSurprise.titleAr}
                onChange={(e) =>
                  onChangeConfig({
                    ...config,
                    generalSurprise: {
                      ...config.generalSurprise,
                      titleAr: e.target.value,
                      titleEn: e.target.value,
                    },
                  })
                }
                placeholder={isAr ? "عنوان العيدية العامة" : "General surprise title"}
                className="w-full rounded-xl bg-[#172B59]/70 border border-[#F4C457]/30 px-3 py-2 text-xs text-[#FFF1D6]"
              />
              <select
                value={config.generalSurprise.kind}
                onChange={(e) =>
                  onChangeConfig({
                    ...config,
                    generalSurprise: {
                      ...config.generalSurprise,
                      kind: e.target.value as EidiyahSurpriseKind,
                    },
                  })
                }
                className="w-full rounded-xl bg-[#172B59]/70 border border-[#F4C457]/30 px-3 py-2 text-xs text-[#FFF1D6]"
              >
                {Object.entries(SURPRISE_KIND_LABELS).map(([k, lbl]) => (
                  <option key={k} value={k}>
                    {isAr ? lbl.ar : lbl.en}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              rows={2}
              value={config.generalSurprise.bodyAr}
              onChange={(e) =>
                onChangeConfig({
                  ...config,
                  generalSurprise: {
                    ...config.generalSurprise,
                    bodyAr: e.target.value,
                    bodyEn: e.target.value,
                  },
                })
              }
              placeholder={isAr ? "نص العيدية العامة" : "General surprise message"}
              className="w-full rounded-xl bg-[#172B59]/70 border border-[#F4C457]/30 px-3 py-2 text-xs text-[#FFF1D6]"
            />

            <div className="border-t border-[#FFF1D6]/15 pt-3 space-y-2.5">
              <p className="text-xs font-bold text-[#F4C457]">
                {isAr ? "إضافة مفاجأة خاصة لمدعو محدد (معزولة لكل ضيف)" : "Assign Unique Surprise to a Guest"}
              </p>
              <div className="grid sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={newGuestName}
                  onChange={(e) => setNewGuestName(e.target.value)}
                  placeholder={isAr ? "اسم المدعو" : "Guest name"}
                  className="rounded-xl bg-[#172B59]/70 border border-[#F4C457]/30 px-3 py-2 text-xs text-[#FFF1D6]"
                />
                <select
                  value={newKind}
                  onChange={(e) => setNewKind(e.target.value as EidiyahSurpriseKind)}
                  className="rounded-xl bg-[#172B59]/70 border border-[#F4C457]/30 px-3 py-2 text-xs text-[#FFF1D6]"
                >
                  {Object.entries(SURPRISE_KIND_LABELS).map(([k, lbl]) => (
                    <option key={k} value={k}>
                      {isAr ? lbl.ar : lbl.en}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={isAr ? "عنوان المفاجأة" : "Surprise title"}
                  className="rounded-xl bg-[#172B59]/70 border border-[#F4C457]/30 px-3 py-2 text-xs text-[#FFF1D6]"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  placeholder={isAr ? "نص الرسالة / التحدي / القسيمة الرمزية" : "Message / challenge / symbolic voucher"}
                  className="flex-1 rounded-xl bg-[#172B59]/70 border border-[#F4C457]/30 px-3 py-2 text-xs text-[#FFF1D6]"
                />
                <button
                  type="button"
                  onClick={handleAddPerGuest}
                  className="px-3 py-2 rounded-xl bg-[#14A8A2] text-[#FFF1D6] text-xs font-bold inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {isAr ? "حفظ" : "Save"}
                </button>
              </div>
              {Object.keys(config.perGuestMap).length > 0 && (
                <ul className="space-y-1.5 pt-1">
                  {Object.entries(config.perGuestMap).map(([k, item]) => (
                    <li
                      key={k}
                      className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-1.5 text-[11px] text-[#FFF1D6]"
                    >
                      <span>
                        <strong className="text-[#F4C457]">{k}</strong> — {item.titleAr}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemovePerGuest(k)}
                        aria-label={isAr ? "حذف" : "Delete"}
                        className="text-[#F58C42] hover:text-white p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-[10px] text-[#FFF1D6]/60">
                {isAr
                  ? "ملاحظة تقنية: في المعاينة الحالية يُحفظ التخصيص في المتصفح؛ العزل الكامل عبر الخادم لروابط الضيوف الخاصة يتطلب جدول Prisma وAPI مخصص."
                  : "Note: Per-guest isolation runs in the client model here; full multi-user server isolation requires dedicated Prisma tables & API endpoints."}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* ============================================================================
 * 2. GREETING CARD DESIGNER (4 designs, 1080x1920 & 1080x1080 PNG + Web Share)
 * ========================================================================== */

interface CardDesignerProps {
  defaultSender: string;
  hideCharacters: boolean;
  isBonusUnlocked: boolean;
  isAr: boolean;
}

const CARD_SWATCHES = ["#14A8A2", "#F58C42", "#F4C457", "#7E57C2"];

export function EidWonderlandCardDesigner({
  defaultSender,
  hideCharacters,
  isBonusUnlocked,
  isAr,
}: CardDesignerProps) {
  const [design, setDesign] = useState<EidCardDesignKey>("lanterns");
  const [format, setFormat] = useState<"story" | "square">("square");
  const [accentHex, setAccentHex] = useState<string>("#14A8A2");
  const [senderName, setSenderName] = useState(defaultSender);
  const [recipientName, setRecipientName] = useState(isAr ? "عائلتي الغالية" : "Dear Family");
  const [greetingText, setGreetingText] = useState(
    isAr
      ? "تقبل الله منا ومنكم صالح الأعمال، وأدام عليكم البهجة والسكينة."
      : "Wishing you peace, blessings, and radiant joy this Eid."
  );
  const [showGuideMotif, setShowGuideMotif] = useState(!hideCharacters);
  const [showOrnaments, setShowOrnaments] = useState(true);
  const [useBonusCard, setUseBonusCard] = useState(false);
  const [shareNote, setShareNote] = useState("");
  const previewRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setShowGuideMotif(!hideCharacters);
  }, [hideCharacters]);

  useEffect(() => {
    if (!previewRef.current) return;
    renderEidGreetingCardCanvas(previewRef.current, {
      design,
      format,
      accentHex,
      senderName,
      recipientName,
      greetingText,
      showGuideMotif,
      showOrnaments,
      isBonusGameCard: isBonusUnlocked && useBonusCard,
      isAr,
    });
  }, [
    design,
    format,
    accentHex,
    senderName,
    recipientName,
    greetingText,
    showGuideMotif,
    showOrnaments,
    isBonusUnlocked,
    useBonusCard,
    isAr,
  ]);

  const handleExport = (targetFormat: "story" | "square") => {
    const offscreen = document.createElement("canvas");
    renderEidGreetingCardCanvas(offscreen, {
      design,
      format: targetFormat,
      accentHex,
      senderName,
      recipientName,
      greetingText,
      showGuideMotif,
      showOrnaments,
      isBonusGameCard: isBonusUnlocked && useBonusCard,
      isAr,
    });
    const url = offscreen.toDataURL("image/png");
    triggerDownloadDataUrl(
      url,
      targetFormat === "story" ? "eid-wonderland-card-1080x1920.png" : "eid-wonderland-card-1080x1080.png"
    );
  };

  const handleShare = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.share && previewRef.current) {
        const blob = await new Promise<Blob | null>((res) =>
          previewRef.current?.toBlob((b) => res(b), "image/png")
        );
        if (blob) {
          const file = new File([blob], "eid-card.png", { type: "image/png" });
          await navigator.share({
            title: isAr ? "بطاقة معايدة فرحة العيد" : "Eid Wonderland Greeting Card",
            files: [file],
          });
          setShareNote(isAr ? "تمت المشاركة" : "Shared");
          return;
        }
      }
      setShareNote(isAr ? "المشاركة المباشرة غير مدعومة في هذا المتصفح — يمكنك تحميل PNG." : "Use PNG download to share on this browser.");
    } catch {
      setShareNote("");
    }
  };

  return (
    <section
      id="ew-card-designer"
      className="rounded-3xl p-4 sm:p-6 border space-y-5 shadow-2xl"
      style={{
        backgroundColor: "#172B59",
        borderColor: "rgba(244,196,87,0.35)",
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-[#F4C457]/20 text-[#F4C457]">
            <Palette className="w-3.5 h-3.5" />
            <span>{isAr ? "مصمم بطاقات المعايدة" : "Greeting Card Designer"}</span>
          </div>
          <h3 className="text-2xl font-bold font-amiri text-[#FFF1D6] mt-1">
            {isAr ? "صمّم بطاقة معايدتك الخاصة" : "Design Your Eid Card"}
          </h3>
        </div>
        {isBonusUnlocked && (
          <button
            type="button"
            onClick={() => setUseBonusCard((v) => !v)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 ${
              useBonusCard
                ? "bg-[#F4C457] border-[#F4C457] text-[#27174B]"
                : "border-[#F4C457]/50 text-[#F4C457]"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {isAr ? "بطاقة مكافأة اللعبة" : "Bonus Game Card"}
          </button>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-5 items-start">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {EID_CARD_DESIGNS.map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() => {
                  setDesign(d.key);
                  setAccentHex(d.accent);
                }}
                className={`rounded-xl px-3 py-2 text-xs font-bold border transition cursor-pointer ${
                  design === d.key
                    ? "bg-[#14A8A2] border-[#F4C457] text-[#FFF1D6]"
                    : "bg-[#27174B]/70 border-[#FFF1D6]/20 text-[#FFF1D6]/85"
                }`}
              >
                {isAr ? d.ar : d.en}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder={isAr ? "اسم المرسل" : "Sender name"}
              className="rounded-xl bg-[#27174B]/80 border border-[#F4C457]/30 px-3 py-2 text-xs text-[#FFF1D6]"
            />
            <input
              type="text"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder={isAr ? "اسم المستلم" : "Recipient name"}
              className="rounded-xl bg-[#27174B]/80 border border-[#F4C457]/30 px-3 py-2 text-xs text-[#FFF1D6]"
            />
          </div>

          <textarea
            rows={3}
            value={greetingText}
            onChange={(e) => setGreetingText(e.target.value)}
            placeholder={isAr ? "عبارة المعايدة" : "Greeting message"}
            className="w-full rounded-xl bg-[#27174B]/80 border border-[#F4C457]/30 px-3 py-2 text-xs text-[#FFF1D6]"
          />

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[11px] font-bold text-[#FFF1D6]/80">
              {isAr ? "اللون:" : "Accent:"}
            </span>
            {CARD_SWATCHES.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={hex}
                onClick={() => setAccentHex(hex)}
                className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                  accentHex === hex ? "border-white scale-110" : "border-transparent"
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>

          <div className="flex flex-wrap gap-3 text-[11px] text-[#FFF1D6]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showGuideMotif}
                onChange={(e) => setShowGuideMotif(e.target.checked)}
              />
              <span>{isAr ? "شارة الفانوس" : "Lantern Emblem"}</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showOrnaments}
                onChange={(e) => setShowOrnaments(e.target.checked)}
              />
              <span>{isAr ? "الزخارف الحجازية" : "Hejazi Ornaments"}</span>
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFormat("square")}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border ${
                format === "square" ? "bg-[#F4C457] text-[#27174B] border-[#F4C457]" : "border-[#FFF1D6]/25 text-[#FFF1D6]"
              }`}
            >
              1080×1080
            </button>
            <button
              type="button"
              onClick={() => setFormat("story")}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border ${
                format === "story" ? "bg-[#F4C457] text-[#27174B] border-[#F4C457]" : "border-[#FFF1D6]/25 text-[#FFF1D6]"
              }`}
            >
              1080×1920
            </button>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleExport("story")}
              className="px-3.5 py-2 rounded-xl bg-[#14A8A2] text-[#FFF1D6] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              PNG 1080×1920
            </button>
            <button
              type="button"
              onClick={() => handleExport("square")}
              className="px-3.5 py-2 rounded-xl bg-[#F58C42] text-[#27174B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              PNG 1080×1080
            </button>
            <button
              type="button"
              onClick={() => void handleShare()}
              className="px-3.5 py-2 rounded-xl border border-[#F4C457]/60 text-[#F4C457] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              {isAr ? "مشاركة" : "Share"}
            </button>
          </div>
          {shareNote && <p className="text-[11px] text-[#F4C457]">{shareNote}</p>}
          <p className="text-[10px] text-[#FFF1D6]/60">
            {isAr
              ? "لا تحتوي البطاقة المصدرة على أي روابط دعوة خاصة أو بيانات حساسة."
              : "Exported cards never contain private invitation URLs or sensitive guest data."}
          </p>
        </div>

        <div className="flex justify-center">
          <canvas
            ref={previewRef}
            className={`w-full max-w-[300px] rounded-2xl border-2 border-[#F4C457]/60 shadow-2xl ${
              format === "story" ? "aspect-[9/16]" : "aspect-square"
            }`}
          />
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * 3. MINI-GAME: "أين اختبأت حلاوة العيد؟" (5 hidden SVG sweets)
 * ========================================================================== */

interface SweetGameProps {
  onUnlockBonus: () => void;
  onJumpToCardDesigner: () => void;
  isAr: boolean;
}

export function EidWonderlandSweetGame({
  onUnlockBonus,
  onJumpToCardDesigner,
  isAr,
}: SweetGameProps) {
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [skipped, setSkipped] = useState(false);

  const handleFind = (id: string) => {
    setFoundIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      if (next.length === HIDDEN_SWEETS.length) {
        onUnlockBonus();
      }
      return next;
    });
  };

  const handleReplay = () => {
    setFoundIds([]);
    setSkipped(false);
  };

  const allFound = foundIds.length === HIDDEN_SWEETS.length;

  return (
    <section
      id="ew-sweet-game"
      className="rounded-3xl p-4 sm:p-6 border space-y-4 shadow-xl"
      style={{
        backgroundColor: "#27174B",
        borderColor: "rgba(245,140,66,0.45)",
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xl sm:text-2xl font-bold font-amiri text-[#F4C457]">
            {isAr ? "أين اختبأت حلاوة العيد؟" : "Where Are the Eid Sweets Hidden?"}
          </h3>
          <p className="text-xs text-[#FFF1D6]/80">
            {isAr
              ? "نشاط اختياري ممتع: اكتشف 5 قطع حلوى رقمية مخفية لفتح بطاقة معايدة إضافية."
              : "Optional fun activity: find 5 hidden digital sweets to unlock a bonus greeting card."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-[#14A8A2]/25 border border-[#14A8A2] text-xs font-bold text-[#FFF1D6]">
            {isAr ? `السلة: ${foundIds.length} / 5` : `Basket: ${foundIds.length} / 5`}
          </span>
          <button
            type="button"
            onClick={handleReplay}
            className="p-2 rounded-full bg-white/10 text-[#FFF1D6] hover:bg-white/20 cursor-pointer"
            aria-label={isAr ? "إعادة اللعب" : "Replay"}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setSkipped(true)}
            className="px-2.5 py-1.5 rounded-full bg-white/10 text-[11px] font-bold text-[#FFF1D6] inline-flex items-center gap-1 cursor-pointer"
          >
            <SkipForward className="w-3 h-3" />
            {isAr ? "تخطي" : "Skip"}
          </button>
        </div>
      </div>

      {!skipped && (
        <div className="relative h-64 sm:h-72 w-full rounded-2xl overflow-hidden border border-[#F4C457]/40">
          <img
            src="/images/templates/anime-eid-wonderland/03-alley-walk.webp"
            alt={isAr ? "حارة العيد البحث عن الحلوى" : "Eid Alley Sweet Hunt"}
            className="w-full h-full object-cover object-center opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#27174B]/70 via-transparent to-[#172B59]/40" />

          {HIDDEN_SWEETS.map((spot) => {
            const isFound = foundIds.includes(spot.id);
            return (
              <button
                key={spot.id}
                type="button"
                disabled={isFound}
                onClick={() => handleFind(spot.id)}
                aria-label={isAr ? spot.labelAr : spot.labelEn}
                style={{ left: `${spot.xPct}%`, top: `${spot.yPct}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  isFound
                    ? "bg-[#14A8A2]/35 border border-[#14A8A2] scale-75 opacity-60"
                    : "bg-[#27174B]/55 border-2 border-[#F4C457] shadow-[0_0_16px_rgba(244,196,87,0.65)] hover:scale-110 animate-pulse"
                }`}
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                  {spot.shape === "star" ? (
                    <path d="M12 2l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 16.8 6.1 20l1.2-6.5L2.5 8.9 9.1 8z" fill={spot.color} />
                  ) : spot.shape === "crescent" ? (
                    <path d="M15 3a9 9 0 1 0 6 15.6A7.5 7.5 0 0 1 15 3z" fill={spot.color} />
                  ) : spot.shape === "diamond" ? (
                    <path d="M12 2L21 12L12 22L3 12Z" fill={spot.color} />
                  ) : (
                    <circle cx="12" cy="12" r="7" fill={spot.color} />
                  )}
                </svg>
              </button>
            );
          })}
        </div>
      )}

      {allFound && (
        <div className="rounded-2xl bg-[#14A8A2]/25 border border-[#F4C457] p-4 text-center space-y-2">
          <p className="text-base font-bold font-amiri text-[#F4C457]">
            {isAr
              ? "مبروك! اكتشفت جميع قطع حلاوة العيد الخمس"
              : "Congratulations! You found all 5 Eid sweets!"}
          </p>
          <button
            type="button"
            onClick={onJumpToCardDesigner}
            className="px-4 py-2 rounded-xl bg-[#F4C457] text-[#27174B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {isAr ? "افتح بطاقة المعايدة الإضافية" : "Open Bonus Greeting Card"}
          </button>
        </div>
      )}
    </section>
  );
}
