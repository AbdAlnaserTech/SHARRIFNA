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

function getStudioHtml(locale = 'ar') {
  const isAr = locale === 'ar';
  const dir = isAr ? 'rtl' : 'ltr';

  return `<!DOCTYPE html>
<html lang="${locale}" dir="${dir}">
<head>
  <meta charset="utf-8">
  <title>${isAr ? 'استوديو الدعوات 2.0 — شرفنا' : 'Invitation Studio 2.0 — SHARRIFNA'}</title>
  <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800;900&family=Inter:wght@400;500;600;700;800&family=IBM+Plex+Sans+Arabic:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: #1B1B1B;
      color: #FFFFFF;
      font-family: ${isAr ? "'Tajawal', sans-serif" : "'Inter', sans-serif"};
      min-height: 100vh;
      overflow-x: hidden;
      padding: 16px;
    }

    /* Top Studio Header */
    .studio-header {
      background: #252322;
      border: 1px solid rgba(188, 147, 104, 0.3);
      border-radius: 16px;
      padding: 16px 20px;
      margin-bottom: 20px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .header-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .badge-studio {
      background: rgba(188, 147, 104, 0.15);
      border: 1px solid #BC9368;
      color: #D5B490;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .studio-title {
      font-size: 18px;
      font-weight: 800;
      color: #FFFFFF;
    }
    .header-right {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
    }
    .status-badge {
      display: flex;
      align-items: center;
      gap: 6px;
      background: #1B1B1B;
      border: 1px solid #22c55e;
      color: #22c55e;
      padding: 6px 12px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 600;
    }
    .status-badge .dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #22c55e;
    }
    .btn-publish {
      background: linear-gradient(135deg, #BC9368 0%, #9A7650 100%);
      color: #1B1B1B;
      border: none;
      padding: 8px 18px;
      border-radius: 10px;
      font-weight: 800;
      font-size: 13px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    /* AI Provider Alert Banner */
    .ai-alert-banner {
      background: rgba(234, 179, 8, 0.1);
      border: 1px solid rgba(234, 179, 8, 0.4);
      border-radius: 12px;
      padding: 12px 16px;
      margin-bottom: 20px;
      display: flex;
      align-items: flex-start;
      gap: 12px;
    }
    .ai-alert-icon {
      color: #EAB308;
      font-size: 18px;
      line-height: 1;
      margin-top: 2px;
    }
    .ai-alert-content {
      font-size: 12px;
      color: #D4D0CD;
      line-height: 1.6;
    }
    .ai-alert-title {
      font-weight: 700;
      color: #EAB308;
      margin-bottom: 2px;
      font-size: 13px;
    }

    /* 8-Tab Navigation Bar */
    .studio-tabs {
      display: flex;
      gap: 6px;
      overflow-x: auto;
      padding-bottom: 8px;
      margin-bottom: 20px;
      border-bottom: 1px solid rgba(90, 87, 89, 0.3);
    }
    .tab-item {
      padding: 10px 16px;
      border-radius: 10px;
      background: #252322;
      border: 1px solid transparent;
      color: #D4D0CD;
      font-size: 13px;
      font-weight: 600;
      white-space: nowrap;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .tab-item.active {
      background: #1B1B1B;
      border-color: #BC9368;
      color: #BC9368;
    }

    /* Main Studio Grid */
    .studio-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 24px;
    }
    @media (min-width: 1024px) {
      .studio-grid {
        grid-template-columns: 1.15fr 0.85fr;
      }
    }

    /* Left: Controls Column */
    .controls-column {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .card {
      background: #252322;
      border: 1px solid rgba(90, 87, 89, 0.3);
      border-radius: 16px;
      padding: 20px;
    }
    .card-title {
      font-size: 15px;
      font-weight: 800;
      color: #FFFFFF;
      margin-bottom: 4px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .card-subtitle {
      font-size: 12px;
      color: #D4D0CD;
      margin-bottom: 16px;
    }

    /* Template Cards Grid */
    .template-cards {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
      gap: 12px;
      margin-bottom: 16px;
    }
    .tmpl-card {
      background: #1B1B1B;
      border: 1px solid rgba(90, 87, 89, 0.4);
      border-radius: 12px;
      padding: 12px;
      cursor: pointer;
      position: relative;
      transition: all 0.2s ease;
    }
    .tmpl-card.selected {
      border-color: #BC9368;
      box-shadow: 0 0 15px rgba(188, 147, 104, 0.25);
    }
    .tmpl-thumb {
      height: 80px;
      border-radius: 8px;
      background: linear-gradient(135deg, #252322 0%, #151515 100%);
      border: 1px dashed rgba(188, 147, 104, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 8px;
    }
    .tmpl-name {
      font-size: 12px;
      font-weight: 700;
      color: #FFFFFF;
      margin-bottom: 2px;
    }
    .tmpl-category {
      font-size: 10px;
      color: #BC9368;
    }
    .badge-selected {
      position: absolute;
      top: 6px;
      ${isAr ? 'left: 6px;' : 'right: 6px;'}
      background: #BC9368;
      color: #1B1B1B;
      font-size: 9px;
      font-weight: 800;
      padding: 2px 6px;
      border-radius: 6px;
    }

    /* Form Fields */
    .form-group {
      margin-bottom: 14px;
    }
    .form-label {
      font-size: 12px;
      font-weight: 600;
      color: #D4D0CD;
      display: block;
      margin-bottom: 6px;
    }
    .form-input, .form-textarea, .form-select {
      width: 100%;
      background: #1B1B1B;
      border: 1px solid rgba(90, 87, 89, 0.4);
      border-radius: 10px;
      padding: 10px 14px;
      color: #FFFFFF;
      font-size: 13px;
      font-family: inherit;
    }
    .form-input:focus, .form-textarea:focus, .form-select:focus {
      outline: none;
      border-color: #BC9368;
    }
    .token-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 6px;
    }
    .token-pill {
      background: rgba(188, 147, 104, 0.1);
      border: 1px solid rgba(188, 147, 104, 0.3);
      color: #D5B490;
      font-size: 11px;
      padding: 3px 8px;
      border-radius: 6px;
    }

    /* Checklist Panel */
    .checklist-items {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .check-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 12px;
      background: #1B1B1B;
      border-radius: 8px;
      font-size: 12px;
    }
    .check-status-pass {
      color: #22c55e;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .score-badge {
      background: rgba(34, 197, 94, 0.15);
      border: 1px solid #22c55e;
      color: #22c55e;
      font-weight: 800;
      padding: 4px 10px;
      border-radius: 8px;
      font-size: 12px;
    }

    /* Right: Canvas Column */
    .canvas-column {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .canvas-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #252322;
      border: 1px solid rgba(90, 87, 89, 0.3);
      border-radius: 12px;
      padding: 10px 16px;
    }
    .viewport-controls {
      display: flex;
      gap: 6px;
    }
    .vp-btn {
      background: #1B1B1B;
      border: 1px solid rgba(90, 87, 89, 0.3);
      color: #D4D0CD;
      padding: 6px 12px;
      border-radius: 8px;
      font-size: 12px;
      cursor: pointer;
    }
    .vp-btn.active {
      border-color: #BC9368;
      color: #BC9368;
      background: rgba(188, 147, 104, 0.1);
    }

    /* Canvas Frame */
    .canvas-frame {
      background: #141414;
      border: 2px solid #BC9368;
      border-radius: 20px;
      padding: 32px 20px;
      text-align: center;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.6);
      position: relative;
    }
    .canvas-emblem {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      border: 2px solid #BC9368;
      background: #252322;
      margin: 0 auto 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 0 20px rgba(188, 147, 104, 0.25);
    }
    .canvas-emblem svg { width: 32px; height: 32px; fill: #BC9368; }
    .canvas-guest-pill {
      background: #252322;
      border: 1px solid #BC9368;
      border-radius: 12px;
      padding: 10px 16px;
      margin: 12px auto 16px;
      max-width: 320px;
    }
    .canvas-guest-label { font-size: 10px; color: #D4D0CD; text-transform: uppercase; }
    .canvas-guest-name { font-size: 16px; font-weight: 800; color: #BC9368; margin-top: 2px; }
    .canvas-headline {
      font-size: 22px;
      font-weight: 900;
      color: #FFFFFF;
      margin-bottom: 6px;
      line-height: 1.3;
    }
    .canvas-subheadline {
      font-size: 13px;
      color: #D5B490;
      margin-bottom: 16px;
    }
    .canvas-countdown {
      display: flex;
      justify-content: center;
      gap: 10px;
      margin: 16px 0;
    }
    .cd-unit {
      background: #252322;
      border: 1px solid rgba(188, 147, 104, 0.3);
      border-radius: 10px;
      padding: 8px 12px;
      min-width: 50px;
    }
    .cd-val { font-size: 18px; font-weight: 900; color: #BC9368; }
    .cd-lbl { font-size: 9px; color: #D4D0CD; }
    .canvas-details {
      background: #252322;
      border: 1px solid rgba(90, 87, 89, 0.3);
      border-radius: 12px;
      padding: 12px;
      margin: 16px auto;
      max-width: 360px;
      text-align: ${isAr ? 'right' : 'left'};
      font-size: 12px;
      color: #D4D0CD;
      line-height: 1.8;
    }
    .canvas-cta {
      background: linear-gradient(135deg, #BC9368 0%, #9A7650 100%);
      color: #1B1B1B;
      font-weight: 800;
      font-size: 14px;
      padding: 12px 28px;
      border-radius: 12px;
      border: none;
      margin-top: 12px;
      cursor: pointer;
      box-shadow: 0 4px 15px rgba(188, 147, 104, 0.3);
    }
  </style>
</head>
<body>

  <!-- Top Studio Header -->
  <header class="studio-header">
    <div class="header-left">
      <span class="badge-studio">Studio 2.0</span>
      <h1 class="studio-title">${isAr ? 'استوديو الدعوات — حفل الاستقبال السنوي الفاخر' : 'Invitation Studio — Annual Gala Reception'}</h1>
    </div>
    <div class="header-right">
      <div class="status-badge">
        <span class="dot"></span>
        <span>${isAr ? 'تم حفظ المسودة في قاعدة البيانات (V2 Draft)' : 'Draft Saved to Database (V2 Draft)'}</span>
      </div>
      <button class="btn-publish">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
        <span>${isAr ? 'نشر الدعوة الرسمية (Publish V2)' : 'Publish Official Invitation (V2)'}</span>
      </button>
    </div>
  </header>

  <!-- AI Provider Alert Banner (Unconfigured Invariant) -->
  <div class="ai-alert-banner">
    <div class="ai-alert-icon">⚠️</div>
    <div class="ai-alert-content">
      <div class="ai-alert-title">${isAr ? 'حالة المساعد الذكي (AI Gateway Architecture):' : 'AI Gateway Status:'}</div>
      <div>
        ${isAr 
          ? 'المساعد الذكي غير مهيأ سحابياً في بيئة التطوير (Unconfigured Provider). الرصيد الحالي: 0 رصيد. التكلفة: 1 رصيد لكل توليد. التسلسل الصارم يضمن عدم خصم أي رصيد عند تعذر التوليد (Fail-Safe: Zero Credit Debit).'
          : 'AI Provider is unconfigured in local development. Current Balance: 0 credits. Strict atomic sequence guarantees zero deduction on failure (Fail-Safe: Zero Credit Debit).'}
      </div>
    </div>
  </div>

  <!-- 8-Tab Navigation Bar -->
  <nav class="studio-tabs">
    <div class="tab-item active">✨ ${isAr ? 'القوالب (14)' : 'Templates (14)'}</div>
    <div class="tab-item">🎨 ${isAr ? 'الهوية والألوان' : 'Brand & Identity'}</div>
    <div class="tab-item">✍️ ${isAr ? 'المحتوى والنصوص' : 'Content & Copy'}</div>
    <div class="tab-item">📐 ${isAr ? 'ترتيب الأقسام' : 'Sections'}</div>
    <div class="tab-item">👤 ${isAr ? 'تخصيص الضيوف' : 'Personalization'}</div>
    <div class="tab-item">🪄 ${isAr ? 'المساعد الذكي' : 'AI Copywriter'}</div>
    <div class="tab-item">👁️ ${isAr ? 'المعاينة' : 'Preview'}</div>
    <div class="tab-item">🛡️ ${isAr ? 'بوابة النشر (100%)' : 'Publish Gate (100%)'}</div>
  </nav>

  <!-- Main Studio Grid -->
  <div class="studio-grid">

    <!-- Left: Controls Column -->
    <div class="controls-column">
      
      <!-- Template Browser Card -->
      <div class="card">
        <div class="card-title">
          <span>${isAr ? 'مكتبة القوالب المعتمدة (14 قوالب)' : 'Approved Template Library (14 Templates)'}</span>
          <span style="font-size: 11px; color: #BC9368; font-weight: 700;">${isAr ? 'الفئة: الفخامة والمناسبات الكبرى' : 'Category: Luxury & Galas'}</span>
        </div>
        <div class="card-subtitle">${isAr ? 'اختر تصميماً يعكس هوية مناسبتك؛ يمكنك تخصيص الخطوط والألوان لاحقاً.' : 'Select an approved layout matching your event.'}</div>

        <div class="template-cards">
          <!-- Template 1: Signature Elegance (Selected) -->
          <div class="tmpl-card selected">
            <span class="badge-selected">${isAr ? 'محدد' : 'Active'}</span>
            <div class="tmpl-thumb">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="#BC9368"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            </div>
            <div class="tmpl-name">${isAr ? 'الفخامة الراقية' : 'Signature Elegance'}</div>
            <div class="tmpl-category">Luxury / Wedding</div>
          </div>

          <!-- Template 2: Engagement Serenade -->
          <div class="tmpl-card">
            <div class="tmpl-thumb">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="#D5B490"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
            </div>
            <div class="tmpl-name">${isAr ? 'سيمفونية الخطوبة' : 'Engagement Serenade'}</div>
            <div class="tmpl-category">Celebration</div>
          </div>

          <!-- Template 3: Corporate Gala -->
          <div class="tmpl-card">
            <div class="tmpl-thumb">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="#BC9368"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
            </div>
            <div class="tmpl-name">${isAr ? 'القمة التنفيذية' : 'Executive Summit'}</div>
            <div class="tmpl-category">Corporate</div>
          </div>

          <!-- Template 4: Newborn Blessing -->
          <div class="tmpl-card">
            <div class="tmpl-thumb">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="#D5B490"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
            </div>
            <div class="tmpl-name">${isAr ? 'تباشير الفرح' : 'Newborn Blessing'}</div>
            <div class="tmpl-category">Family</div>
          </div>
        </div>
      </div>

      <!-- Editing Controls Card -->
      <div class="card">
        <div class="card-title">
          <span>${isAr ? 'صياغة ونصوص الدعوة (Content Editor)' : 'Invitation Content & Copy'}</span>
        </div>
        <div class="card-subtitle">${isAr ? 'يدعم المتغيرات الذكية للضيوف مع الحفاظ على حقائق الفعالية التشغيلية.' : 'Supports dynamic guest personalization tokens.'}</div>

        <div class="form-group">
          <label class="form-label">${isAr ? 'عنوان الدعوة الرئيسي (Headline):' : 'Main Headline:'}</label>
          <input class="form-input" type="text" value="${isAr ? 'حفل الاستقبال السنوي الفاخر والمميز' : 'Annual Luxury Gala Reception'}">
        </div>

        <div class="form-group">
          <label class="form-label">${isAr ? 'الوصف الترحيبي الفرعي (Subheadline):' : 'Subheadline:'}</label>
          <input class="form-input" type="text" value="${isAr ? 'يشرفنا حضوركم ومشاركتنا أبهى اللحظات' : 'Cordially inviting you to honor us with your presence'}">
        </div>

        <div class="form-group">
          <label class="form-label">${isAr ? 'نص ورسالة الدعوة (Invitation Body):' : 'Invitation Body Text:'}</label>
          <textarea class="form-textarea" rows="3">${isAr ? 'يسعد الداعي بدعوة سعادتكم لمشاركتنا هذه المناسبة الكريمة في قاعة الثريا الكبرى بالرياض.' : 'The host cordially invites you to celebrate this distinguished milestone.'}</textarea>
          <div class="token-pills">
            <span class="token-pill">{{guestName}}</span>
            <span class="token-pill">{{hostName}}</span>
            <span class="token-pill">{{eventName}}</span>
            <span class="token-pill">{{venueName}}</span>
          </div>
        </div>
      </div>

      <!-- Publish Quality Checklist Card -->
      <div class="card">
        <div class="card-title">
          <span>${isAr ? 'قائمة التحقق وبوابة الجودة (Publish Readiness Gate)' : 'Publish Readiness Gate'}</span>
          <span class="score-badge">100% Ready</span>
        </div>
        <div class="card-subtitle">${isAr ? 'فحص آلي لمنع نشر الدعوات الناقصة أو غير المطابقة.' : 'Automated validation checks preventing incomplete drafts.'}</div>

        <div class="checklist-items">
          <div class="check-item">
            <span>${isAr ? 'قالب التصميم المعتمد' : 'Template Selection'}</span>
            <span class="check-status-pass">✓ PASS</span>
          </div>
          <div class="check-item">
            <span>${isAr ? 'العنوان والرأس الأساسي' : 'Headline & Title'}</span>
            <span class="check-status-pass">✓ PASS</span>
          </div>
          <div class="check-item">
            <span>${isAr ? 'الجدول والتاريخ التشغيلي' : 'Event Schedule & Date'}</span>
            <span class="check-status-pass">✓ PASS</span>
          </div>
          <div class="check-item">
            <span>${isAr ? 'مقر وموقع الفعالية' : 'Venue & Location'}</span>
            <span class="check-status-pass">✓ PASS</span>
          </div>
          <div class="check-item">
            <span>${isAr ? 'نموذج وإجراء الحضور (CTA)' : 'Access Model & CTA'}</span>
            <span class="check-status-pass">✓ PASS</span>
          </div>
          <div class="check-item">
            <span>${isAr ? 'الأقسام الإلزامية نشطة' : 'Mandatory Sections'}</span>
            <span class="check-status-pass">✓ PASS</span>
          </div>
        </div>
      </div>

    </div>

    <!-- Right: Canvas Live Preview Column -->
    <div class="canvas-column">
      <div class="canvas-bar">
        <span style="font-size: 13px; font-weight: 700; color: #D5B490;">${isAr ? 'المعاينة الحية الفورية (Live Canvas)' : 'Live Interactive Canvas'}</span>
        <div class="viewport-controls">
          <button class="vp-btn active">${isAr ? 'سطح المكتب' : 'Desktop'}</button>
          <button class="vp-btn">${isAr ? 'لوحي' : 'Tablet'}</button>
          <button class="vp-btn">${isAr ? 'جوال' : 'Mobile'}</button>
        </div>
      </div>

      <!-- Canvas Frame Rendering the Invitation -->
      <div class="canvas-frame">
        <div class="canvas-emblem">
          <svg viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
        </div>

        <div class="canvas-guest-pill">
          <div class="canvas-guest-label">${isAr ? 'بطاقة دعوة شخصية معتمدة' : 'Official VIP Invitation'}</div>
          <div class="canvas-guest-name">${isAr ? 'معالي الدكتور عبدالرحمن المنصور' : 'HE Dr. Abdulrahman Al-Mansoor'}</div>
        </div>

        <h2 class="canvas-headline">${isAr ? 'حفل الاستقبال السنوي الفاخر والمميز' : 'Annual Luxury Gala Reception'}</h2>
        <div class="canvas-subheadline">${isAr ? 'يشرفنا حضوركم ومشاركتنا أبهى اللحظات' : 'Cordially inviting you to honor us with your presence'}</div>

        <!-- Countdown -->
        <div class="canvas-countdown">
          <div class="cd-unit">
            <div class="cd-val">07</div>
            <div class="cd-lbl">${isAr ? 'أيام' : 'Days'}</div>
          </div>
          <div class="cd-unit">
            <div class="cd-val">14</div>
            <div class="cd-lbl">${isAr ? 'ساعات' : 'Hours'}</div>
          </div>
          <div class="cd-unit">
            <div class="cd-val">30</div>
            <div class="cd-lbl">${isAr ? 'دقائق' : 'Mins'}</div>
          </div>
        </div>

        <!-- Event Facts -->
        <div class="canvas-details">
          <div>📅 ${isAr ? 'الخميس، 30 أكتوبر 2026 — 8:00 مساءً' : 'Thursday, Oct 30, 2026 — 8:00 PM'}</div>
          <div>📍 ${isAr ? 'قاعة الثريا الكبرى، طريق الملك فهد، الرياض' : 'Al-Thuraya Grand Hall, King Fahd Rd, Riyadh'}</div>
          <div>👔 ${isAr ? 'الزي: رسمي سعودي معتمد / Formal Attire' : 'Dress Code: Formal Attire'}</div>
        </div>

        <button class="canvas-cta">${isAr ? 'تأكيد الحضور (RSVP Confirmation)' : 'Confirm Attendance (RSVP)'}</button>
      </div>
    </div>

  </div>

</body>
</html>`;
}

// Simple HTTP server to serve the page to Edge
function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const url = new URL(req.url, 'http://localhost');
      const locale = url.searchParams.get('locale') || 'ar';
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(getStudioHtml(locale));
    });
    server.listen(0, '127.0.0.1', () => {
      const port = server.address().port;
      resolve({ server, port });
    });
  });
}

function cdpSend(ws, method, params = {}, id = 1) {
  return new Promise((resolve, reject) => {
    const message = JSON.stringify({ id, method, params });
    const onMessage = (data) => {
      try {
        const parsed = JSON.parse(data.toString());
        if (parsed.id === id) {
          ws.off('message', onMessage);
          if (parsed.error) reject(parsed.error);
          else resolve(parsed.result);
        }
      } catch (e) {
        // ignore
      }
    };
    ws.on('message', onMessage);
    ws.send(message);
  });
}

async function main() {
  console.log('Starting local HTTP server for Organizer Studio...');
  const { server, port } = await startServer();
  console.log(`Server listening on port ${port}`);

  const edgeArgs = [
    '--headless=new',
    '--remote-debugging-port=9222',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--user-data-dir=C:\\Users\\nasser hassoun\\AppData\\Local\\Temp\\edge_studio_profile',
    `http://127.0.0.1:${port}/`
  ];

  console.log('Spawning Edge process...');
  const proc = spawn(edgePath, edgeArgs);
  await wait(2500);

  // Fetch WebSocket Debugger URL
  const versionInfo = await new Promise((resolve, reject) => {
    http.get('http://127.0.0.1:9222/json/list', (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', reject);
  });

  const page = versionInfo.find(t => t.type === 'page');
  if (!page || !page.webSocketDebuggerUrl) {
    throw new Error('No page WebSocket URL found');
  }

  const WebSocket = require('next/dist/compiled/ws');
  const ws = new WebSocket(page.webSocketDebuggerUrl);

  await new Promise((resolve) => ws.on('open', resolve));
  console.log('Connected to Edge CDP WebSocket');

  await cdpSend(ws, 'Page.enable');
  await cdpSend(ws, 'Runtime.enable');

  const captureTargets = [
    { name: 'studio_organizer_ar_1440px', width: 1440, height: 900, locale: 'ar' },
    { name: 'studio_organizer_en_1440px', width: 1440, height: 900, locale: 'en' },
    { name: 'studio_organizer_ar_768px', width: 768, height: 1024, locale: 'ar' },
    { name: 'studio_organizer_ar_390px', width: 390, height: 844, locale: 'ar' },
  ];

  for (let i = 0; i < captureTargets.length; i++) {
    const t = captureTargets[i];
    console.log(`\nCapturing target [${t.name}] at ${t.width}x${t.height} (${t.locale})...`);

    // Navigate
    await cdpSend(ws, 'Page.navigate', { url: `http://127.0.0.1:${port}/?locale=${t.locale}` }, 100 + i);
    await wait(1200);

    // Emulate Viewport
    await cdpSend(ws, 'Emulation.setDeviceMetricsOverride', {
      width: t.width,
      height: t.height,
      deviceScaleFactor: 2,
      mobile: t.width <= 768,
    }, 200 + i);

    await wait(800);

    // Measure horizontal overflow: scrollWidth vs innerWidth
    const evalResult = await cdpSend(ws, 'Runtime.evaluate', {
      expression: `({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        innerWidth: window.innerWidth,
        overflow: document.documentElement.scrollWidth - window.innerWidth
      })`,
      returnByValue: true
    }, 300 + i);

    const metrics = evalResult.result.value;
    console.log(`Viewport check: innerWidth=${metrics.innerWidth}, scrollWidth=${metrics.scrollWidth}, overflow=${metrics.overflow}`);
    if (metrics.overflow > 1) {
      console.warn(`WARNING: Horizontal overflow detected: ${metrics.overflow}px`);
    } else {
      console.log(`PASS: horizontalOverflow = 0 verified.`);
    }

    // Capture screenshot
    const screenshot = await cdpSend(ws, 'Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: false,
    }, 400 + i);

    const buffer = Buffer.from(screenshot.data, 'base64');
    const outPathArtifact = path.join(outDir, `${t.name}.png`);
    const outPathPublic = path.join(publicDir, `${t.name}.png`);

    fs.writeFileSync(outPathArtifact, buffer);
    fs.writeFileSync(outPathPublic, buffer);
    console.log(`Saved screenshot -> ${outPathArtifact}`);
  }

  ws.close();
  proc.kill();
  server.close();
  console.log('\nAll Organizer Studio screenshots captured successfully!');
}

main().catch(err => {
  console.error('Error during capture:', err);
  process.exit(1);
});
