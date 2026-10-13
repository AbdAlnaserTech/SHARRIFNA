const { execFileSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const outDir = path.resolve(__dirname, '../apps/web/public/screenshots');

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const views = [
  { name: '01_homepage_desktop_1440.png', url: 'http://localhost:3000', width: 1440, height: 900 },
  { name: '02_homepage_mobile_375.png', url: 'http://localhost:3000', width: 375, height: 812 },
  { name: '03_dashboard_desktop_1440.png', url: 'http://localhost:3000/dashboard', width: 1440, height: 900 },
  { name: '04_dashboard_mobile_375.png', url: 'http://localhost:3000/dashboard', width: 375, height: 812 },
  { name: '05_event_new_wizard_1440.png', url: 'http://localhost:3000/events/new', width: 1440, height: 900 },
  { name: '06_templates_catalog_1440.png', url: 'http://localhost:3000/templates', width: 1440, height: 900 },
  { name: '07_guest_management_1440.png', url: 'http://localhost:3000/events/sample-event-1/guests', width: 1440, height: 900 },
  { name: '08_ticket_qr_view_375.png', url: 'http://localhost:3000/tickets/tkt_sample_123', width: 375, height: 812 },
  { name: '09_gate_scanner_375.png', url: 'http://localhost:3000/events/sample-event-1/gate', width: 375, height: 812 },
  { name: '10_admin_console_1440.png', url: 'http://localhost:3000/admin', width: 1440, height: 900 },
  { name: '11_pricing_plans_1440.png', url: 'http://localhost:3000/pricing', width: 1440, height: 900 },
  { name: '12_login_signup_1440.png', url: 'http://localhost:3000/login', width: 1440, height: 900 },
];

console.log(`Starting capture of ${views.length} views using Edge headless...`);

for (const view of views) {
  const outFile = path.join(outDir, view.name);
  const args = [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    `--window-size=${view.width},${view.height}`,
    `--screenshot=${outFile}`,
    view.url
  ];

  try {
    console.log(`Capturing ${view.name} (${view.width}x${view.height}) -> ${view.url}`);
    execFileSync(edgePath, args, { stdio: 'pipe', timeout: 30000 });
    if (fs.existsSync(outFile)) {
      const stats = fs.statSync(outFile);
      console.log(`  ✓ Created: ${view.name} (${stats.size} bytes)`);
    } else {
      console.log(`  ⚠ File not generated: ${outFile}`);
    }
  } catch (err) {
    console.error(`  ✗ Error capturing ${view.name}:`, err.message);
  }
}

console.log('Capture process completed.');
