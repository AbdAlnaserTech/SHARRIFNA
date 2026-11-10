import { spawn } from "node:child_process";
import http from "node:http";

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const DB_URL = "postgresql://invailix_tester:invailix_safe_test_pass_2026@localhost:5432/sharrifna_disposable_fresh?schema=public";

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
  OWNER_DISPOSABLE_RUN_TOKEN: "AUTH_P21_2_20261107_CONFIRMED",
};

console.log(`[STARTING TEST SERVER] Spawning Next.js on port ${PORT} targeting sharrifna_disposable_fresh...`);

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
