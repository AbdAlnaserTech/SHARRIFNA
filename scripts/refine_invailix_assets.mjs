import sharp from "sharp";
import fs from "fs";
import path from "path";

const sourcePath = "C:/Users/nasser hassoun/.gemini/antigravity/brain/71437bd6-50de-4c84-b5fd-42f8761f8bcc/.user_uploaded/media_1793539648303_2e83510f.jpg";
const outputDir = path.resolve("apps/web/public/brand");

async function refineAssets() {
  console.log("Refining assets with seamless blending and corner cleaning...");

  // 1. Symbol extraction
  const symbolCrop = await sharp(sourcePath)
    .extract({ left: 160, top: 75, width: 710, height: 520 })
    .toBuffer({ resolveWithObject: true });

  const { width: sw, height: sh } = symbolCrop.info;
  const rawSymbol = await sharp(symbolCrop.data).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const sp = rawSymbol.data;

  // Clear top-left background decorative curve:
  // The curve is in x from 0 to 120 and y from 0 to 120.
  // The actual envelope starts at x > 160 (relative to this crop, envelope tip is at x ~ 350, y ~ 70)
  for (let y = 0; y < 140; y++) {
    for (let x = 0; x < 150; x++) {
      // The envelope peak is at center (x~355), roof slopes down towards x=180, y=200
      // So anything at x < 130 and y < 120 is strictly background!
      if (x + y < 160) {
        const idx = (y * sw + x) * 4;
        sp[idx] = 12;
        sp[idx + 1] = 10;
        sp[idx + 2] = 10;
        sp[idx + 3] = 255;
      }
    }
  }

  // Also feather outer edges of symbol:
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const idx = (y * sw + x) * 4;
      const r = sp[idx], g = sp[idx+1], b = sp[idx+2];
      const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
      
      const distLeft = x;
      const distRight = sw - 1 - x;
      const distTop = y;
      const distBottom = sh - 1 - y;
      const minDist = Math.min(distLeft, distRight, distTop, distBottom);

      // If near edge and dark background, gently blend to #0C0A0A
      if (minDist < 15 && brightness < 50) {
        const t = minDist / 15;
        sp[idx] = Math.round(12 + (r - 12) * t);
        sp[idx + 1] = Math.round(10 + (g - 10) * t);
        sp[idx + 2] = Math.round(10 + (b - 10) * t);
      }
    }
  }

  const cleanSymbolBuffer = await sharp(sp, { raw: { width: sw, height: sh, channels: 4 } }).png().toBuffer();

  // Save clean standalone symbol
  await sharp(cleanSymbolBuffer)
    .png()
    .toFile(path.join(outputDir, "invailix_symbol_gold.png"));
  await sharp(cleanSymbolBuffer)
    .webp({ quality: 95 })
    .toFile(path.join(outputDir, "invailix_symbol_gold.webp"));

  // 2. Wordmark extraction
  const wordmarkCrop = await sharp(sourcePath)
    .extract({ left: 80, top: 615, width: 864, height: 185 })
    .toBuffer({ resolveWithObject: true });
  const { width: ww, height: wh } = wordmarkCrop.info;
  const rawWordmark = await sharp(wordmarkCrop.data).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const wp = rawWordmark.data;

  for (let y = 0; y < wh; y++) {
    for (let x = 0; x < ww; x++) {
      const idx = (y * ww + x) * 4;
      const r = wp[idx], g = wp[idx+1], b = wp[idx+2];
      const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
      
      const distLeft = x;
      const distRight = ww - 1 - x;
      const distTop = y;
      const distBottom = wh - 1 - y;
      const minDist = Math.min(distLeft, distRight, distTop, distBottom);

      if (minDist < 25 && brightness < 50) {
        const t = minDist / 25;
        wp[idx] = Math.round(12 + (r - 12) * t);
        wp[idx + 1] = Math.round(10 + (g - 10) * t);
        wp[idx + 2] = Math.round(10 + (b - 10) * t);
      }
    }
  }

  const cleanWordmarkBuffer = await sharp(wp, { raw: { width: ww, height: wh, channels: 4 } }).png().toBuffer();

  await sharp(cleanWordmarkBuffer)
    .png()
    .toFile(path.join(outputDir, "invailix_wordmark_gold.png"));
  await sharp(cleanWordmarkBuffer)
    .webp({ quality: 95 })
    .toFile(path.join(outputDir, "invailix_wordmark_gold.webp"));

  // 3. Composite Horizontal Navbar Lockup
  const symbolResized = await sharp(cleanSymbolBuffer)
    .resize({ height: 90 })
    .png()
    .toBuffer();
  const sMeta = await sharp(symbolResized).metadata();

  const wordmarkResized = await sharp(cleanWordmarkBuffer)
    .resize({ height: 48 })
    .png()
    .toBuffer();
  const wMeta = await sharp(wordmarkResized).metadata();

  const totalWidth = (sMeta.width || 120) + (wMeta.width || 220) + 20;
  const totalHeight = 100;

  const sTop = Math.round((totalHeight - (sMeta.height || 90)) / 2);
  const wTop = Math.round((totalHeight - (wMeta.height || 48)) / 2) + 2;

  await sharp({
    create: {
      width: totalWidth,
      height: totalHeight,
      channels: 4,
      background: { r: 12, g: 10, b: 10, alpha: 1 }
    }
  })
    .composite([
      { input: symbolResized, top: sTop, left: 0 },
      { input: wordmarkResized, top: wTop, left: (sMeta.width || 120) + 12 }
    ])
    .png()
    .toFile(path.join(outputDir, "invailix_horizontal_gold.png"));

  await sharp(path.join(outputDir, "invailix_horizontal_gold.png"))
    .webp({ quality: 95 })
    .toFile(path.join(outputDir, "invailix_horizontal_gold.webp"));

  // Also update square app icons with the clean symbol
  const squareIconBuffer = await sharp(cleanSymbolBuffer)
    .extend({
      top: 40,
      bottom: 40,
      left: 30,
      right: 30,
      background: { r: 12, g: 10, b: 10, alpha: 1 }
    })
    .resize(512, 512)
    .toBuffer();

  await sharp(squareIconBuffer).png().toFile(path.join(outputDir, "invailix_app_icon_512.png"));
  await sharp(squareIconBuffer).resize(192, 192).png().toFile(path.join(outputDir, "invailix_app_icon_192.png"));
  await sharp(squareIconBuffer).resize(180, 180).png().toFile(path.join(outputDir, "apple-touch-icon.png"));
  await sharp(squareIconBuffer).resize(64, 64).png().toFile(path.join(outputDir, "favicon-64.png"));
  await sharp(squareIconBuffer).resize(32, 32).png().toFile(path.join(outputDir, "favicon-32.png"));
  await sharp(squareIconBuffer).resize(32, 32).png().toFile(path.resolve("apps/web/public/favicon.ico"));
  await sharp(squareIconBuffer).resize(32, 32).png().toFile(path.resolve("apps/web/src/app/favicon.ico"));
  await sharp(squareIconBuffer).resize(512, 512).png().toFile(path.resolve("apps/web/src/app/icon.png"));
  await sharp(squareIconBuffer).resize(180, 180).png().toFile(path.resolve("apps/web/src/app/apple-icon.png"));

  console.log("Refined horizontal and square brand assets generated flawlessly!");
}

refineAssets().catch(console.error);
