export interface RateLimitPolicy {
  windowMs: number;
  maxRequests: number;
  blockDurationMs?: number;
}

export type RateLimitCategory = 
  | "AUTH"             // login, signup, forgot-password (strict 5/min)
  | "PUBLIC"           // registration, RSVP, order checkout, pass lookup (60/min)
  | "AI"               // AI copy, theme generation (10/min)
  | "MESSAGING"        // campaign dispatching (20/min)
  | "SCANNER_CHECK_IN" // high-throughput gate QR scans (300 scans/min per operator)
  | "MANUAL_CODE"      // brute-force protection for manual code entry (10 attempts/min)
  | "ADMIN"            // administrative mutations (120/min)
  | "WEBHOOKS";        // payment / messaging provider webhooks (200/min)

export const RATE_LIMIT_POLICIES: Record<RateLimitCategory, RateLimitPolicy> = {
  AUTH: {
    windowMs: 60 * 1000,      // 1 minute
    maxRequests: 5,           // 5 attempts / min
    blockDurationMs: 5 * 60 * 1000, // 5 min block on abuse
  },
  PUBLIC: {
    windowMs: 60 * 1000,      // 1 minute
    maxRequests: 60,          // 60 requests / min
  },
  AI: {
    windowMs: 60 * 1000,      // 1 minute
    maxRequests: 10,          // 10 requests / min
  },
  MESSAGING: {
    windowMs: 60 * 1000,      // 1 minute
    maxRequests: 20,          // 20 requests / min
  },
  SCANNER_CHECK_IN: {
    windowMs: 60 * 1000,      // 1 minute
    maxRequests: 300,         // 300 legitimate QR scans / min (5 scans/sec per gate operator)
  },
  MANUAL_CODE: {
    windowMs: 60 * 1000,      // 1 minute
    maxRequests: 10,          // strict 10 manual code attempts / min to prevent enumeration
    blockDurationMs: 5 * 60 * 1000,
  },
  ADMIN: {
    windowMs: 60 * 1000,      // 1 minute
    maxRequests: 120,         // 120 admin calls / min
  },
  WEBHOOKS: {
    windowMs: 60 * 1000,      // 1 minute
    maxRequests: 200,         // high throughput without blocking webhook retries
  },
};

export interface RateLimitCheckResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetMs: number;
  retryAfterSeconds: number;
}

export interface RateLimitStore {
  increment(key: string, windowMs: number): Promise<{ count: number; ttlMs: number }>;
  reset(key: string): Promise<void>;
}

export class MemoryRateLimitStore implements RateLimitStore {
  private hits = new Map<string, { count: number; resetAt: number }>();

  async increment(key: string, windowMs: number): Promise<{ count: number; ttlMs: number }> {
    const now = Date.now();
    const entry = this.hits.get(key);

    if (!entry || now > entry.resetAt) {
      const resetAt = now + windowMs;
      this.hits.set(key, { count: 1, resetAt });
      return { count: 1, ttlMs: windowMs };
    }

    entry.count += 1;
    const ttlMs = Math.max(0, entry.resetAt - now);
    return { count: entry.count, ttlMs };
  }

  async reset(key: string): Promise<void> {
    this.hits.delete(key);
  }

  clear(): void {
    this.hits.clear();
  }
}

export function cleanUpstashUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  let cleaned = raw.trim();
  let changed = true;
  while (changed) {
    changed = false;
    if ((cleaned.startsWith('"') && cleaned.endsWith('"')) || (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
      cleaned = cleaned.slice(1, -1).trim();
      changed = true;
    }
    if (cleaned.startsWith("UPSTASH_REDIS_REST_URL=")) {
      cleaned = cleaned.slice("UPSTASH_REDIS_REST_URL=".length).trim();
      changed = true;
    }
  }
  cleaned = cleaned.replace(/\/+$/, "");
  return cleaned;
}

export function cleanUpstashToken(raw?: string): string | undefined {
  if (!raw) return undefined;
  let cleaned = raw.trim();
  let changed = true;
  while (changed) {
    changed = false;
    if ((cleaned.startsWith('"') && cleaned.endsWith('"')) || (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
      cleaned = cleaned.slice(1, -1).trim();
      changed = true;
    }
    if (cleaned.startsWith("UPSTASH_REDIS_REST_TOKEN=")) {
      cleaned = cleaned.slice("UPSTASH_REDIS_REST_TOKEN=".length).trim();
      changed = true;
    }
  }
  return cleaned;
}

// Redis Distributed Rate Limit Store (Production & Upstash REST Ready)
export class RedisRateLimitStore implements RateLimitStore {
  private redisClient: any;
  private upstashUrl?: string;
  private upstashToken?: string;
  private namespace: string;
  private fallbackMemoryStore = new MemoryRateLimitStore();

  constructor(options?: { redisClient?: any; upstashUrl?: string; upstashToken?: string; namespace?: string }) {
    this.redisClient = options?.redisClient;
    this.upstashUrl = cleanUpstashUrl(options?.upstashUrl || process.env.UPSTASH_REDIS_REST_URL);
    this.upstashToken = cleanUpstashToken(options?.upstashToken || process.env.UPSTASH_REDIS_REST_TOKEN);
    const defaultNamespace = (process.env.APP_ENV === "production" || process.env.NODE_ENV === "production") 
      ? "sharrifna_prod_rl" 
      : "sharrifna_staging_rl";
    this.namespace = options?.namespace || process.env.RATE_LIMIT_NAMESPACE || defaultNamespace;
  }

  async increment(rawKey: string, windowMs: number): Promise<{ count: number; ttlMs: number }> {
    const key = `${this.namespace}:${rawKey}`;

    if (this.upstashUrl && this.upstashToken) {
      try {
        const pipelineRes = await fetch(`${this.upstashUrl}/pipeline`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.upstashToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify([
            ["INCR", key],
            ["PTTL", key],
          ]),
        });

        if (!pipelineRes.ok) {
          throw new Error(`UPSTASH_REDIS_ERROR: HTTP ${pipelineRes.status}`);
        }

        const data = await pipelineRes.json();
        const count = data[0]?.result || 1;
        let ttlMs = data[1]?.result;

        if (count === 1 || ttlMs <= 0) {
          await fetch(`${this.upstashUrl}/pexpire/${encodeURIComponent(key)}/${windowMs}`, {
            headers: { Authorization: `Bearer ${this.upstashToken}` },
          });
          ttlMs = windowMs;
        }

        return { count, ttlMs: ttlMs > 0 ? ttlMs : windowMs };
      } catch (err: any) {
        throw new Error(`REDIS_RATE_LIMITER_UNAVAILABLE: Upstash request failed: ${err.message}`);
      }
    }

    if (!this.redisClient) {
      throw new Error("REDIS_RATE_LIMITER_UNAVAILABLE: Redis client or UPSTASH_REDIS_REST_URL not configured for distributed store.");
    }

    // Standard Redis atomic MULTI / INCR + PEXPIRE pipeline pattern
    const count = await this.redisClient.incr(key);
    if (count === 1) {
      await this.redisClient.pexpire(key, windowMs);
    }
    const ttlMs = await this.redisClient.pttl(key);
    return { count, ttlMs: ttlMs > 0 ? ttlMs : windowMs };
  }

  async reset(rawKey: string): Promise<void> {
    const key = `${this.namespace}:${rawKey}`;
    if (this.upstashUrl && this.upstashToken) {
      await fetch(`${this.upstashUrl}/del/${encodeURIComponent(key)}`, {
        headers: { Authorization: `Bearer ${this.upstashToken}` },
      });
      return;
    }
    if (this.redisClient) {
      await this.redisClient.del(key);
    }
  }
}

export function createDefaultRateLimitStore(): RateLimitStore {
  const url = cleanUpstashUrl(process.env.UPSTASH_REDIS_REST_URL);
  const token = cleanUpstashToken(process.env.UPSTASH_REDIS_REST_TOKEN);
  const hasUpstashConfig = Boolean(url && token);

  if (hasUpstashConfig) {
    return new RedisRateLimitStore({ upstashUrl: url, upstashToken: token });
  }

  // In production, when Redis rate limiting is explicitly required, fail closed instead of silently falling back to local memory
  if (process.env.RATE_LIMIT_STORE === "REDIS" && (process.env.APP_ENV === "production" || process.env.NODE_ENV === "production")) {
    throw new Error("REDIS_RATE_LIMITER_UNAVAILABLE: Production distributed rate limiter requested (RATE_LIMIT_STORE=REDIS) but Upstash Redis credentials are not configured.");
  }

  return new MemoryRateLimitStore();
}

export class RateLimiter {
  private store: RateLimitStore;

  constructor(store?: RateLimitStore) {
    this.store = store ?? createDefaultRateLimitStore();
  }

  async check(identifier: string, category: RateLimitCategory): Promise<RateLimitCheckResult> {
    const policy = RATE_LIMIT_POLICIES[category];
    const key = `rl:${category}:${identifier}`;

    const { count, ttlMs } = await this.store.increment(key, policy.windowMs);
    const allowed = count <= policy.maxRequests;
    const remaining = Math.max(0, policy.maxRequests - count);
    const retryAfterSeconds = allowed ? 0 : Math.ceil(ttlMs / 1000);

    return {
      allowed,
      limit: policy.maxRequests,
      remaining,
      resetMs: ttlMs,
      retryAfterSeconds,
    };
  }

  async reset(identifier: string, category: RateLimitCategory): Promise<void> {
    const key = `rl:${category}:${identifier}`;
    await this.store.reset(key);
  }
}

export const globalRateLimiter = new RateLimiter();
