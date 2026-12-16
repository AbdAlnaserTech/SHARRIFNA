"use client";

import React, { useEffect, useRef, useState } from "react";

/**
 * SSR-safe reduced-motion preference hook.
 * Starts false to guarantee deterministic server/client first paint,
 * then syncs immediately on mount.
 */
export function usePrefersReducedMotion(): boolean {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const onChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };
    mediaQuery.addEventListener("change", onChange);
    return () => mediaQuery.removeEventListener("change", onChange);
  }, []);

  return reducedMotion;
}

/**
 * Fixed ultra-thin 2px golden progress bar along the top edge reacting smoothly
 * to page scroll progress via GPU-accelerated scaleX.
 */
export const ScrollGoldenProgress: React.FC = () => {
  const [progress, setProgress] = useState(0);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (typeof window === "undefined") return;

    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop || 0;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const next = Math.min(1, Math.max(0, scrollTop / maxScroll));
      setProgress(next);
    };

    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <div
      data-testid="scroll-golden-progress"
      aria-hidden="true"
      className="fixed top-0 inset-x-0 h-[2px] z-[60] pointer-events-none bg-transparent"
    >
      <div
        className={`h-full w-full origin-left rtl:origin-right bg-gradient-to-r from-[#977351] via-[#F2D9B3] to-[#C9A77E] shadow-[0_0_12px_rgba(213,180,144,0.75)] ${
          reducedMotion ? "" : "transition-transform duration-75 ease-out will-change-transform"
        }`}
        style={{
          transform: `scaleX(${progress})`,
        }}
      />
    </div>
  );
};

export interface TiltCard3DProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  spotlightColor?: string;
  metallicSheen?: boolean;
  dataTestId?: string;
  style?: React.CSSProperties;
}

/**
 * Smooth mouse-tracking 3D perspective tilt + traveling diagonal radial
 * spotlight highlight + metallic border sheen on hover (desktop fine pointer).
 */
export const TiltCard3D: React.FC<TiltCard3DProps> = ({
  children,
  className = "",
  maxTilt = 6,
  spotlightColor = "rgba(228, 198, 152, 0.24)",
  metallicSheen = true,
  dataTestId,
  style,
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const [tiltState, setTiltState] = useState({
    rx: 0,
    ry: 0,
    spotX: 50,
    spotY: 50,
    active: false,
  });

  const canTilt = (): boolean => {
    if (reducedMotion || typeof window === "undefined") return false;
    if (typeof window.matchMedia === "function") {
      return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    }
    return window.innerWidth >= 1024;
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!canTilt() || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    const ry = (px - 0.5) * (maxTilt * 2);
    const rx = (0.5 - py) * (maxTilt * 2);

    setTiltState({
      rx,
      ry,
      spotX: px * 100,
      spotY: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTiltState((prev) => ({
      ...prev,
      rx: 0,
      ry: 0,
      active: false,
    }));
  };

  const transformStyle =
    reducedMotion || !tiltState.active
      ? "perspective(950px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)"
      : `perspective(950px) rotateX(${tiltState.rx.toFixed(2)}deg) rotateY(${tiltState.ry.toFixed(
          2
        )}deg) scale3d(1.015, 1.015, 1.015)`;

  return (
    <div
      ref={cardRef}
      data-testid={dataTestId}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative transform-gpu ${
        reducedMotion ? "" : "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
      } ${className}`}
      style={{
        ...style,
        transform: transformStyle,
        transformStyle: "preserve-3d",
      }}
    >
      {children}

      {/* Traveling diagonal radial spotlight highlight */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 z-20"
          style={{
            opacity: tiltState.active ? 1 : 0,
            background: `radial-gradient(280px circle at ${tiltState.spotX.toFixed(1)}% ${tiltState.spotY.toFixed(
              1
            )}%, ${spotlightColor} 0%, rgba(201, 167, 126, 0.08) 42%, transparent 72%)`,
          }}
        />
      )}

      {/* Metallic gold border sheen on hover */}
      {metallicSheen && !reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 z-20"
          style={{
            opacity: tiltState.active ? 1 : 0,
            padding: "1px",
            background: `linear-gradient(135deg, rgba(242,217,179,0.75) 0%, rgba(188,147,104,0.2) 45%, rgba(242,217,179,0.7) 100%)`,
            WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
          }}
        />
      )}
    </div>
  );
};

export interface MotionEntranceProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  yOffset?: number;
  threshold?: number;
  dataTestId?: string;
}

/**
 * Crisp intersection-triggered entrance wrapper with subtle spring cubic-bezier glide.
 * Renders visible immediately when prefers-reduced-motion is active.
 */
export const MotionEntrance: React.FC<MotionEntranceProps> = ({
  children,
  className = "",
  delayMs = 0,
  yOffset = 18,
  threshold = 0.08,
  dataTestId,
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      setIsVisible(true);
      return;
    }
    if (typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold, rootMargin: "0px 0px -30px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, threshold]);

  const revealed = reducedMotion || isVisible;

  return (
    <div
      ref={ref}
      data-testid={dataTestId}
      className={className}
      style={
        reducedMotion
          ? undefined
          : {
              opacity: revealed ? 1 : 0,
              transform: revealed ? "translate3d(0, 0, 0)" : `translate3d(0, ${yOffset}px, 0)`,
              transitionProperty: "opacity, transform",
              transitionDuration: "720ms",
              transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
              transitionDelay: `${delayMs}ms`,
            }
      }
    >
      {children}
    </div>
  );
};

export type CelebrationBurstVariant = "wedding" | "kids" | "eid" | "conference" | "gold";

const BURST_PALETTES: Record<CelebrationBurstVariant, readonly string[]> = {
  wedding: ["#F5E6CC", "#D5B490", "#BC9368", "#FFF9EE", "#E6B8A2"],
  kids: ["#FB7185", "#38BDF8", "#FBBF24", "#34D399", "#F5E6CC"],
  eid: ["#FDE68A", "#34D399", "#F59E0B", "#FEF3C7", "#D5B490"],
  conference: ["#E2E8F0", "#D5B490", "#38BDF8", "#BC9368", "#F8FAFC"],
  gold: ["#FFF3D6", "#F2D9B3", "#D5B490", "#BC9368", "#977351"],
};

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  color: string;
  isRibbon: boolean;
}

/**
 * Lightweight HTML5 Canvas overlay confetti/gold-ember sparkler burst that renders
 * celebratory particles for 2.2 seconds then cleanly removes its canvas.
 */
export function launchLuxuryCelebrationBurst(
  variant: CelebrationBurstVariant = "gold"
): void {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }
  if (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  const canvas = document.createElement("canvas");
  canvas.setAttribute("data-testid", "luxury-celebration-burst-canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.position = "fixed";
  canvas.style.inset = "0";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.pointerEvents = "none";
  canvas.style.zIndex = "9999";

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const width = window.innerWidth || 1280;
  const height = window.innerHeight || 800;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.scale(dpr, dpr);
  document.body.appendChild(canvas);

  const palette = BURST_PALETTES[variant] ?? BURST_PALETTES.gold;
  const particleCount = 68;
  const particles: BurstParticle[] = [];

  // Deterministic LCG seeded from variant index for smooth varied spread
  let seed = (variant.charCodeAt(0) * 9301 + 49297) >>> 0;
  const nextUnit = (): number => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < particleCount; i++) {
    const fromLeft = i % 2 === 0;
    const originX = fromLeft ? width * 0.24 : width * 0.76;
    const originY = height * 0.44;
    const angle = (fromLeft ? -Math.PI * 0.28 : -Math.PI * 0.72) + (nextUnit() - 0.5) * 1.1;
    const speed = 5 + nextUnit() * 10.5;
    particles.push({
      x: originX + (nextUnit() - 0.5) * 40,
      y: originY + (nextUnit() - 0.5) * 28,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2.2,
      size: 3 + nextUnit() * 5,
      rotation: nextUnit() * Math.PI * 2,
      vRot: (nextUnit() - 0.5) * 0.22,
      color: palette[i % palette.length] ?? "#D5B490",
      isRibbon: i % 3 === 0,
    });
  }

  const durationMs = 2200;
  const startTime = performance.now();
  let rafId = 0;

  const cleanup = () => {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (canvas.parentNode) {
      canvas.parentNode.removeChild(canvas);
    }
  };

  const renderFrame = (now: number) => {
    const elapsed = now - startTime;
    if (elapsed >= durationMs) {
      cleanup();
      return;
    }

    const fadeAlpha = elapsed > 1650 ? Math.max(0, 1 - (elapsed - 1650) / 550) : 1;
    ctx.clearRect(0, 0, width, height);
    ctx.globalAlpha = fadeAlpha;

    for (const p of particles) {
      p.vy += 0.24;
      p.vx *= 0.986;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vRot;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;

      if (p.isRibbon) {
        ctx.fillRect(-p.size * 0.85, -p.size * 0.3, p.size * 1.7, p.size * 0.6);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    rafId = window.requestAnimationFrame(renderFrame);
  };

  rafId = window.requestAnimationFrame(renderFrame);
}
