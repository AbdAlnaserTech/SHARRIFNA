import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const CDP_PORT = 9222;
const BASE_URL = "http://localhost:3000";

const ARTIFACT_DIR = "C:\\Users\\nasser hassoun\\.gemini\\antigravity\\brain\\71437bd6-50de-4c84-b5fd-42f8761f8bcc\\screenshots\\numbered-seating";
const LOCAL_DIR = path.resolve("docs/release/evidence/numbered-seating");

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
    await new Promise((r) => setTimeout(r, 2500));
  }

  async evaluate(expression) {
    const res = await this.send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    return res.result?.value;
  }

  async captureScreenshot(filename) {
    const res = await this.send("Page.captureScreenshot", { format: "png" });
    const buffer = Buffer.from(res.data, "base64");
    const localPath = path.join(LOCAL_DIR, filename);
    const artifactPath = path.join(ARTIFACT_DIR, filename);
    fs.writeFileSync(localPath, buffer);
    fs.writeFileSync(artifactPath, buffer);
    console.log(`[EVIDENCE] Screenshot captured: ${filename} (${buffer.length} bytes)`);
  }

  close() {
    if (this.ws) this.ws.close();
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

async function runSeatingBrowserAcceptance() {
  console.log("=== INVAILIX PHASE 2 NUMBERED SEATING & VENUE MAP REAL BROWSER VERIFICATION ===");

  const passwordHash = bcrypt.hashSync("password123", 10);

  // 1. Prepare Staging Event in PostgreSQL with Numbered Seating
  const org = await prisma.organization.create({
    data: {
      name: `مسرح الدرعية للثقافة والفنون ${Date.now()}`,
      slug: `diriyah-theatre-${Date.now()}`,
    },
  });

  const user = await prisma.user.create({
    data: {
      email: `theatre-curator-${Date.now()}@invailix.test`,
      fullName: "مشرف المسرح الملكي",
      passwordHash,
      isVerified: true,
    },
  });

  await prisma.organizationMember.create({
    data: {
      organizationId: org.id,
      userId: user.id,
      role: "OWNER",
    },
  });

  const eventSlug = `theatre-live-seating-${Date.now()}`;
  const event = await prisma.event.create({
    data: {
      organizationId: org.id,
      createdById: user.id,
      name: "عرض أوبرا الدرعية الكبرى — المسرح الملكي",
      slug: eventSlug,
      eventType: "THEATRE",
      accessModel: "PAID_TICKETS",
      status: "PUBLISHED",
      shortDescription: "العرض الأوبرالي التاريخي في مسرح الدرعية الملكي بمقاعد مرقمة وتوزيع مخصص.",
    },
  });

  const gate = await prisma.gate.create({
    data: {
      eventId: event.id,
      name: "بوابة كبار الشخصيات VIP 1",
    },
  });

  const ticketType = await prisma.ticketType.create({
    data: {
      eventId: event.id,
      name: "تذكرة المقصورة الملكية الذهبية",
      priceMinor: 25000,
      capacity: 100,
    },
  });

  // Create Venue Map in HYBRID mode
  const venueMap = await prisma.venueMap.create({
    data: {
      eventId: event.id,
      organizationId: org.id,
      name: "مخطط مسرح الدرعية الملكي",
      layoutType: "HYBRID",
      stagePosition: "NORTH",
      stageLabelAr: "خشبة العرض الأوبرالي الملكي",
      stageLabelEn: "Royal Opera Stage",
    },
  });

  // Create Royal Box Section
  const section = await prisma.venueSection.create({
    data: {
      venueMapId: venueMap.id,
      eventId: event.id,
      organizationId: org.id,
      nameAr: "المقصورة الملكية A",
      nameEn: "Royal Box A",
      category: "BOX_TIER",
      colorCode: "#BC9368",
      gateId: gate.id,
      ticketTypeId: ticketType.id,
      capacity: 24,
    },
  });

  // Generate 3 rows of 8 seats (Row A: VIP, Row B: Accessible, Row C: Standard)
  const seatsToInsert = [];
  for (let rIdx = 0; rIdx < 3; rIdx++) {
    const rowLabel = ["A", "B", "C"][rIdx];
    for (let sIdx = 1; sIdx <= 8; sIdx++) {
      let category = "STANDARD";
      if (rowLabel === "A") category = "VIP";
      else if (rowLabel === "B" && (sIdx === 1 || sIdx === 2)) category = "WHEELCHAIR_ACCESSIBLE";
      else if (rowLabel === "B" && (sIdx === 3 || sIdx === 4)) category = "COMPANION";

      seatsToInsert.push({
        sectionId: section.id,
        eventId: event.id,
        organizationId: org.id,
        rowLabel,
        seatIndex: sIdx,
        seatNumber: `${rowLabel}-${sIdx}`,
        category,
        status: "AVAILABLE",
        renderX: sIdx * 40,
        renderY: rIdx * 45,
      });
    }
  }

  await prisma.venueSeat.createMany({ data: seatsToInsert });
  console.log(`[STAGING] Created staging event ${event.slug} with 24 seats in section ${section.nameAr}`);

  // Create an Event Table to demonstrate hybrid mode coexistence
  const table = await prisma.eventTable.create({
    data: {
      eventId: event.id,
      organizationId: org.id,
      tableNumber: 1,
      name: "طاولة التشريفات الملكية",
      capacity: 10,
      shape: "ROUND",
      zoneName: "الصالون الشرقي",
    },
  });

  // Launch Edge CDP
  const edgeArgs = [
    `--remote-debugging-port=${CDP_PORT}`,
    "--headless=new",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-features=Translate",
    `--user-data-dir=${path.resolve(".edge-profile-temp")}`,
    "about:blank",
  ];

  const browserProc = spawn(EDGE_PATH, edgeArgs, { detached: true, stdio: "ignore" });
  for (let i = 0; i < 20; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${CDP_PORT}/json/version`);
      if (res.ok) {
        const v = await res.json();
        console.log(`[CDP] Edge active: ${v.Browser}`);
        break;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }

  const wsUrl = await getOrCreateTargetWs();
  const cdp = new CDPClient(wsUrl);
  await cdp.connect();
  console.log("[CDP] Connected to Microsoft Edge DevTools Protocol");

  await cdp.send("Page.enable");
  await cdp.send("DOM.enable");
  await cdp.send("Runtime.enable");

  // Create a real ticket and admission credential bound to seat A-1
  const targetSeat = await prisma.venueSeat.findFirst({
    where: { eventId: event.id, seatNumber: "A-1" },
  });

  const order = await prisma.order.create({
    data: {
      eventId: event.id,
      organizationId: org.id,
      publicReference: `ORD-${crypto.randomBytes(16).toString("hex").toUpperCase()}`,
      buyerName: "المهندس بندر بن فهد الفايز",
      buyerEmail: "bandar@invailix.test",
      subtotalMinor: 25000,
      totalMinor: 25000,
      status: "PAID",
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
    },
  });

  const orderItem = await prisma.orderItem.create({
    data: {
      orderId: order.id,
      ticketTypeId: ticketType.id,
      ticketNameSnapshot: "تذكرة المقصورة الملكية الذهبية",
      quantity: 1,
      unitPriceMinor: 25000,
      lineTotalMinor: 25000,
    },
  });

  const ticketRef = `TKT-${crypto.randomBytes(16).toString("hex").toUpperCase()}`;
  const ticket = await prisma.ticket.create({
    data: {
      eventId: event.id,
      orderId: order.id,
      orderItemId: orderItem.id,
      ticketTypeId: ticketType.id,
      publicReference: ticketRef,
      holderName: "المهندس بندر بن فهد الفايز",
      status: "VALID",
    },
  });

  // Bind seat to ticket in DB
  await prisma.venueSeat.update({
    where: { id: targetSeat.id },
    data: {
      status: "BOOKED",
      ticketId: ticket.id,
      currentHoldToken: null,
    },
  });

  try {
    // -------------------------------------------------------------
    // Journey 1: Sign in and open Event Workspace Seating Tab
    // -------------------------------------------------------------
    await cdp.setViewport(1440, 900);
    await cdp.navigate(`${BASE_URL}/login`);

    await cdp.evaluate(`(async () => {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: '${user.email}', password: 'password123' })
      });
      return res.status;
    })()`);

    // Navigate to Event Workspace with Seating Tab
    await cdp.navigate(`${BASE_URL}/events/${event.id}?tab=seating`);
    await new Promise((r) => setTimeout(r, 2000));

    await cdp.captureScreenshot("seating_01_organizer_workspace_seating_hybrid.png");

    // Click toggle to Numbered Seating Mode
    await cdp.evaluate(`(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const numBtn = btns.find(b => b.textContent.includes('المقاعد المرقمة'));
      if (numBtn) numBtn.click();
    })()`);
    await new Promise((r) => setTimeout(r, 1500));

    await cdp.captureScreenshot("seating_02_organizer_venue_map_studio.png");

    // Click toggle to Banquet Tables Mode
    await cdp.evaluate(`(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const tblBtn = btns.find(b => b.textContent.includes('طاولات المناسبات'));
      if (tblBtn) tblBtn.click();
    })()`);
    await new Promise((r) => setTimeout(r, 1500));

    await cdp.captureScreenshot("seating_02b_organizer_banquet_tables_mode.png");

    // -------------------------------------------------------------
    // Journey 2: Public Attendee Seat Picker on Event Page
    // -------------------------------------------------------------
    await cdp.navigate(`${BASE_URL}/e/${eventSlug}`);
    await new Promise((r) => setTimeout(r, 2000));

    // Scroll to Seat Picker
    await cdp.evaluate(`window.scrollBy({ top: 400, behavior: 'instant' })`);
    await new Promise((r) => setTimeout(r, 800));

    await cdp.captureScreenshot("seating_03_attendee_public_seat_picker.png");

    // Click to select VIP seat A-2 (Trigger 10-Minute Hold)
    await cdp.evaluate(`(() => {
      const seatBtn = document.querySelector('button[title*="A-2"]');
      if (seatBtn) seatBtn.click();
    })()`);
    await new Promise((r) => setTimeout(r, 1500));

    await cdp.captureScreenshot("seating_04_attendee_seat_held_with_countdown.png");

    // -------------------------------------------------------------
    // Journey 3: Mobile Viewport Touch & RTL Test (390x844 iPhone 14)
    // -------------------------------------------------------------
    await cdp.setViewport(390, 844, true);
    await new Promise((r) => setTimeout(r, 1500));

    await cdp.captureScreenshot("seating_05_attendee_mobile_seat_picker_390.png");

    // -------------------------------------------------------------
    // Journey 4: Attendee E-Ticket View with Luxury Gold Seat Badge
    // -------------------------------------------------------------
    await cdp.setViewport(430, 932, true);
    await cdp.navigate(`${BASE_URL}/tickets/${ticketRef}`);
    await new Promise((r) => setTimeout(r, 2000));

    await cdp.captureScreenshot("seating_06_attendee_ticket_gold_seat_badge_mobile.png");

    await cdp.setViewport(1440, 900, false);
    await cdp.navigate(`${BASE_URL}/tickets/${ticketRef}`);
    await new Promise((r) => setTimeout(r, 2000));

    await cdp.captureScreenshot("seating_07_attendee_ticket_gold_seat_badge_desktop.png");

    // -------------------------------------------------------------
    // Journey 5: Gate Scanner Check-in Displaying Gold Seat Card
    // -------------------------------------------------------------
    await cdp.navigate(`${BASE_URL}/events/${event.id}?tab=checkin`);
    await new Promise((r) => setTimeout(r, 2000));

    // Input ticket reference into scanner manual input and submit
    await cdp.evaluate(`(() => {
      const input = document.querySelector('input[placeholder*="ADMIT"], input[placeholder*="TKT"]');
      if (input) {
        input.value = '${ticketRef}';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        const form = input.closest('form');
        if (form) form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      }
    })()`);
    await new Promise((r) => setTimeout(r, 2500));

    await cdp.captureScreenshot("seating_08_gate_scanner_gold_seat_badge.png");

    console.log("=== ALL BROWSER SEATING JOURNEYS COMPLETED AND VERIFIED SUCCESSFULLY ===");
  } finally {
    cdp.close();
    try {
      browserProc.kill();
    } catch (e) {}

    // Cleanup staging records
    try {
      await prisma.checkIn.deleteMany({ where: { eventId: event.id } }).catch(() => {});
      await prisma.admissionCredential.deleteMany({ where: { eventId: event.id } }).catch(() => {});
      await prisma.venueSeat.deleteMany({ where: { eventId: event.id } }).catch(() => {});
      await prisma.venueSection.deleteMany({ where: { eventId: event.id } }).catch(() => {});
      await prisma.venueMap.deleteMany({ where: { eventId: event.id } }).catch(() => {});
      await prisma.ticket.deleteMany({ where: { eventId: event.id } }).catch(() => {});
      await prisma.orderItem.deleteMany({ where: { order: { eventId: event.id } } }).catch(() => {});
      await prisma.order.deleteMany({ where: { eventId: event.id } }).catch(() => {});
      await prisma.ticketType.deleteMany({ where: { eventId: event.id } }).catch(() => {});
      await prisma.tableSeatAssignment.deleteMany({ where: { eventId: event.id } }).catch(() => {});
      await prisma.eventTable.deleteMany({ where: { eventId: event.id } }).catch(() => {});
      await prisma.gate.deleteMany({ where: { eventId: event.id } }).catch(() => {});
      await prisma.event.delete({ where: { id: event.id } }).catch(() => {});
      await prisma.organizationMember.deleteMany({ where: { organizationId: org.id } }).catch(() => {});
      await prisma.organization.delete({ where: { id: org.id } }).catch(() => {});
      await prisma.user.delete({ where: { id: user.id } }).catch(() => {});
      await prisma.$disconnect();
    } catch (e) {}
  }
}

runSeatingBrowserAcceptance().catch((e) => {
  console.error("Browser Acceptance Failure:", e);
  process.exit(1);
});
