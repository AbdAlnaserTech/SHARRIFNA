const http = require('http');
const { spawn } = require('child_process');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const edge = spawn(edgePath, [
  '--headless',
  '--disable-gpu',
  '--remote-debugging-port=9222',
  '--window-size=375,812',
  'http://127.0.0.1:3005'
]);

setTimeout(() => {
  http.get('http://127.0.0.1:9222/json', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      try {
        const pages = JSON.parse(data);
        const pageTarget = pages.find(p => p.type === 'page' && p.url.includes('3005')) || pages[0];
        console.log('Target URL:', pageTarget?.url);
        const wsUrl = pageTarget?.webSocketDebuggerUrl;
        if (!wsUrl) {
          console.log('No ws url found');
          edge.kill();
          return;
        }

        const WebSocket = require('next/dist/compiled/ws');
        const ws = new WebSocket(wsUrl);

        ws.on('open', () => {
          const evalCode = `
            (() => {
              const wide = [];
              const all = document.querySelectorAll('body *');
              for (const el of all) {
                if (el.scrollWidth > 375 || el.offsetWidth > 375) {
                  wide.push({
                    tag: el.tagName,
                    id: el.id,
                    className: el.className?.toString().slice(0, 80),
                    offsetWidth: el.offsetWidth,
                    scrollWidth: el.scrollWidth
                  });
                }
              }
              return { wideCount: wide.length, wide: wide.slice(0, 15) };
            })()
          `;

          ws.send(JSON.stringify({
            id: 1,
            method: 'Runtime.evaluate',
            params: { expression: evalCode, returnByValue: true }
          }));
        });

        ws.on('message', (msg) => {
          const resp = JSON.parse(msg);
          if (resp.id === 1) {
            console.log('Overflow evaluation:', JSON.stringify(resp.result?.result?.value, null, 2));
            ws.close();
            edge.kill();
            process.exit(0);
          }
        });
      } catch (e) {
        console.error(e);
        edge.kill();
      }
    });
  }).on('error', (e) => {
    console.error('HTTP error:', e.message);
    edge.kill();
  });
}, 2500);
