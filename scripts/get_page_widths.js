const http = require('http');
const { spawn } = require('child_process');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const edge = spawn(edgePath, [
  '--headless',
  '--disable-gpu',
  '--force-device-scale-factor=1',
  '--remote-debugging-port=9223',
  '--window-size=375,812',
  'http://127.0.0.1:3005'
]);

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function start() {
  await wait(3500);

  http.get('http://127.0.0.1:9223/json', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      const targets = JSON.parse(data);
      const page = targets.find(t => t.type === 'page' && t.url.includes('3005'));
      if (!page) {
        console.log('No page target. Targets:', targets.map(t => t.url));
        edge.kill();
        return;
      }

      const WebSocket = require('next/dist/compiled/ws');
      const ws = new WebSocket(page.webSocketDebuggerUrl);

      ws.on('open', () => {
        const expr = `
          (() => {
            const out = [];
            const docW = document.documentElement.clientWidth;
            const scrollW = document.documentElement.scrollWidth;
            for (const el of document.querySelectorAll('*')) {
              const r = el.getBoundingClientRect();
              if (r.right > docW + 1) {
                out.push({
                  tag: el.tagName,
                  id: el.id,
                  cls: (el.className || '').toString().slice(0, 70),
                  rect: { left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width) }
                });
              }
            }
            return { docW, scrollW, out: out.slice(0, 10) };
          })()
        `;
        ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: expr, returnByValue: true } }));
      });

      ws.on('message', (msg) => {
        const resp = JSON.parse(msg);
        if (resp.id === 1) {
          console.log('Result:', JSON.stringify(resp.result?.result?.value, null, 2));
          ws.close();
          edge.kill();
          process.exit(0);
        }
      });
    });
  }).on('error', (e) => {
    console.error('Error:', e.message);
    edge.kill();
  });
}

start();
