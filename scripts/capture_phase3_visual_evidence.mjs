import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const CDP_PORT = 9260;
const BASE_URL = "http://localhost:3005";
const OUTPUT_DIR = "C:\\Users\\nasser hassoun\\.gemini\\antigravity\\brain\\71437bd6-50de-4c84-b5fd-42f8761f8bcc\\screenshots\\wedding_preview";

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
      }, 15000);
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

  async navigate(url) {
    await this.send("Page.navigate", { url });
    await new Promise((r) => setTimeout(r, 2500));
  }

  async setViewport(width, height) {
    await this.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: false,
    });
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
    return res?.result?.value;
  }

  close() {
    if (this.ws) {
      this.ws.close();
    }
  }
}

async function main() {
  console.log("Starting headless Edge on port", CDP_PORT);
  const tempUserDataDir = path.resolve("tmp/edge-cdp-phase3-" + Date.now());
  fs.mkdirSync(tempUserDataDir, { recursive: true });

  const browserProc = spawn(EDGE_PATH, [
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
      await new Promise((r) => setTimeout(r, 600));
    }

    if (!wsUrl) throw new Error("Could not connect to Edge DevTools WebSocket");

    const client = new CDPClient(wsUrl);
    await client.connect();
    await client.send("Page.enable");
    await client.send("Network.enable");

    // 1. Get Admin Session Cookie
    console.log("\n--- Logging in as Super Admin ---");
    const adminLoginRes = await fetch(`${BASE_URL}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "admin@invailix.test", password: "AdminPass2026!" }),
    });
    const adminRawCookie = adminLoginRes.headers.get("set-cookie");
    const adminSessionVal = adminRawCookie?.match(/sharrifna_session=([^;]+)/)?.[1];
    console.log("Admin session token extracted:", !!adminSessionVal);

    // Set cookie in browser
    await client.send("Network.setCookie", {
      name: "sharrifna_session",
      value: adminSessionVal,
      domain: "localhost",
      path: "/",
    });

    // 2. Navigate to Admin Console
    await client.setViewport(1440, 900);
    console.log("Navigating to http://localhost:3005/admin");
    await client.navigate(`${BASE_URL}/admin`);
    await new Promise((r) => setTimeout(r, 2000));
    await client.screenshot("12_admin_console_dashboard.png");

    // 3. Get Organizer Session Cookie
    console.log("\n--- Logging in as Organizer ---");
    const orgLoginRes = await fetch(`${BASE_URL}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "organizer@invailix.test", password: "Password123!" }),
    });
    const orgRawCookie = orgLoginRes.headers.get("set-cookie");
    const orgSessionVal = orgRawCookie?.match(/sharrifna_session=([^;]+)/)?.[1];
    console.log("Organizer session token extracted:", !!orgSessionVal);

    await client.send("Network.clearBrowserCookies");
    await client.send("Network.setCookie", {
      name: "sharrifna_session",
      value: orgSessionVal,
      domain: "localhost",
      path: "/",
    });

    // Find the event ID
    const eventsRes = await fetch(`${BASE_URL}/api/v1/events`, {
      headers: { Cookie: `sharrifna_session=${orgSessionVal}` },
    });
    const eventsData = await eventsRes.json();
    const eventId = eventsData.data?.[0]?.id;
    console.log("Found event ID for organizer:", eventId);

    if (eventId) {
      console.log(`Navigating directly to guests tab: http://localhost:3005/events/${eventId}?tab=guests`);
      await client.navigate(`${BASE_URL}/events/${eventId}?tab=guests`);
      await new Promise((r) => setTimeout(r, 3000));
      await client.screenshot("13_guest_manager_token_secure.png");
    }

    client.close();
    console.log("\nEvidence capture completed successfully!");
  } finally {
    browserProc.kill();
  }
}

main().catch(console.error);
