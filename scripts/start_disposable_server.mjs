import { spawn } from "node:child_process";

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const DB_URL = process.env.DATABASE_URL || process.env.DISPOSABLE_DATABASE_URL;
const OWNER_RUN_TOKEN = process.env.OWNER_DISPOSABLE_RUN_TOKEN;

if (!DB_URL) {
  console.error("[FATAL CONFIGURATION ERROR] Missing mandatory environment variable: DATABASE_URL (or DISPOSABLE_DATABASE_URL).");
  console.error("Hardcoded database connection strings are strictly prohibited. Supply DATABASE_URL externally.");
  process.exit(1);
}

if (!OWNER_RUN_TOKEN) {
  console.error("[FATAL CONFIGURATION ERROR] Missing mandatory environment variable: OWNER_DISPOSABLE_RUN_TOKEN.");
  console.error("A static authorization token embedded in source code is prohibited. Provide explicit owner authorization token externally.");
  process.exit(1);
}

const serverEnv = {
  ...process.env,
  PORT: String(PORT),
  APP_PORT: String(PORT),
  NEXT_PUBLIC_APP_URL: `http://localhost:${PORT}`,
  APP_URL: `http://localhost:${PORT}`,
  DATABASE_URL: DB_URL,
  DIRECT_URL: DB_URL,
  APP_ENV: "local_demo",
  ALLOW_SANDBOX_CHECKOUT: "true",
  ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT: "true",
  NEXT_PUBLIC_ALLOW_SANDBOX_PAYMENTS: "true",
  TARGET_DB_CONFIRMED_DISPOSABLE: "true",
  OWNER_DISPOSABLE_RUN_TOKEN: OWNER_RUN_TOKEN,
};

console.log(`[STARTING TEST SERVER] Spawning Next.js on port ${PORT} targeting disposable database...`);

const serverProcess = spawn("npm", ["run", "dev", "--workspace=apps/web", "--", "-p", String(PORT)], {
  env: serverEnv,
  stdio: "inherit",
  shell: true,
});

serverProcess.on("error", (err) => {
  console.error("[SERVER ERROR]:", err);
});

serverProcess.on("exit", (code) => {
  console.log(`[SERVER EXITED] Code: ${code}`);
});
