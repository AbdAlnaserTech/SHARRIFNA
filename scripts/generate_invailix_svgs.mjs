import fs from "node:fs";
import path from "node:path";

const BRAND_DIR = path.resolve("apps/web/public/brand");

// 1. Standalone Emblem SVG (viewBox="0 0 160 174")
const emblemSvg = `<svg viewBox="0 0 160 174" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="invGold1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#E4D3C4"/>
      <stop offset="25%" stop-color="#D5B490"/>
      <stop offset="60%" stop-color="#BC9368"/>
      <stop offset="100%" stop-color="#8A6740"/>
    </linearGradient>
    <linearGradient id="invGoldLight" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFF5E8"/>
      <stop offset="50%" stop-color="#D5B490"/>
      <stop offset="100%" stop-color="#BC9368"/>
    </linearGradient>
    <linearGradient id="invGoldDark" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#BC9368"/>
      <stop offset="100%" stop-color="#5A3F24"/>
    </linearGradient>
    <filter id="invGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="1.5" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>

  <!-- Top Star Accent -->
  <path d="M 80,4 L 82,14 L 92,16 L 82,18 L 80,28 L 78,18 L 68,16 L 78,14 Z" fill="url(#invGoldLight)" filter="url(#invGlow)"/>

  <!-- Outer Shield / Envelope Crest Outline -->
  <path d="M 80,18 L 126,38 C 132,41 136,47 136,54 L 136,110 C 136,118 130,124 122,124 L 38,124 C 30,124 24,118 24,110 L 24,54 C 24,47 28,41 34,38 Z" 
        stroke="url(#invGold1)" stroke-width="4.5" stroke-linejoin="round" fill="#141110"/>

  <!-- Inner Shield Trim -->
  <path d="M 80,26 L 120,43 C 124,45 127,49 127,55 L 127,105 C 127,111 122,116 116,116 L 44,116 C 38,116 33,111 33,105 L 33,55 C 33,49 36,45 40,43 Z" 
        stroke="url(#invGoldDark)" stroke-width="1.5" fill="#1C1816"/>

  <!-- Roman Numeral 'IV' Interlocking Centerpiece -->
  <!-- 'I' Pillar -->
  <path d="M 74,48 L 86,48 L 86,52 L 82,52 L 82,88 L 86,88 L 86,92 L 74,92 L 74,88 L 78,88 L 78,52 L 74,52 Z" fill="url(#invGoldLight)"/>
  
  <!-- 'V' Wings -->
  <!-- Left arm of V passing behind I -->
  <path d="M 52,48 L 64,48 L 78,88 L 72,88 Z" fill="url(#invGold1)"/>
  <!-- Right arm of V -->
  <path d="M 108,48 L 96,48 L 82,88 L 88,88 Z" fill="url(#invGold1)"/>
  <!-- V Serifs -->
  <path d="M 49,48 L 67,48 L 67,51 L 49,51 Z" fill="url(#invGoldLight)"/>
  <path d="M 93,48 L 111,48 L 111,51 L 93,51 Z" fill="url(#invGoldLight)"/>

  <!-- Lower Envelope Flaps Folding Inward -->
  <path d="M 24,78 L 72,112 L 24,112 Z" fill="#221D1A" stroke="url(#invGold1)" stroke-width="2"/>
  <path d="M 136,78 L 88,112 L 136,112 Z" fill="#221D1A" stroke="url(#invGold1)" stroke-width="2"/>

  <!-- Electronic Tech Circuit Traces with Nodes -->
  <!-- Left flap circuits -->
  <path d="M 32,84 L 46,92 L 60,92" stroke="url(#invGoldLight)" stroke-width="1.8" stroke-linecap="round" fill="none"/>
  <circle cx="60" cy="92" r="2.4" fill="url(#invGoldLight)" filter="url(#invGlow)"/>
  <path d="M 36,98 L 48,104 L 56,104" stroke="url(#invGoldLight)" stroke-width="1.8" stroke-linecap="round" fill="none"/>
  <circle cx="56" cy="104" r="2.4" fill="url(#invGoldLight)" filter="url(#invGlow)"/>

  <!-- Right flap circuits -->
  <path d="M 128,84 L 114,92 L 100,92" stroke="url(#invGoldLight)" stroke-width="1.8" stroke-linecap="round" fill="none"/>
  <circle cx="100" cy="92" r="2.4" fill="url(#invGoldLight)" filter="url(#invGlow)"/>
  <path d="M 124,98 L 112,104 L 104,104" stroke="url(#invGoldLight)" stroke-width="1.8" stroke-linecap="round" fill="none"/>
  <circle cx="104" cy="104" r="2.4" fill="url(#invGoldLight)" filter="url(#invGlow)"/>

  <!-- Wax Seal Ribbon Tails -->
  <path d="M 72,122 L 72,148 L 80,140 L 88,148 L 88,122 Z" fill="url(#invGoldDark)" stroke="url(#invGold1)" stroke-width="1.5"/>

  <!-- Circular Wax Seal Base -->
  <circle cx="80" cy="116" r="17" fill="url(#invGold1)" stroke="#5A3F24" stroke-width="1.5"/>
  <circle cx="80" cy="116" r="13.5" fill="#1C1816" stroke="url(#invGoldLight)" stroke-width="1.2"/>

  <!-- Wax Seal Central 4-Point Star -->
  <path d="M 80,107 L 82.5,114 L 89,116 L 82.5,118 L 80,125 L 77.5,118 L 71,116 L 77.5,114 Z" fill="url(#invGoldLight)"/>
</svg>`;

// 2. Standalone Wordmark SVG (viewBox="0 0 520 120")
const wordmarkSvg = `<svg viewBox="0 0 520 120" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="wmGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFF5E8"/>
      <stop offset="30%" stop-color="#D5B490"/>
      <stop offset="70%" stop-color="#BC9368"/>
      <stop offset="100%" stop-color="#9A7045"/>
    </linearGradient>
    <linearGradient id="wmLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#BC9368" stop-opacity="0"/>
      <stop offset="25%" stop-color="#BC9368" stop-opacity="0.8"/>
      <stop offset="50%" stop-color="#FFF5E8"/>
      <stop offset="75%" stop-color="#BC9368" stop-opacity="0.8"/>
      <stop offset="100%" stop-color="#BC9368" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <g fill="url(#wmGold)">
    <!-- 'I' -->
    <path d="M 16,24 L 40,24 L 40,29 L 31,29 L 31,69 L 40,69 L 40,74 L 16,74 L 16,69 L 25,69 L 25,29 L 16,29 Z" />

    <!-- 'N' -->
    <path d="M 52,24 L 72,24 L 72,29 L 65,29 L 65,65 L 102,24 L 112,24 L 112,69 L 120,69 L 120,74 L 100,74 L 100,69 L 106,69 L 106,35 L 68,74 L 52,74 L 52,69 L 59,69 L 59,29 L 52,29 Z" />

    <!-- 'V' -->
    <path d="M 126,24 L 148,24 L 148,29 L 141,29 L 157,69 L 173,29 L 166,29 L 166,24 L 186,24 L 186,29 L 180,29 L 162,74 L 151,74 L 133,29 L 126,29 Z" />

    <!-- 'A' with Star Inset -->
    <path d="M 206,24 L 222,24 L 244,74 L 235,74 L 230,62 L 200,62 L 195,74 L 186,74 Z M 215,31 L 202,57 L 227,57 Z" />
    <!-- Star Inset in A -->
    <path d="M 215,48 L 216.5,52 L 220,53 L 216.5,54 L 215,58 L 213.5,54 L 210,53 L 213.5,52 Z" fill="#FFF5E8" />

    <!-- 'I' -->
    <path d="M 252,24 L 276,24 L 276,29 L 267,29 L 267,69 L 276,69 L 276,74 L 252,74 L 252,69 L 261,69 L 261,29 L 252,29 Z" />

    <!-- 'L' -->
    <path d="M 288,24 L 308,24 L 308,29 L 301,29 L 301,69 L 332,69 L 334,60 L 339,60 L 339,74 L 288,74 L 288,69 L 295,69 L 295,29 L 288,29 Z" />

    <!-- 'I' -->
    <path d="M 350,24 L 374,24 L 374,29 L 365,29 L 365,69 L 374,69 L 374,74 L 350,74 L 350,69 L 359,69 L 359,29 L 350,29 Z" />

    <!-- 'X' -->
    <path d="M 386,24 L 406,24 L 406,29 L 400,29 L 416,49 L 433,29 L 426,29 L 426,24 L 446,24 L 446,29 L 440,29 L 422,50 L 443,74 L 422,74 L 422,69 L 427,69 L 413,52 L 398,69 L 404,69 L 404,74 L 382,74 L 382,69 L 388,69 L 405,51 L 393,29 L 386,29 Z" />
  </g>

  <!-- Decorative Underline Flourish with Center Star -->
  <line x1="80" y1="94" x2="230" y2="94" stroke="url(#wmLineGrad)" stroke-width="1.8"/>
  <line x1="290" y1="94" x2="440" y2="94" stroke="url(#wmLineGrad)" stroke-width="1.8"/>
  <!-- Center Underline Star -->
  <path d="M 260,86 L 263,92 L 270,94 L 263,96 L 260,102 L 257,96 L 250,94 L 257,92 Z" fill="url(#wmGold)"/>
</svg>`;

// 3. Combined Horizontal Lockup SVG (viewBox="0 0 680 180")
const horizontalSvg = `<svg viewBox="0 0 680 180" fill="none" xmlns="http://www.w3.org/2000/svg">
  <g transform="translate(16, 6) scale(0.95)">
    ${emblemSvg.replace(/<svg[^>]*>|<\/svg>/g, "")}
  </g>
  <g transform="translate(170, 32) scale(0.96)">
    ${wordmarkSvg.replace(/<svg[^>]*>|<\/svg>/g, "")}
  </g>
</svg>`;

// 4. Combined Vertically Stacked Lockup SVG (viewBox="0 0 520 320")
const stackedSvg = `<svg viewBox="0 0 520 320" fill="none" xmlns="http://www.w3.org/2000/svg">
  <g transform="translate(180, 10) scale(1.0)">
    ${emblemSvg.replace(/<svg[^>]*>|<\/svg>/g, "")}
  </g>
  <g transform="translate(0, 190) scale(1.0)">
    ${wordmarkSvg.replace(/<svg[^>]*>|<\/svg>/g, "")}
  </g>
</svg>`;

fs.writeFileSync(path.join(BRAND_DIR, "invailix_emblem.svg"), emblemSvg);
fs.writeFileSync(path.join(BRAND_DIR, "invailix_wordmark.svg"), wordmarkSvg);
fs.writeFileSync(path.join(BRAND_DIR, "invailix_horizontal.svg"), horizontalSvg);
fs.writeFileSync(path.join(BRAND_DIR, "invailix_stacked.svg"), stackedSvg);

console.log("Vector SVGs generated successfully in apps/web/public/brand/");
