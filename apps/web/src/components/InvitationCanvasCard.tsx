"use client";

import React, { useRef } from "react";
import {
  InvitationLayerDocument,
  resolveLayerText,
  PersonalizationTokens,
  findWeddingThemeOrNull,
  type ThemeMotifKey,
} from "@sharrifna/shared";

export interface InvitationCanvasCardProps {
  document: InvitationLayerDocument;
  tokens?: PersonalizationTokens;
  locale?: "ar" | "en";
  selectedLayerId?: string | null;
  onSelectLayer?: (layerId: string) => void;
  interactive?: boolean;
  className?: string;
  themeSlug?: string | null;
  primaryColor?: string;
  accentColor?: string;
  secondaryColor?: string;
  motifKey?: ThemeMotifKey;
  brandLogoUrl?: string | null;
  brandName?: string | null;
}

function ThemeCornerMotif({
  motifKey,
  primaryColor,
  accentColor,
}: {
  motifKey?: ThemeMotifKey;
  primaryColor: string;
  accentColor: string;
}) {
  if (motifKey === "najdi" || motifKey === "palace") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 800 1130"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
        preserveAspectRatio="none"
      >
        <path
          d="M 48 130 L 48 48 L 130 48 M 752 130 L 752 48 L 670 48 M 48 1000 L 48 1082 L 130 1082 M 752 1000 L 752 1082 L 670 1082"
          fill="none"
          stroke={primaryColor}
          strokeWidth="3"
        />
        <polygon points="400,32 414,48 400,64 386,48" fill={accentColor} opacity="0.7" />
        <polygon points="400,1066 414,1082 400,1098 386,1082" fill={accentColor} opacity="0.7" />
      </svg>
    );
  }

  if (motifKey === "pearl-noir") {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 50% 18%, ${accentColor}24 0%, transparent 56%), radial-gradient(circle at 50% 88%, ${primaryColor}1A 0%, transparent 50%)`,
        }}
      />
    );
  }

  if (motifKey === "saffron" || motifKey === "botanical" || motifKey === "rose" || motifKey === "lilac") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 800 1130"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-40"
        preserveAspectRatio="none"
      >
        <circle cx="56" cy="56" r="18" fill="none" stroke={primaryColor} strokeWidth="2" />
        <circle cx="744" cy="56" r="18" fill="none" stroke={primaryColor} strokeWidth="2" />
        <circle cx="56" cy="1074" r="18" fill="none" stroke={primaryColor} strokeWidth="2" />
        <circle cx="744" cy="1074" r="18" fill="none" stroke={primaryColor} strokeWidth="2" />
        <path
          d="M 140 52 Q 400 26 660 52 M 140 1078 Q 400 1104 660 1078"
          fill="none"
          stroke={accentColor}
          strokeWidth="1.5"
        />
      </svg>
    );
  }

  return null;
}

export function InvitationCanvasCard({
  document,
  tokens,
  locale = "ar",
  selectedLayerId,
  onSelectLayer,
  interactive = false,
  className = "",
  themeSlug,
  primaryColor,
  accentColor,
  secondaryColor,
  motifKey,
  brandLogoUrl,
  brandName,
}: InvitationCanvasCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { canvas, layers } = document;

  const docMeta = (document as unknown as { meta?: Record<string, any> }).meta;
  const resolvedTheme = findWeddingThemeOrNull(themeSlug || docMeta?.themeSlug);
  const framePrimary =
    primaryColor || docMeta?.primaryColor || resolvedTheme?.palette.primary || "#BC9368";
  const frameAccent =
    accentColor || docMeta?.accentColor || resolvedTheme?.palette.accent || "#D5B490";
  const resolvedMotif = (motifKey || docMeta?.motifKey || resolvedTheme?.motifKey) as
    | ThemeMotifKey
    | undefined;
  const resolvedLogoUrl =
    brandLogoUrl || docMeta?.brandLogoUrl || docMeta?.logoUrl || null;
  const resolvedBrandName =
    brandName || docMeta?.brandName || tokens?.hostName || null;

  const visibleSortedLayers = [...layers]
    .filter((l) => l.visible)
    .sort((a, b) => a.zIndex - b.zIndex);

  const bgStyle: React.CSSProperties = {
    containerType: "inline-size",
    backgroundColor: canvas.backgroundColor || resolvedTheme?.palette.background || "#1B1B1B",
    backgroundImage:
      canvas.backgroundType === "IMAGE_URL" && canvas.backgroundImageUrl
        ? `url('${canvas.backgroundImageUrl}')`
        : canvas.backgroundGradient
        ? canvas.backgroundGradient
        : secondaryColor || resolvedTheme?.palette.secondary
        ? `radial-gradient(circle at 50% 15%, ${secondaryColor || resolvedTheme?.palette.secondary}88 0%, transparent 72%)`
        : undefined,
    backgroundSize: "cover",
    backgroundPosition: "center",
    borderColor: `${framePrimary}55`,
  };

  return (
    <div
      ref={containerRef}
      data-testid="invitation-canvas-card"
      data-theme-slug={resolvedTheme?.slug || docMeta?.themeSlug || "custom"}
      className={`relative w-full aspect-[800/1130] rounded-2xl overflow-hidden shadow-2xl border select-none ${className}`}
      style={bgStyle}
    >
      {/* Background Dim / Overlay */}
      {canvas.backgroundType === "IMAGE_URL" && canvas.backgroundImageUrl && (
        <div
          className="absolute inset-0 bg-black pointer-events-none"
          style={{ opacity: canvas.overlayOpacity ?? 0.4 }}
        />
      )}

      {/* Theme-Aware Corner Motif Accent */}
      <ThemeCornerMotif
        motifKey={resolvedMotif}
        primaryColor={framePrimary}
        accentColor={frameAccent}
      />

      {/* Decorative Theme-Synced Foil Border Frames */}
      <div
        className="absolute inset-3 border rounded-xl pointer-events-none"
        style={{ borderColor: `${framePrimary}66` }}
      />
      <div
        className="absolute inset-4 border rounded-lg pointer-events-none"
        style={{ borderColor: `${frameAccent}38` }}
      />

      {/* Brand / Organization Logo Badge in Card Header */}
      {resolvedLogoUrl && (
        <div
          data-testid="canvas-brand-logo-badge"
          className="absolute top-5 left-1/2 -translate-x-1/2 z-20 pointer-events-none flex items-center gap-2 px-2.5 py-1 rounded-full border shadow-lg backdrop-blur-sm max-w-[78%]"
          style={{
            borderColor: `${framePrimary}AA`,
            backgroundColor: "rgba(12, 10, 10, 0.78)",
          }}
        >
          <img
            src={resolvedLogoUrl}
            alt={resolvedBrandName || (locale === "ar" ? "شعار الجهة" : "Brand Logo")}
            className="w-6 h-6 rounded-full object-cover border shrink-0 bg-[#1B1B1B]"
            style={{ borderColor: frameAccent }}
          />
          {resolvedBrandName && (
            <span
              className="text-[10px] font-bold truncate"
              style={{ color: frameAccent }}
            >
              {resolvedBrandName}
            </span>
          )}
        </div>
      )}

      {/* Render Text Layers */}
      {visibleSortedLayers.map((layer) => {
        const isSelected = selectedLayerId === layer.id;
        const resolvedText = resolveLayerText(layer.content, tokens, locale);

        // Convert base 800px font-size to responsive container percentage (cqi)
        const fontSizePercent = (layer.fontSize / 800) * 100;

        return (
          <div
            key={layer.id}
            data-layer-id={layer.id}
            onClick={(e) => {
              if (interactive && onSelectLayer) {
                e.stopPropagation();
                onSelectLayer(layer.id);
              }
            }}
            className={`absolute transition-shadow ${
              interactive ? "cursor-pointer hover:ring-1 hover:ring-[#BC9368]/70" : ""
            } ${isSelected ? "ring-2 ring-[#BC9368] ring-offset-2 ring-offset-black/60 rounded" : ""}`}
            style={{
              left: `${layer.x}%`,
              top: `${layer.y}%`,
              width: `${layer.width}%`,
              transform: "translate(-50%, -50%)",
              zIndex: layer.zIndex,
              fontFamily: `${layer.fontFamily}, sans-serif`,
              fontSize: `clamp(10px, ${fontSizePercent.toFixed(2)}cqi, ${layer.fontSize}px)`,
              fontWeight: layer.fontWeight,
              color: layer.color,
              textAlign: layer.textAlign,
              direction: (layer.direction === "auto" ? undefined : layer.direction) as any,
              unicodeBidi: "isolate",
              lineHeight: layer.lineHeight,
              letterSpacing: `${layer.letterSpacing}px`,
              opacity: layer.opacity ?? 1,
              textShadow: layer.textShadow || "0 1px 4px rgba(0,0,0,0.6)",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {resolvedText}
          </div>
        );
      })}
    </div>
  );
}
