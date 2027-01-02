"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Download,
  Share2,
  Upload,
  Mic,
  Square,
  Trash2,
  Sliders,
  Lock,
  Disc3,
  ShieldCheck,
} from "lucide-react";
import {
  ALBUM_COVER_STYLES,
  STUDIO_PALETTE,
  normalizeWaveSamples,
  renderAlbumCoverCanvas,
  renderVoiceWaveArtCanvas,
  sanitizeStudioText,
  type AlbumCoverStyleKey,
} from "./starStudioModel";

/* ============================================================================
 * 1. ALBUM COVER DESIGNER (1080x1080 & 1080x1920 PNG)
 * ========================================================================== */

export function AlbumCoverDesigner({
  starName,
  albumTitle,
  ageLabel,
  hideAge,
  initialPhotoUrl,
  onPhotoChange,
  accentHex,
  isAr,
}: {
  starName: string;
  albumTitle: string;
  ageLabel: string;
  hideAge: boolean;
  initialPhotoUrl: string | null;
  onPhotoChange: (url: string | null) => void;
  accentHex: string;
  isAr: boolean;
}) {
  const [style, setStyle] = useState<AlbumCoverStyleKey>("neon_studio");
  const [format, setFormat] = useState<"square" | "story">("square");
  const [tagline, setTagline] = useState(
    isAr ? "إصدار خاص لليلة استوديو النجوم" : "Special Star Studio Edition"
  );
  const [showFrame, setShowFrame] = useState(true);
  const [zoom, setZoom] = useState(1.1);
  const [cropX, setCropX] = useState(0);
  const [cropY, setCropY] = useState(0);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const previewRef = useRef<HTMLCanvasElement | null>(null);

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
    if (!previewRef.current) return;
    renderAlbumCoverCanvas(previewRef.current, {
      style,
      format,
      albumTitle,
      starName,
      ageLabel,
      hideAge,
      tagline,
      accentHex,
      showFrame,
      photoImg: loadedImg,
      cropZoom: zoom,
      cropX,
      cropY,
      isAr,
    });
  }, [style, format, albumTitle, starName, ageLabel, hideAge, tagline, accentHex, showFrame, loadedImg, zoom, cropX, cropY, isAr]);

  const exportCover = (target: "square" | "story") => {
    const off = document.createElement("canvas");
    renderAlbumCoverCanvas(off, {
      style,
      format: target,
      albumTitle,
      starName,
      ageLabel,
      hideAge,
      tagline,
      accentHex,
      showFrame,
      photoImg: loadedImg,
      cropZoom: zoom,
      cropX,
      cropY,
      isAr,
    });
    const a = document.createElement("a");
    a.href = off.toDataURL("image/png");
    a.download = target === "story" ? "star-studio-cover-1080x1920.png" : "star-studio-cover-1080x1080.png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="rounded-3xl p-4 sm:p-6 border border-[#8547FF]/45 bg-[#120E20]/90 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl font-extrabold text-[#D9DBE7] inline-flex items-center gap-2">
          <Disc3 className="w-5 h-5 text-[#30EAF2]" />
          {isAr ? "مصمم غلاف الألبوم" : "Album Cover Designer"}
        </h3>
        <label className="px-3 py-1.5 rounded-xl bg-[#8547FF] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5">
          <Upload className="w-3.5 h-3.5" />
          {isAr ? "رفع صورة" : "Upload Photo"}
          <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) onPhotoChange(URL.createObjectURL(f)); }} className="hidden" />
        </label>
      </div>

      <div className="grid md:grid-cols-2 gap-5 items-start">
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-3 gap-1.5">
            {ALBUM_COVER_STYLES.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setStyle(s.key)}
                className={`px-2 py-2 rounded-xl border text-[10px] font-bold cursor-pointer ${
                  style === s.key ? "bg-[#8547FF] border-[#30EAF2] text-white" : "bg-[#0B0914] border-[#D9DBE7]/20 text-[#D9DBE7]"
                }`}
              >
                {s.en}
              </button>
            ))}
          </div>
          <input value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder={isAr ? "عبارة الاحتفال" : "Tagline"} className="w-full rounded-xl bg-[#0B0914] border border-[#D9DBE7]/20 px-3 py-2 text-[#D9DBE7]" />
          {initialPhotoUrl && (
            <div className="rounded-xl bg-[#0B0914] p-3 space-y-2 border border-[#D9DBE7]/15">
              <label className="block text-[11px] text-[#D9DBE7]">
                Zoom: {zoom.toFixed(1)}x
                <input type="range" min={1} max={2.4} step={0.1} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-full" />
              </label>
              <label className="block text-[11px] text-[#D9DBE7]">
                X: <input type="range" min={-100} max={100} value={cropX} onChange={(e) => setCropX(Number(e.target.value))} className="w-full" />
              </label>
              <label className="block text-[11px] text-[#D9DBE7]">
                Y: <input type="range" min={-100} max={100} value={cropY} onChange={(e) => setCropY(Number(e.target.value))} className="w-full" />
              </label>
            </div>
          )}
          <label className="inline-flex items-center gap-2 text-[#D9DBE7] cursor-pointer">
            <input type="checkbox" checked={showFrame} onChange={(e) => setShowFrame(e.target.checked)} />
            <span>{isAr ? "إطار الغلاف المضيء" : "Neon Cover Frame"}</span>
          </label>
          <div className="flex gap-2">
            <button type="button" onClick={() => setFormat("square")} className={`px-3 py-1.5 rounded-xl border font-bold ${format === "square" ? "bg-[#30EAF2] text-[#0B0914]" : "border-[#D9DBE7]/25"}`}>1080×1080</button>
            <button type="button" onClick={() => setFormat("story")} className={`px-3 py-1.5 rounded-xl border font-bold ${format === "story" ? "bg-[#30EAF2] text-[#0B0914]" : "border-[#D9DBE7]/25"}`}>1080×1920</button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => exportCover("square")} className="px-3.5 py-2 rounded-xl bg-[#8547FF] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer">
              <Download className="w-3.5 h-3.5" /> PNG 1080×1080
            </button>
            <button type="button" onClick={() => exportCover("story")} className="px-3.5 py-2 rounded-xl bg-[#FF459D] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer">
              <Download className="w-3.5 h-3.5" /> PNG 1080×1920
            </button>
          </div>
        </div>
        <div className="flex justify-center">
          <canvas ref={previewRef} className={`w-full max-w-[260px] rounded-2xl border border-[#30EAF2]/50 shadow-2xl ${format === "story" ? "aspect-[9/16]" : "aspect-square"}`} />
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. VOICE WAVE ART (REAL Web Audio API + MediaRecorder, max 20s)
 * ========================================================================== */

export interface StudioTrackWish {
  id: string;
  senderName: string;
  text: string;
  audioUrl?: string | null;
  samples: number[];
  waveColor: string;
  createdAt: string;
}

export function VoiceWaveArtRecorder({
  enabled,
  waveStyle,
  accentHex,
  onSaveWish,
  isAr,
}: {
  enabled: boolean;
  waveStyle: "radial" | "bars";
  accentHex: string;
  onSaveWish: (wish: StudioTrackWish) => void;
  isAr: boolean;
}) {
  const [senderName, setSenderName] = useState("");
  const [writtenNote, setWrittenNote] = useState("");
  const [waveColor, setWaveColor] = useState(accentHex || STUDIO_PALETTE.purple);
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [samples, setSamples] = useState<number[]>([]);
  const [consentChecked, setConsentChecked] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);
  const rawSamplesRef = useRef<number[]>([]);
  const artCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setWaveColor(accentHex);
  }, [accentHex]);

  useEffect(() => {
    if (!artCanvasRef.current || samples.length === 0) return;
    renderVoiceWaveArtCanvas(artCanvasRef.current, {
      samples,
      senderName: senderName || (isAr ? "تهنئة صوتية" : "Voice Wish"),
      waveColor,
      style: waveStyle,
      isAr,
    });
  }, [samples, senderName, waveColor, waveStyle, isAr]);

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    mediaRecRef.current?.stop();
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      void audioCtxRef.current.close();
    }
    setRecording(false);
  };

  useEffect(() => () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
  }, []);

  const startRecording = async () => {
    if (!enabled) return;
    setStatusMsg("");
    try {
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        setStatusMsg(isAr ? "التسجيل غير مدعوم — يمكنك إرسال تهنئة مكتوبة أدناه." : "Recording unsupported — please send a written wish.");
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      rawSamplesRef.current = [];

      // Genuine Web Audio API AnalyserNode sampling
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const buf = new Uint8Array(analyser.fftSize);

      const sampleLoop = () => {
        analyser.getByteTimeDomainData(buf);
        let sumSq = 0;
        for (let i = 0; i < buf.length; i++) {
          const v = (buf[i]! - 128) / 128;
          sumSq += v * v;
        }
        const rms = Math.sqrt(sumSq / buf.length);
        rawSamplesRef.current.push(rms);
        rafRef.current = window.requestAnimationFrame(sampleLoop);
      };
      rafRef.current = window.requestAnimationFrame(sampleLoop);

      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      rec.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        setAudioUrl(URL.createObjectURL(blob));
        setSamples(normalizeWaveSamples(rawSamplesRef.current, 72));
        stream.getTracks().forEach((t) => t.stop());
      };

      mediaRecRef.current = rec;
      rec.start();
      setRecording(true);
      setElapsed(0);

      timerRef.current = window.setInterval(() => {
        setElapsed((prev) => {
          if (prev + 1 >= 20) {
            stopRecording();
            return 20;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      setStatusMsg(isAr ? "تم رفض إذن الميكروفون — يمكنك إرسال تهنئة مكتوبة بدلاً من ذلك." : "Microphone denied — you can send a written message instead.");
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = sanitizeStudioText(senderName, 36);
    const cleanText = sanitizeStudioText(writtenNote, 240);
    if (!cleanName) return;
    if (audioUrl && !consentChecked) {
      setStatusMsg(isAr ? "يرجى تأكيد الموافقة قبل حفظ التسجيل الصوتي." : "Please check consent before saving audio.");
      return;
    }
    if (!audioUrl && !cleanText) return;
    onSaveWish({
      id: `trk_${Date.now()}`,
      senderName: cleanName,
      text: cleanText,
      audioUrl,
      samples,
      waveColor,
      createdAt: new Date().toISOString(),
    });
    setSenderName("");
    setWrittenNote("");
    setAudioUrl(null);
    setSamples([]);
    setConsentChecked(false);
    setStatusMsg(isAr ? "أُضيفت تهنئتك إلى الألبوم الخاص لصاحب المناسبة." : "Added to the private birthday album.");
  };

  const downloadWavePng = () => {
    if (!artCanvasRef.current) return;
    const a = document.createElement("a");
    a.href = artCanvasRef.current.toDataURL("image/png");
    a.download = "star-studio-voice-wave.png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="rounded-3xl p-4 sm:p-6 border border-[#30EAF2]/40 bg-[#120E20]/90 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl font-extrabold text-[#D9DBE7]">
          {isAr ? "حوّل صوتك إلى لوحة فنية (Voice Wave Art)" : "Voice Wave Art"}
        </h3>
        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#0B0914] border border-[#30EAF2]/40 text-[#30EAF2]">
          {isAr ? "حتى 20 ثانية" : "Max 20s"}
        </span>
      </div>

      <form onSubmit={handleSave} className="space-y-3 text-xs">
        <input required value={senderName} onChange={(e) => setSenderName(e.target.value)} placeholder={isAr ? "اسمك" : "Your name"} className="w-full rounded-xl bg-[#0B0914] border border-[#D9DBE7]/20 px-3 py-2.5 text-[#D9DBE7]" />

        {enabled && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => (recording ? stopRecording() : void startRecording())}
              className={`px-4 py-2 rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                recording ? "bg-[#FF459D] text-white" : "bg-[#8547FF] text-white"
              }`}
            >
              {recording ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              {recording ? `${isAr ? "إيقاف" : "Stop"} (${elapsed}s/20s)` : isAr ? "تسجيل تهنئة صوتية" : "Record Voice Wish"}
            </button>
            {["#8547FF", "#30EAF2", "#FF459D", "#D9DBE7"].map((hex) => (
              <button key={hex} type="button" aria-label={hex} onClick={() => setWaveColor(hex)} className={`w-6 h-6 rounded-full border-2 cursor-pointer ${waveColor === hex ? "border-white scale-110" : "border-transparent"}`} style={{ backgroundColor: hex }} />
            ))}
          </div>
        )}

        {audioUrl && samples.length > 0 && (
          <div className="rounded-2xl bg-[#0B0914] p-3 border border-[#8547FF]/40 space-y-3 text-center">
            <canvas ref={artCanvasRef} className="w-52 h-52 mx-auto rounded-xl border border-[#D9DBE7]/20" />
            <audio controls src={audioUrl} className="w-full h-8" />
            <div className="flex flex-wrap justify-center gap-2">
              <button type="button" onClick={downloadWavePng} className="px-3 py-1.5 rounded-xl bg-[#30EAF2] text-[#0B0914] font-bold inline-flex items-center gap-1 cursor-pointer">
                <Download className="w-3.5 h-3.5" />
                {isAr ? "تنزيل اللوحة PNG" : "Download Wave PNG"}
              </button>
              <button type="button" onClick={() => { setAudioUrl(null); setSamples([]); }} className="px-3 py-1.5 rounded-xl bg-white/10 text-[#FF459D] font-bold inline-flex items-center gap-1 cursor-pointer">
                <Trash2 className="w-3.5 h-3.5" />
                {isAr ? "حذف وإعادة" : "Delete"}
              </button>
            </div>
            <label className="flex items-center justify-center gap-2 text-[11px] text-[#D9DBE7] cursor-pointer">
              <input type="checkbox" checked={consentChecked} onChange={(e) => setConsentChecked(e.target.checked)} />
              <span>{isAr ? "أوافق على حفظ التسجيل بشكل خاص لصاحب المناسبة فقط." : "I consent to saving this privately for the host."}</span>
            </label>
          </div>
        )}

        <textarea rows={2} value={writtenNote} onChange={(e) => setWrittenNote(e.target.value)} placeholder={isAr ? "أو اكتب تهنئة نصية..." : "Or write a message..."} className="w-full rounded-xl bg-[#0B0914] border border-[#D9DBE7]/20 px-3 py-2 text-[#D9DBE7]" />

        <button type="submit" className="w-full py-2.5 rounded-xl bg-[#30EAF2] text-[#0B0914] font-extrabold cursor-pointer">
          {isAr ? "إرسال إلى الألبوم الخاص" : "Send to Private Album"}
        </button>
        {statusMsg && <p className="text-[11px] text-[#30EAF2] font-bold">{statusMsg}</p>}
      </form>
      <div className="flex items-start gap-2 text-[10px] text-[#D9DBE7]/65">
        <ShieldCheck className="w-4 h-4 text-[#30EAF2] shrink-0" />
        <p>
          {isAr
            ? "الموجة مرسومة من شدة صوت التسجيل الحقيقية عبر Web Audio API — لا تُرفع قبل موافقتك ولا تُنشر للعامة ولا تُستخدم لأي أغراض أخرى."
            : "Waveforms come strictly from real Web Audio API samples; never uploaded without consent or published publicly."}
        </p>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. PRIVATE BIRTHDAY ALBUM (Host-only view + track list)
 * ========================================================================== */

export function PrivateBirthdayAlbum({
  wishes,
  onDelete,
  isAr,
}: {
  wishes: StudioTrackWish[];
  onDelete: (id: string) => void;
  isAr: boolean;
}) {
  return (
    <div className="rounded-3xl p-4 sm:p-6 border border-[#FF459D]/35 bg-[#120E20]/90 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xl font-extrabold text-[#D9DBE7] inline-flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#FF459D]" />
          {isAr ? "الألبوم الخاص للتهاني" : "Private Birthday Album"}
        </h3>
        <span className="text-xs font-mono text-[#FF459D]">{wishes.length} tracks</span>
      </div>
      {wishes.length === 0 ? (
        <p className="text-xs text-[#D9DBE7]/70">
          {isAr ? "لا توجد مسارات محفوظة بعد. كل رسالة صوتية أو مكتوبة تظهر هنا كمسار خاص بالمنظم." : "No tracks yet. Consented voice/text wishes appear here privately."}
        </p>
      ) : (
        <div className="space-y-2">
          {wishes.map((w, idx) => (
            <div key={w.id} className="rounded-2xl bg-[#0B0914] border border-[#D9DBE7]/15 p-3 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <strong className="text-[#30EAF2]">
                  Track {String(idx + 1).padStart(2, "0")} · {w.senderName}
                </strong>
                <button type="button" onClick={() => onDelete(w.id)} className="text-[#FF459D] p-1 cursor-pointer" aria-label="Delete track">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              {w.text && <p className="text-[#D9DBE7]/90">{w.text}</p>}
              {w.audioUrl && <audio controls src={w.audioUrl} className="w-full h-8" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 4. INTERACTIVE VISUAL MIXER (Guest visual controls without mutating host)
 * ========================================================================== */

export function InteractiveVisualMixer({
  accentHex,
  onAccentChange,
  glowLevel,
  onGlowChange,
  spinSeconds,
  onSpinChange,
  waveStyle,
  onWaveStyleChange,
  isAr,
}: {
  accentHex: string;
  onAccentChange: (c: string) => void;
  glowLevel: number;
  onGlowChange: (v: number) => void;
  spinSeconds: number;
  onSpinChange: (v: number) => void;
  waveStyle: "radial" | "bars";
  onWaveStyleChange: (s: "radial" | "bars") => void;
  isAr: boolean;
}) {
  return (
    <div className="rounded-3xl p-4 sm:p-5 border border-[#D9DBE7]/25 bg-[#0F0C1C] space-y-3 text-xs">
      <div className="flex items-center justify-between">
        <span className="font-bold text-[#30EAF2] inline-flex items-center gap-1.5">
          <Sliders className="w-4 h-4" />
          INTERACTIVE VISUAL MIXER
        </span>
        <span className="text-[10px] text-[#D9DBE7]/60">{isAr ? "لا يغيّر إعدادات العميل" : "Guest view only"}</span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[#D9DBE7]">{isAr ? "الإضاءة:" : "Light:"}</span>
        {["#8547FF", "#30EAF2", "#FF459D", "#D9DBE7"].map((hex) => (
          <button key={hex} type="button" aria-label={hex} onClick={() => onAccentChange(hex)} className={`w-6 h-6 rounded-full border-2 cursor-pointer ${accentHex === hex ? "border-white scale-110" : "border-transparent"}`} style={{ backgroundColor: hex }} />
        ))}
        <button type="button" onClick={() => onWaveStyleChange(waveStyle === "radial" ? "bars" : "radial")} className="ms-auto px-2.5 py-1 rounded-lg bg-white/10 font-bold text-[#D9DBE7] cursor-pointer">
          {waveStyle === "radial" ? (isAr ? "موجة دائرية" : "Radial") : isAr ? "موجة أعمدة" : "Bars"}
        </button>
      </div>
      <div className="grid sm:grid-cols-2 gap-3 text-[#D9DBE7]">
        <label>
          {isAr ? `شدة المؤثرات: ${glowLevel}%` : `Glow: ${glowLevel}%`}
          <input type="range" min={10} max={100} value={glowLevel} onChange={(e) => onGlowChange(Number(e.target.value))} className="w-full" />
        </label>
        <label>
          {isAr ? `سرعة الأسطوانة: ${spinSeconds}s` : `Vinyl Spin: ${spinSeconds}s`}
          <input type="range" min={3} max={18} value={spinSeconds} onChange={(e) => onSpinChange(Number(e.target.value))} className="w-full" />
        </label>
      </div>
    </div>
  );
}
