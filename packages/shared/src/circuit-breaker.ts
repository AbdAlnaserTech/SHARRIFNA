/**
 * Phase 10: Provider Resilience & Circuit Breaker Engine
 * Protects SHARRIFNA against cascading failures from external provider outages.
 */

export type CircuitBreakerState = "CLOSED" | "OPEN" | "HALF_OPEN";

export interface CircuitBreakerOptions {
  failureThreshold?: number;     // Number of failures before tripping (default: 5)
  cooldownPeriodMs?: number;     // Time in open state before half-open probe (default: 30000ms)
  successThreshold?: number;     // Successful calls in half-open before closing (default: 2)
  name?: string;
}

export interface CircuitBreakerMetrics {
  name: string;
  state: CircuitBreakerState;
  failureCount: number;
  successCount: number;
  lastFailureAt: Date | null;
  lastSuccessAt: Date | null;
  nextProbeAt: Date | null;
}

export class CircuitBreaker {
  readonly name: string;
  private state: CircuitBreakerState = "CLOSED";
  private failureCount = 0;
  private consecutiveSuccesses = 0;
  private lastFailureAt: Date | null = null;
  private lastSuccessAt: Date | null = null;
  private nextProbeAt: Date | null = null;

  private readonly failureThreshold: number;
  private readonly cooldownPeriodMs: number;
  private readonly successThreshold: number;

  constructor(options: CircuitBreakerOptions = {}) {
    this.name = options.name || "ProviderCircuitBreaker";
    this.failureThreshold = options.failureThreshold ?? 5;
    this.cooldownPeriodMs = options.cooldownPeriodMs ?? 30000;
    this.successThreshold = options.successThreshold ?? 2;
  }

  getState(): CircuitBreakerState {
    if (this.state === "OPEN" && this.nextProbeAt && Date.now() >= this.nextProbeAt.getTime()) {
      this.state = "HALF_OPEN";
      this.consecutiveSuccesses = 0;
    }
    return this.state;
  }

  canExecute(): boolean {
    const currentState = this.getState();
    return currentState === "CLOSED" || currentState === "HALF_OPEN";
  }

  async execute<T>(action: () => Promise<T>, fallback?: () => Promise<T>): Promise<T> {
    if (!this.canExecute()) {
      if (fallback) {
        return fallback();
      }
      throw new Error(`CIRCUIT_BREAKER_OPEN: Service [${this.name}] is currently unavailable. Tripped open until ${this.nextProbeAt?.toISOString()}`);
    }

    try {
      const result = await action();
      this.recordSuccess();
      return result;
    } catch (error) {
      this.recordFailure(error);
      if (fallback) {
        return fallback();
      }
      throw error;
    }
  }

  recordSuccess(): void {
    this.lastSuccessAt = new Date();
    if (this.state === "HALF_OPEN") {
      this.consecutiveSuccesses += 1;
      if (this.consecutiveSuccesses >= this.successThreshold) {
        this.reset();
      }
    } else if (this.state === "CLOSED") {
      this.failureCount = 0;
    }
  }

  recordFailure(_error?: unknown): void {
    this.lastFailureAt = new Date();
    this.failureCount += 1;

    if (this.state === "HALF_OPEN" || this.failureCount >= this.failureThreshold) {
      this.trip();
    }
  }

  trip(): void {
    this.state = "OPEN";
    this.nextProbeAt = new Date(Date.now() + this.cooldownPeriodMs);
    this.consecutiveSuccesses = 0;
  }

  reset(): void {
    this.state = "CLOSED";
    this.failureCount = 0;
    this.consecutiveSuccesses = 0;
    this.nextProbeAt = null;
  }

  getMetrics(): CircuitBreakerMetrics {
    return {
      name: this.name,
      state: this.getState(),
      failureCount: this.failureCount,
      successCount: this.consecutiveSuccesses,
      lastFailureAt: this.lastFailureAt,
      lastSuccessAt: this.lastSuccessAt,
      nextProbeAt: this.nextProbeAt,
    };
  }
}

// -------------------------------------------------------------
// EXPONENTIAL BACKOFF RETRY ENGINE WITH JITTER
// -------------------------------------------------------------
export interface RetryConfig {
  maxRetries?: number;
  initialDelayMs?: number;
  maxDelayMs?: number;
  backoffFactor?: number;
  jitter?: boolean;
  shouldRetry?: (error: any) => boolean;
}

export async function executeWithRetry<T>(
  fn: () => Promise<T>,
  config: RetryConfig = {}
): Promise<T> {
  const maxRetries = config.maxRetries ?? 3;
  const initialDelayMs = config.initialDelayMs ?? 500;
  const maxDelayMs = config.maxDelayMs ?? 8000;
  const backoffFactor = config.backoffFactor ?? 2;
  const jitter = config.jitter ?? true;
  const shouldRetry = config.shouldRetry ?? (() => true);

  let attempt = 0;

  while (true) {
    try {
      return await fn();
    } catch (error) {
      attempt += 1;
      if (attempt > maxRetries || !shouldRetry(error)) {
        throw error;
      }

      let delay = initialDelayMs * Math.pow(backoffFactor, attempt - 1);
      if (jitter) {
        const jitterAmount = Math.random() * delay * 0.2;
        delay = delay + jitterAmount;
      }
      delay = Math.min(delay, maxDelayMs);

      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}
