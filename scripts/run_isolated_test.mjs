import { spawn } from "node:child_process";

const scriptToRun = process.argv[2];
if (!scriptToRun) {
  console.error("Usage: node scripts/run_isolated_test.mjs <script-path> [args...]");
  process.exit(1);
}

const DB_URL = process.env.DATABASE_URL || process.env.DISPOSABLE_DATABASE_URL;
const OWNER_RUN_TOKEN = process.env.OWNER_DISPOSABLE_RUN_TOKEN;

if (!DB_URL) {
  console.error("[FATAL CONFIGURATION ERROR] Missing mandatory environment variable: DATABASE_URL (or DISPOSABLE_DATABASE_URL).");
  console.error("Hardcoded database connection strings are strictly prohibited. Supply DATABASE_URL externally.");
  process.exit(1);
}

if (!OWNER_RUN_TOKEN) {
  console.error("[FATAL CONFIGURATION ERROR] Missing mandatory environment variable: OWNER_DISPOSABLE_RUN_TOKEN.");
  console.error("Hardcoded authorization tokens are strictly prohibited. Provide an external owner authorization token.");
  process.exit(1);
}

const testEnv = {
  ...process.env,
  BASE_URL: process.env.BASE_URL || "http://localhost:3100",
  DATABASE_URL: DB_URL,
  DIRECT_URL: DB_URL,
  TARGET_DB_CONFIRMED_DISPOSABLE: "true",
  APP_ENV: "local_demo",
  ALLOW_SANDBOX_CHECKOUT: "true",
  ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT: "true",
  NEXT_PUBLIC_ALLOW_SANDBOX_PAYMENTS: "true",
  OWNER_DISPOSABLE_RUN_TOKEN: OWNER_RUN_TOKEN,
};

console.log(`[ISOLATED TEST RUNNER] Running ${scriptToRun} with verified target...`);

const extraArgs = process.argv.slice(3);
const child = spawn(process.execPath, [scriptToRun, ...extraArgs], {
  env: testEnv,
  stdio: "inherit",
});

child.on("exit", (code) => {
  console.log(`[ISOLATED TEST RUNNER] Finished with exit code ${code}`);
  process.exit(code ?? 0);
});
