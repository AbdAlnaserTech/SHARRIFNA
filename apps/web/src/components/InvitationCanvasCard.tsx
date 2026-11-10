"use client";

import React, { useRef } from "react";
import {
  InvitationLayerDocument,
  InvitationTextLayer,
  resolveLayerText,
  PersonalizationTokens,
} from "@sharrifna/shared";

export interface InvitationCanvasCardProps {
  document: InvitationLayerDocument;
  tokens?: PersonalizationTokens;
  locale?: "ar" | "en";
  selectedLayerId?: string | null;
  onSelectLayer?: (layerId: string) => void;
  interactive?: boolean;
  className?: string;
}

export function InvitationCanvasCard({
  document,
  tokens,
  locale = "ar",
  selectedLayerId,
  onSelectLayer,
  interactive = false,
  className = "",
}: InvitationCanvasCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { canvas, layers } = document;

  const visibleSortedLayers = [...layers]
    .filter((l) => l.visible)
    .sort((a, b) => a.zIndex - b.zIndex);

  const bgStyle: React.CSSProperties = {
    backgroundColor: canvas.backgroundColor || "#1B1B1B",
    backgroundImage:
      canvas.backgroundType === "IMAGE_URL" && canvas.backgroundImageUrl
        ? `url('${canvas.backgroundImageUrl}')`
        : canvas.backgroundGradient
        ? canvas.backgroundGradient
        : undefined,
    backgroundSize: "cover",
    backgroundPosition: "center",
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full aspect-[800/1130] rounded-2xl overflow-hidden shadow-2xl border border-[#BC9368]/30 select-none ${className}`}
      style={bgStyle}
    >
      {/* Background Dim / Overlay */}
      {canvas.backgroundType === "IMAGE_URL" && canvas.backgroundImageUrl && (
        <div
          className="absolute inset-0 bg-black pointer-events-none"
          style={{ opacity: canvas.overlayOpacity ?? 0.4 }}
        />
      )}

      {/* Decorative Gold Border Frame */}
      <div className="absolute inset-3 border border-[#BC9368]/40 rounded-xl pointer-events-none" />
      <div className="absolute inset-4 border border-[#D5B490]/20 rounded-lg pointer-events-none" />

      {/* Render Text Layers */}
      {visibleSortedLayers.map((layer) => {
        const isSelected = selectedLayerId === layer.id;
        const resolvedText = resolveLayerText(layer.content, tokens, locale);

        // Convert base 800px font-size to responsive container percentage (cqi / container query or fallback)
        // At 800px width, 24px font is 3% of width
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
