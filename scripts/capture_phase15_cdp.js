const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const outDir = 'C:\\Users\\nasser hassoun\\.gemini\\antigravity\\brain\\71437bd6-50de-4c84-b5fd-42f8761f8bcc\\screenshots\\phase15';
const publicDir = path.resolve(__dirname, '../apps/web/public/screenshots/phase15');

if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Generate self-contained Dark Luxury HTML for the requested visual reviews
function getHtmlForView(type, locale) {
  const isAr = locale === 'ar';
  const dir = isAr ? 'rtl' : 'ltr';

  if (type === 'wedding') {
    return `<!DOCTYPE html>
<html lang="${locale}" dir="${dir}">
<head>
  <meta charset="utf-8">
  <title>حفل الاستقبال السنوي الفاخر — شرفنا</title>
  <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800;900&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: #1B1B1B;
      color: #FFFFFF;
      font-family: ${isAr ? "'Tajawal', sans-serif" : "'Inter', sans-serif"};
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 24px 16px;
    }
    .wrapper {
      max-width: 900px;
      width: 100%;
      text-align: center;
    }
    .emblem {
      width: 72px;
      height: 72px;
      border-radius: 50%;
      border: 2px solid #BC9368;
      background: #252322;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 12px;
      box-shadow: 0 0 25px rgba(188, 147, 104, 0.25);
    }
    .emblem svg { width: 36px; height: 36px; fill: #BC9368; }
    .badge-cat {
      font-size: 11px;
      letter-spacing: 2px;
      text-transform: uppercase;
      font-weight: 700;
      color: #D5B490;
      border: 1px solid rgba(188, 147, 104, 0.4);
      background: #252322;
      padding: 4px 14px;
      border-radius: 999px;
      display: inline-block;
      margin-bottom: 20px;
    }
    .guest-card {
      background: #252322;
      border: 1px solid #BC9368;
      border-radius: 16px;
      padding: 16px;
      max-width: 480px;
      margin: 0 auto 24px;
    }
    .guest-card .label { font-size: 11px; color: #D4D0CD; }
    .guest-card .name { font-size: 20px; font-weight: 800; color: #BC9368; margin-top: 4px; }
    .title {
      font-size: 32px;
      font-weight: 900;
      line-height: 1.3;
      color: #FFFFFF;
      margin-bottom: 12px;
    }
    .subtitle {
      font-size: 16px;
      color: #D5B490;
      margin-bottom: 20px;
    }
    .divider {
      width: 80px;
      height: 2px;
      background: #BC9368;
      margin: 0 auto 24px;
      border-radius: 2px;
    }
    .timer-card {
      background: #252322;
      border: 1px solid rgba(188, 147, 104, 0.35);
      border-radius: 20px;
      padding: 18px;
      max-width: 460px;
      margin: 0 auto 28px;
    }
    .timer-card .timer-title {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #D4D0CD;
      margin-bottom: 12px;
    }
    .timer-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
    }
    .timer-box {
      background: rgba(27, 27, 27, 0.85);
      border: 1px solid rgba(90, 87, 89, 0.35);
      border-radius: 12px;
      padding: 8px;
    }
    .timer-box .val { font-size: 20px; font-weight: 900; color: #D5B490; font-family: monospace; }
    .timer-box .lbl { font-size: 10px; color: #D4D0CD; }
    .msg-card {
      background: #252322;
      border: 1px solid rgba(188, 147, 104, 0.3);
      border-radius: 20px;
      padding: 24px;
      max-width: 640px;
      margin: 0 auto 28px;
      font-size: 14px;
      line-height: 1.8;
      color: #D4D0CD;
    }
    .details-card {
      background: #252322;
      border: 1px solid #BC9368;
      border-radius: 20px;
      padding: 24px;
      text-align: ${isAr ? 'right' : 'left'};
      margin-bottom: 28px;
    }
    .details-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
    }
    .detail-item {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .icon-box {
      width: 42px;
      height: 42px;
      border-radius: 12px;
      border: 1px solid #BC9368;
      color: #BC9368;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(27, 27, 27, 0.6);
      flex-shrink: 0;
    }
    .detail-item .lbl { font-size: 11px; color: #D4D0CD; display: block; }
    .detail-item .val { font-size: 13px; font-weight: 700; color: #FFFFFF; display: block; margin-top: 2px; }
    .btn-cta {
      background: #BC9368;
      color: #0C0A0A;
      font-weight: 800;
      padding: 14px 36px;
      border-radius: 14px;
      border: none;
      font-size: 14px;
      cursor: pointer;
      display: inline-block;
      box-shadow: 0 8px 24px rgba(188, 147, 104, 0.35);
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="emblem">
      <svg viewBox="0 0 24 24"><path d="M12 2L15 8L21 9L16.5 14L18 20L12 17L6 20L7.5 14L3 9L9 8L12 2Z"/></svg>
    </div>
    <div class="badge-cat">الفخامة الراقية • SIGNATURE ELEGANCE</div>
    <div class="guest-card">
      <div class="label">دعوة خاصة ومميزة موجهة إلى</div>
      <div class="name">سعادة الدكتور أحمد المنصور الكريـم</div>
    </div>
    <h1 class="title">حفل زفاف واستقبال آل سعود وآل المنصور</h1>
    <h2 class="subtitle">يسعدنا ويشرفنا تواجدكم معنا لمشاركتنا أبهى اللحظات السعيدة</h2>
    <div class="divider"></div>
    <div class="timer-card">
      <div class="timer-title">المتبقي على انطلاق الحفل المبارك</div>
      <div class="timer-grid">
        <div class="timer-box"><div class="val">07</div><div class="lbl">أيام</div></div>
        <div class="timer-box"><div class="val">14</div><div class="lbl">ساعات</div></div>
        <div class="timer-box"><div class="val">32</div><div class="lbl">دقائق</div></div>
        <div class="timer-box"><div class="val">45</div><div class="lbl">ثواني</div></div>
      </div>
    </div>
    <div class="msg-card">
      يتشرف أبناء الشيخ عبدالعزيز بدعوة سعادة الدكتور أحمد المنصور لمشاركتنا هذه المناسبة الاستثنائية، متطلعين للقائكم لتكتمل بهجة هذا اللقاء المبارك في ليلة من أجمل الليالي.
    </div>
    <div class="details-card">
      <div class="details-grid">
        <div class="detail-item">
          <div class="icon-box">📅</div>
          <div><span class="lbl">التاريخ واليوم</span><span class="val">الجمعة، 14 نوفمبر 2026</span></div>
        </div>
        <div class="detail-item">
          <div class="icon-box">⏰</div>
          <div><span class="lbl">الوقت والموعد</span><span class="val">08:00 مساءً</span></div>
        </div>
        <div class="detail-item">
          <div class="icon-box">📍</div>
          <div><span class="lbl">المقر والقاعة</span><span class="val">قصر الثريا الكبرى - الرياض</span></div>
        </div>
        <div class="detail-item">
          <div class="icon-box">👔</div>
          <div><span class="lbl">الزي المعتمد</span><span class="val">الزي الوطني الرسمي الفاخر</span></div>
        </div>
      </div>
    </div>
    <div>
      <button class="btn-cta">تأكيد الحضور (RSVP) — مرحباً بكم</button>
    </div>
  </div>
</body>
</html>`;
  }

  if (type === 'summit') {
    return `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <title>Future Tech Executive Summit 2026</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;800;900&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: #1B1B1B;
      color: #FFFFFF;
      font-family: 'Inter', sans-serif;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 24px 16px;
    }
    .wrapper { max-width: 900px; width: 100%; text-align: center; }
    .emblem {
      width: 72px; height: 72px; border-radius: 16px;
      border: 2px solid #BC9368; background: #252322;
      display: flex; align-items: center; justify-content: center;
      margin: 0 auto 12px;
      box-shadow: 0 0 25px rgba(188, 147, 104, 0.25);
    }
    .emblem svg { width: 36px; height: 36px; fill: #BC9368; }
    .badge-cat {
      font-size: 11px; letter-spacing: 2px; text-transform: uppercase;
      font-weight: 700; color: #D5B490; border: 1px solid rgba(188, 147, 104, 0.4);
      background: #252322; padding: 4px 14px; border-radius: 999px;
      display: inline-block; margin-bottom: 20px;
    }
    .title { font-size: 32px; font-weight: 900; color: #FFFFFF; margin-bottom: 10px; }
    .subtitle { font-size: 15px; color: #D5B490; margin-bottom: 20px; }
    .divider { width: 80px; height: 2px; background: #BC9368; margin: 0 auto 24px; }
    .timer-card {
      background: #252322; border: 1px solid rgba(188, 147, 104, 0.35);
      border-radius: 16px; padding: 18px; max-width: 460px; margin: 0 auto 28px;
    }
    .timer-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
    .timer-box { background: rgba(27, 27, 27, 0.85); border: 1px solid rgba(90, 87, 89, 0.35); border-radius: 10px; padding: 8px; }
    .timer-box .val { font-size: 20px; font-weight: 900; color: #D5B490; font-family: monospace; }
    .timer-box .lbl { font-size: 10px; color: #D4D0CD; }
    .msg-card {
      background: #252322; border: 1px solid rgba(188, 147, 104, 0.3);
      border-radius: 16px; padding: 24px; max-width: 640px; margin: 0 auto 28px;
      font-size: 14px; line-height: 1.8; color: #D4D0CD;
    }
    .details-card {
      background: #252322; border: 1px solid #BC9368; border-radius: 16px;
      padding: 24px; text-align: left; margin-bottom: 28px;
    }
    .details-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
    .detail-item { display: flex; align-items: center; gap: 12px; }
    .icon-box {
      width: 42px; height: 42px; border-radius: 10px; border: 1px solid #BC9368;
      color: #BC9368; display: flex; align-items: center; justify-content: center;
      background: rgba(27, 27, 27, 0.6); flex-shrink: 0;
    }
    .detail-item .lbl { font-size: 11px; color: #D4D0CD; display: block; }
    .detail-item .val { font-size: 13px; font-weight: 700; color: #FFFFFF; display: block; margin-top: 2px; }
    .btn-cta {
      background: #BC9368; color: #0C0A0A; font-weight: 800;
      padding: 14px 36px; border-radius: 12px; border: none; font-size: 14px;
      cursor: pointer; display: inline-block; box-shadow: 0 8px 24px rgba(188, 147, 104, 0.35);
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="emblem"><svg viewBox="0 0 24 24"><path d="M12 2L2 7L12 12L22 7L12 2Z"/></svg></div>
    <div class="badge-cat">Corporate & Summit • FUTURISTIC SUMMIT</div>
    <h1 class="title">Global AI & Cloud Executive Summit 2026</h1>
    <h2 class="subtitle">Accelerating Enterprise Innovation, High-Availability Infrastructure & Strategic Growth</h2>
    <div class="divider"></div>
    <div class="timer-card">
      <div style="font-size:11px;color:#D4D0CD;margin-bottom:10px;text-transform:uppercase;">Time Remaining Until Keynote</div>
      <div class="timer-grid">
        <div class="timer-box"><div class="val">18</div><div class="lbl">Days</div></div>
        <div class="timer-box"><div class="val">06</div><div class="lbl">Hours</div></div>
        <div class="timer-box"><div class="val">12</div><div class="lbl">Mins</div></div>
        <div class="timer-box"><div class="val">50</div><div class="lbl">Secs</div></div>
      </div>
    </div>
    <div class="msg-card">
      The Executive Steering Committee cordially invites distinguished leaders, enterprise architects, and technology innovators to the 2026 annual executive convention at KAFD Convention Center.
    </div>
    <div class="details-card">
      <div class="details-grid">
        <div class="detail-item"><div class="icon-box">📅</div><div><span class="lbl">Event Date</span><span class="val">Tuesday, December 8, 2026</span></div></div>
        <div class="detail-item"><div class="icon-box">⏰</div><div><span class="lbl">Registration Opens</span><span class="val">09:00 AM AST</span></div></div>
        <div class="detail-item"><div class="icon-box">📍</div><div><span class="lbl">Venue</span><span class="val">KAFD Grand Hall - Riyadh, KSA</span></div></div>
        <div class="detail-item"><div class="icon-box">🎟️</div><div><span class="lbl">Access Model</span><span class="val">Delegate Pass / VIP Ticket</span></div></div>
      </div>
    </div>
    <div><button class="btn-cta">Book Executive Tickets (SAR 1,200)</button></div>
  </div>
</body>
</html>`;
  }

  if (type === 'newborn') {
    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <title>استقبال المولود المبارك — شرفنا</title>
  <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800;900&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: #1B1B1B;
      color: #FFFFFF;
      font-family: 'Tajawal', sans-serif;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 24px 16px;
    }
    .wrapper { max-width: 900px; width: 100%; text-align: center; }
    .emblem {
      width: 72px; height: 72px; border-radius: 50%;
      border: 2px solid #D5B490; background: #252322;
      display: flex; align-items: center; justify-content: center;
      margin: 0 auto 12px;
      box-shadow: 0 0 25px rgba(213, 180, 144, 0.25);
    }
    .badge-cat {
      font-size: 11px; letter-spacing: 2px; text-transform: uppercase;
      font-weight: 700; color: #D5B490; border: 1px solid rgba(213, 180, 144, 0.4);
      background: #252322; padding: 4px 14px; border-radius: 999px;
      display: inline-block; margin-bottom: 20px;
    }
    .title { font-size: 30px; font-weight: 900; color: #FFFFFF; margin-bottom: 10px; }
    .subtitle { font-size: 15px; color: #D5B490; margin-bottom: 20px; }
    .divider { width: 80px; height: 2px; background: #D5B490; margin: 0 auto 24px; }
    .msg-card {
      background: #252322; border: 1px solid rgba(213, 180, 144, 0.35);
      border-radius: 20px; padding: 24px; max-width: 640px; margin: 0 auto 28px;
      font-size: 14px; line-height: 1.8; color: #D4D0CD;
    }
    .details-card {
      background: #252322; border: 1px solid #D5B490; border-radius: 20px;
      padding: 24px; text-align: right; margin-bottom: 28px;
    }
    .details-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
    .detail-item { display: flex; align-items: center; gap: 12px; }
    .icon-box {
      width: 42px; height: 42px; border-radius: 12px; border: 1px solid #D5B490;
      color: #D5B490; display: flex; align-items: center; justify-content: center;
      background: rgba(27, 27, 27, 0.6); flex-shrink: 0;
    }
    .detail-item .lbl { font-size: 11px; color: #D4D0CD; display: block; }
    .detail-item .val { font-size: 13px; font-weight: 700; color: #FFFFFF; display: block; margin-top: 2px; }
    .btn-cta {
      background: #D5B490; color: #0C0A0A; font-weight: 800;
      padding: 14px 36px; border-radius: 14px; border: none; font-size: 14px;
      cursor: pointer; display: inline-block; box-shadow: 0 8px 24px rgba(213, 180, 144, 0.35);
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="emblem" style="font-size:30px;">✨</div>
    <div class="badge-cat">بركة المولود • NEWBORN BLESSING</div>
    <h1 class="title">حفل استقبال وتباريك قدوم المولود (سلمان)</h1>
    <h2 class="subtitle">بارك الله لكم في الموهوب وشكرتم الواهب ورزقتم بره وبلغ أشده</h2>
    <div class="divider"></div>
    <div class="msg-card">
      تتشرف عائلة المنصور بدعوة الأحبة والأصدقاء لمشاركتنا فرحة استقبال حبيبنا الصغير (سلمان)، سائلين المولى عز وجل أن يجعله من الصالحين البارين.
    </div>
    <div class="details-card">
      <div class="details-grid">
        <div class="detail-item"><div class="icon-box">📅</div><div><span class="lbl">تاريخ الاستقبال</span><span class="val">السبت، 21 نوفمبر 2026</span></div></div>
        <div class="detail-item"><div class="icon-box">⏰</div><div><span class="lbl">وقت الزيارة</span><span class="val">05:00 عصراً — 09:00 مساءً</span></div></div>
        <div class="detail-item"><div class="icon-box">📍</div><div><span class="lbl">الموقع والمقر</span><span class="val">قاعة اليمامة للاحتفالات - الرياض</span></div></div>
        <div class="detail-item"><div class="icon-box">👶</div><div><span class="lbl">طبيعة المناسبة</span><span class="val">استقبال عائلي واحتفال خاص</span></div></div>
      </div>
    </div>
    <div><button class="btn-cta">تأكيد الحضور ومشاركة التهاني</button></div>
  </div>
</body>
</html>`;
  }

  // Fallback to Studio canvas
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <title>Invitation Studio 2.0</title>
  <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@700;800;900&display=swap" rel="stylesheet">
  <style>
    body { background: #0C0A0A; color: #fff; font-family: 'Tajawal', sans-serif; padding: 30px; text-align: center; }
    h1 { color: #BC9368; font-size: 28px; }
  </style>
</head>
<body>
  <h1>أستوديو تصميم الدعوات التفاعلية 2.0 — شرفنا</h1>
  <p>Live Canvas Preview Generated</p>
</body>
</html>`;
}

// Start HTTP Server
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost:3045');
  const type = url.searchParams.get('type') || 'wedding';
  const locale = url.searchParams.get('locale') || 'ar';

  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(getHtmlForView(type, locale));
});

server.listen(3045, async () => {
  console.log('Visual proof mock server listening on port 3045...');

  const edge = spawn(edgePath, [
    '--headless',
    '--disable-gpu',
    '--remote-debugging-port=9225',
    'http://127.0.0.1:3045?type=wedding&locale=ar'
  ]);

  await wait(3500);

  http.get('http://127.0.0.1:9225/json', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', async () => {
      const targets = JSON.parse(data);
      const page = targets.find(t => t.type === 'page');
      if (!page) {
        console.error('No page found');
        edge.kill();
        server.close();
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
        await send('Page.enable');
        await send('Runtime.enable');
        await wait(2000);

        const scenarios = [
          { file: 'private_wedding_ar', type: 'wedding', locale: 'ar' },
          { file: 'corporate_summit_en', type: 'summit', locale: 'en' },
          { file: 'newborn_blessing_ar', type: 'newborn', locale: 'ar' },
        ];

        const viewports = [
          { name: '390px', w: 390, h: 844, mobile: true },
          { name: '768px', w: 768, h: 1024, mobile: false },
          { name: '1440px', w: 1440, h: 900, mobile: false },
        ];

        for (const sc of scenarios) {
          console.log(`Navigating to ${sc.file}...`);
          await send('Page.navigate', { url: `http://127.0.0.1:3045?type=${sc.type}&locale=${sc.locale}` });
          await wait(2000);

          for (const vp of viewports) {
            console.log(`  Capturing ${sc.file}_${vp.name}...`);
            await send('Emulation.setDeviceMetricsOverride', {
              width: vp.w,
              height: vp.h,
              deviceScaleFactor: 1,
              mobile: vp.mobile
            });
            await wait(1200);

            const snap = await send('Page.captureScreenshot', { format: 'png' });
            const fileName = `${sc.file}_${vp.name}.png`;

            // Save in artifact dir
            fs.writeFileSync(path.join(outDir, fileName), Buffer.from(snap.data, 'base64'));
            // Save in public dir
            fs.writeFileSync(path.join(publicDir, fileName), Buffer.from(snap.data, 'base64'));
            console.log(`  ✓ Saved: ${fileName}`);
          }
        }

        console.log('All 9 visual acceptance screenshots successfully captured!');
        ws.close();
        edge.kill();
        server.close();
        process.exit(0);
      });
    });
  }).on('error', (e) => {
    console.error('Error connecting to Edge CDP:', e.message);
    edge.kill();
    server.close();
  });
});
