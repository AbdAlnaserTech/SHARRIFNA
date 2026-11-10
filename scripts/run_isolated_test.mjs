import { spawn } from "node:child_process";

const scriptToRun = process.argv[2];
if (!scriptToRun) {
  console.error("Usage: node scripts/run_isolated_test.mjs <script-path> [args...]");
  process.exit(1);
}

const DB_URL = "postgresql://invailix_tester:invailix_safe_test_pass_2026@localhost:5432/sharrifna_disposable_fresh?schema=public";

const testEnv = {
  ...process.env,
  BASE_URL: "http://localhost:3100",
  DATABASE_URL: DB_URL,
  DIRECT_URL: DB_URL,
  TARGET_DB_CONFIRMED_DISPOSABLE: "true",
  APP_ENV: "local_demo",
  ALLOW_SANDBOX_CHECKOUT: "true",
  ALLOW_LOCAL_DEMO_SANDBOX_CHECKOUT: "true",
  NEXT_PUBLIC_ALLOW_SANDBOX_PAYMENTS: "true",
  OWNER_DISPOSABLE_RUN_TOKEN: "AUTH_P21_2_20261107_CONFIRMED",
};

console.log(`[ISOLATED TEST RUNNER] Running ${scriptToRun} with disposable target sharrifna_disposable_fresh...`);

const extraArgs = process.argv.slice(3);
const child = spawn(process.execPath, [scriptToRun, ...extraArgs], {
  env: testEnv,
  stdio: "inherit",
});

child.on("exit", (code) => {
  console.log(`[ISOLATED TEST RUNNER] Finished with exit code ${code}`);
  process.exit(code ?? 0);
});
