import sharp from "sharp";
import fs from "fs";
import path from "path";

const sourcePath = "C:/Users/nasser hassoun/.gemini/antigravity/brain/71437bd6-50de-4c84-b5fd-42f8761f8bcc/.user_uploaded/media_1793539648303_2e83510f.jpg";
const outputDir = path.resolve("apps/web/public/brand");

async function main() {
  if (!fs.existsSync(sourcePath)) {
    console.error("Source file does not exist:", sourcePath);
    process.exit(1);
  }

  console.log("Analyzing source logo...");
  const meta = await sharp(sourcePath).metadata();
  console.log("Original dimensions:", meta.width, "x", meta.height);

  // 1. Copy pristine master to apps/web/public/brand/invailix_3d_gold_master.jpg and .png
  await sharp(sourcePath)
    .toFile(path.join(outputDir, "invailix_3d_gold_master.jpg"));
  await sharp(sourcePath)
    .png({ quality: 100 })
    .toFile(path.join(outputDir, "invailix_3d_gold_master.png"));
  await sharp(sourcePath)
    .webp({ quality: 95 })
    .toFile(path.join(outputDir, "invailix_3d_gold_master.webp"));

  console.log("Master assets generated.");

  // 2. Full stacked lockup with trimmed extra top/bottom black space
  // From our scan: top: 100, bottom: 850, left: 20, right: 980
  // Let's create a nicely padded stacked version (height ~ 800, width ~ 880)
  const stackedRegion = {
    left: 40,
    top: 90,
    width: 944,
    height: 780,
  };
  await sharp(sourcePath)
    .extract(stackedRegion)
    .png({ quality: 100 })
    .toFile(path.join(outputDir, "invailix_stacked_gold.png"));
  await sharp(sourcePath)
    .extract(stackedRegion)
    .webp({ quality: 95 })
    .toFile(path.join(outputDir, "invailix_stacked_gold.webp"));

  console.log("Stacked assets generated.");

  // 3. Symbol / Icon (envelope + star + ribbon + seal)
  // BBox is top: 100, bottom: 585, left: 180, right: 840 (with the orbital ribbon on left and star on top right)
  // Let's find exact symbol bounds
  const symbolRegion = {
    left: 170,
    top: 100,
    width: 684,
    height: 500,
  };
  await sharp(sourcePath)
    .extract(symbolRegion)
    .png({ quality: 100 })
    .toFile(path.join(outputDir, "invailix_symbol_gold.png"));
  await sharp(sourcePath)
    .extract(symbolRegion)
    .webp({ quality: 95 })
    .toFile(path.join(outputDir, "invailix_symbol_gold.webp"));

  console.log("Symbol assets generated.");

  // 4. Wordmark (INVAILIX 3D text)
  const wordmarkRegion = {
    left: 80,
    top: 615,
    width: 864,
    height: 190,
  };
  await sharp(sourcePath)
    .extract(wordmarkRegion)
    .png({ quality: 100 })
    .toFile(path.join(outputDir, "invailix_wordmark_gold.png"));
  await sharp(sourcePath)
    .extract(wordmarkRegion)
    .webp({ quality: 95 })
    .toFile(path.join(outputDir, "invailix_wordmark_gold.webp"));

  console.log("Wordmark assets generated.");

  // 5. Horizontal Lockup for Navbar / Header:
  // Combine resized symbol on the left and wordmark on the right on the dark background (#0C0A0A)
  // Let's target a 600x150 canvas (4:1 aspect ratio)
  // Symbol height = 120, wordmark height = 80
  const symbolResized = await sharp(sourcePath)
    .extract(symbolRegion)
    .resize({ height: 120 })
    .toBuffer();

  const symbolMeta = await sharp(symbolResized).metadata();

  const wordmarkResized = await sharp(sourcePath)
    .extract(wordmarkRegion)
    .resize({ height: 60 })
    .toBuffer();

  const wordmarkMeta = await sharp(wordmarkResized).metadata();

  const navCanvasWidth = (symbolMeta.width || 160) + (wordmarkMeta.width || 300) + 40;
  const navCanvasHeight = 140;

  const symbolTop = Math.round((navCanvasHeight - (symbolMeta.height || 120)) / 2);
  const wordmarkTop = Math.round((navCanvasHeight - (wordmarkMeta.height || 60)) / 2);

  await sharp({
    create: {
      width: navCanvasWidth,
      height: navCanvasHeight,
      channels: 4,
      background: { r: 12, g: 10, b: 10, alpha: 0 } // Transparent background!
    }
  })
    .composite([
      { input: symbolResized, top: symbolTop, left: 10 },
      { input: wordmarkResized, top: wordmarkTop, left: (symbolMeta.width || 160) + 25 }
    ])
    .png()
    .toFile(path.join(outputDir, "invailix_horizontal_gold.png"));

  await sharp(path.join(outputDir, "invailix_horizontal_gold.png"))
    .webp({ quality: 95 })
    .toFile(path.join(outputDir, "invailix_horizontal_gold.webp"));

  console.log("Horizontal navbar lockup generated (transparent background).");

  // Also create a version on dark background
  await sharp({
    create: {
      width: navCanvasWidth,
      height: navCanvasHeight,
      channels: 4,
      background: { r: 12, g: 10, b: 10, alpha: 1 }
    }
  })
    .composite([
      { input: symbolResized, top: symbolTop, left: 10 },
      { input: wordmarkResized, top: wordmarkTop, left: (symbolMeta.width || 160) + 25 }
    ])
    .png()
    .toFile(path.join(outputDir, "invailix_horizontal_dark_bg.png"));

  // 6. Favicon & App Icons
  // Use the symbol / envelope with seal
  // Make square 512x512
  const squareSymbolSize = Math.max(symbolRegion.width, symbolRegion.height);
  const padX = Math.round((squareSymbolSize - symbolRegion.width) / 2);
  const padY = Math.round((squareSymbolSize - symbolRegion.height) / 2);

  const squareIconBuffer = await sharp(sourcePath)
    .extract(symbolRegion)
    .extend({
      top: padY + 20,
      bottom: padY + 20,
      left: padX + 20,
      right: padX + 20,
      background: { r: 12, g: 10, b: 10, alpha: 1 }
    })
    .resize(512, 512)
    .toBuffer();

  await sharp(squareIconBuffer)
    .png()
    .toFile(path.join(outputDir, "invailix_app_icon_512.png"));

  await sharp(squareIconBuffer)
    .resize(192, 192)
    .png()
    .toFile(path.join(outputDir, "invailix_app_icon_192.png"));

  await sharp(squareIconBuffer)
    .resize(180, 180)
    .png()
    .toFile(path.join(outputDir, "apple-touch-icon.png"));

  await sharp(squareIconBuffer)
    .resize(64, 64)
    .png()
    .toFile(path.join(outputDir, "favicon-64.png"));

  await sharp(squareIconBuffer)
    .resize(32, 32)
    .png()
    .toFile(path.join(outputDir, "favicon-32.png"));

  await sharp(squareIconBuffer)
    .resize(32, 32)
    .png()
    .toFile(path.resolve("apps/web/public/favicon.ico"));

  // Also in apps/web/src/app/
  await sharp(squareIconBuffer)
    .resize(32, 32)
    .png()
    .toFile(path.resolve("apps/web/src/app/favicon.ico"));

  await sharp(squareIconBuffer)
    .resize(512, 512)
    .png()
    .toFile(path.resolve("apps/web/src/app/icon.png"));

  await sharp(squareIconBuffer)
    .resize(180, 180)
    .png()
    .toFile(path.resolve("apps/web/src/app/apple-icon.png"));

  console.log("All INVAILIX brand assets successfully generated!");
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
