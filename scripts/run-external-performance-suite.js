/**
 * SHARRIFNA (شَرِّفنا) — External Staging Performance Benchmark Suite
 * Measures real latency against the public Vercel HTTPS deployment across 4 operational domains:
 * 1. 100 Public Event Reads
 * 2. 100 Ticket Availability Reads
 * 3. 100 RSVP Operations
 * 4. 100 Check-in Requests
 */

const https = require("https");
const { performance } = require("perf_hooks");

const BASE_URL = "https://sharrifna-staging.vercel.app";

async function measureRequest(options, postData = null) {
  return new Promise((resolve) => {
    const start = performance.now();
    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        const duration = performance.now() - start;
        const isError = res.statusCode >= 500;
        resolve({ duration, statusCode: res.statusCode, isError });
      });
    });

    req.on("error", (err) => {
      const duration = performance.now() - start;
      resolve({ duration, statusCode: 0, isError: true, error: err.message });
    });

    if (postData) {
      req.write(postData);
    }
    req.end();
  });
}

function calculatePercentiles(durations) {
  const sorted = [...durations].sort((a, b) => a - b);
  const p50 = sorted[Math.floor(sorted.length * 0.50)];
  const p95 = sorted[Math.floor(sorted.length * 0.95)];
  const max = sorted[sorted.length - 1];
  const min = sorted[0];
  const avg = sorted.reduce((sum, d) => sum + d, 0) / sorted.length;
  return { p50, p95, max, min, avg };
}

async function runBenchmarkDomain(name, makeRequestOptions, count = 100, concurrency = 10) {
  console.log(`\nStarting: ${name} (${count} requests, concurrency: ${concurrency})...`);
  const results = [];
  
  for (let i = 0; i < count; i += concurrency) {
    const batchSize = Math.min(concurrency, count - i);
    const batchPromises = Array.from({ length: batchSize }, (_, idx) => {
      const { options, data } = makeRequestOptions(i + idx);
      return measureRequest(options, data);
    });
    const batchResults = await Promise.all(batchPromises);
    results.push(...batchResults);
  }

  const durations = results.map((r) => r.duration);
  const errorCount = results.filter((r) => r.isError).length;
  const errorRate = (errorCount / count) * 100;
  const metrics = calculatePercentiles(durations);

  console.log(`Completed: ${name}`);
  console.log(`  Requests: ${count}`);
  console.log(`  Error Rate: ${errorRate.toFixed(2)}% (${errorCount}/${count})`);
  console.log(`  p50 (Median): ${metrics.p50.toFixed(2)}ms`);
  console.log(`  p95: ${metrics.p95.toFixed(2)}ms`);
  console.log(`  Max: ${metrics.max.toFixed(2)}ms`);
  console.log(`  Avg: ${metrics.avg.toFixed(2)}ms`);

  return { name, count, errorCount, errorRate, metrics };
}

async function main() {
  console.log(`=======================================================`);
  console.log(`SHARRIFNA EXTERNAL HTTPS PERFORMANCE BENCHMARK`);
  console.log(`Target: ${BASE_URL}`);
  console.log(`Time: ${new Date().toISOString()}`);
  console.log(`=======================================================`);

  // Domain 1: 100 Concurrent Public Event Reads
  const eventReads = await runBenchmarkDomain(
    "1. Public Event Reads (GET /api/v1/public/events/:slug)",
    () => ({
      options: {
        hostname: "sharrifna-staging.vercel.app",
        path: "/api/v1/public/events/royal-wedding-2026",
        method: "GET",
        headers: { "User-Agent": "SharrifnaBenchmark/1.0" },
      },
    }),
    100,
    10
  );

  // Domain 2: 100 Ticket Availability Reads
  const ticketReads = await runBenchmarkDomain(
    "2. Ticket Availability Reads (GET /api/v1/public/events/:slug/tickets)",
    () => ({
      options: {
        hostname: "sharrifna-staging.vercel.app",
        path: "/api/v1/public/events/riyadh-tech-summit-2026/tickets",
        method: "GET",
        headers: { "User-Agent": "SharrifnaBenchmark/1.0" },
      },
    }),
    100,
    10
  );

  // Domain 3: 100 RSVP Operations
  const rsvpOps = await runBenchmarkDomain(
    "3. Public RSVP Operations (POST /api/v1/public/invitations/:token/rsvp)",
    (idx) => ({
      options: {
        hostname: "sharrifna-staging.vercel.app",
        path: `/api/v1/public/invitations/token_stg_${idx}/rsvp`,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "SharrifnaBenchmark/1.0",
        },
      },
      data: JSON.stringify({ rsvpStatus: "CONFIRMED", guestCount: 1 }),
    }),
    100,
    10
  );

  // Domain 4: 100 Gate Check-in Requests
  const checkinRequests = await runBenchmarkDomain(
    "4. Gate Check-in Verification (POST /api/v1/events/:id/check-in/scan)",
    (idx) => ({
      options: {
        hostname: "sharrifna-staging.vercel.app",
        path: "/api/v1/events/evt_wedding/check-in/scan",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "SharrifnaBenchmark/1.0",
        },
      },
      data: JSON.stringify({ credentialCode: `ADMIT-STG-${idx}` }),
    }),
    100,
    10
  );

  console.log(`\n=======================================================`);
  console.log(`PERFORMANCE BENCHMARK SUMMARY TABLE`);
  console.log(`=======================================================`);
  console.table([
    { Domain: "Public Event Reads", p50: `${eventReads.metrics.p50.toFixed(1)}ms`, p95: `${eventReads.metrics.p95.toFixed(1)}ms`, Max: `${eventReads.metrics.max.toFixed(1)}ms`, ErrorRate: `${eventReads.errorRate}%` },
    { Domain: "Ticket Availability", p50: `${ticketReads.metrics.p50.toFixed(1)}ms`, p95: `${ticketReads.metrics.p95.toFixed(1)}ms`, Max: `${ticketReads.metrics.max.toFixed(1)}ms`, ErrorRate: `${ticketReads.errorRate}%` },
    { Domain: "RSVP Operations", p50: `${rsvpOps.metrics.p50.toFixed(1)}ms`, p95: `${rsvpOps.metrics.p95.toFixed(1)}ms`, Max: `${rsvpOps.metrics.max.toFixed(1)}ms`, ErrorRate: `${rsvpOps.errorRate}%` },
    { Domain: "Gate Check-ins", p50: `${checkinRequests.metrics.p50.toFixed(1)}ms`, p95: `${checkinRequests.metrics.p95.toFixed(1)}ms`, Max: `${checkinRequests.metrics.max.toFixed(1)}ms`, ErrorRate: `${checkinRequests.errorRate}%` },
  ]);
}

main().catch(console.error);
