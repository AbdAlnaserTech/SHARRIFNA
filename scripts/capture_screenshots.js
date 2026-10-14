const { execFile } = require('child_process');
const fs = require('fs');
const path = require('path');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const outDir = 'C:\\Users\\nasser hassoun\\.gemini\\antigravity\\brain\\71437bd6-50de-4c84-b5fd-42f8761f8bcc\\screenshots';

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const viewports = [
  { name: '375px', w: 375, h: 812 },
  { name: '390px', w: 390, h: 844 },
  { name: '768px', w: 768, h: 1024 },
  { name: '1024px', w: 1024, h: 768 },
  { name: '1440px', w: 1440, h: 900 }
];

function capture(vp) {
  return new Promise((resolve, reject) => {
    const outFile = path.join(outDir, `screenshot_${vp.name}.png`);
    const args = [
      '--headless',
      '--disable-gpu',
      '--hide-scrollbars',
      `--window-size=${vp.w},${vp.h}`,
      `--screenshot=${outFile}`,
      'http://127.0.0.1:3005'
    ];
    console.log(`Capturing ${vp.name} (${vp.w}x${vp.h})...`);
    execFile(edgePath, args, (err) => {
      if (err) {
        console.error(`Error capturing ${vp.name}:`, err.message);
        reject(err);
      } else {
        const stats = fs.statSync(outFile);
        console.log(`Captured ${vp.name}: ${outFile} (${stats.size} bytes)`);
        resolve(outFile);
      }
    });
  });
}

async function run() {
  for (const vp of viewports) {
    await capture(vp);
  }
  console.log('All screenshots captured successfully!');
}

run().catch(console.error);
