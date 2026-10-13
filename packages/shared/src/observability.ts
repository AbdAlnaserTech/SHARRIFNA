export interface ObservabilityContext {
  userId?: string;
  organizationId?: string;
  eventId?: string;
  requestId?: string;
  [key: string]: any;
}

export interface IObservabilityService {
  captureException(error: Error | unknown, context?: ObservabilityContext): void;
  captureMessage(message: string, level?: "info" | "warn" | "error", context?: ObservabilityContext): void;
  recordMetric(name: string, value: number, tags?: Record<string, string>): void;
  recordTiming(name: string, durationMs: number, tags?: Record<string, string>): void;
}

export class SafeObservabilityService implements IObservabilityService {
  private capturedExceptions: Array<{ error: any; context?: ObservabilityContext; timestamp: string }> = [];
  private capturedMessages: Array<{ message: string; level: string; context?: ObservabilityContext; timestamp: string }> = [];
  private metrics: Array<{ name: string; value: number; tags?: Record<string, string>; timestamp: string }> = [];
  private timings: Array<{ name: string; durationMs: number; tags?: Record<string, string>; timestamp: string }> = [];

  captureException(error: Error | unknown, context?: ObservabilityContext): void {
    const entry = {
      error: error instanceof Error ? { name: error.name, message: error.message, stack: error.stack } : error,
      context,
      timestamp: new Date().toISOString(),
    };
    this.capturedExceptions.push(entry);
    if (process.env.NODE_ENV !== "test") {
      console.error("[OBSERVABILITY] Exception captured:", entry);
    }
  }

  captureMessage(message: string, level: "info" | "warn" | "error" = "info", context?: ObservabilityContext): void {
    const entry = { message, level, context, timestamp: new Date().toISOString() };
    this.capturedMessages.push(entry);
  }

  recordMetric(name: string, value: number, tags?: Record<string, string>): void {
    this.metrics.push({ name, value, tags, timestamp: new Date().toISOString() });
  }

  recordTiming(name: string, durationMs: number, tags?: Record<string, string>): void {
    this.timings.push({ name, durationMs, tags, timestamp: new Date().toISOString() });
  }

  getMetrics() {
    return this.metrics;
  }

  getTimings() {
    return this.timings;
  }

  getExceptions() {
    return this.capturedExceptions;
  }

  clear(): void {
    this.capturedExceptions = [];
    this.capturedMessages = [];
    this.metrics = [];
    this.timings = [];
  }
}

export const observability = new SafeObservabilityService();
