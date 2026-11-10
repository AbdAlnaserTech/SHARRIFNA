import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const CDP_PORT = 9223; // Use distinct port 9223 to avoid conflicts
const BASE_URL_LAN = "http://192.168.43.16:3000";
const BASE_URL_LOCAL = "http://localhost:3000";
const ARTIFACT_DIR = "C:\\Users\\nasser hassoun\\.gemini\\antigravity\\brain\\71437bd6-50de-4c84-b5fd-42f8761f8bcc\\screenshots\\browser-acceptance";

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

  async setViewport(width, height) {
    await this.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: false,
      screenOrientation: { angle: 0, type: "landscapePrimary" },
    });
  }

  async navigate(url, waitMs = 2500) {
    await this.send("Page.navigate", { url });
    await new Promise((r) => setTimeout(r, waitMs));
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
    const shot = await this.send("Page.captureScreenshot", { format: "png" });
    const buffer = Buffer.from(shot.data, "base64");
    const artifactPath = path.join(ARTIFACT_DIR, filename);
    fs.writeFileSync(artifactPath, buffer);
    console.log(`[SCREENSHOT] Saved: ${filename} (${buffer.length} bytes)`);
    return buffer;
  }

  async getCookies() {
    const res = await this.send("Network.getCookies");
    return res.cookies || [];
  }

  async close() {
    if (this.ws) {
      this.ws.close();
    }
  }
}

async function run() {
  console.log("=== SHARRIFNA REAL BROWSER REGISTRATION VERIFICATION ===");
  const testId = Date.now();
  const userDataDir = path.resolve(`.edge-profile-verify-${testId}`);

  console.log(`Launching Edge headless on CDP port ${CDP_PORT}...`);
  const tempUserDir = `C:\\Users\\nasser hassoun\\AppData\\Local\\Temp\\edge_verify_${testId}`;
  const edgeProc = spawn(
    EDGE_PATH,
    [
      "--headless=new",
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${tempUserDir}`,
      "--disable-gpu",
      "--no-first-run",
    ],
    { detached: true, stdio: "ignore" }
  );
  edgeProc.unref();

  let isEdgeRunning = false;
  for (let i = 0; i < 20; i++) {
    await new Promise((r) => setTimeout(r, 500));
    try {
      const vres = await fetch(`http://127.0.0.1:${CDP_PORT}/json/version`);
      if (vres.ok) {
        isEdgeRunning = true;
        const v = await vres.json();
        console.log(`Edge CDP ready: ${v.Browser}`);
        break;
      }
    } catch {}
  }

  if (!isEdgeRunning) {
    throw new Error("Edge did not start in time on port " + CDP_PORT);
  }

  try {
    const targetRes = await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?${encodeURIComponent(BASE_URL_LAN + "/signup")}`, { method: "PUT" });
    const target = await targetRes.json();
    const cdp = new CDPClient(target.webSocketDebuggerUrl);
    await cdp.connect();

    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Network.enable");
    await cdp.setViewport(1440, 900);

    console.log(`Navigated to ${BASE_URL_LAN}/signup in real browser`);
    await new Promise((r) => setTimeout(r, 2000));

    // Capture initial signup form
    await cdp.captureScreenshot("35_signup_form_network_ip_1440.png");

    const testEmail = `real.organizer.${testId}@sharrifna.sa`;
    const testFullName = "أحمد التميمي";
    const testOrgName = "مؤسسة التميمي للفعاليات الفاخرة";
    const testPassword = "Password123!";

    console.log(`Filling out signup form in real browser for email: ${testEmail}...`);

    // Fill form fields through React-compatible native prototype setter
    const fillResult = await cdp.evaluate(`(() => {
      const inputs = Array.from(document.querySelectorAll('input'));
      const nameInput = inputs[0];
      const orgInput = inputs[1];
      const emailInput = inputs[2];
      const passInput = inputs[3];

      function setReactVal(input, val) {
        if (!input) return false;
        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
        if (nativeSetter) {
          nativeSetter.call(input, val);
        } else {
          input.value = val;
        }
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
        return true;
      }

      const res = {
        nameSet: setReactVal(nameInput, "${testFullName}"),
        orgSet: setReactVal(orgInput, "${testOrgName}"),
        emailSet: setReactVal(emailInput, "${testEmail}"),
        passSet: setReactVal(passInput, "${testPassword}"),
        inputsFinal: inputs.map(i => ({ type: i.type, placeholder: i.placeholder, val: i.value }))
      };
      return res;
    })()`);
    console.log("Form fill result:", JSON.stringify(fillResult, null, 2));

    await new Promise((r) => setTimeout(r, 500));
    await cdp.captureScreenshot("36_signup_form_filled_1440.png");

    // Click submit button in the real browser
    console.log("Submitting signup form in real browser...");
    const submitResult = await cdp.evaluate(`(() => {
      const submitBtn = document.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.click();
        return { clicked: true, text: submitBtn.innerText };
      }
      return { clicked: false };
    })()`);
    console.log("Submit button click:", submitResult);

    // Wait for signup processing and dashboard redirect
    console.log("Waiting for signup processing and dashboard redirect...");
    await new Promise((r) => setTimeout(r, 4000));

    const pageInfo = await cdp.evaluate(`(() => {
      return {
        url: window.location.href,
        title: document.title,
        errorAlert: document.querySelector('.bg-red-950')?.innerText || null,
        bodyTextSnippet: document.body.innerText.substring(0, 300)
      };
    })()`);
    console.log("Page info after submit:", JSON.stringify(pageInfo, null, 2));

    const currentUrl = pageInfo.url;

    // Capture screenshot after signup
    await cdp.captureScreenshot("37_dashboard_after_signup_1440.png");

    // Check cookies issued to the browser
    const cookies = await cdp.getCookies();
    const sessionCookie = cookies.find((c) => c.name === "sharrifna_session");
    console.log("Session cookie issued:", sessionCookie ? { name: sessionCookie.name, domain: sessionCookie.domain, path: sessionCookie.path, httpOnly: sessionCookie.httpOnly } : "NOT FOUND");

    // Check database records directly
    const userInDb = await prisma.user.findUnique({
      where: { email: testEmail },
      include: { memberships: { include: { organization: true } } },
    });
    console.log("Database User Record:", userInDb ? {
      id: userInDb.id,
      email: userInDb.email,
      fullName: userInDb.fullName,
      organizations: userInDb.memberships.map((m) => ({ id: m.organization.id, name: m.organization.name, role: m.role }))
    } : "NOT FOUND IN DB");

    // Verification asserts
    if (!userInDb) throw new Error("FAIL: User was not created in database!");
    if (userInDb.memberships.length === 0) throw new Error("FAIL: Organization membership was not created in database!");
    if (!sessionCookie) throw new Error("FAIL: sharrifna_session cookie was not issued to the browser!");
    if (!currentUrl.includes("/dashboard")) throw new Error(`FAIL: Browser did not land on /dashboard, got: ${currentUrl}`);

    console.log(">>> SUCCESS: Real browser signup, database creation, session cookie, and dashboard landing VERIFIED!");

    // Cleanup target
    await cdp.close();
    await fetch(`http://127.0.0.1:${CDP_PORT}/json/close/${target.id}`);
  } finally {
    if (edgeProc) {
      try { process.kill(edgeProc.pid); } catch {}
    }
    await prisma.$disconnect();
    try {
      fs.rmSync(tempUserDir, { recursive: true, force: true });
    } catch {}
  }
}

run().catch((err) => {
  console.error("FATAL ERROR IN VERIFICATION:", err);
  process.exit(1);
});
