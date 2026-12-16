import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const CDP_PORT = 9222;
const BASE_URL = "http://localhost:3000";

const ARTIFACT_DIR = "C:\\Users\\nasser hassoun\\.gemini\\antigravity\\brain\\71437bd6-50de-4c84-b5fd-42f8761f8bcc\\screenshots\\live_acceptance";
fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.ws = null;
    this.msgId = 1;
    this.pending = new Map();
  }

  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.onopen = resolve;
      this.ws.onerror = reject;
    });

    this.ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve, reject } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
          else resolve(msg.result);
        }
      } catch (e) {
        console.error("CDP parse error:", e);
      }
    };
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.msgId++;
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async navigate(url) {
    await this.send("Page.navigate", { url });
    await new Promise((r) => setTimeout(r, 1500));
  }

  async setViewport(width, height, isMobile = false) {
    await this.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 2,
      mobile: isMobile,
    });
  }

  async captureScreenshot(filename) {
    const res = await this.send("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: false,
    });
    const buffer = Buffer.from(res.data, "base64");
    const outPath = path.join(ARTIFACT_DIR, filename);
    fs.writeFileSync(outPath, buffer);
    console.log(`Saved screenshot: ${outPath} (${(buffer.length / 1024).toFixed(1)} KB)`);
    return outPath;
  }
}

async function main() {
  console.log("Launching Edge in remote debugging mode...");
  const edge = spawn(EDGE_PATH, [
    `--remote-debugging-port=${CDP_PORT}`,
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--user-data-dir=C:\\Users\\nasser hassoun\\AppData\\Local\\Temp\\edge_acceptance_tmp",
    "about:blank",
  ]);

  await new Promise((r) => setTimeout(r, 2000));

  let versionData;
  for (let i = 0; i < 5; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${CDP_PORT}/json/version`);
      versionData = await res.json();
      break;
    } catch {
      await new Promise((r) => setTimeout(r, 1000));
    }
  }

  if (!versionData?.webSocketDebuggerUrl) {
    throw new Error("Failed to connect to Edge DevTools target");
  }

  const listRes = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
  const pages = await listRes.json();
  const page = pages.find((p) => p.type === "page") || pages[0];
  const wsUrl = page.webSocketDebuggerUrl;

  const client = new CDPClient(wsUrl);
  await client.connect();

  await client.send("Page.enable");
  await client.send("DOM.enable");
  await client.send("Runtime.enable");

  // 1. Desktop Arabic Homepage
  console.log("Capturing live desktop homepage...");
  await client.setViewport(1440, 900, false);
  await client.navigate(`${BASE_URL}/`);
  await client.captureScreenshot("live_01_homepage_desktop_1440.png");

  // 2. Mobile User Viewport (493px - exact viewport from user screenshot)
  console.log("Capturing live mobile viewport (493px)...");
  await client.setViewport(493, 850, true);
  await client.navigate(`${BASE_URL}/`);
  await client.captureScreenshot("live_02_homepage_mobile_493.png");

  // 3. Organizer 1-click dev session redirecting to /events
  console.log("Capturing authenticated organizer dashboard...");
  await client.setViewport(1440, 900, false);
  await client.navigate(`${BASE_URL}/api/v1/dev/demo-session?role=organizer`);
  await new Promise((r) => setTimeout(r, 2000));
  await client.captureScreenshot("live_03_organizer_events_authenticated.png");

  client.ws.close();
  edge.kill();
  console.log("All live acceptance screenshots captured successfully!");
}

main().catch((err) => {
  console.error("Screenshot capture failed:", err);
  process.exit(1);
});
