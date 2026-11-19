import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const CDP_PORT = 9255;
const BASE_URL = "http://localhost:3008";
const OUTPUT_DIR = "C:\\Users\\nasser hassoun\\.gemini\\antigravity\\brain\\71437bd6-50de-4c84-b5fd-42f8761f8bcc\\screenshots\\before_after_comparison";

fs.mkdirSync(OUTPUT_DIR, { recursive: true });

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
        const text = typeof event.data === "string" ? event.data : event.data.toString("utf-8");
        const msg = JSON.parse(text);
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
      const timer = setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          reject(new Error(`CDP timeout on method: ${method} (id=${id})`));
        }
      }, 10000);
      this.pending.set(id, {
        resolve: (val) => {
          clearTimeout(timer);
          resolve(val);
        },
        reject: (err) => {
          clearTimeout(timer);
          reject(err);
        },
      });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async setViewport(width, height, mobile = false) {
    await this.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile,
      screenOrientation: mobile
        ? { angle: 0, type: "portraitPrimary" }
        : { angle: 0, type: "landscapePrimary" },
    });
  }

  async navigate(url) {
    await this.send("Page.navigate", { url });
    await new Promise((r) => setTimeout(r, 2200));
  }

  async screenshot(filename) {
    const res = await this.send("Page.captureScreenshot", { format: "png" });
    const buffer = Buffer.from(res.data, "base64");
    const filepath = path.join(OUTPUT_DIR, filename);
    fs.writeFileSync(filepath, buffer);
    console.log(`Saved screenshot: ${filename} (${buffer.length} bytes)`);
    return filepath;
  }

  async evaluate(expression) {
    const res = await this.send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    return res.result?.value;
  }

  close() {
    if (this.ws) this.ws.close();
  }
}

async function waitForServer(url, maxAttempts = 15) {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status === 200 || res.status === 304) {
        console.log(`Server is ready at ${url}`);
        return true;
      }
    } catch {
      // wait
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`Server at ${url} not responding`);
}

async function run() {
  await waitForServer(BASE_URL);

  const tempUserDataDir = path.resolve("tmp/edge-cdp-" + Date.now());
  fs.mkdirSync(tempUserDataDir, { recursive: true });

  const edgeProcess = spawn(EDGE_PATH, [
    `--remote-debugging-port=${CDP_PORT}`,
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--no-first-run",
    "--no-default-browser-check",
    `--user-data-dir=${tempUserDataDir}`,
    "about:blank",
  ]);

  try {
    let wsUrl = null;
    for (let i = 0; i < 20; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
        const pages = await res.json();
        const page = pages.find((p) => p.type === "page") || pages[0];
        if (page?.webSocketDebuggerUrl) {
          wsUrl = page.webSocketDebuggerUrl;
          console.log(`Connected to target page: ${page.title || page.url} (${page.type})`);
          break;
        }
      } catch {
        // wait
      }
      await new Promise((r) => setTimeout(r, 500));
    }

    if (!wsUrl) throw new Error("Could not connect to Edge DevTools WebSocket");

    const client = new CDPClient(wsUrl);
    await client.connect();
    await client.send("Page.enable");
    await client.send("DOM.enable");

    console.log("\n=== 1. Mobile 390x844: New Arabic Headline & Hero ===");
    await client.setViewport(390, 844, true);
    await client.navigate(`${BASE_URL}/`);
    await client.screenshot("after_homepage_mobile_390.png");

    const headlineText = await client.evaluate(`document.querySelector("h1")?.innerText`);
    console.log("Mobile H1 text:", JSON.stringify(headlineText));

    console.log("\n=== 2. Mobile 390x844: Open Navigation Drawer ===");
    await client.evaluate(`
      const btn = document.querySelector("button[aria-label='Toggle menu'], button[aria-label='القائمة']");
      if (btn) btn.click();
    `);
    await new Promise((r) => setTimeout(r, 800));
    await client.screenshot("after_mobile_drawer.png");

    console.log("\n=== 3. Tablet 768x1024: 2-Column Cards Layout & Balanced Header ===");
    await client.setViewport(768, 1024, false);
    await client.navigate(`${BASE_URL}/`);
    await client.screenshot("after_homepage_tablet_768.png");

    console.log("\n=== 4. Templates: Celebration Filter & Use Template CTA ===");
    await client.setViewport(1280, 800, false);
    await client.navigate(`${BASE_URL}/templates?category=celebration`);
    await client.screenshot("after_templates_celebration.png");

    const celebrationTpl = await client.evaluate(`
      Array.from(document.querySelectorAll("h3")).map(h => h.innerText)
    `);
    console.log("Celebration templates shown:", celebrationTpl);

    console.log("\n=== 5. Events New Journey from Celebration ===");
    await client.navigate(`${BASE_URL}/events/new?templateId=celebration-joy&category=celebration&eventType=PRIVATE`);
    await client.screenshot("after_events_new_celebration.png");

    const celebrationState = await client.evaluate(`({
      eventName: document.querySelector("input[name='name']")?.value || document.querySelector("h1")?.innerText,
      eventTypeSelected: document.querySelector("button[data-event-type='PRIVATE']")?.getAttribute("class")?.includes("border-[#BC9368]"),
      weddingSelected: document.querySelector("button[data-event-type='WEDDING']")?.getAttribute("class")?.includes("border-[#BC9368]"),
      templateBadge: document.body.innerText.includes("celebration-joy")
    })`);
    console.log("Celebration creation state:", celebrationState);

    console.log("\n=== 6. Events New Journey from Graduation ===");
    await client.navigate(`${BASE_URL}/events/new?templateId=graduation-honors&category=graduation&eventType=GRADUATION`);
    await client.screenshot("after_events_new_graduation.png");

    const graduationState = await client.evaluate(`({
      eventName: document.querySelector("input[name='name']")?.value,
      graduationSelected: document.querySelector("button[data-event-type='GRADUATION']")?.getAttribute("class")?.includes("border-[#BC9368]"),
      weddingSelected: document.querySelector("button[data-event-type='WEDDING']")?.getAttribute("class")?.includes("border-[#BC9368]"),
      templateBadge: document.body.innerText.includes("graduation-honors")
    })`);
    console.log("Graduation creation state:", graduationState);

    console.log("\n=== 7. English Homepage Desktop 1440x900 ===");
    await client.setViewport(1440, 900, false);
    await client.navigate(`${BASE_URL}/`);
    // Toggle language to English
    await client.evaluate(`
      const langBtn = Array.from(document.querySelectorAll("button")).find(b => b.innerText.includes("English") || b.innerText.includes("EN"));
      if (langBtn) langBtn.click();
    `);
    await new Promise((r) => setTimeout(r, 600));
    await client.screenshot("after_homepage_english_desktop.png");

    client.close();
    console.log("\n Acceptance suite completed successfully!");
  } finally {
    edgeProcess.kill();
  }
}

run().catch((err) => {
  console.error("Test error:", err);
  process.exit(1);
});
