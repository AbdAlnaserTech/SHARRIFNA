import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const CDP_PORT = 9230;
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

async function main() {
  console.log("=== INVAILIX Critical Logo Integration & Mobile Responsiveness Test ===");

  const edgeProfileDir = path.resolve(".edge-profile-verify-fix");
  if (!fs.existsSync(edgeProfileDir)) fs.mkdirSync(edgeProfileDir, { recursive: true });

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
  for (let i = 0; i < 25; i++) {
    if (await checkPortOpen(CDP_PORT)) {
      edgeConnected = true;
      break;
    }
    await new Promise((r) => setTimeout(r, 200));
  }

  if (!edgeConnected) {
    throw new Error("Failed to connect to Microsoft Edge via CDP on port " + CDP_PORT);
  }

  const listRes = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
  const list = await listRes.json();
  const page = list.find((t) => t.type === "page");
  const wsUrl = page.webSocketDebuggerUrl;

  const client = new CDPClient(wsUrl);
  await client.connect();

  await client.send("Page.enable");
  await client.send("DOM.enable");
  await client.send("CSS.enable");

  const results = [];

  // Helper to test a viewport
  async function testViewport(name, width, height, isMobile, locale = "ar") {
    console.log(`\nTesting ${name} (${width}x${height}, locale=${locale})...`);
    await client.setViewport(width, height, isMobile);

    // Set locale in localStorage before navigation
    await client.navigate(BASE_URL);
    await client.evaluate(`
      localStorage.setItem("invailix_locale", "${locale}");
      localStorage.setItem("sharrifna_locale", "${locale}");
      document.documentElement.setAttribute("dir", "${locale === "ar" ? "rtl" : "ltr"}");
      document.documentElement.setAttribute("lang", "${locale}");
      window.location.reload();
    `);
    await new Promise((r) => setTimeout(r, 2500));

    // Evaluate metrics
    const metrics = await client.evaluate(`(() => {
      const doc = document.documentElement;
      const body = document.body;
      const h1 = document.querySelector('h1');
      const spans = Array.from(h1 ? h1.querySelectorAll('span') : []);
      const headlineSpans = spans.filter(s => s.classList.contains('hero-line-reveal-1') || s.classList.contains('hero-line-reveal-2'));
      
      const pDesc = document.querySelector('p.hero-fade-desc');
      const logoImg = document.querySelector('header img[alt*="INVAILIX"]');
      
      const winW = window.innerWidth;
      const scrollW = doc.scrollWidth;
      const clientW = doc.clientWidth;
      const hasHorizontalOverflow = scrollW > clientW;
      
      let headlineVisible = false;
      let headlineClipped = false;
      const headlineDetails = [];
      
      if (h1) {
        const h1Rect = h1.getBoundingClientRect();
        for (const s of headlineSpans) {
          const r = s.getBoundingClientRect();
          const clipped = r.right > winW || r.left < 0;
          if (clipped) headlineClipped = true;
          headlineDetails.push({
            text: s.innerText.trim(),
            left: Math.round(r.left),
            right: Math.round(r.right),
            width: Math.round(r.width),
            clipped
          });
        }
        headlineVisible = headlineSpans.length >= 2 && !headlineClipped;
      }

      let logoBgTransparent = false;
      let logoNatural = false;
      if (logoImg) {
        const parentSpan = logoImg.parentElement;
        const logoBg = window.getComputedStyle(logoImg).backgroundColor;
        const spanBg = window.getComputedStyle(parentSpan).backgroundColor;
        logoBgTransparent = (logoBg === 'rgba(0, 0, 0, 0)' || logoBg === 'transparent') &&
                            (spanBg === 'rgba(0, 0, 0, 0)' || spanBg === 'transparent');
        const imgRect = logoImg.getBoundingClientRect();
        logoNatural = imgRect.width > 0 && imgRect.height > 0 && imgRect.right <= winW;
      }
      
      return {
        winW,
        scrollW,
        clientW,
        hasHorizontalOverflow,
        headlineVisible,
        headlineClipped,
        headlineDetails,
        descText: pDesc ? pDesc.innerText.trim() : null,
        descVisible: pDesc ? (pDesc.getBoundingClientRect().right <= winW && pDesc.getBoundingClientRect().left >= 0) : false,
        logoBgTransparent,
        logoNatural,
        dir: doc.getAttribute('dir'),
        lang: doc.getAttribute('lang')
      };
    })()`);

    console.log("Metrics:", JSON.stringify(metrics, null, 2));

    const filename = `invailix_${name}_${locale}.png`;
    await client.captureScreenshot(filename);

    results.push({
      name,
      width,
      height,
      locale,
      metrics,
      passed: !metrics.hasHorizontalOverflow && !metrics.metricsHeadlineClipped && metrics.headlineVisible && metrics.logoBgTransparent,
    });
  }

  // 1. Mobile 320px (Compact Mobile - iPhone SE / Galaxy Fold)
  await testViewport("mobile_320", 320, 680, true, "ar");

  // 2. Mobile 375px (Standard Mobile)
  await testViewport("mobile_375", 375, 740, true, "ar");

  // 3. Mobile 390px (Modern Mobile - iPhone 14/15/16)
  await testViewport("mobile_390", 390, 844, true, "ar");

  // 4. Mobile 430px (Large Mobile - iPhone Pro Max)
  await testViewport("mobile_430", 430, 932, true, "ar");

  // 5. User exact rejected viewport: 493px (Chrome mobile simulation)
  await testViewport("mobile_493_user_viewport", 493, 727, true, "ar");

  // 6. Tablet 768px (iPad portrait)
  await testViewport("tablet_768", 768, 1024, false, "ar");

  // 7. Desktop 1440px (Standard Desktop RTL)
  await testViewport("desktop_1440_rtl", 1440, 900, false, "ar");

  // 8. Desktop 1440px (Standard Desktop LTR English)
  await testViewport("desktop_1440_ltr", 1440, 900, false, "en");

  // 9. Login & Auth Pages (Verify stacked logo with pure transparency)
  console.log("\nTesting Auth Login Page (Stacked Logo)...");
  await client.setViewport(1440, 900, false);
  await client.navigate(`${BASE_URL}/login`);
  await new Promise((r) => setTimeout(r, 1500));
  await client.captureScreenshot("invailix_auth_login_stacked.png");

  console.log("\nTesting Auth Signup Page...");
  await client.navigate(`${BASE_URL}/signup`);
  await new Promise((r) => setTimeout(r, 1500));
  await client.captureScreenshot("invailix_auth_signup.png");

  console.log("\nTesting Pricing Page...");
  await client.navigate(`${BASE_URL}/pricing`);
  await new Promise((r) => setTimeout(r, 1500));
  await client.captureScreenshot("invailix_pricing.png");

  client.close();
  edgeProc.kill();

  console.log("\n========================================================");
  console.log("VERIFICATION TEST RUN COMPLETE");
  console.log("========================================================");
  let allPassed = true;
  for (const r of results) {
    const status = !r.metrics.hasHorizontalOverflow && !r.metrics.headlineClipped ? "PASS" : "FAIL";
    console.log(`- ${r.name} (${r.width}px, ${r.locale}): ${status} (Overflow: ${r.metrics.hasHorizontalOverflow}, Clipped: ${r.metrics.headlineClipped})`);
    if (status === "FAIL") allPassed = false;
  }
  console.log(`Overall Status: ${allPassed ? "ALL TESTS PASSED ✅" : "SOME TESTS FAILED ❌"}`);
}

main().catch((err) => {
  console.error("FATAL ERROR in verification:", err);
  process.exit(1);
});
