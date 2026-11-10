import fs from "node:fs";
import path from "node:path";

const credsPath = path.resolve(".demo-credentials.local.json");

if (!fs.existsSync(credsPath)) {
  console.log("No demo credentials file found. Please run 'npm run demo:rotate' first.");
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(credsPath, "utf8"));

console.log("================================================================");
console.log("           INVAILIX LOCAL DEMO PRIVATE CREDENTIALS             ");
console.log("  CONFIDENTIAL — DO NOT SHARE OR EXPOSE OUTSIDE LOCAL HOST     ");
console.log("================================================================");
console.log(`Generated: ${data.generatedAt}\n`);

for (const [role, acc] of Object.entries(data.accounts)) {
  console.log(`[${role.toUpperCase()} ACCOUNT]`);
  console.log(`  Name:     ${acc.fullName}`);
  console.log(`  Email:    ${acc.email}`);
  console.log(`  Password: ${acc.password}`);
  console.log(`  Login at: http://localhost:3000/login`);
  console.log("----------------------------------------------------------------");
}

console.log("\nStandard Login URL: http://localhost:3000/login");
console.log("• No HTTP demo-session backdoor is exposed.");
console.log("• Authenticate via standard UI form or POST /api/v1/auth/login.");
console.log("================================================================");
