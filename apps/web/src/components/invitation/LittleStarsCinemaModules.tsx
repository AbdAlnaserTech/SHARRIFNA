"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Download,
  Share2,
  Upload,
  Sparkles,
  Armchair,
  Mic,
  Square,
  Trash2,
  Eye,
  EyeOff,
  Lock,
  MessageSquareHeart,
  ShieldCheck,
} from "lucide-react";
import {
  CINEMA_PALETTE,
  POSTER_STYLES,
  renderMoviePosterCanvas,
  sanitizeCinemaText,
  tryReserveCinemaSeat,
  type CinemaSeat,
  type PosterStyleKey,
} from "./littleStarsCinemaModel";

/* ============================================================================
 * 1. MOVIE POSTER MAKER (1080x1600 PNG + photo crop/zoom/pan + 3 styles)
 * ========================================================================== */

interface PosterMakerProps {
  childName: string;
  movieTitle: string;
  ageLabel: string;
  hostsName: string;
  dateLabel: string;
  initialPhotoUrl: string | null;
  onPhotoChange: (url: string | null) => void;
  isAr: boolean;
}

export function CinemaPosterMaker({
  childName,
  movieTitle,
  ageLabel,
  hostsName,
  dateLabel,
  initialPhotoUrl,
  onPhotoChange,
  isAr,
}: PosterMakerProps) {
  const [style, setStyle] = useState<PosterStyleKey>("premiere");
  const [accentHex, setAccentHex] = useState<string>(CINEMA_PALETTE.popcorn);
  const [tagline, setTagline] = useState(
    isAr ? "قصة تفيض بالضحكات والذكريات" : "A story full of laughter & memories"
  );
  const [genreLabel, setGenreLabel] = useState(isAr ? "عرض أول حصري" : "VIP PREMIERE");
  const [zoom, setZoom] = useState(1.1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [shareNote, setShareNote] = useState("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!initialPhotoUrl) {
      setLoadedImg(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => setLoadedImg(img);
    img.onerror = () => setLoadedImg(null);
    img.src = initialPhotoUrl;
  }, [initialPhotoUrl]);

  useEffect(() => {
    if (!canvasRef.current) return;
    renderMoviePosterCanvas(canvasRef.current, {
      style,
      childName,
      movieTitle,
      ageLabel,
      tagline,
      genreLabel,
      accentHex,
      hostsName,
      dateLabel,
      photoImg: loadedImg,
      cropZoom: zoom,
      cropOffsetX: offsetX,
      cropOffsetY: offsetY,
      isAr,
    });
  }, [style, childName, movieTitle, ageLabel, tagline, genreLabel, accentHex, hostsName, dateLabel, loadedImg, zoom, offsetX, offsetY, isAr]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onPhotoChange(URL.createObjectURL(file));
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = "little-stars-cinema-poster.png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleShare = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.share && canvasRef.current) {
        const blob = await new Promise<Blob | null>((res) => canvasRef.current?.toBlob((b) => res(b), "image/png"));
        if (blob) {
          await navigator.share({
            title: movieTitle || "Little Stars Cinema",
            files: [new File([blob], "movie-poster.png", { type: "image/png" })],
          });
          setShareNote(isAr ? "تمت المشاركة" : "Shared");
          return;
        }
      }
      setShareNote(isAr ? "استخدم زر تحميل PNG للمشاركة في هذا المتصفح." : "Use PNG download to share on this browser.");
    } catch {
      setShareNote("");
    }
  };

  return (
    <section
      id="lsc-poster"
      className="rounded-3xl p-4 sm:p-6 border border-[#FFD166]/35 bg-[#15151C] space-y-5 shadow-2xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold text-[#FFD166] inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            {isAr ? "صناعة بوستر الفيلم" : "Movie Poster Studio"}
          </p>
          <h3 className="text-2xl font-bold font-amiri text-[#FFF8EC]">
            {isAr ? "صمّم بوستر العرض الأول" : "Design the Premiere Poster"}
          </h3>
        </div>
        <label className="px-3.5 py-2 rounded-xl bg-[#A71930] text-[#FFF8EC] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
          <Upload className="w-3.5 h-3.5" />
          {isAr ? "رفع صورة النجم" : "Upload Star Photo"}
          <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
        </label>
      </div>

      <div className="grid md:grid-cols-2 gap-5 items-start">
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-3 gap-1.5">
            {POSTER_STYLES.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => {
                  setStyle(s.key);
                  setGenreLabel(isAr ? s.genreAr : s.genreEn);
                  setAccentHex(s.accent);
                }}
                className={`px-2 py-2 rounded-xl font-bold border text-[11px] cursor-pointer ${
                  style === s.key
                    ? "bg-[#A71930] border-[#FFD166] text-[#FFF8EC]"
                    : "bg-[#111116] border-[#C9CDD4]/25 text-[#C9CDD4]"
                }`}
              >
                {isAr ? s.ar : s.en}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={genreLabel}
            onChange={(e) => setGenreLabel(e.target.value)}
            placeholder={isAr ? "نوع الفيلم" : "Genre"}
            className="w-full rounded-xl bg-[#111116] border border-[#C9CDD4]/25 px-3 py-2 text-[#FFF8EC]"
          />
          <input
            type="text"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder={isAr ? "عبارة الاحتفال" : "Celebration Tagline"}
            className="w-full rounded-xl bg-[#111116] border border-[#C9CDD4]/25 px-3 py-2 text-[#FFF8EC]"
          />

          <div className="flex items-center gap-2">
            <span className="text-[#C9CDD4] font-bold">{isAr ? "لون البوستر:" : "Accent:"}</span>
            {["#FFD166", "#A71930", "#C9CDD4", "#F4A261"].map((c) => (
              <button
                key={c}
                type="button"
                aria-label={c}
                onClick={() => setAccentHex(c)}
                className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                  accentHex === c ? "border-white scale-110" : "border-transparent"
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>

          {initialPhotoUrl && (
            <div className="rounded-2xl bg-[#111116] p-3 border border-[#C9CDD4]/20 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-[#FFD166]">{isAr ? "قص وموضع الصورة" : "Crop & Position"}</span>
                <button
                  type="button"
                  onClick={() => onPhotoChange(null)}
                  className="text-[#A71930] font-bold cursor-pointer"
                >
                  {isAr ? "إزالة الصورة" : "Remove"}
                </button>
              </div>
              <label className="block text-[11px] text-[#C9CDD4]">
                {isAr ? `تكبير: ${zoom.toFixed(1)}x` : `Zoom: ${zoom.toFixed(1)}x`}
                <input type="range" min={1} max={2.4} step={0.1} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-full" />
              </label>
              <label className="block text-[11px] text-[#C9CDD4]">
                {isAr ? "إزاحة أفقية" : "Pan X"}
                <input type="range" min={-100} max={100} value={offsetX} onChange={(e) => setOffsetX(Number(e.target.value))} className="w-full" />
              </label>
              <label className="block text-[11px] text-[#C9CDD4]">
                {isAr ? "إزاحة عمودية" : "Pan Y"}
                <input type="range" min={-100} max={100} value={offsetY} onChange={(e) => setOffsetY(Number(e.target.value))} className="w-full" />
              </label>
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={handleDownload}
              className="px-4 py-2 rounded-xl bg-[#FFD166] text-[#111116] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {isAr ? "تنزيل البوستر PNG" : "Download Poster PNG"}
            </button>
            <button
              type="button"
              onClick={() => void handleShare()}
              className="px-4 py-2 rounded-xl border border-[#C9CDD4]/40 text-[#FFF8EC] font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              {isAr ? "مشاركة" : "Share"}
            </button>
          </div>
          {shareNote && <p className="text-[11px] text-[#FFD166]">{shareNote}</p>}
        </div>

        <div className="flex justify-center">
          <canvas
            ref={canvasRef}
            className="w-full max-w-[270px] aspect-[1080/1600] rounded-2xl border-2 border-[#FFD166]/60 shadow-2xl"
          />
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * 2. INTERACTIVE CINEMA SEATING MAP (fun_home vs real_db honest mode)
 * ========================================================================== */

interface SeatSelectorProps {
  seats: CinemaSeat[];
  onChangeSeats: (next: CinemaSeat[]) => void;
  guestKey: string;
  mode: "fun_home" | "real_db";
  selectedSeatId: string | null;
  onSelectSeat: (seatId: string) => void;
  isAr: boolean;
}

export function CinemaSeatSelector({
  seats,
  onChangeSeats,
  guestKey,
  mode,
  selectedSeatId,
  onSelectSeat,
  isAr,
}: SeatSelectorProps) {
  const [errorMsg, setErrorMsg] = useState("");
  const rows = Array.from(new Set(seats.map((s) => s.row)));

  const handleTap = (seatId: string) => {
    const res = tryReserveCinemaSeat(seats, seatId, guestKey || "guest");
    if (!res.ok) {
      setErrorMsg(
        isAr ? "هذا المقعد محجوز لضيف آخر." : "This seat is already reserved by another guest."
      );
      return;
    }
    setErrorMsg("");
    onChangeSeats(res.nextSeats);
    onSelectSeat(seatId);
  };

  return (
    <section
      id="lsc-seats"
      className="relative rounded-3xl overflow-hidden border border-[#FFD166]/35 bg-[#111116] shadow-2xl"
    >
      <div className="relative h-44 overflow-hidden">
        <img
          src="/images/templates/little-stars-cinema/03-theater-hall.webp"
          alt={isAr ? "قاعة السينما الفاخرة" : "Luxury Cinema Theater"}
          className="w-full h-full object-cover object-center opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111116] via-[#111116]/45 to-transparent" />
        <div className="absolute bottom-3 inset-x-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold text-[#FFD166] inline-flex items-center gap-1">
              <Armchair className="w-3.5 h-3.5" />
              {isAr ? "خريطة مقاعد القاعة" : "Cinema Seat Map"}
            </p>
            <h3 className="text-xl font-bold font-amiri text-[#FFF8EC]">
              {isAr ? "اختر مقعدك للعرض" : "Pick Your Screening Seat"}
            </h3>
          </div>
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-black/60 border border-[#FFD166]/40 text-[#FFD166]">
            {mode === "fun_home"
              ? isAr
                ? "وضع ترفيهي رمزي للمنزل"
                : "Fun Symbolic Mode"
              : isAr
              ? "وضع حجز القاعة"
              : "Theater Seat Mode"}
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        <div className="flex items-start gap-2 rounded-2xl bg-[#1A1A22] border border-[#C9CDD4]/20 px-3 py-2 text-[11px] text-[#C9CDD4]">
          <ShieldCheck className="w-4 h-4 text-[#FFD166] shrink-0 mt-0.5" />
          <p>
            {mode === "real_db"
              ? isAr
                ? "يمنع منطق الخريطة حجز المقعد المكرر في الجلسة الحالية. الحجز المتزامن الفعلي عبر قاعدة البيانات يتطلب ربطها بمسارات `/api/v1/public/events/[slug]/seats/*` في PostgreSQL."
                : "Duplicate seat booking is prevented locally; concurrent multi-user locking requires live PostgreSQL seat endpoints."
              : isAr
              ? "مناسبة منزلية: اختر مقعدك الترفيهي الرمزي لإضافته إلى تذكرتك."
              : "Home celebration: pick a fun symbolic seat to display on your ticket."}
          </p>
        </div>

        {/* Screen Indicator */}
        <div className="mx-auto w-3/4 h-2 rounded-full bg-gradient-to-r from-transparent via-[#FFD166] to-transparent opacity-80" />
        <p className="text-center text-[10px] font-bold tracking-widest text-[#C9CDD4]">
          {isAr ? "الشاشة" : "SCREEN"}
        </p>

        {/* Seat Rows with center aisle */}
        <div className="space-y-2 overflow-x-auto pb-1">
          {rows.map((row) => {
            const rowSeats = seats.filter((s) => s.row === row);
            const left = rowSeats.filter((s) => s.side === "left");
            const right = rowSeats.filter((s) => s.side === "right");
            return (
              <div key={row} className="flex items-center justify-center gap-4 min-w-[280px]">
                <span className="w-4 text-[11px] font-bold text-[#FFD166] text-center">{row}</span>
                <div className="flex gap-1.5">
                  {left.map((s) => {
                    const isMine = s.id === selectedSeatId || s.reservedBy === guestKey;
                    const isTaken = Boolean(s.reservedBy && s.reservedBy !== guestKey);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        disabled={isTaken}
                        onClick={() => handleTap(s.id)}
                        className={`w-8 h-8 rounded-lg text-[10px] font-bold border transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                          isMine
                            ? "bg-[#FFD166] border-[#FFF8EC] text-[#111116]"
                            : isTaken
                            ? "bg-[#3A3A44] border-[#3A3A44] text-[#C9CDD4]"
                            : "bg-[#A71930]/80 border-[#FFD166]/40 text-[#FFF8EC] hover:bg-[#A71930]"
                        }`}
                      >
                        {s.col}
                      </button>
                    );
                  })}
                </div>
                <div className="w-4" />
                <div className="flex gap-1.5">
                  {right.map((s) => {
                    const isMine = s.id === selectedSeatId || s.reservedBy === guestKey;
                    const isTaken = Boolean(s.reservedBy && s.reservedBy !== guestKey);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        disabled={isTaken}
                        onClick={() => handleTap(s.id)}
                        className={`w-8 h-8 rounded-lg text-[10px] font-bold border transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                          isMine
                            ? "bg-[#FFD166] border-[#FFF8EC] text-[#111116]"
                            : isTaken
                            ? "bg-[#3A3A44] border-[#3A3A44] text-[#C9CDD4]"
                            : "bg-[#A71930]/80 border-[#FFD166]/40 text-[#FFF8EC] hover:bg-[#A71930]"
                        }`}
                      >
                        {s.col}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {errorMsg && <p className="text-center text-xs font-bold text-[#FFD166]">{errorMsg}</p>}
        {selectedSeatId && (
          <p className="text-center text-xs font-bold text-[#FFD166]">
            {isAr ? `مقعدك المحدد: ${selectedSeatId}` : `Selected Seat: ${selectedSeatId}`}
          </p>
        )}
      </div>
    </section>
  );
}

/* ============================================================================
 * 3. AUDIENCE MESSAGES (Private by default + optional on-demand mic recording)
 * ========================================================================== */

export interface AudienceMessage {
  id: string;
  senderName: string;
  text: string;
  audioUrl?: string | null;
  visible: boolean;
  createdAt: string;
}

interface AudienceMessagesProps {
  messages: AudienceMessage[];
  onChangeMessages: (next: AudienceMessage[]) => void;
  isHostViewAllowed: boolean;
  isAr: boolean;
}

export function CinemaAudienceMessages({
  messages,
  onChangeMessages,
  isHostViewAllowed,
  isAr,
}: AudienceMessagesProps) {
  const [view, setView] = useState<"guest" | "host">("guest");
  const [sender, setSender] = useState("");
  const [text, setText] = useState("");
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [micNote, setMicNote] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const handleToggleRecord = async () => {
    if (recording) {
      recorderRef.current?.stop();
      setRecording(false);
      return;
    }
    try {
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        setMicNote(isAr ? "تسجيل الصوت غير مدعوم في هذا المتصفح." : "Audio recording is not supported on this browser.");
        return;
      }
      // Microphone permission requested ONLY when user explicitly taps Record
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      recorderRef.current = rec;
      rec.start();
      setRecording(true);
      setMicNote("");
    } catch {
      setMicNote(isAr ? "لم يتم منح إذن الميكروفون." : "Microphone permission was declined.");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSender = sanitizeCinemaText(sender, 40);
    const cleanText = sanitizeCinemaText(text, 240);
    if (!cleanSender || (!cleanText && !audioUrl)) return;
    const item: AudienceMessage = {
      id: `msg_${Date.now()}`,
      senderName: cleanSender,
      text: cleanText,
      audioUrl,
      visible: false, // PRIVATE to event host by default
      createdAt: new Date().toISOString(),
    };
    onChangeMessages([item, ...messages]);
    setSender("");
    setText("");
    setAudioUrl(null);
    setSubmitted(true);
    window.setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <section
      id="lsc-messages"
      className="rounded-3xl p-4 sm:p-6 border border-[#FFD166]/35 bg-[#15151C] space-y-4 shadow-2xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold text-[#FFD166] inline-flex items-center gap-1.5">
            <MessageSquareHeart className="w-3.5 h-3.5" />
            {isAr ? "رسائل الجمهور · خاصة بالمنظم" : "Audience Messages · Private"}
          </p>
          <h3 className="text-xl sm:text-2xl font-bold font-amiri text-[#FFF8EC]">
            {isAr ? "اترك تهنئة مكتوبة أو صوتية" : "Leave a Written or Voice Note"}
          </h3>
        </div>
        {isHostViewAllowed && (
          <div className="inline-flex rounded-full bg-black/50 p-1 border border-[#FFD166]/30">
            <button
              type="button"
              onClick={() => setView("guest")}
              className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                view === "guest" ? "bg-[#A71930] text-[#FFF8EC]" : "text-[#C9CDD4]"
              }`}
            >
              {isAr ? "إرسال" : "Send"}
            </button>
            <button
              type="button"
              onClick={() => setView("host")}
              className={`px-3 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                view === "host" ? "bg-[#FFD166] text-[#111116]" : "text-[#C9CDD4]"
              }`}
            >
              <Lock className="w-3 h-3" />
              {isAr ? `إدارة (${messages.length})` : `Host (${messages.length})`}
            </button>
          </div>
        )}
      </div>

      {view === "guest" ? (
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <input
            type="text"
            required
            value={sender}
            onChange={(e) => setSender(e.target.value)}
            placeholder={isAr ? "اسمك الكريم" : "Your name"}
            className="w-full rounded-xl bg-[#111116] border border-[#C9CDD4]/25 px-3 py-2.5 text-[#FFF8EC]"
          />
          <textarea
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={isAr ? "اكتب تهنئتك لنجم العرض..." : "Write a wish for the star..."}
            className="w-full rounded-xl bg-[#111116] border border-[#C9CDD4]/25 px-3 py-2.5 text-[#FFF8EC]"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleToggleRecord()}
              className={`px-3.5 py-2 rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                recording ? "bg-[#A71930] text-white" : "bg-[#22222D] text-[#FFD166] border border-[#FFD166]/40"
              }`}
            >
              {recording ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              {recording
                ? isAr
                  ? "إيقاف التسجيل"
                  : "Stop Recording"
                : isAr
                ? "تسجيل صوتي اختياري"
                : "Optional Voice Note"}
            </button>
            {audioUrl && <audio controls src={audioUrl} className="h-8 max-w-[200px]" />}
          </div>
          {micNote && <p className="text-[11px] text-[#FFD166]">{micNote}</p>}
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#FFD166] text-[#111116] text-xs font-extrabold cursor-pointer"
          >
            {isAr ? "إرسال التهنئة بشكل خاص" : "Send Private Message"}
          </button>
          {submitted && (
            <p className="text-xs font-bold text-[#FFD166]">
              {isAr ? "وصلت تهنئتك بشكل خاص إلى صاحب المناسبة." : "Your message was saved privately for the host."}
            </p>
          )}
        </form>
      ) : (
        <div className="space-y-2">
          {messages.length === 0 ? (
            <p className="text-xs text-[#C9CDD4]">{isAr ? "لا توجد رسائل بعد." : "No messages yet."}</p>
          ) : (
            messages.map((m) => (
              <div key={m.id} className="rounded-2xl bg-[#111116] border border-[#C9CDD4]/20 p-3 space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-[#FFD166]">{m.senderName}</strong>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onChangeMessages(
                          messages.map((x) => (x.id === m.id ? { ...x, visible: !x.visible } : x))
                        )
                      }
                      className="p-1 text-[#C9CDD4] hover:text-white cursor-pointer"
                      aria-label={m.visible ? "Hide" : "Show"}
                    >
                      {m.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeMessages(messages.filter((x) => x.id !== m.id))}
                      className="p-1 text-[#A71930] hover:text-red-400 cursor-pointer"
                      aria-label="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                {m.text && <p className="text-[#FFF8EC]/90">{m.text}</p>}
                {m.audioUrl && <audio controls src={m.audioUrl} className="h-8 w-full max-w-[260px]" />}
                <span className="inline-block text-[10px] text-[#C9CDD4]/70">
                  {m.visible ? (isAr ? "مرئي للمنظم فقط (مفعل)" : "Visible") : isAr ? "خاص (مخفي)" : "Private (hidden)"}
                </span>
              </div>
            ))
          )}
        </div>
      )}
      <p className="text-[10px] text-[#C9CDD4]/60">
        {isAr
          ? "لا تُنشر صور الأطفال أو التسجيلات للعموم. الحفظ الدائم متعدد المستخدمين يتطلب مسارات تخزين S3/R2 وجدول قاعدة بيانات."
          : "Kids' photos and voice notes are never published publicly. Persistent multi-user storage requires S3/R2 + DB endpoints."}
      </p>
    </section>
  );
}
