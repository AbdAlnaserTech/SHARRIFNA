import type { ParticleMood } from "@sharrifna/shared";

export type CinemaThemeId =
  | "PRINCESS_PALACE"
  | "HAND_IN_HAND"
  | "ROYAL_FIREWORKS"
  | "GARDEN_ARCH"
  | "CUSTOM_PHOTO";

export type SoundtrackMood = "ROMANTIC_HARP" | "ROYAL_ZAFFA" | "JOYFUL_CHIMES";

export interface ReelParticle {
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

export interface CinemaSceneScript {
  blessingText: string;
  hostsText: string;
  title: string;
  subtitle: string;
  verse: string;
  dateStr: string;
  timeStr: string;
  venue: string;
  closingText: string;
  etiquetteText: string;
}

export interface RenderCinemaFrameParams {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  aspect: "9:16" | "1:1" | "16:9";
  elapsedMs: number;
  loopDurationMs: number;
  reelStyle: "storyboard" | "classic";
  cinemaTheme: CinemaThemeId;
  particleMood: ParticleMood;
  accentColor: string;
  secondaryColor: string;
  backgroundColor: string;
  locale: "ar" | "en";
  script: CinemaSceneScript;
  particles: ReelParticle[];
  backdropImg: HTMLImageElement | null;
}

export const CINEMA_THEME_BACKDROPS: Record<CinemaThemeId, string | null> = {
  PRINCESS_PALACE: "/images/cinema/princess_palace_arch.jpg",
  HAND_IN_HAND: "/images/cinema/hand_in_hand_silk.jpg",
  ROYAL_FIREWORKS: "/images/cinema/royal_gala_fireworks.jpg",
  GARDEN_ARCH: "/hero/luxury_venue_bg.jpg",
  CUSTOM_PHOTO: null,
};

export const CINEMA_THEME_BACKDROPS_WEBP: Record<CinemaThemeId, string | null> = {
  PRINCESS_PALACE: "/images/cinema/princess_palace_arch.webp",
  HAND_IN_HAND: "/images/cinema/hand_in_hand_silk.webp",
  ROYAL_FIREWORKS: "/images/cinema/royal_gala_fireworks.webp",
  GARDEN_ARCH: "/hero/luxury_venue_bg.jpg",
  CUSTOM_PHOTO: null,
};

export function resolveCinemaBackdrop(themeId: CinemaThemeId): string | null {
  return CINEMA_THEME_BACKDROPS_WEBP[themeId] || CINEMA_THEME_BACKDROPS[themeId] || null;
}

export function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const paragraphs = text.trim().split(/\r?\n/);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/);
    let current = "";
    for (const word of words) {
      if (!word) continue;
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines.slice(0, maxLines);
}

export function getMoodColors(mood: ParticleMood, accentColor: string): string[] {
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

export function createFestiveAudioTrack(
  mood: SoundtrackMood = "ROMANTIC_HARP",
  durationSec = 14
): {
  stream: MediaStream | null;
  stop: () => void;
} {
  try {
    const AudioCtx =
      typeof window !== "undefined"
        ? window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        : undefined;
    if (!AudioCtx) return { stream: null, stop: () => {} };

    const audioCtx = new AudioCtx();
    const dest = audioCtx.createMediaStreamDestination();
    const masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.1;
    masterGain.connect(dest);

    // Rich chord progressions per soundtrack mood
    const progressions: Record<SoundtrackMood, number[][]> = {
      ROMANTIC_HARP: [
        [220.0, 261.63, 329.63, 392.0, 493.88], // Am9
        [174.61, 220.0, 261.63, 329.63, 440.0], // Fmaj7
        [261.63, 329.63, 392.0, 493.88, 523.25], // Cmaj7
        [196.0, 246.94, 293.66, 392.0, 440.0], // G6
      ],
      ROYAL_ZAFFA: [
        [196.0, 246.94, 293.66, 392.0, 587.33],
        [220.0, 277.18, 329.63, 440.0, 659.25],
        [246.94, 293.66, 369.99, 493.88, 587.33],
        [196.0, 246.94, 293.66, 392.0, 783.99],
      ],
      JOYFUL_CHIMES: [
        [261.63, 329.63, 392.0, 523.25, 659.25],
        [293.66, 369.99, 440.0, 587.33, 739.99],
        [329.63, 415.3, 493.88, 659.25, 783.99],
        [261.63, 392.0, 523.25, 659.25, 783.99],
      ],
    };

    const chords = progressions[mood] || progressions.ROMANTIC_HARP;
    const now = audioCtx.currentTime;
    const barLen = 1.85;
    const numBars = Math.ceil(durationSec / barLen) + 1;

    for (let bar = 0; bar < numBars; bar++) {
      const notes = chords[bar % chords.length] || [];
      const barStart = now + bar * barLen;

      // Warm sustained velvet bass pad on bar root
      if (notes[0]) {
        const padOsc = audioCtx.createOscillator();
        const padGain = audioCtx.createGain();
        padOsc.type = "sine";
        padOsc.frequency.setValueAtTime(notes[0] * 0.5, barStart);
        padGain.gain.setValueAtTime(0.0001, barStart);
        padGain.gain.linearRampToValueAtTime(0.28, barStart + 0.35);
        padGain.gain.exponentialRampToValueAtTime(0.0001, barStart + barLen);
        padOsc.connect(padGain);
        padGain.connect(masterGain);
        padOsc.start(barStart);
        padOsc.stop(barStart + barLen + 0.05);
      }

      // Delicate ascending harp/chime arpeggio notes
      notes.forEach((freq, idx) => {
        const startAt = barStart + idx * 0.2;
        if (startAt - now > durationSec + 0.5) return;
        const osc = audioCtx.createOscillator();
        const noteGain = audioCtx.createGain();
        osc.type = idx % 2 === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, startAt);

        noteGain.gain.setValueAtTime(0.0001, startAt);
        noteGain.gain.exponentialRampToValueAtTime(0.38, startAt + 0.05);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, startAt + 1.55);

        osc.connect(noteGain);
        noteGain.connect(masterGain);
        osc.start(startAt);
        osc.stop(startAt + 1.6);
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

function drawCalendarGlyph(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.roundRect(x - 10, y - 9, 20, 18, 3);
  ctx.moveTo(x - 10, y - 3);
  ctx.lineTo(x + 10, y - 3);
  ctx.moveTo(x - 5, y - 12);
  ctx.lineTo(x - 5, y - 7);
  ctx.moveTo(x + 5, y - 12);
  ctx.lineTo(x + 5, y - 7);
  ctx.stroke();
  ctx.restore();
}

function drawClockGlyph(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(x, y, 9.5, 0, Math.PI * 2);
  ctx.moveTo(x, y - 5);
  ctx.lineTo(x, y);
  ctx.lineTo(x + 4, y + 2);
  ctx.stroke();
  ctx.restore();
}

function drawPinGlyph(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(x, y - 2, 6.5, Math.PI, 0, false);
  ctx.quadraticCurveTo(x + 6.5, y + 4, x, y + 10);
  ctx.quadraticCurveTo(x - 6.5, y + 4, x - 6.5, y - 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y - 2, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawPearlGoldFrame(
  ctx: CanvasRenderingContext2D,
  cardX: number,
  cardY: number,
  cardW: number,
  cardH: number,
  accentColor: string,
  t: number
) {
  ctx.save();
  // Translucent dark velvet glass backdrop so architectural background glows smoothly behind
  ctx.fillStyle = "rgba(11, 9, 8, 0.66)";
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 26);
  ctx.fill();

  // Animated specular light shimmer sweeping diagonally across frame border
  const shimmerPos = ((t * 1.4) % 1.4) - 0.2;
  const frameGrad = ctx.createLinearGradient(
    cardX,
    cardY + cardH * shimmerPos,
    cardX + cardW,
    cardY + cardH * (shimmerPos + 0.35)
  );
  frameGrad.addColorStop(0, `${accentColor}88`);
  frameGrad.addColorStop(0.5, "#FFF7E6");
  frameGrad.addColorStop(1, `${accentColor}AA`);

  ctx.strokeStyle = frameGrad;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(cardX + 7, cardY + 7, cardW - 14, cardH - 14, 22);
  ctx.stroke();

  ctx.strokeStyle = `${accentColor}55`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(cardX + 14, cardY + 14, cardW - 28, cardH - 28, 17);
  ctx.stroke();

  // Ornate Pearl Beads at Cardinal & Corner Nodes
  const pearls = [
    [cardX + cardW / 2, cardY + 7],
    [cardX + cardW / 2, cardY + cardH - 7],
    [cardX + 7, cardY + cardH / 2],
    [cardX + cardW - 7, cardY + cardH / 2],
  ];
  for (const [px, py] of pearls) {
    if (px === undefined || py === undefined) continue;
    ctx.beginPath();
    ctx.arc(px, py, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFDF9";
    ctx.shadowBlur = 12;
    ctx.shadowColor = accentColor;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px - 9, py, 2.8, 0, Math.PI * 2);
    ctx.arc(px + 9, py, 2.8, 0, Math.PI * 2);
    ctx.fillStyle = accentColor;
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  ctx.restore();
}

function drawSheerSilkCurtains(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  openProgress: number,
  accentColor: string
) {
  const curtainW = width * 0.56 * Math.max(0.06, 1 - openProgress * 0.92);
  ctx.save();

  // Left draped silk curtain
  const leftGrad = ctx.createLinearGradient(0, 0, curtainW, 0);
  leftGrad.addColorStop(0, "rgba(248, 241, 232, 0.92)");
  leftGrad.addColorStop(0.65, "rgba(229, 214, 194, 0.85)");
  leftGrad.addColorStop(1, "rgba(188, 147, 104, 0.15)");
  ctx.fillStyle = leftGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(curtainW, 0);
  ctx.quadraticCurveTo(curtainW * 0.82, height * 0.45, curtainW * 0.96, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  // Right draped silk curtain
  const rightX = width - curtainW;
  const rightGrad = ctx.createLinearGradient(width, 0, rightX, 0);
  rightGrad.addColorStop(0, "rgba(248, 241, 232, 0.92)");
  rightGrad.addColorStop(0.65, "rgba(229, 214, 194, 0.85)");
  rightGrad.addColorStop(1, "rgba(188, 147, 104, 0.15)");
  ctx.fillStyle = rightGrad;
  ctx.beginPath();
  ctx.moveTo(width, 0);
  ctx.lineTo(rightX, 0);
  ctx.quadraticCurveTo(rightX + curtainW * 0.18, height * 0.45, rightX + curtainW * 0.04, height);
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  // Delicate pearl ribbon tie shimmer while parting
  if (openProgress < 0.78) {
    ctx.strokeStyle = `${accentColor}AA`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(curtainW * 0.94, height * 0.42);
    ctx.lineTo(curtainW * 0.94, height * 0.56);
    ctx.stroke();
  }
  ctx.restore();
}

export function renderCinemaFrame({
  ctx,
  width,
  height,
  aspect,
  elapsedMs,
  loopDurationMs,
  reelStyle,
  cinemaTheme,
  particleMood,
  accentColor,
  secondaryColor,
  backgroundColor,
  locale,
  script,
  particles,
  backdropImg,
}: RenderCinemaFrameParams) {
  const t = (elapsedMs % loopDurationMs) / loopDurationMs; // 0 .. 1
  const isAr = locale === "ar";
  const fontFamily = isAr
    ? "'Amiri', 'Tajawal', 'Cairo', 'Segoe UI', serif"
    : "'Cormorant Garamond', 'Playfair Display', Georgia, serif";
  const sansFont = isAr ? "'Tajawal', 'Segoe UI', sans-serif" : "'Inter', 'Segoe UI', sans-serif";
  const isTall = aspect === "9:16";
  const isSquare = aspect === "1:1";

  // 1. Base rich velvet background
  const bgGrad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.35,
    width * 0.06,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.9
  );
  bgGrad.addColorStop(0, secondaryColor || "#241911");
  bgGrad.addColorStop(0.58, backgroundColor || "#0C0A0A");
  bgGrad.addColorStop(1, "#050404");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. High-Res Architectural / Luxury Cinema Backdrop with Slow Ken Burns Motion + Color Bloom
  if (backdropImg && backdropImg.complete && backdropImg.naturalWidth > 0) {
    ctx.save();
    // Smooth zoom 1.02 -> 1.15 over the cinema timeline
    const kenBurnsZoom = 1.02 + Math.sin(t * Math.PI) * 0.11;
    const panX = Math.sin(t * Math.PI * 2) * 10;
    const coverScale = Math.max(width / backdropImg.width, height / backdropImg.height) * kenBurnsZoom;
    const drawW = backdropImg.width * coverScale;
    const drawH = backdropImg.height * coverScale;

    // Signature B&W-to-Color Bloom effect for HAND_IN_HAND during first 35% of film
    if (cinemaTheme === "HAND_IN_HAND") {
      const grayPct = Math.max(0, 100 - (t / 0.34) * 100);
      ctx.filter = `grayscale(${grayPct.toFixed(0)}%) brightness(${(0.75 + Math.min(0.2, t)).toFixed(2)})`;
    } else {
      ctx.filter = "brightness(0.84)";
    }

    ctx.globalAlpha = Math.min(0.88, 0.55 + Math.min(1, t * 4) * 0.33);
    ctx.drawImage(
      backdropImg,
      (width - drawW) / 2 + panX,
      (height - drawH) / 2,
      drawW,
      drawH
    );
    ctx.filter = "none";
    ctx.restore();

    // Soft atmospheric twilight vignette over the backdrop so glass card reads crisply
    const vig = ctx.createRadialGradient(
      width / 2,
      height / 2,
      width * 0.14,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.72
    );
    vig.addColorStop(0, "rgba(12, 10, 9, 0.25)");
    vig.addColorStop(1, "rgba(6, 5, 4, 0.78)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
  }

  // 3. Soft pulsing ambient aura behind centerpiece
  const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 4);
  const aura = ctx.createRadialGradient(
    width * 0.5,
    height * 0.42,
    8,
    width * 0.5,
    height * 0.42,
    width * (0.36 + pulse * 0.06)
  );
  aura.addColorStop(0, `${accentColor}44`);
  aura.addColorStop(0.6, `${accentColor}11`);
  aura.addColorStop(1, "transparent");
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, width, height);

  // 4. Interactive Cinema Particles (Gold dust, rose petals, confetti, sparks, balloons)
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    if (!p) continue;
    p.x += p.vx + Math.sin(elapsedMs * 0.002 + p.phase) * 0.35;
    p.y += p.vy;
    p.rotation += p.vRot;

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
    } else if (p.y < -20) {
      p.y = height + 20;
      p.x = Math.random() * width;
    }

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.globalAlpha = p.alpha * (0.65 + 0.35 * Math.sin(elapsedMs * 0.004 + p.phase));

    if (particleMood === "FLOATING_BALLOONS") {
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

  // 5. Parting Sheer Silk Tulle Curtains on Opening Act (visible cleanly in HAND_IN_HAND or first 14%)
  if (cinemaTheme === "HAND_IN_HAND" && t < 0.28) {
    drawSheerSilkCurtains(ctx, width, height, Math.min(1, t / 0.24), accentColor);
  } else if (t < 0.14) {
    drawSheerSilkCurtains(ctx, width, height, t / 0.14, accentColor);
  }

  // 6. 3-Act Cinema Storyboard Overlay Card OR Classic Stage
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (reelStyle === "storyboard") {
    // Card appears gently after brief 1.3s architectural opening vista (t >= 0.08)
    const cardReveal = t < 0.06 ? 0.35 + (t / 0.06) * 0.65 : 1;
    const cardX = isTall ? 38 : isSquare ? 48 : 74;
    const cardY = isTall ? 78 : isSquare ? 46 : 42;
    const cardW = width - cardX * 2;
    const cardH = height - cardY * 2;

    ctx.save();
    ctx.globalAlpha = cardReveal;
    drawPearlGoldFrame(ctx, cardX, cardY, cardW, cardH, accentColor, t);

    // ACT 1 + ACT 2 Slate (0.04 -> 0.56): Opening Blessing -> Two Families -> Giant Calligraphy Title + Animated Diamond Ring
    const s1Alpha = t < 0.5 ? Math.min(1, t * 5) : Math.max(0, 1 - (t - 0.5) / 0.09);
    // ACT 3 Slate (0.54 -> 1.0): "وذلك بمشيئة الله تعالى" -> Date/Time/Venue Vector Icons -> Poetic Verse -> Hospitality & Etiquette Pill
    const s2Alpha = t < 0.54 ? 0 : Math.min(1, (t - 0.54) / 0.11);

    if (s1Alpha > 0.02) {
      ctx.save();
      // Staggered line-by-line typography reveal mimicking Velours Princess Reel
      const blessingAlpha = s1Alpha * Math.min(1, Math.max(0, (t - 0.06) * 8));
      const hostsAlpha = s1Alpha * Math.min(1, Math.max(0, (t - 0.13) * 7));
      const titleAlpha = s1Alpha * Math.min(1, Math.max(0, (t - 0.21) * 6));
      const diamondAlpha = s1Alpha * Math.min(1, Math.max(0, (t - 0.3) * 6));

      // Blessing Header
      ctx.globalAlpha = blessingAlpha;
      ctx.fillStyle = "#FDE68A";
      ctx.font = `700 ${isTall ? 18 : 15}px ${fontFamily}`;
      const blessLines = wrapCanvasText(ctx, script.blessingText, cardW - 56, 2);
      blessLines.forEach((line, idx) => {
        ctx.fillText(line, width / 2, (isTall ? cardY + 74 : cardY + 48) + idx * 24);
      });

      // Ornamental hairline rule
      ctx.strokeStyle = `${accentColor}88`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(width / 2 - 58, isTall ? cardY + 112 : cardY + 78);
      ctx.lineTo(width / 2 + 58, isTall ? cardY + 112 : cardY + 78);
      ctx.stroke();

      // Hosts / Parents Declaration
      if (script.hostsText) {
        ctx.globalAlpha = hostsAlpha;
        ctx.fillStyle = "#E7DFD7";
        ctx.font = `600 ${isTall ? 19 : 15}px ${sansFont}`;
        const hostLines = wrapCanvasText(ctx, script.hostsText, cardW - 60, 2);
        const hostY = isTall ? cardY + 174 : cardY + 116;
        hostLines.forEach((line, idx) => {
          ctx.fillText(line, width / 2, hostY + idx * 26);
        });
      }

      // Giant Couple / Honoree Names
      ctx.globalAlpha = titleAlpha;
      ctx.fillStyle = "#FFFFFF";
      ctx.shadowBlur = 24;
      ctx.shadowColor = `${accentColor}AA`;
      ctx.font = `700 ${isTall ? 44 : 34}px ${fontFamily}`;
      const s1TitleLines = wrapCanvasText(ctx, script.title || "دعوة فاخرة", cardW - 54, 3);
      const s1TitleY = isTall ? height * 0.455 : height * 0.48;
      s1TitleLines.forEach((line, idx) => {
        ctx.fillText(line, width / 2, s1TitleY + idx * (isTall ? 54 : 42));
      });
      ctx.shadowBlur = 0;

      // Subtle poetic subline under names
      if (script.subtitle) {
        ctx.fillStyle = accentColor;
        ctx.font = `600 ${isTall ? 16 : 13}px ${sansFont}`;
        ctx.fillText(script.subtitle, width / 2, s1TitleY + s1TitleLines.length * (isTall ? 50 : 38) + 8);
      }

      // Animated Sparkling Faceted Diamond Ring Crest
      ctx.globalAlpha = diamondAlpha;
      const gemY = isTall ? height * 0.695 : height * 0.72;
      const gemPulse = 0.9 + 0.14 * Math.sin(elapsedMs * 0.008);
      ctx.save();
      ctx.translate(width / 2, gemY);
      ctx.scale(gemPulse, gemPulse);
      // Outer ring band
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 8, 13, 0, Math.PI * 2);
      ctx.stroke();
      // Faceted Top Diamond
      ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(12, -7);
      ctx.lineTo(0, 1);
      ctx.lineTo(-12, -7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Rotating Sparkle Cross
      const spRot = elapsedMs * 0.002;
      ctx.rotate(spRot);
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(22, 0);
      ctx.moveTo(0, -22);
      ctx.lineTo(0, 22);
      ctx.stroke();
      ctx.restore();

      ctx.globalAlpha = s1Alpha;
      ctx.fillStyle = `${accentColor}DD`;
      ctx.font = `700 ${isTall ? 14 : 12}px ${sansFont}`;
      ctx.fillText("INVAILIX  CINEMA", width / 2, cardY + cardH - (isTall ? 46 : 30));
      ctx.restore();
    }

    if (s2Alpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = s2Alpha;

      // Top Invocation
      ctx.fillStyle = "#FDE68A";
      ctx.font = `700 ${isTall ? 20 : 16}px ${fontFamily}`;
      ctx.fillText(
        isAr ? "وذلك بمشيئة الله تعالى" : "Save The Cherished Date",
        width / 2,
        isTall ? cardY + 78 : cardY + 46
      );

      // Structured Frosted Detail Rows with Drawn Vector Icons (Calendar, Clock, MapPin)
      const rowStartY = isTall ? height * 0.30 : height * 0.31;
      const rowStep = isTall ? 72 : 52;
      const iconX = isTall ? cardX + cardW - 58 : cardX + cardW - 46;

      // 1) Calendar + Date
      drawCalendarGlyph(ctx, isAr ? iconX : cardX + 54, rowStartY, "#FDE68A");
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `700 ${isTall ? 21 : 17}px ${sansFont}`;
      ctx.fillText(script.dateStr || (isAr ? "الجمعة ٢٥ ديسمبر ٢٠٢٦" : "Friday, Dec 25, 2026"), width / 2, rowStartY);

      // 2) Clock + Time
      drawClockGlyph(ctx, isAr ? iconX : cardX + 54, rowStartY + rowStep, "#FDE68A");
      ctx.fillStyle = "#F5EFEA";
      ctx.font = `700 ${isTall ? 20 : 16}px ${sansFont}`;
      ctx.fillText(script.timeStr || (isAr ? "الساعة ٧:٣٠ مساءً" : "7:30 PM"), width / 2, rowStartY + rowStep);

      // 3) MapPin + Venue
      drawPinGlyph(ctx, isAr ? iconX : cardX + 54, rowStartY + rowStep * 2, "#FDE68A");
      ctx.fillStyle = accentColor;
      ctx.font = `700 ${isTall ? 21 : 17}px ${sansFont}`;
      const venueLines = wrapCanvasText(ctx, script.venue || (isAr ? "قاعة الاحتفالات الكبرى" : "Grand Ballroom"), cardW - 110, 2);
      venueLines.forEach((line, idx) => {
        ctx.fillText(line, width / 2, rowStartY + rowStep * 2 + idx * 26);
      });

      // Poetic Verse / Literary Greeting
      if (script.verse) {
        ctx.fillStyle = "#E7DFD7";
        ctx.font = `500 ${isTall ? 18 : 14}px ${fontFamily}`;
        const verseLines = wrapCanvasText(ctx, script.verse, cardW - 56, 3);
        const vStart = isTall ? height * 0.61 : height * 0.63;
        verseLines.forEach((line, idx) => {
          ctx.fillText(line, width / 2, vStart + idx * (isTall ? 28 : 22));
        });
      }

      // Closing Hospitality Sentiment
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `700 ${isTall ? 18 : 14}px ${fontFamily}`;
      ctx.fillText(
        script.closingText || (isAr ? "وبحضوركم يتم لنا الفرح والسرور" : "With Your Presence, Our Joy Is Complete"),
        width / 2,
        cardY + cardH - (isTall ? 92 : 56)
      );

      // Optional Etiquette Pill (e.g. "جنة الأطفال منازلهم")
      if (script.etiquetteText) {
        const pillW = Math.min(cardW - 50, Math.max(210, script.etiquetteText.length * 8.5));
        const pillY = cardY + cardH - (isTall ? 52 : 30);
        ctx.fillStyle = "rgba(188, 147, 104, 0.16)";
        ctx.strokeStyle = `${accentColor}66`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(width / 2 - pillW / 2, pillY - 15, pillW, 30, 15);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#FDE68A";
        ctx.font = `600 ${isTall ? 12.5 : 11}px ${sansFont}`;
        ctx.fillText(script.etiquetteText, width / 2, pillY + 1);
      }

      ctx.restore();
    }

    ctx.restore();
  } else {
    // Classic Full-Stage Render
    const topFade = Math.min(1, t * 4);
    ctx.globalAlpha = topFade;
    ctx.fillStyle = accentColor;
    ctx.font = `700 ${isTall ? 16 : 14}px ${sansFont}`;
    ctx.fillText("INVAILIX  ·  STUDIO", width / 2, isTall ? 92 : 56);

    ctx.fillStyle = "#FFFFFF";
    ctx.shadowBlur = 18;
    ctx.shadowColor = `${accentColor}66`;
    ctx.font = `800 ${isTall ? 40 : 32}px ${fontFamily}`;
    const titleLines = wrapCanvasText(ctx, script.title || "دعوة فاخرة", width - 86, 3);
    const baseTitleY = isTall ? height * 0.34 : height * 0.38;
    titleLines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, baseTitleY + idx * (isTall ? 50 : 38));
    });
    ctx.shadowBlur = 0;

    if (script.verse) {
      ctx.fillStyle = "#E7DFD7";
      ctx.font = `500 ${isTall ? 20 : 16}px ${fontFamily}`;
      const verseLines = wrapCanvasText(ctx, script.verse, width - 94, 3);
      verseLines.forEach((line, idx) => {
        ctx.fillText(line, width / 2, (isTall ? height * 0.54 : height * 0.58) + idx * 30);
      });
    }

    const boxW = width - 88;
    const boxH = isTall ? 126 : 74;
    const boxX = 44;
    const boxY = isTall ? height * 0.72 : height * 0.74;
    ctx.fillStyle = "rgba(14, 11, 9, 0.72)";
    ctx.strokeStyle = `${accentColor}88`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 ${isTall ? 18 : 15}px ${sansFont}`;
    ctx.fillText([script.dateStr, script.timeStr].filter(Boolean).join(" · "), width / 2, boxY + (isTall ? 42 : 26));
    ctx.fillStyle = accentColor;
    ctx.font = `600 ${isTall ? 17 : 14}px ${sansFont}`;
    ctx.fillText(script.venue || "INVAILIX", width / 2, boxY + (isTall ? 84 : 52));
  }

  ctx.restore();
}
