"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  Play,
  Pause,
  Download,
  Film,
  Sparkles,
  Maximize2,
  CheckCircle2,
  Smartphone,
  Monitor,
  Square,
  Volume2,
  VolumeX,
  ImageDown,
  Share2,
} from "lucide-react";
import type { ParticleMood } from "@sharrifna/shared";

export interface VideoReelGeneratorProps {
  title: string;
  subtitle?: string;
  verse?: string;
  venue?: string;
  dateStr?: string;
  hostsText?: string;
  particleMood?: ParticleMood;
  accentColor?: string;
  secondaryColor?: string;
  backgroundColor?: string;
  coverImageUrl?: string | null;
  defaultAspect?: "9:16" | "16:9" | "1:1";
  locale?: "ar" | "en";
  onVideoReady?: (blobUrl: string) => void;
  compact?: boolean;
}

interface ReelParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
  rotation: number;
  vRot: number;
  phase: number;
}

const LOOP_DURATION_MS = 8500;

function wrapCanvasText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 4);
}

function getMoodColors(mood: ParticleMood, accentColor: string): string[] {
  switch (mood) {
    case "ROSE_PETALS":
      return [accentColor, "#FB7185", "#FDA4AF", "#FDE68A", "#FFFFFF"];
    case "GOLD_CONFETTI":
      return [accentColor, "#FBBF24", "#34D399", "#FDE68A", "#FFFFFF"];
    case "FIREWORKS_SPARKS":
      return [accentColor, "#C084FC", "#F472B6", "#38BDF8", "#FBBF24"];
    case "FLOATING_BALLOONS":
      return ["#38BDF8", "#F472B6", "#FBBF24", "#A78BFA", "#34D399"];
    case "GOLD_DUST":
    default:
      return [accentColor, "#D8AE7F", "#FDE68A", "#FFF7ED", "#BC9368"];
  }
}

function createFestiveAudioTrack(): {
  stream: MediaStream | null;
  stop: () => void;
} {
  try {
    const AudioCtx =
      typeof window !== "undefined"
        ? window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        : undefined;
    if (!AudioCtx) return { stream: null, stop: () => {} };

    const audioCtx = new AudioCtx();
    const dest = audioCtx.createMediaStreamDestination();
    const masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.08;
    masterGain.connect(dest);

    const chordNotes = [
      [261.63, 329.63, 392.0, 493.88],
      [293.66, 369.99, 440.0, 523.25],
      [329.63, 392.0, 493.88, 659.25],
      [392.0, 493.88, 587.33, 783.99],
    ];
    const now = audioCtx.currentTime;

    for (let bar = 0; bar < 4; bar++) {
      const notes = chordNotes[bar % chordNotes.length] || [];
      notes.forEach((freq, idx) => {
        const startAt = now + bar * 1.45 + idx * 0.14;
        const osc = audioCtx.createOscillator();
        const noteGain = audioCtx.createGain();
        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, startAt);

        noteGain.gain.setValueAtTime(0.0001, startAt);
        noteGain.gain.exponentialRampToValueAtTime(0.45, startAt + 0.08);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, startAt + 1.35);

        osc.connect(noteGain);
        noteGain.connect(masterGain);
        osc.start(startAt);
        osc.stop(startAt + 1.4);
      });
    }

    return {
      stream: dest.stream,
      stop: () => {
        try {
          if (audioCtx.state !== "closed") {
            void audioCtx.close();
          }
        } catch {}
      },
    };
  } catch {
    return { stream: null, stop: () => {} };
  }
}

export function VideoReelGenerator({
  title,
  subtitle = "",
  verse = "",
  venue = "",
  dateStr = "",
  hostsText = "",
  particleMood = "GOLD_DUST",
  accentColor = "#BC9368",
  secondaryColor = "#1B1510",
  backgroundColor = "#0C0A0A",
  coverImageUrl = null,
  defaultAspect = "9:16",
  locale = "ar",
  onVideoReady,
  compact = false,
}: VideoReelGeneratorProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const particlesRef = useRef<ReelParticle[]>([]);
  const coverImageRef = useRef<HTMLImageElement | null>(null);
  const recordedBlobRef = useRef<Blob | null>(null);

  const [aspect, setAspect] = useState<"9:16" | "16:9" | "1:1">(defaultAspect);
  const [reelStyle, setReelStyle] = useState<"storyboard" | "classic">("storyboard");
  const [includeAudio, setIncludeAudio] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [recordProgress, setRecordProgress] = useState(0);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [recordNotice, setRecordNotice] = useState<string | null>(null);
  const [progressRatio, setProgressRatio] = useState(0);

  const startTimeRef = useRef<number>(Date.now());

  // Canvas dimensions optimized for Reels (9:16), Square IG/WhatsApp Feed (1:1), and Wide (16:9)
  const width = aspect === "9:16" ? 540 : aspect === "1:1" ? 720 : 800;
  const height = aspect === "9:16" ? 960 : aspect === "1:1" ? 720 : 450;

  // Safe background image preloader
  useEffect(() => {
    if (!coverImageUrl) {
      coverImageRef.current = null;
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      coverImageRef.current = img;
    };
    img.onerror = () => {
      coverImageRef.current = null;
    };
    img.src = coverImageUrl;
  }, [coverImageUrl]);

  // Initialize particle pool whenever mood or dimensions change
  useEffect(() => {
    const palette = getMoodColors(particleMood, accentColor);
    const count = particleMood === "FLOATING_BALLOONS" ? 18 : particleMood === "FIREWORKS_SPARKS" ? 64 : 52;
    const pool: ReelParticle[] = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx:
        particleMood === "ROSE_PETALS" || particleMood === "GOLD_CONFETTI"
          ? (Math.random() - 0.5) * 1.4
          : particleMood === "FIREWORKS_SPARKS"
          ? Math.cos((idx / count) * Math.PI * 2) * (1.2 + Math.random() * 2.5)
          : (Math.random() - 0.5) * 0.7,
      vy:
        particleMood === "FLOATING_BALLOONS"
          ? -(0.6 + Math.random() * 1.1)
          : particleMood === "ROSE_PETALS" || particleMood === "GOLD_CONFETTI"
          ? 0.9 + Math.random() * 1.3
          : particleMood === "FIREWORKS_SPARKS"
          ? Math.sin((idx / count) * Math.PI * 2) * (1.2 + Math.random() * 2.5)
          : -(0.3 + Math.random() * 0.8),
      size:
        particleMood === "FLOATING_BALLOONS"
          ? 16 + Math.random() * 18
          : particleMood === "GOLD_CONFETTI" || particleMood === "ROSE_PETALS"
          ? 6 + Math.random() * 8
          : 2.5 + Math.random() * 4.5,
      alpha: 0.35 + Math.random() * 0.65,
      color: palette[idx % palette.length] || accentColor,
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.08,
      phase: Math.random() * Math.PI * 2,
    }));
    particlesRef.current = pool;
  }, [particleMood, accentColor, width, height]);

  const drawFrame = useCallback(
    (elapsedMs: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const t = (elapsedMs % LOOP_DURATION_MS) / LOOP_DURATION_MS; // 0 .. 1
      setProgressRatio(t);

      // 1. Background rich luxury gradient
      const bgGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.35,
        width * 0.08,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.85
      );
      bgGrad.addColorStop(0, secondaryColor || "#221912");
      bgGrad.addColorStop(0.55, backgroundColor || "#0C0A0A");
      bgGrad.addColorStop(1, "#050404");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Optional ambient cover photo fade-in
      if (coverImageRef.current) {
        ctx.save();
        const imgOpacity = Math.min(0.28, t * 0.5);
        ctx.globalAlpha = imgOpacity;
        const img = coverImageRef.current;
        const scale = Math.max(width / img.width, height / img.height);
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        ctx.drawImage(img, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);
        ctx.restore();
      }

      // 3. Soft pulsing aurora ring behind crest
      const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 4);
      const aura = ctx.createRadialGradient(
        width * 0.5,
        height * 0.42,
        10,
        width * 0.5,
        height * 0.42,
        width * (0.34 + pulse * 0.06)
      );
      aura.addColorStop(0, `${accentColor}44`);
      aura.addColorStop(0.6, `${accentColor}11`);
      aura.addColorStop(1, "transparent");
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);

      // 4. Ornate golden frame borders with subtle shimmer
      const pad = aspect === "9:16" ? 26 : 20;
      ctx.save();
      ctx.strokeStyle = `${accentColor}88`;
      ctx.lineWidth = 2;
      ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);
      ctx.strokeStyle = `${accentColor}33`;
      ctx.lineWidth = 1;
      ctx.strokeRect(pad + 8, pad + 8, width - (pad + 8) * 2, height - (pad + 8) * 2);
      ctx.restore();

      // 5. Update and draw interactive occasion particles
      const pool = particlesRef.current;
      for (let i = 0; i < pool.length; i++) {
        const p = pool[i];
        if (!p) continue;
        p.x += p.vx + Math.sin(elapsedMs * 0.002 + p.phase) * 0.35;
        p.y += p.vy;
        p.rotation += p.vRot;

        // Wrap around bounds cleanly
        if (particleMood === "FLOATING_BALLOONS") {
          if (p.y < -40) {
            p.y = height + 40;
            p.x = Math.random() * width;
          }
        } else if (particleMood === "ROSE_PETALS" || particleMood === "GOLD_CONFETTI") {
          if (p.y > height + 30) {
            p.y = -20;
            p.x = Math.random() * width;
          }
        } else if (particleMood === "FIREWORKS_SPARKS") {
          if (p.x < 0 || p.x > width || p.y < 0 || p.y > height) {
            p.x = width * (0.25 + (i % 3) * 0.25);
            p.y = height * (0.22 + ((i + 1) % 2) * 0.25);
          }
        } else {
          if (p.y < -20) {
            p.y = height + 20;
            p.x = Math.random() * width;
          }
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.alpha * (0.65 + 0.35 * Math.sin(elapsedMs * 0.004 + p.phase));

        if (particleMood === "FLOATING_BALLOONS") {
          // Draw glossy balloon + delicate string
          ctx.beginPath();
          ctx.moveTo(0, p.size * 0.9);
          ctx.quadraticCurveTo(4, p.size * 1.5, -2, p.size * 2.2);
          ctx.strokeStyle = "rgba(255,255,255,0.45)";
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.72, p.size * 0.92, 0, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();

          ctx.beginPath();
          ctx.ellipse(-p.size * 0.22, -p.size * 0.3, p.size * 0.16, p.size * 0.28, -0.4, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(255,255,255,0.5)";
          ctx.fill();
        } else if (particleMood === "GOLD_CONFETTI") {
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
        } else if (particleMood === "ROSE_PETALS") {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.75, p.size * 0.42, 0, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.shadowBlur = 12;
          ctx.shadowColor = p.color;
          ctx.fill();
        }
        ctx.restore();
      }

      // 6. Typography & Dual Choreography Modes (2-Slide Pearl-Gold Storyboard vs. Classic Full Stage)
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const isAr = locale === "ar";
      const fontFamily = isAr ? "'Cairo', 'Segoe UI', sans-serif" : "'Georgia', 'Segoe UI', serif";

      const isTall = aspect === "9:16";
      const isSquare = aspect === "1:1";

      if (reelStyle === "storyboard") {
        // Frosted Velvet-Glass Inner Overlay Card with Double Gold Edges & Pearl Ornaments (Velours-inspired)
        const cardX = isTall ? 42 : isSquare ? 52 : 76;
        const cardY = isTall ? 84 : isSquare ? 52 : 44;
        const cardW = width - cardX * 2;
        const cardH = height - cardY * 2;

        ctx.save();
        ctx.fillStyle = "rgba(14, 11, 9, 0.64)";
        ctx.beginPath();
        ctx.roundRect(cardX, cardY, cardW, cardH, 26);
        ctx.fill();

        // Double metallic gold borders
        ctx.strokeStyle = `${accentColor}CC`;
        ctx.lineWidth = 2;
        ctx.strokeRect(cardX + 8, cardY + 8, cardW - 16, cardH - 16);
        ctx.strokeStyle = `${accentColor}55`;
        ctx.lineWidth = 1;
        ctx.strokeRect(cardX + 14, cardY + 14, cardW - 28, cardH - 28);

        // Glowing Pearl Clusters on Card Midpoints (Top, Bottom, Left, Right)
        const pearlPositions = [
          [width / 2, cardY + 8],
          [width / 2, cardY + cardH - 8],
          [cardX + 8, height / 2],
          [cardX + cardW - 8, height / 2],
        ];
        for (const [px, py] of pearlPositions) {
          if (px === undefined || py === undefined) continue;
          ctx.beginPath();
          ctx.arc(px, py, 6, 0, Math.PI * 2);
          ctx.fillStyle = "#FDF8F2";
          ctx.shadowBlur = 10;
          ctx.shadowColor = accentColor;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(px - 8, py, 3.2, 0, Math.PI * 2);
          ctx.arc(px + 8, py, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = accentColor;
          ctx.fill();
        }
        ctx.shadowBlur = 0;
        ctx.restore();

        // Slide 1 (0.0 -> 0.54): Blessing, Hosts, Title & Diamond Glint
        // Slide 2 (0.48 -> 1.0): Date, Time & Venue Minimalist Icons + Closing Verse
        const s1Alpha =
          t < 0.46
            ? Math.min(1, 0.72 + t * 2.5)
            : Math.max(0, 1 - (t - 0.46) / 0.1);
        const s2Alpha =
          t < 0.48
            ? 0
            : Math.min(1, (t - 0.48) / 0.14);

        if (s1Alpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = s1Alpha;

          ctx.fillStyle = accentColor;
          ctx.font = `700 ${aspect === "9:16" ? 17 : 14}px ${fontFamily}`;
          ctx.fillText(
            subtitle || (isAr ? "بارك الله لهما وجمع بينهما في خير" : "Cordial Celebration Invitation"),
            width / 2,
            aspect === "9:16" ? cardY + 78 : cardY + 46
          );

          if (hostsText) {
            ctx.fillStyle = "#E7DFD7";
            ctx.font = `600 ${aspect === "9:16" ? 18 : 14}px ${fontFamily}`;
            ctx.fillText(hostsText, width / 2, aspect === "9:16" ? cardY + 145 : cardY + 86);
          }

          // Hero Couple / Honoree Names
          ctx.fillStyle = "#FFFFFF";
          ctx.shadowBlur = 22;
          ctx.shadowColor = `${accentColor}88`;
          ctx.font = `800 ${aspect === "9:16" ? 40 : 32}px ${fontFamily}`;
          const s1TitleLines = wrapCanvasText(ctx, title || "دعوة فاخرة", cardW - 60);
          const s1TitleY = aspect === "9:16" ? height * 0.46 : height * 0.46;
          s1TitleLines.forEach((line, idx) => {
            ctx.fillText(line, width / 2, s1TitleY + idx * (aspect === "9:16" ? 50 : 40));
          });
          ctx.shadowBlur = 0;

          // Sparkling Animated Diamond Crest centered below Names
          const gemY = aspect === "9:16" ? height * 0.65 : height * 0.68;
          const gemPulse = 0.88 + 0.16 * Math.sin(elapsedMs * 0.008);
          ctx.save();
          ctx.translate(width / 2, gemY);
          ctx.scale(gemPulse, gemPulse);
          ctx.strokeStyle = "#FDE68A";
          ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, -22);
          ctx.lineTo(18, -4);
          ctx.lineTo(0, 22);
          ctx.lineTo(-18, -4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Sparkle glint cross
          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-26, -12);
          ctx.lineTo(26, -12);
          ctx.stroke();
          ctx.restore();

          ctx.fillStyle = `${accentColor}DD`;
          ctx.font = `700 ${aspect === "9:16" ? 15 : 13}px ${fontFamily}`;
          ctx.fillText("INVAILIX  ·  شَرَّفنا", width / 2, cardY + cardH - (aspect === "9:16" ? 56 : 34));
          ctx.restore();
        }

        if (s2Alpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = s2Alpha;

          ctx.fillStyle = accentColor;
          ctx.font = `700 ${aspect === "9:16" ? 19 : 15}px ${fontFamily}`;
          ctx.fillText(
            isAr ? "وذلك بمشيئة الله تعالى" : "Save The Special Moment",
            width / 2,
            aspect === "9:16" ? cardY + 90 : cardY + 52
          );

          // Date & Venue Line Art Icon Medallion Row
          const rowY = aspect === "9:16" ? height * 0.37 : height * 0.38;
          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = 2;
          // Minimalist Calendar Vector Icon left-ish
          ctx.strokeRect(width / 2 - 18, rowY - 36, 36, 32);
          ctx.beginPath();
          ctx.moveTo(width / 2 - 18, rowY - 26);
          ctx.lineTo(width / 2 + 18, rowY - 26);
          ctx.stroke();

          ctx.fillStyle = "#FFFFFF";
          ctx.font = `800 ${aspect === "9:16" ? 23 : 18}px ${fontFamily}`;
          ctx.fillText(dateStr || "الجمعة ٢٥ ديسمبر · ٨:٠٠ م", width / 2, rowY + 18);

          // Venue Pin + Location
          ctx.fillStyle = accentColor;
          ctx.font = `700 ${aspect === "9:16" ? 21 : 17}px ${fontFamily}`;
          ctx.fillText(`📍 ${venue || "قاعة الفخامة الكبرى"}`, width / 2, aspect === "9:16" ? rowY + 74 : rowY + 54);

          if (verse) {
            ctx.fillStyle = "#E7DFD7";
            ctx.font = `500 ${aspect === "9:16" ? 19 : 15}px ${fontFamily}`;
            const s2VerseLines = wrapCanvasText(ctx, verse, cardW - 64);
            const vStart = aspect === "9:16" ? height * 0.58 : height * 0.62;
            s2VerseLines.forEach((line, idx) => {
              ctx.fillText(line, width / 2, vStart + idx * 30);
            });
          }

          ctx.fillStyle = accentColor;
          ctx.font = `700 ${aspect === "9:16" ? 16 : 13}px ${fontFamily}`;
          ctx.fillText(
            isAr ? "وبحضوركم يتم لنا الفرح والسرور  •  INVAILIX" : "We Look Forward to Welcoming You  •  INVAILIX",
            width / 2,
            cardY + cardH - (aspect === "9:16" ? 56 : 34)
          );
          ctx.restore();
        }
      } else {
        // Classic Single-Frame Stage Rendering
        const topFade = Math.min(1, t * 4);
        ctx.globalAlpha = topFade;
        ctx.fillStyle = accentColor;
        ctx.font = `700 ${aspect === "9:16" ? 16 : 14}px ${fontFamily}`;
        ctx.fillText("INVAILIX  ·  شَرَّفنا", width / 2, aspect === "9:16" ? 95 : 58);

        ctx.strokeStyle = `${accentColor}99`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(width / 2 - 70, aspect === "9:16" ? 120 : 78);
        ctx.lineTo(width / 2 + 70, aspect === "9:16" ? 120 : 78);
        ctx.stroke();

        const crestY = aspect === "9:16" ? 215 : 132;
        const crestScale = 0.88 + 0.12 * Math.sin(t * Math.PI * 2);
        ctx.save();
        ctx.translate(width / 2, crestY);
        ctx.scale(crestScale, crestScale);
        ctx.beginPath();
        ctx.arc(0, 0, aspect === "9:16" ? 42 : 30, 0, Math.PI * 2);
        ctx.fillStyle = `${accentColor}22`;
        ctx.fill();
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `800 ${aspect === "9:16" ? 24 : 18}px serif`;
        ctx.fillText("✦", 0, 2);
        ctx.restore();

        const titleReveal = Math.min(1, 0.78 + t * 2.2);
        const slideOffset = Math.max(0, 1 - t * 4) * 14;
        ctx.globalAlpha = titleReveal;

        if (subtitle) {
          ctx.fillStyle = accentColor;
          ctx.font = `600 ${aspect === "9:16" ? 18 : 15}px ${fontFamily}`;
          ctx.fillText(subtitle, width / 2, (aspect === "9:16" ? 300 : 190) + slideOffset);
        }

        ctx.fillStyle = "#FFFFFF";
        ctx.shadowBlur = 18;
        ctx.shadowColor = `${accentColor}66`;
        ctx.font = `800 ${aspect === "9:16" ? 38 : 30}px ${fontFamily}`;
        const titleLines = wrapCanvasText(ctx, title || "دعوة فاخرة", width - 90);
        const baseTitleY = aspect === "9:16" ? 360 : 230;
        titleLines.forEach((line, idx) => {
          ctx.fillText(line, width / 2, baseTitleY + idx * (aspect === "9:16" ? 48 : 38) + slideOffset);
        });
        ctx.shadowBlur = 0;

        const verseReveal = Math.min(1, Math.max(0, (t - 0.25) * 3.2));
        ctx.globalAlpha = verseReveal;
        if (verse) {
          ctx.fillStyle = "#E7DFD7";
          ctx.font = `500 ${isTall ? 20 : isSquare ? 18 : 16}px ${fontFamily}`;
          const verseLines = wrapCanvasText(ctx, verse, width - 100);
          const verseStartY = isTall ? 500 : isSquare ? 415 : 295;
          verseLines.forEach((line, idx) => {
            ctx.fillText(line, width / 2, verseStartY + idx * 30);
          });
        }

        if (hostsText) {
          ctx.fillStyle = `${accentColor}DD`;
          ctx.font = `600 ${isTall ? 17 : isSquare ? 16 : 14}px ${fontFamily}`;
          ctx.fillText(hostsText, width / 2, isTall ? 640 : isSquare ? 520 : 352);
        }

        const detailsReveal = Math.min(1, Math.max(0, (t - 0.42) * 3));
        ctx.globalAlpha = detailsReveal;
        const boxW = width - 96;
        const boxH = isTall ? 120 : isSquare ? 104 : 64;
        const boxX = 48;
        const boxY = isTall ? 700 : isSquare ? 570 : 374;

        ctx.fillStyle = "rgba(255,255,255,0.06)";
        ctx.strokeStyle = `${accentColor}77`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(boxX, boxY, boxW, boxH, 18);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#FFFFFF";
        ctx.font = `700 ${isTall ? 19 : isSquare ? 17 : 15}px ${fontFamily}`;
        if (isTall || isSquare) {
          ctx.fillText(dateStr || "الجمعة ٢٥ ديسمبر · ٨:٠٠ م", width / 2, boxY + (isTall ? 42 : 36));
          ctx.fillStyle = accentColor;
          ctx.font = `600 ${isTall ? 17 : 15}px ${fontFamily}`;
          ctx.fillText(venue || "قاعة الفخامة الكبرى", width / 2, boxY + (isTall ? 82 : 70));
        } else {
          const combined = [dateStr, venue].filter(Boolean).join("   •   ");
          ctx.fillText(combined || "INVAILIX Bespoke Celebration", width / 2, boxY + boxH / 2);
        }
      }

      ctx.restore();
    },
    [accentColor, aspect, backgroundColor, dateStr, height, hostsText, locale, particleMood, reelStyle, secondaryColor, subtitle, title, venue, width]
  );

  // Continuous playback loop
  useEffect(() => {
    if (!isPlaying && !isRecording) {
      drawFrame(Date.now() - startTimeRef.current);
      return;
    }

    let running = true;
    const render = () => {
      if (!running) return;
      drawFrame(Date.now() - startTimeRef.current);
      rafRef.current = requestAnimationFrame(render);
    };
    rafRef.current = requestAnimationFrame(render);

    return () => {
      running = false;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [drawFrame, isPlaying, isRecording]);

  const handleGenerateAndDownload = async () => {
    const canvas = canvasRef.current;
    if (!canvas || isRecording) return;

    setRecordNotice(null);

    const hasCaptureStream = typeof (canvas as unknown as { captureStream?: (fps?: number) => MediaStream }).captureStream === "function";
    const hasMediaRecorder = typeof window !== "undefined" && typeof window.MediaRecorder !== "undefined";

    if (!hasCaptureStream || !hasMediaRecorder) {
      const posterUrl = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = posterUrl;
      a.download = `INVAILIX-Invitation-${Date.now()}.png`;
      a.click();
      setRecordNotice(
        locale === "ar"
          ? "تم حفظ لقطة دعوة فائقة الجودة (المتصفح الحالي لا يدعم تصدير WebM المباشر)."
          : "Saved HD invitation poster (direct WebM export unavailable in this engine)."
      );
      return;
    }

    let audioBundle: { stream: MediaStream | null; stop: () => void } = { stream: null, stop: () => {} };

    try {
      setIsRecording(true);
      setIsPlaying(true);
      setRecordProgress(0);
      startTimeRef.current = Date.now();

      const canvasStream = (canvas as unknown as { captureStream: (fps?: number) => MediaStream }).captureStream(30);
      audioBundle = includeAudio ? createFestiveAudioTrack() : { stream: null, stop: () => {} };

      const combinedTracks = [
        ...canvasStream.getVideoTracks(),
        ...(audioBundle.stream ? audioBundle.stream.getAudioTracks() : []),
      ];
      const stream = new MediaStream(combinedTracks);

      const mimeTypes = audioBundle.stream
        ? ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"]
        : ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
      const supportedMime = mimeTypes.find((m) => MediaRecorder.isTypeSupported(m)) || "";

      const recorder = new MediaRecorder(stream, supportedMime ? { mimeType: supportedMime } : undefined);
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = () => {
        audioBundle.stop();
        const blob = new Blob(chunks, { type: supportedMime || "video/webm" });
        recordedBlobRef.current = blob;
        const url = URL.createObjectURL(blob);
        setRecordedUrl(url);
        setIsRecording(false);
        setRecordProgress(100);
        onVideoReady?.(url);

        const a = document.createElement("a");
        a.href = url;
        a.download = `INVAILIX-Reel-${Date.now()}.webm`;
        document.body.appendChild(a);
        a.click();
        a.remove();

        setRecordNotice(
          locale === "ar"
            ? includeAudio
              ? "تم توليد فيديو الدعوة بالصوت والأنيميشن وتنزيله جاهزاً للواتساب وستوري!"
              : "تم توليد فيديو الدعوة المتحرك بنجاح وتنزيله جاهزاً للمشاركة عبر واتساب وستوري!"
            : "Animated invitation video generated & downloaded ready for WhatsApp & Stories!"
        );
      };

      recorder.start(250);

      const totalMs = 6000;
      const startAt = Date.now();
      const timer = setInterval(() => {
        const pct = Math.min(98, Math.round(((Date.now() - startAt) / totalMs) * 100));
        setRecordProgress(pct);
      }, 150);

      setTimeout(() => {
        clearInterval(timer);
        if (recorder.state !== "inactive") {
          recorder.stop();
        }
      }, totalMs);
    } catch {
      audioBundle.stop();
      setIsRecording(false);
      setRecordNotice(
        locale === "ar"
          ? "تعذر تسجيل الفيديو من المتصفح حالياً، يمكنك الاستمتاع بالمعاينة التفاعلية المباشرة."
          : "Could not encode video in this browser right now; enjoy the live interactive canvas."
      );
    }
  };

  const handleDownloadPosterPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawFrame(Date.now() - startTimeRef.current);
    const pngUrl = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = pngUrl;
    a.download = `INVAILIX-Card-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setRecordNotice(
      locale === "ar"
        ? "تم حفظ بطاقة الدعوة كصورة عالية الدقة PNG بنجاح!"
        : "High-resolution PNG invitation card saved!"
    );
  };

  const handleShareInvite = async () => {
    const shareTitle = title || "دعوة مناسبة عبر إنفايليكس";
    const shareText = [shareTitle, subtitle, dateStr, venue].filter(Boolean).join(" — ");

    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        if (recordedBlobRef.current && typeof File !== "undefined") {
          const videoFile = new File([recordedBlobRef.current], "invailix-invitation.webm", {
            type: recordedBlobRef.current.type || "video/webm",
          });
          if (typeof navigator.canShare === "function" && navigator.canShare({ files: [videoFile] })) {
            await navigator.share({ title: shareTitle, text: shareText, files: [videoFile] });
            return;
          }
        }
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: typeof window !== "undefined" ? window.location.href : undefined,
        });
        return;
      }
    } catch {
      // User dismissed or unsupported file share; fall back cleanly to WhatsApp URL
    }

    if (typeof window !== "undefined") {
      const waText = `${shareText}\n${window.location.href}`;
      window.open(`https://wa.me/?text=${encodeURIComponent(waText)}`, "_blank", "noopener,noreferrer");
    }
  };

  const cycleAspect = () => {
    setAspect((prev) => (prev === "9:16" ? "1:1" : prev === "1:1" ? "16:9" : "9:16"));
  };

  return (
    <div className="w-full rounded-2xl border border-[#BC9368]/35 bg-[#121110]/95 p-4 sm:p-5 shadow-2xl space-y-4">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#BC9368]/15 border border-[#BC9368]/40 flex items-center justify-center text-[#D5B490]">
            <Film className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#F5EFEA]">
              {locale === "ar" ? "مولّد فيديو الدعوة المتحرك (Live Video Reel)" : "Live Animated Invitation Video Generator"}
            </h4>
            <p className="text-[11px] text-[#D4D0CD]/75">
              {locale === "ar"
                ? "فيديو قصصي متحرك مع موسيقى احتفالية وجزيئات AI جاهز للواتساب والإنستغرام"
                : "Instant motion reel with ambient chimes & occasion FX for WhatsApp & Social"}
            </p>
          </div>
        </div>

        {/* Style + Aspect + Audio + Play/Pause */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setReelStyle(reelStyle === "storyboard" ? "classic" : "storyboard")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#BC9368]/45 bg-[#1B1B1B] text-[11px] font-semibold text-[#E4D3C4] hover:border-[#BC9368] transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#BC9368]" />
            <span>
              {reelStyle === "storyboard"
                ? locale === "ar"
                  ? "مشهدان · إطار اللؤلؤ"
                  : "2-Slide Pearl"
                : locale === "ar"
                ? "مشهد موحّد"
                : "Classic Slide"}
            </span>
          </button>

          <button
            type="button"
            onClick={cycleAspect}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#5A5759]/50 bg-[#1B1B1B] text-[11px] font-semibold text-[#E5E0DB] hover:border-[#BC9368] transition cursor-pointer"
          >
            {aspect === "9:16" ? (
              <Smartphone className="w-3.5 h-3.5 text-[#BC9368]" />
            ) : aspect === "1:1" ? (
              <Square className="w-3.5 h-3.5 text-[#BC9368]" />
            ) : (
              <Monitor className="w-3.5 h-3.5 text-[#BC9368]" />
            )}
            <span>
              {aspect === "9:16" ? "9:16 Reels" : aspect === "1:1" ? "1:1 Square" : "16:9 Wide"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIncludeAudio((a) => !a)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
              includeAudio
                ? "border-[#BC9368]/60 bg-[#BC9368]/15 text-[#F4E8DB]"
                : "border-[#5A5759]/40 bg-[#1B1B1B] text-[#A9A4A6]"
            }`}
            title={locale === "ar" ? "تضمين موسيقى احتفالية عند التصدير" : "Include ambient chimes on export"}
          >
            {includeAudio ? <Volume2 className="w-3.5 h-3.5 text-[#BC9368]" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{includeAudio ? (locale === "ar" ? "موسيقى مفعّلة" : "Music On") : (locale === "ar" ? "صامت" : "Muted")}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#BC9368]/40 bg-[#1B1B1B] text-[11px] font-semibold text-[#D5B490] hover:bg-[#BC9368]/15 transition cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? (locale === "ar" ? "إيقاف" : "Pause") : (locale === "ar" ? "تشغيل" : "Play")}</span>
          </button>
        </div>
      </div>

      {/* Live Canvas Stage */}
      <div className="relative flex flex-col items-center justify-center rounded-2xl bg-[#070606] border border-white/10 p-3 overflow-hidden">
        <div
          className={`relative rounded-xl overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.85)] border border-[#BC9368]/30 ${
            aspect === "9:16"
              ? compact
                ? "w-full max-w-[230px] aspect-[9/16]"
                : "w-full max-w-[290px] aspect-[9/16]"
              : aspect === "1:1"
              ? compact
                ? "w-full max-w-[280px] aspect-square"
                : "w-full max-w-[360px] aspect-square"
              : "w-full max-w-[540px] aspect-[16/9]"
          }`}
        >
          <canvas
            ref={canvasRef}
            width={width}
            height={height}
            className="w-full h-full block object-contain"
          />

          {/* Subtle progress bar */}
          <div className="absolute bottom-0 inset-x-0 h-1 bg-black/50">
            <div
              className="h-full bg-gradient-to-r from-[#BC9368] via-[#FDE68A] to-[#BC9368] transition-all duration-100"
              style={{ width: `${Math.round(progressRatio * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Action Row: Export Video + Export PNG Card + Share WhatsApp */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <button
            type="button"
            onClick={handleGenerateAndDownload}
            disabled={isRecording}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#BC9368] via-[#D5B490] to-[#977351] text-[#0C0A0A] text-xs sm:text-sm font-bold shadow-[0_6px_25px_rgba(188,147,104,0.35)] hover:brightness-105 disabled:opacity-60 transition cursor-pointer"
          >
            {isRecording ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>
                  {locale === "ar"
                    ? `جارٍ توليد وتصدير الفيديو... ${recordProgress}%`
                    : `Rendering HD Video... ${recordProgress}%`}
                </span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>
                  {locale === "ar"
                    ? "توليد وتحميل الفيديو (WebM)"
                    : "Export Animated Video (WebM)"}
                </span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadPosterPng}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-[#BC9368]/45 bg-[#1B1B1B] text-[#E4D3C4] hover:border-[#BC9368] hover:text-white text-xs font-bold transition cursor-pointer"
          >
            <ImageDown className="w-4 h-4 text-[#BC9368]" />
            <span>{locale === "ar" ? "حفظ صورة PNG" : "Save PNG Card"}</span>
          </button>

          <button
            type="button"
            onClick={handleShareInvite}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-emerald-500/40 bg-emerald-950/30 text-emerald-300 hover:bg-emerald-900/40 hover:text-white text-xs font-bold transition cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>{locale === "ar" ? "مشاركة واتساب" : "Share WhatsApp"}</span>
          </button>
        </div>

        <div className="text-[11px] text-[#D4D0CD]/75 flex items-center gap-1.5 justify-center">
          <Maximize2 className="w-3.5 h-3.5 text-[#BC9368]" />
          <span>{locale === "ar" ? "يعمل فوراً من المتصفح بجودة 30fps مع دعم المقاسات المتعددة" : "Instant 30fps multi-aspect rendering"}</span>
        </div>
      </div>

      {recordNotice && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-2.5 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{recordNotice}</span>
        </div>
      )}

      {recordedUrl && (
        <div className="rounded-xl border border-[#BC9368]/30 bg-black/50 p-3 space-y-2">
          <div className="text-xs font-bold text-[#D5B490]">
            {locale === "ar" ? "الفيديو المُصدّر جاهز للمعاينة والمشاركة:" : "Exported Video Preview:"}
          </div>
          <video
            src={recordedUrl}
            controls
            loop
            className="w-full max-h-[240px] rounded-lg bg-black"
          />
        </div>
      )}
    </div>
  );
}
