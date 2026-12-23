"use client";

import React, { useEffect, useRef, useState } from "react";
import { Film, Pause, Play, Sparkles } from "lucide-react";

export interface LivingCinemaHeroFrameProps {
  videoUrl?: string | null;
  posterUrl: string;
  alt: string;
  accentColor?: string;
  paperMode?: "ivory" | "dark";
  sceneLabelAr?: string;
  sceneLabelEn?: string;
  locale?: "ar" | "en";
  compact?: boolean;
  /** Calm luxury mode: static soft artwork with no blinking dots, shimmer sweep, or busy shapes. */
  calmMode?: boolean;
}

const ARCH_GLINT_NODES = [
  { id: 1, topPct: 14, leftPct: 24, size: 4, delayS: 0.2 },
  { id: 2, topPct: 22, leftPct: 74, size: 5, delayS: 1.1 },
  { id: 3, topPct: 38, leftPct: 16, size: 3, delayS: 1.9 },
  { id: 4, topPct: 42, leftPct: 82, size: 4, delayS: 0.7 },
  { id: 5, topPct: 68, leftPct: 21, size: 3, delayS: 1.5 },
  { id: 6, topPct: 72, leftPct: 78, size: 4, delayS: 2.3 },
] as const;

export function LivingCinemaHeroFrame({
  videoUrl,
  posterUrl,
  alt,
  accentColor = "#BC9368",
  paperMode = "ivory",
  sceneLabelAr,
  sceneLabelEn,
  locale = "ar",
  compact = false,
  calmMode = false,
}: LivingCinemaHeroFrameProps) {
  const isAr = locale === "ar";
  const isIvory = paperMode === "ivory";
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    setVideoReady(false);
    const vid = videoRef.current;
    if (!vid || !videoUrl) return;
    vid.load();
    const attempt = vid.play();
    if (attempt && typeof attempt.catch === "function") {
      attempt.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  }, [videoUrl]);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      void vid.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const label = isAr ? sceneLabelAr : sceneLabelEn;

  return (
    <div
      className={`relative mx-auto overflow-hidden border-2 shadow-[0_24px_65px_rgba(0,0,0,0.28)] select-none ${
        compact
          ? "w-full h-64 rounded-t-[140px] rounded-b-3xl"
          : "w-full max-w-[400px] sm:max-w-[430px] aspect-[3/4] rounded-t-[200px] rounded-b-[28px]"
      }`}
      style={{
        borderColor: `${accentColor}AA`,
        backgroundColor: isIvory ? "#EFE6D7" : "#12100E",
      }}
      data-testid="living-cinema-hero-frame"
    >
      {/* Inner sculpted matte gold hairline arch */}
      <div
        className={`pointer-events-none absolute inset-2 z-20 border ${
          compact ? "rounded-t-[132px] rounded-b-[20px]" : "rounded-t-[192px] rounded-b-[22px]"
        }`}
        style={{ borderColor: `${accentColor}55` }}
        aria-hidden="true"
      />

      {/* Base Ken-Burns continuous optical layer (always smooth, instant under poster) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={posterUrl}
        alt={alt}
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
          calmMode ? "" : "invailix-hero-kenburns"
        } ${videoUrl && videoReady ? "opacity-0" : "opacity-100"}`}
      />

      {/* Real Looping H.264 MP4 Film Layer */}
      {videoUrl && (
        <video
          ref={videoRef}
          key={videoUrl}
          src={videoUrl}
          poster={posterUrl}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          onCanPlay={() => setVideoReady(true)}
          onPlaying={() => {
            setVideoReady(true);
            setIsPlaying(true);
          }}
          className="absolute inset-0 w-full h-full object-cover"
          data-testid="hero-loop-video"
        />
      )}

      {/* Volumetric Diagonal Light Sweep & Luminous Crown Gradient (hidden in calm mode) */}
      {!calmMode && (
        <div
          className="pointer-events-none absolute inset-0 z-10 invailix-arch-shimmer"
          style={{
            background:
              "linear-gradient(125deg, transparent 28%, rgba(255,246,225,0.16) 50%, transparent 72%)",
          }}
          aria-hidden="true"
        />
      )}

      {/* Soft Arch Vignette Blending (subtle so full-color film & calligraphy shine clearly) */}
      <div
        className={`pointer-events-none absolute inset-0 z-10 bg-gradient-to-t ${
          isIvory
            ? "from-[#FAF6EE]/40 via-transparent to-transparent"
            : "from-[#0C0A0A]/40 via-transparent to-transparent"
        }`}
        aria-hidden="true"
      />

      {/* Deterministic Twinkling Candlelight & Spark Nodes (hidden in calm mode) */}
      {!calmMode &&
        ARCH_GLINT_NODES.map((node) => (
          <span
            key={node.id}
            aria-hidden="true"
            className="invailix-arch-spark pointer-events-none absolute rounded-full z-20"
            style={{
              top: `${node.topPct}%`,
              left: `${node.leftPct}%`,
              width: `${node.size}px`,
              height: `${node.size}px`,
              backgroundColor: "#FDE68A",
              boxShadow: `0 0 10px ${accentColor}`,
              animationDelay: `${node.delayS}s`,
            }}
          />
        ))}

      {/* Subtle Bottom Film / Scene Pill */}
      <div className="absolute bottom-2.5 inset-x-4 z-30 flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold backdrop-blur-md border shadow-sm ${
            isIvory
              ? "bg-[#FAF6EE]/88 border-[#D8C7AE] text-[#5C4630]"
              : "bg-[#12100E]/82 border-[#BC9368]/45 text-[#EAD8BE]"
          }`}
        >
          {videoUrl ? (
            <Film className="w-3 h-3 text-[#BC9368] shrink-0" />
          ) : (
            <Sparkles className="w-3 h-3 text-[#BC9368] shrink-0" />
          )}
          <span className="line-clamp-1">
            {label || (isAr ? "عرض سينمائي حي" : "Living Cinema Scene")}
          </span>
        </span>

        {videoUrl && (
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? (isAr ? "إيقاف العرض" : "Pause") : (isAr ? "تشغيل العرض" : "Play")}
            className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition cursor-pointer shadow-sm ${
              isIvory
                ? "bg-[#FAF6EE]/90 border-[#D8C7AE] text-[#5C4630] hover:bg-[#BC9368] hover:text-white"
                : "bg-[#12100E]/85 border-[#BC9368]/50 text-[#D5B490] hover:bg-[#BC9368] hover:text-[#0C0A0A]"
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>

      <style jsx>{`
        @keyframes invailixHeroKenBurns {
          0% {
            transform: scale(1) translate3d(0px, 0px, 0);
          }
          50% {
            transform: scale(1.075) translate3d(-4px, -6px, 0);
          }
          100% {
            transform: scale(1) translate3d(0px, 0px, 0);
          }
        }
        @keyframes invailixArchShimmer {
          0%, 100% {
            opacity: 0.25;
            transform: translateX(-18%);
          }
          50% {
            opacity: 0.7;
            transform: translateX(18%);
          }
        }
        @keyframes invailixArchSpark {
          0%, 100% {
            opacity: 0.2;
            transform: scale(0.75);
          }
          50% {
            opacity: 0.95;
            transform: scale(1.3);
          }
        }
        .invailix-hero-kenburns {
          animation: invailixHeroKenBurns 14s ease-in-out infinite;
          will-change: transform;
        }
        .invailix-arch-shimmer {
          animation: invailixArchShimmer 8s ease-in-out infinite;
        }
        .invailix-arch-spark {
          animation: invailixArchSpark 3.8s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .invailix-hero-kenburns,
          .invailix-arch-shimmer,
          .invailix-arch-spark {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
