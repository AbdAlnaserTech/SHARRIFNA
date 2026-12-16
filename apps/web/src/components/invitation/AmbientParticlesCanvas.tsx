"use client";

import React, { useEffect, useRef } from "react";
import type { ParticleMood } from "@sharrifna/shared";

interface AmbientParticlesCanvasProps {
  particleMood?: ParticleMood;
  accentColor?: string;
  density?: number;
  className?: string;
}

interface AmbientParticle {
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

function resolveAmbientPalette(mood: ParticleMood, accentColor: string): string[] {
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

export function AmbientParticlesCanvas({
  particleMood = "GOLD_DUST",
  accentColor = "#BC9368",
  density = 36,
  className = "",
}: AmbientParticlesCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    let width = canvas.offsetWidth || 800;
    let height = canvas.offsetHeight || 420;
    canvas.width = width;
    canvas.height = height;

    const palette = resolveAmbientPalette(particleMood, accentColor);
    const count = particleMood === "FLOATING_BALLOONS" ? Math.min(18, density) : density;

    const particles: AmbientParticle[] = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx:
        particleMood === "ROSE_PETALS" || particleMood === "GOLD_CONFETTI"
          ? (Math.random() - 0.5) * 0.9
          : (Math.random() - 0.5) * 0.45,
      vy:
        particleMood === "ROSE_PETALS" || particleMood === "GOLD_CONFETTI"
          ? 0.45 + Math.random() * 0.85
          : -(0.3 + Math.random() * 0.65),
      size:
        particleMood === "FLOATING_BALLOONS"
          ? 9 + Math.random() * 11
          : particleMood === "ROSE_PETALS" || particleMood === "GOLD_CONFETTI"
          ? 4 + Math.random() * 5
          : 1.8 + Math.random() * 3.2,
      alpha: 0.22 + Math.random() * 0.48,
      color: palette[idx % palette.length] || accentColor,
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.04,
      phase: Math.random() * Math.PI * 2,
    }));

    const drawStep = (elapsedMs: number) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!p) continue;

        if (!prefersReducedMotion) {
          p.x += p.vx + Math.sin(elapsedMs * 0.0016 + p.phase) * 0.25;
          p.y += p.vy;
          p.rotation += p.vRot;

          if (particleMood === "ROSE_PETALS" || particleMood === "GOLD_CONFETTI") {
            if (p.y > height + 20) {
              p.y = -15;
              p.x = Math.random() * width;
            }
          } else if (p.y < -25) {
            p.y = height + 20;
            p.x = Math.random() * width;
          }
          if (p.x < -25) p.x = width + 20;
          if (p.x > width + 25) p.x = -20;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = prefersReducedMotion
          ? p.alpha * 0.6
          : p.alpha * (0.65 + 0.35 * Math.sin(elapsedMs * 0.003 + p.phase));

        if (particleMood === "FLOATING_BALLOONS") {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.72, p.size * 0.92, 0, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
        } else if (particleMood === "GOLD_CONFETTI") {
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
        } else if (particleMood === "ROSE_PETALS") {
          // True organic cupped botanical rose petal with flutter scale
          const flutter = 0.55 + 0.45 * Math.abs(Math.cos(elapsedMs * 0.0022 + p.phase));
          const s = p.size * 1.15;
          ctx.scale(1, flutter);
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.bezierCurveTo(s * 0.9, -s * 0.8, s * 1.1, s * 0.35, 0, s);
          ctx.bezierCurveTo(-s * 1.1, s * 0.35, -s * 0.9, -s * 0.8, 0, -s);
          const grad = ctx.createRadialGradient(-s * 0.2, -s * 0.2, 0, 0, 0, s * 1.2);
          grad.addColorStop(0, "#FFF1F2");
          grad.addColorStop(0.55, p.color);
          grad.addColorStop(1, "#9F1239");
          ctx.fillStyle = grad;
          ctx.shadowBlur = 8;
          ctx.shadowColor = "rgba(251,113,133,0.35)";
          ctx.fill();
        } else {
          // Luminous stardust orb + alternating 4-point diamond flare
          const isStar = Math.round(p.phase * 10) % 3 === 0;
          ctx.fillStyle = p.color;
          ctx.shadowBlur = 12;
          ctx.shadowColor = p.color;
          if (isStar) {
            const r = p.size * 1.65;
            ctx.beginPath();
            ctx.moveTo(0, -r);
            ctx.quadraticCurveTo(0, 0, r, 0);
            ctx.quadraticCurveTo(0, 0, 0, r);
            ctx.quadraticCurveTo(0, 0, -r, 0);
            ctx.quadraticCurveTo(0, 0, 0, -r);
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }
    };

    drawStep(0);
    if (prefersReducedMotion) return;

    let rafId: number | null = null;
    const startAt = Date.now();
    const render = () => {
      drawStep(Date.now() - startAt);
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver((entries) => {
            const entry = entries[0];
            if (!entry) return;
            width = entry.contentRect.width || 800;
            height = entry.contentRect.height || 420;
            canvas.width = width;
            canvas.height = height;
          })
        : null;
    observer?.observe(canvas);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [particleMood, accentColor, density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full ${className}`}
    />
  );
}
