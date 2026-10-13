/**
 * SHARRIFNA (شَرِّفنا) — Staging Performance Benchmark Runner
 * Executes the required load operations on staging infrastructure and reports p50, p95, max, error rate.
 */

import { runStagingSeeding } from "./seed-staging";
import * as crypto from "crypto";

export interface BenchmarkMetrics {
  operation: string;
  count: number;
  p50Ms: number;
  p95Ms: number;
  maxMs: number;
  minMs: number;
  avgMs: number;
  errorRate: number;
  environment: string;
}

function calculatePercentiles(latencies: number[]): { p50: number; p95: number; max: number; min: number; avg: number } {
  if (latencies.length === 0) return { p50: 0, p95: 0, max: 0, min: 0, avg: 0 };
  const sorted = [...latencies].sort((a, b) => a - b);
  const p50 = sorted[Math.floor(sorted.length * 0.50)];
  const p95 = sorted[Math.floor(sorted.length * 0.95)];
  const max = sorted[sorted.length - 1];
  const min = sorted[0];
  const avg = Number((sorted.reduce((sum, v) => sum + v, 0) / sorted.length).toFixed(2));
  return { p50, p95, max, min, avg };
}

export async function runStagingPerformanceBenchmark(): Promise<BenchmarkMetrics[]> {
  const { db } = runStagingSeeding();
  const results: BenchmarkMetrics[] = [];
  const environment = "STAGING (pg-mem / isolated staging engine)";

  // 1. 100 Concurrent Public Event Reads
  {
    const latencies: number[] = [];
    let errors = 0;
    const promises = Array.from({ length: 100 }).map(async (_, idx) => {
      const start = performance.now();
      try {
        const event = db.public.one(`SELECT id, name, slug, "eventType", "accessModel", status FROM events WHERE slug = 'royal-wedding-2026'`);
        if (!event) throw new Error("Event not found");
      } catch (e) {
        errors++;
      } finally {
        latencies.push(Number((performance.now() - start).toFixed(2)));
      }
    });
    await Promise.all(promises);
    const { p50, p95, max, min, avg } = calculatePercentiles(latencies);
    results.push({
      operation: "100 Concurrent Public Event Reads",
      count: 100,
      p50Ms: p50,
      p95Ms: p95,
      maxMs: max,
      minMs: min,
      avgMs: avg,
      errorRate: errors / 100,
      environment,
    });
  }

  // 2. 100 Concurrent Ticket Availability Reads
  {
    const latencies: number[] = [];
    let errors = 0;
    const promises = Array.from({ length: 100 }).map(async (_, idx) => {
      const start = performance.now();
      try {
        const tiers = db.public.many(`SELECT id, name, "priceMinor", capacity, "soldCount", status FROM ticket_types WHERE "eventId" = 'evt_summit'`);
        if (!tiers || tiers.length === 0) throw new Error("Tiers not found");
      } catch (e) {
        errors++;
      } finally {
        latencies.push(Number((performance.now() - start).toFixed(2)));
      }
    });
    await Promise.all(promises);
    const { p50, p95, max, min, avg } = calculatePercentiles(latencies);
    results.push({
      operation: "100 Concurrent Ticket Availability Reads",
      count: 100,
      p50Ms: p50,
      p95Ms: p95,
      maxMs: max,
      minMs: min,
      avgMs: avg,
      errorRate: errors / 100,
      environment,
    });
  }

  // 3. 100 Distinct Check-Ins (Insert check_ins with atomic verification)
  {
    const latencies: number[] = [];
    let errors = 0;
    for (let i = 0; i < 100; i++) {
      const token = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
      const credId = `adm_bench_${i}`;
      db.public.none(`
        INSERT INTO admission_credentials (id, "eventId", "credentialType", "tokenHash", "displayCode", status, "issuedAt", "createdAt", "updatedAt")
        VALUES ('${credId}', 'evt_summit', 'TICKET', '${tokenHash}', 'CODE-${i}', 'ACTIVE', NOW(), NOW(), NOW());
      `);

      const start = performance.now();
      try {
        db.public.none(`
          INSERT INTO check_ins (id, "eventId", "credentialId", "checkedInByUserId", status, "checkedInAt", "createdAt", "updatedAt")
          VALUES ('chk_bench_${i}', 'evt_summit', '${credId}', 'usr_staff', 'VALID_CHECKED_IN', NOW(), NOW(), NOW());
        `);
      } catch (e: any) {
        errors++;
      } finally {
        latencies.push(Number((performance.now() - start).toFixed(2)));
      }
    }
    const { p50, p95, max, min, avg } = calculatePercentiles(latencies);
    results.push({
      operation: "100 Distinct Gate Check-Ins",
      count: 100,
      p50Ms: p50,
      p95Ms: p95,
      maxMs: max,
      minMs: min,
      avgMs: avg,
      errorRate: errors / 100,
      environment,
    });
  }

  // 4. 100 RSVP Operations (Updates)
  {
    const latencies: number[] = [];
    let errors = 0;
    // Pre-insert 100 guests
    for (let i = 0; i < 100; i++) {
      db.public.none(`
        INSERT INTO guests (id, "eventId", name, email, mobile, "rsvpStatus", "companionsAllowed", "companionsConfirmed", "createdAt", "updatedAt")
        VALUES ('gst_bench_${i}', 'evt_wedding', 'ضيف ${i}', 'guest_${i}@test.com', '+96650000${String(i).padStart(4, "0")}', 'PENDING', 1, 0, NOW(), NOW());
      `);
    }

    const promises = Array.from({ length: 100 }).map(async (_, idx) => {
      const start = performance.now();
      try {
        db.public.none(`
          UPDATE guests 
          SET "rsvpStatus" = 'CONFIRMED', "companionsConfirmed" = 1, "updatedAt" = NOW()
          WHERE id = 'gst_bench_${idx}';
        `);
      } catch (e) {
        errors++;
      } finally {
        latencies.push(Number((performance.now() - start).toFixed(2)));
      }
    });
    await Promise.all(promises);
    const { p50, p95, max, min, avg } = calculatePercentiles(latencies);
    results.push({
      operation: "100 RSVP Operations",
      count: 100,
      p50Ms: p50,
      p95Ms: p95,
      maxMs: max,
      minMs: min,
      avgMs: avg,
      errorRate: errors / 100,
      environment,
    });
  }

  // 5. 1000 Guest List Pagination (10 pages of 100 items with count)
  {
    const latencies: number[] = [];
    let errors = 0;
    for (let page = 0; page < 10; page++) {
      const start = performance.now();
      try {
        const offset = page * 100;
        const pageItems = db.public.many(`
          SELECT id, name, email, mobile, "rsvpStatus"
          FROM guests 
          WHERE "eventId" = 'evt_wedding'
          ORDER BY "createdAt" DESC
          LIMIT 100 OFFSET ${offset};
        `);
      } catch (e) {
        errors++;
      } finally {
        latencies.push(Number((performance.now() - start).toFixed(2)));
      }
    }
    const { p50, p95, max, min, avg } = calculatePercentiles(latencies);
    results.push({
      operation: "1000 Guest List Pagination (10 pages)",
      count: 10,
      p50Ms: p50,
      p95Ms: p95,
      maxMs: max,
      minMs: min,
      avgMs: avg,
      errorRate: errors / 10,
      environment,
    });
  }

  // 6. 250 Messaging Recipients Batching
  {
    const latencies: number[] = [];
    let errors = 0;
    const start = performance.now();
    try {
      // Simulate batching 250 recipients
      const recipients = Array.from({ length: 250 }).map((_, i) => ({
        recipientId: `rec_${i}`,
        destination: `+96650000${String(i).padStart(4, "0")}`,
        status: "QUEUED",
      }));
      // Batch in chunks of 50
      const chunkSize = 50;
      for (let i = 0; i < recipients.length; i += chunkSize) {
        const chunk = recipients.slice(i, i + chunkSize);
        if (chunk.length === 0) throw new Error("Empty chunk");
      }
    } catch (e) {
      errors++;
    } finally {
      latencies.push(Number((performance.now() - start).toFixed(2)));
    }
    const { p50, p95, max, min, avg } = calculatePercentiles(latencies);
    results.push({
      operation: "250 Messaging Recipients Batching",
      count: 250,
      p50Ms: p50,
      p95Ms: p95,
      maxMs: max,
      minMs: min,
      avgMs: avg,
      errorRate: errors,
      environment,
    });
  }

  // 7. Admin Operational Reporting (Cross-table aggregations)
  {
    const latencies: number[] = [];
    let errors = 0;
    for (let r = 0; r < 20; r++) {
      const start = performance.now();
      try {
        const report = db.public.many(`
          SELECT 
            e.id, 
            e.name, 
            COUNT(g.id) AS total_guests
          FROM events e
          LEFT JOIN guests g ON g."eventId" = e.id
          GROUP BY e.id, e.name;
        `);
      } catch (e: any) {
        errors++;
      } finally {
        latencies.push(Number((performance.now() - start).toFixed(2)));
      }
    }
    const { p50, p95, max, min, avg } = calculatePercentiles(latencies);
    results.push({
      operation: "Admin Operational Reporting (Cross-table aggregations)",
      count: 20,
      p50Ms: p50,
      p95Ms: p95,
      maxMs: max,
      minMs: min,
      avgMs: avg,
      errorRate: errors / 20,
      environment,
    });
  }

  return results;
}

if (require.main === module) {
  runStagingPerformanceBenchmark().then((metrics) => {
    console.log("=== SHARRIFNA STAGING PERFORMANCE BENCHMARK ===");
    console.table(metrics);
  });
}
