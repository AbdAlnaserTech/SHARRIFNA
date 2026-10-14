const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const outDir = 'C:\\Users\\nasser hassoun\\.gemini\\antigravity\\brain\\71437bd6-50de-4c84-b5fd-42f8761f8bcc\\screenshots';

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const viewports = [
  { name: '375px', w: 375, h: 812, mobile: true },
  { name: '390px', w: 390, h: 844, mobile: true },
  { name: '768px', w: 768, h: 1024, mobile: false },
  { name: '1024px', w: 1024, h: 768, mobile: false },
  { name: '1440px', w: 1440, h: 900, mobile: false }
];

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function run() {
  const edge = spawn(edgePath, [
    '--headless',
    '--disable-gpu',
    '--remote-debugging-port=9224',
    'http://127.0.0.1:3005'
  ]);

  await wait(3500);

  http.get('http://127.0.0.1:9224/json', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', async () => {
      const targets = JSON.parse(data);
      const page = targets.find(t => t.type === 'page' && t.url.includes('3005'));
      if (!page) {
        console.error('No page found');
        edge.kill();
        return;
      }

      const WebSocket = require('next/dist/compiled/ws');
      const ws = new WebSocket(page.webSocketDebuggerUrl);

      let msgId = 1;
      const callbacks = new Map();

      function send(method, params = {}) {
        return new Promise((resolve) => {
          const id = msgId++;
          callbacks.set(id, resolve);
          ws.send(JSON.stringify({ id, method, params }));
        });
      }

      ws.on('message', (msg) => {
        const resp = JSON.parse(msg);
        if (resp.id && callbacks.has(resp.id)) {
          const resolve = callbacks.get(resp.id);
          callbacks.delete(resp.id);
          resolve(resp.result);
        }
      });

      ws.on('open', async () => {
        // Wait for page to be fully loaded and fonts ready
        await send('Page.enable');
        await send('Runtime.enable');
        await wait(2500);

        for (const vp of viewports) {
          console.log(`Setting viewport ${vp.name} (${vp.w}x${vp.h})...`);
          await send('Emulation.setDeviceMetricsOverride', {
            width: vp.w,
            height: vp.h,
            deviceScaleFactor: 1,
            mobile: vp.mobile
          });

          await wait(1500); // Allow layout transition and image decoding

          // 1. Capture Hero / Top
          await send('Runtime.evaluate', { expression: 'window.scrollTo(0, 0)' });
          await wait(1000);
          const snapHero = await send('Page.captureScreenshot', {
            format: 'png',
            clip: { x: 0, y: 0, width: vp.w, height: vp.h, scale: 1 }
          });
          const outFileHero = path.join(outDir, `screenshot_${vp.name}.png`);
          fs.writeFileSync(outFileHero, Buffer.from(snapHero.data, 'base64'));
          console.log(`Saved screenshot_${vp.name}.png`);

          // 2. Scroll to Templates Showcase Section & Capture Viewport
          await send('Runtime.evaluate', {
            expression: `(() => {
              const sec = Array.from(document.querySelectorAll('section')).find(s => s.textContent.includes('نماذج'));
              if (sec) {
                sec.scrollIntoView({ behavior: 'instant', block: 'start' });
              }
            })()`
          });
          await wait(1500);

          const snapTemplates = await send('Page.captureScreenshot', {
            format: 'png'
          });
          const outFileTemplates = path.join(outDir, `screenshot_templates_${vp.name}.png`);
          fs.writeFileSync(outFileTemplates, Buffer.from(snapTemplates.data, 'base64'));
          console.log(`Saved screenshot_templates_${vp.name}.png`);
        }

        console.log('All 5 responsive screenshots successfully captured via CDP!');
        ws.close();
        edge.kill();
        process.exit(0);
      });
    });
  }).on('error', (e) => {
    console.error('Connection error:', e.message);
    edge.kill();
  });
}

run().catch(console.error);
