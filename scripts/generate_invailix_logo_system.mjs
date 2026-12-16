import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const MASTER_PATH = "C:/Users/nasser hassoun/.gemini/antigravity/brain/71437bd6-50de-4c84-b5fd-42f8761f8bcc/.user_uploaded/media_1793552365272_d1c48bb4.jpg";
const BRAND_DIR = path.resolve("apps/web/public/brand");

fs.mkdirSync(BRAND_DIR, { recursive: true });

async function buildLogoSystem() {
  console.log("=== Step 1: Loading 1024x1024 Master 3D Gold Logo ===");
  const masterImg = sharp(MASTER_PATH);
  const { data, info } = await masterImg.raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  console.log(`Master loaded: ${width}x${height}, channels: ${channels}`);

  // 1. Precise exterior flood-fill alpha mask
  // Identify black background by flooding from all 4 borders
  const isExterior = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let qHead = 0;
  let qTail = 0;

  for (let x = 0; x < width; x++) {
    queue[qTail++] = x;
    isExterior[x] = 1;
    const btm = (height - 1) * width + x;
    queue[qTail++] = btm;
    isExterior[btm] = 1;
  }
  for (let y = 1; y < height - 1; y++) {
    const lft = y * width;
    queue[qTail++] = lft;
    isExterior[lft] = 1;
    const rgt = y * width + (width - 1);
    queue[qTail++] = rgt;
    isExterior[rgt] = 1;
  }

  // Threshold: pixels with brightness <= 28 can be traversed as background
  const THRESHOLD = 28;
  while (qHead < qTail) {
    const curr = queue[qHead++];
    const cx = curr % width;
    const cy = Math.floor(curr / width);

    const neighbors = [
      cx > 0 ? curr - 1 : -1,
      cx < width - 1 ? curr + 1 : -1,
      cy > 0 ? curr - width : -1,
      cy < height - 1 ? curr + width : -1,
    ];

    for (const n of neighbors) {
      if (n >= 0 && !isExterior[n]) {
        const idx = n * channels;
        const b = Math.max(data[idx], data[idx + 1], data[idx + 2]);
        if (b <= THRESHOLD) {
          isExterior[n] = 1;
          queue[qTail++] = n;
        }
      }
    }
  }

  // Build master transparent RGBA buffer
  const rgba = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const srcIdx = i * channels;
    const dstIdx = i * 4;
    const r = data[srcIdx];
    const g = data[srcIdx + 1];
    const b = data[srcIdx + 2];
    const maxVal = Math.max(r, g, b);

    if (isExterior[i]) {
      if (maxVal <= 5) {
        // Pure transparent exterior
        rgba[dstIdx] = 0;
        rgba[dstIdx + 1] = 0;
        rgba[dstIdx + 2] = 0;
        rgba[dstIdx + 3] = 0;
      } else {
        // Anti-aliased transition edge: smoothstep
        const t = (maxVal - 5) / (THRESHOLD - 5);
        const a = Math.round(t * t * (3 - 2 * t) * 255);
        // Un-premultiply so semi-transparent gold doesn't get darkened by black background
        const factor = 255 / Math.max(1, a);
        rgba[dstIdx] = Math.min(255, Math.round(r * factor));
        rgba[dstIdx + 1] = Math.min(255, Math.round(g * factor));
        rgba[dstIdx + 2] = Math.min(255, Math.round(b * factor));
        rgba[dstIdx + 3] = Math.min(255, a);
      }
    } else {
      // Protected interior (shield, letters, wax seal, star)
      rgba[dstIdx] = r;
      rgba[dstIdx + 1] = g;
      rgba[dstIdx + 2] = b;
      rgba[dstIdx + 3] = 255;
    }
  }

  console.log("Master transparent RGBA buffer constructed.");

  // Save master transparent image
  const masterTransparent = sharp(rgba, { raw: { width, height, channels: 4 } });
  await masterTransparent.clone().png().toFile(path.join(BRAND_DIR, "invailix_master_transparent.png"));
  await masterTransparent.clone().webp({ quality: 95 }).toFile(path.join(BRAND_DIR, "invailix_master_transparent.webp"));

  // 2. Crop Standalone Emblem
  // Exact bounds for emblem: X: 191 to 825 (w=635), Y: 27 to 718 (h=692)
  // Let's add 12px margin on all sides:
  const emblemCrop = {
    left: Math.max(0, 191 - 12),
    top: Math.max(0, 27 - 12),
    width: Math.min(width, 635 + 24),
    height: Math.min(height, 692 + 24),
  };
  console.log("Emblem crop box:", emblemCrop);

  const emblemBuffer = await masterTransparent.clone().extract(emblemCrop).png().toBuffer();
  await sharp(emblemBuffer).png().toFile(path.join(BRAND_DIR, "invailix_emblem_3d_transparent.png"));
  await sharp(emblemBuffer).webp({ quality: 95 }).toFile(path.join(BRAND_DIR, "invailix_emblem_3d_transparent.webp"));
  console.log("Saved invailix_emblem_3d_transparent.png and .webp");

  // 3. Crop Wordmark
  // Exact bounds for wordmark: X: 28 to 996 (w=969), Y: 739 to 983 (h=245)
  // Let's add 10px margin on all sides:
  const wordmarkCrop = {
    left: Math.max(0, 28 - 10),
    top: Math.max(0, 739 - 10),
    width: Math.min(width, 969 + 20),
    height: Math.min(height, 245 + 20),
  };
  console.log("Wordmark crop box:", wordmarkCrop);

  const wordmarkBuffer = await masterTransparent.clone().extract(wordmarkCrop).png().toBuffer();
  await sharp(wordmarkBuffer).png().toFile(path.join(BRAND_DIR, "invailix_wordmark_3d_transparent.png"));
  await sharp(wordmarkBuffer).webp({ quality: 95 }).toFile(path.join(BRAND_DIR, "invailix_wordmark_3d_transparent.webp"));
  console.log("Saved invailix_wordmark_3d_transparent.png and .webp");

  // 4. Construct Horizontal Header Lockup (Emblem on left, Wordmark on right)
  // Proportions: Header target height ~ 180px canvas
  // Emblem scaled to height 160px (width ~ 147px)
  // Wordmark scaled to height 108px (width ~ 403px)
  // Canvas width: 147 + 24 (gap) + 403 + 24 (padding) = 598px, height: 180px
  const scaledEmblemH = 160;
  const scaledEmblem = await sharp(emblemBuffer).resize({ height: scaledEmblemH }).png().toBuffer();
  const scaledEmblemMeta = await sharp(scaledEmblem).metadata();

  const scaledWordmarkH = 108;
  const scaledWordmark = await sharp(wordmarkBuffer).resize({ height: scaledWordmarkH }).png().toBuffer();
  const scaledWordmarkMeta = await sharp(scaledWordmark).metadata();

  const gap = 20;
  const padX = 12;
  const canvasW = padX + scaledEmblemMeta.width + gap + scaledWordmarkMeta.width + padX;
  const canvasH = 180;

  const emblemX = padX;
  const emblemY = Math.round((canvasH - scaledEmblemMeta.height) / 2);

  const wordmarkX = emblemX + scaledEmblemMeta.width + gap;
  // Optically align wordmark with emblem center
  const wordmarkY = Math.round((canvasH - scaledWordmarkMeta.height) / 2) + 2;

  const horizontalLockup = await sharp({
    create: {
      width: canvasW,
      height: canvasH,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      { input: scaledEmblem, top: emblemY, left: emblemX },
      { input: scaledWordmark, top: wordmarkY, left: wordmarkX },
    ])
    .png()
    .toBuffer();

  await sharp(horizontalLockup).png().toFile(path.join(BRAND_DIR, "invailix_horizontal_gold.png"));
  await sharp(horizontalLockup).webp({ quality: 95 }).toFile(path.join(BRAND_DIR, "invailix_horizontal_gold.webp"));
  console.log(`Saved invailix_horizontal_gold.png (${canvasW}x${canvasH})`);

  // 5. Construct Vertically Stacked Lockup (Emblem top, Wordmark bottom)
  const stackedEmblemH = 340;
  const stackedEmblem = await sharp(emblemBuffer).resize({ height: stackedEmblemH }).png().toBuffer();
  const stackedEmblemMeta = await sharp(stackedEmblem).metadata();

  const stackedWordmarkW = 460;
  const stackedWordmark = await sharp(wordmarkBuffer).resize({ width: stackedWordmarkW }).png().toBuffer();
  const stackedWordmarkMeta = await sharp(stackedWordmark).metadata();

  const stackGap = 16;
  const stackW = Math.max(stackedEmblemMeta.width, stackedWordmarkMeta.width) + 32;
  const stackH = stackedEmblemMeta.height + stackGap + stackedWordmarkMeta.height + 24;

  const sEmblemX = Math.round((stackW - stackedEmblemMeta.width) / 2);
  const sEmblemY = 12;
  const sWordmarkX = Math.round((stackW - stackedWordmarkMeta.width) / 2);
  const sWordmarkY = sEmblemY + stackedEmblemMeta.height + stackGap;

  const stackedLockup = await sharp({
    create: {
      width: stackW,
      height: stackH,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      { input: stackedEmblem, top: sEmblemY, left: sEmblemX },
      { input: stackedWordmark, top: sWordmarkY, left: sWordmarkX },
    ])
    .png()
    .toBuffer();

  await sharp(stackedLockup).png().toFile(path.join(BRAND_DIR, "invailix_stacked_gold.png"));
  await sharp(stackedLockup).webp({ quality: 95 }).toFile(path.join(BRAND_DIR, "invailix_stacked_gold.webp"));
  console.log(`Saved invailix_stacked_gold.png (${stackW}x${stackH})`);

  // 6. Compact Mobile Version (Optimized tight lockup for 320px-430px mobile headers)
  const mobEmblemH = 90;
  const mobEmblem = await sharp(emblemBuffer).resize({ height: mobEmblemH }).png().toBuffer();
  const mobEmblemMeta = await sharp(mobEmblem).metadata();

  const mobWordmarkH = 58;
  const mobWordmark = await sharp(wordmarkBuffer).resize({ height: mobWordmarkH }).png().toBuffer();
  const mobWordmarkMeta = await sharp(mobWordmark).metadata();

  const mobGap = 10;
  const mobPad = 6;
  const mobW = mobPad + mobEmblemMeta.width + mobGap + mobWordmarkMeta.width + mobPad;
  const mobH = 100;

  const mobLockup = await sharp({
    create: {
      width: mobW,
      height: mobH,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      { input: mobEmblem, top: Math.round((mobH - mobEmblemMeta.height) / 2), left: mobPad },
      { input: mobWordmark, top: Math.round((mobH - mobWordmarkMeta.height) / 2) + 1, left: mobPad + mobEmblemMeta.width + mobGap },
    ])
    .png()
    .toBuffer();

  await sharp(mobLockup).png().toFile(path.join(BRAND_DIR, "invailix_compact_gold.png"));
  await sharp(mobLockup).webp({ quality: 95 }).toFile(path.join(BRAND_DIR, "invailix_compact_gold.webp"));
  console.log(`Saved invailix_compact_gold.png (${mobW}x${mobH})`);

  // 7. Symbol Icon (512x512 square transparent avatar / symbol)
  const symbol512Emblem = await sharp(emblemBuffer).resize({ height: 460 }).png().toBuffer();
  const symbol512Meta = await sharp(symbol512Emblem).metadata();
  const symbol512 = await sharp({
    create: {
      width: 512,
      height: 512,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      {
        input: symbol512Emblem,
        top: Math.round((512 - symbol512Meta.height) / 2),
        left: Math.round((512 - symbol512Meta.width) / 2),
      },
    ])
    .png()
    .toBuffer();

  await sharp(symbol512).png().toFile(path.join(BRAND_DIR, "invailix_symbol_gold.png"));
  await sharp(symbol512).webp({ quality: 95 }).toFile(path.join(BRAND_DIR, "invailix_symbol_gold.webp"));
  await sharp(symbol512).resize(512, 512).png().toFile(path.join(BRAND_DIR, "invailix_app_icon_512.png"));
  await sharp(symbol512).resize(192, 192).png().toFile(path.join(BRAND_DIR, "invailix_app_icon_192.png"));
  await sharp(symbol512).resize(180, 180).png().toFile(path.join(BRAND_DIR, "apple-touch-icon.png"));
  await sharp(symbol512).resize(64, 64).png().toFile(path.join(BRAND_DIR, "favicon-64.png"));
  await sharp(symbol512).resize(32, 32).png().toFile(path.join(BRAND_DIR, "favicon-32.png"));
  await sharp(symbol512).resize(32, 32).png().toFile(path.resolve("apps/web/public/favicon.ico"));
  console.log("Saved symbol icon, app icons, apple-touch-icon, and favicons.");

  console.log("=== All brand assets generated successfully with zero background bounding boxes! ===");
}

buildLogoSystem().catch(console.error);
