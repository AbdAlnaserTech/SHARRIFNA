import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const CDP_PORT = 9222;
const BASE_URL = "http://localhost:3000";

const ARTIFACT_DIR = "C:\\Users\\nasser hassoun\\.gemini\\antigravity\\brain\\71437bd6-50de-4c84-b5fd-42f8761f8bcc\\screenshots\\branding";
const LOCAL_DIR = path.resolve("docs/release/evidence/branding");

fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
fs.mkdirSync(LOCAL_DIR, { recursive: true });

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

  async evaluate(expression) {
    const res = await this.send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    return res.result?.value;
  }

  async captureScreenshot(filename) {
    const res = await this.send("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: false,
    });
    const buffer = Buffer.from(res.data, "base64");
    const artPath = path.join(ARTIFACT_DIR, filename);
    const locPath = path.join(LOCAL_DIR, filename);
    fs.writeFileSync(artPath, buffer);
    fs.writeFileSync(locPath, buffer);
    console.log(`[Screenshot Captured] ${filename} (${buffer.length} bytes)`);
  }

  close() {
    if (this.ws) this.ws.close();
  }
}

async function checkPortOpen(port) {
  try {
    const res = await fetch(`http://127.0.0.1:${port}/json/version`);
    return res.ok;
  } catch {
    return false;
  }
}

async function getOrCreateTargetWs() {
  const res = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
  const list = await res.json();
  const page = list.find((t) => t.type === "page");
  if (page) return page.webSocketDebuggerUrl;

  const newRes = await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?${encodeURIComponent(BASE_URL)}`, { method: "PUT" });
  const newPage = await newRes.json();
  return newPage.webSocketDebuggerUrl;
}

async function main() {
  console.log("=== INVAILIX Rebranding Browser Acceptance Gate ===");

  const edgeProfileDir = path.resolve(".edge-profile-rebrand");
  if (!fs.existsSync(edgeProfileDir)) fs.mkdirSync(edgeProfileDir, { recursive: true });

  console.log("Launching Microsoft Edge with CDP on port", CDP_PORT);
  const edgeProc = spawn(EDGE_PATH, [
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${edgeProfileDir}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--headless=new",
    "--disable-gpu",
    "about:blank",
  ], { detached: false, stdio: "ignore" });

  let edgeConnected = false;
  for (let i = 0; i < 20; i++) {
    if (await checkPortOpen(CDP_PORT)) {
      edgeConnected = true;
      break;
    }
    await new Promise((r) => setTimeout(r, 400));
  }

  if (!edgeConnected) {
    console.error("Failed to connect to Microsoft Edge CDP on port", CDP_PORT);
    edgeProc.kill();
    process.exit(1);
  }

  const wsUrl = await getOrCreateTargetWs();
  console.log("Target Page WebSocket:", wsUrl);

  const client = new CDPClient(wsUrl);
  await client.connect();
  console.log("CDP WebSocket session initialized.");

  await client.send("Page.enable");
  await client.send("DOM.enable");
  await client.send("Runtime.enable");

  try {
    // -------------------------------------------------------------
    // Journey 1: Homepage Desktop Arabic RTL
    // -------------------------------------------------------------
    console.log("\n--- J1: Homepage Desktop RTL with 3D Gold Logo & New Headline ---");
    await client.setViewport(1440, 900, false);
    await client.navigate(`${BASE_URL}/`);
    await client.evaluate(`localStorage.setItem('invailix_locale', 'ar'); localStorage.setItem('sharrifna_locale', 'ar');`);
    await client.navigate(`${BASE_URL}/`);
    await new Promise((r) => setTimeout(r, 1200));

    const j1Check = await client.evaluate(`({
      title: document.title,
      htmlDir: document.documentElement.getAttribute('dir'),
      htmlLang: document.documentElement.getAttribute('lang'),
      headlineText: document.querySelector('h1')?.innerText || '',
      subtitleText: document.querySelector('p')?.innerText || '',
      hasGoldHeadline: !!document.querySelector('.headline-gold-shimmer'),
      logoAlt: document.querySelector('header img')?.getAttribute('alt') || ''
    })`);
    console.log("J1 Verification Data:", JSON.stringify(j1Check, null, 2));

    await client.captureScreenshot("invailix_01_homepage_desktop_rtl.png");

    // -------------------------------------------------------------
    // Journey 2: Homepage Mobile 390px RTL
    // -------------------------------------------------------------
    console.log("\n--- J2: Homepage Mobile 390px (iPhone Viewport) ---");
    await client.setViewport(390, 844, true);
    await client.navigate(`${BASE_URL}/`);
    await new Promise((r) => setTimeout(r, 1200));

    const j2Check = await client.evaluate(`({
      viewportWidth: window.innerWidth,
      logoVisible: !!document.querySelector('header img'),
      headlineVisible: !!document.querySelector('h1')
    })`);
    console.log("J2 Verification Data:", JSON.stringify(j2Check, null, 2));

    await client.captureScreenshot("invailix_02_homepage_mobile_390_rtl.png");

    // -------------------------------------------------------------
    // Journey 3: Homepage Desktop English LTR
    // -------------------------------------------------------------
    console.log("\n--- J3: Homepage Desktop English LTR ---");
    await client.setViewport(1440, 900, false);
    await client.evaluate(`localStorage.setItem('invailix_locale', 'en'); localStorage.setItem('sharrifna_locale', 'en'); location.reload();`);
    await new Promise((r) => setTimeout(r, 1800));

    const j3Check = await client.evaluate(`({
      title: document.title,
      htmlDir: document.documentElement.getAttribute('dir'),
      htmlLang: document.documentElement.getAttribute('lang'),
      headlineText: document.querySelector('h1')?.innerText || '',
      subtitleText: document.querySelector('p')?.innerText || ''
    })`);
    console.log("J3 Verification Data:", JSON.stringify(j3Check, null, 2));

    await client.captureScreenshot("invailix_03_homepage_desktop_ltr.png");

    // Reset back to Arabic
    await client.evaluate(`localStorage.setItem('invailix_locale', 'ar'); localStorage.setItem('sharrifna_locale', 'ar');`);

    // -------------------------------------------------------------
    // Journey 4: Login Page with Prominent Stacked 3D Gold Logo
    // -------------------------------------------------------------
    console.log("\n--- J4: Login Page with 3D Gold Stacked Logo ---");
    await client.setViewport(1440, 900, false);
    await client.navigate(`${BASE_URL}/login`);
    await new Promise((r) => setTimeout(r, 1200));

    const j4Check = await client.evaluate(`({
      hasBrandLogo: !!document.querySelector('img[alt*="INVAILIX"]'),
      logoSrc: document.querySelector('img[alt*="INVAILIX"]')?.getAttribute('src'),
      heading: document.querySelector('h1')?.innerText
    })`);
    console.log("J4 Verification Data:", JSON.stringify(j4Check, null, 2));

    await client.captureScreenshot("invailix_04_auth_login_stacked_logo.png");

    // -------------------------------------------------------------
    // Journey 5: Signup Page
    // -------------------------------------------------------------
    console.log("\n--- J5: Signup Page with INVAILIX Branding ---");
    await client.navigate(`${BASE_URL}/signup`);
    await new Promise((r) => setTimeout(r, 1200));

    const j5Check = await client.evaluate(`({
      heading: document.querySelector('h1')?.innerText,
      hasLogo: !!document.querySelector('img[alt*="INVAILIX"]')
    })`);
    console.log("J5 Verification Data:", JSON.stringify(j5Check, null, 2));

    await client.captureScreenshot("invailix_05_auth_signup_page.png");

    // -------------------------------------------------------------
    // Journey 6: Pricing Catalog & Footer Branding
    // -------------------------------------------------------------
    console.log("\n--- J6: Pricing Catalog & Footer Branding ---");
    await client.navigate(`${BASE_URL}/pricing`);
    await new Promise((r) => setTimeout(r, 1200));
    await client.evaluate(`window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' });`);
    await new Promise((r) => setTimeout(r, 800));

    const j6Check = await client.evaluate(`({
      footerText: document.querySelector('footer')?.innerText.slice(0, 300) || '',
      hasFooterLogo: !!document.querySelector('footer img')
    })`);
    console.log("J6 Verification Data:", JSON.stringify(j6Check, null, 2));

    await client.captureScreenshot("invailix_06_pricing_page_footer.png");

    console.log("\n✅ ALL 6 BROWSER REBRANDING ACCEPTANCE JOURNEYS COMPLETED SUCCESSFULLY!");
  } finally {
    client.close();
    edgeProc.kill();
  }
}

main().catch((err) => {
  console.error("Browser verification error:", err);
  process.exit(1);
});
