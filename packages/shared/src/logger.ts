export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogContext {
  requestId?: string;
  route?: string;
  method?: string;
  status?: number;
  durationMs?: number;
  userId?: string;
  organizationId?: string;
  eventId?: string;
  errorCode?: string;
  [key: string]: any;
}

const SENSITIVE_KEYS = new Set([
  "password",
  "passwordhash",
  "password_hash",
  "secret",
  "authsecret",
  "auth_secret",
  "token",
  "sessiontoken",
  "session_token",
  "apikey",
  "api_key",
  "gemini_api_key",
  "signature",
  "signingkey",
  "signing_key",
  "qrtoken",
  "qr_token",
  "tokenhash",
  "token_hash",
  "cvv",
  "cardnumber",
  "card_number",
  "authorization",
  "cookie",
  "database_url",
  "databaseurl",
  "direct_url",
  "directurl",
  "connection_string",
  "connectionstring",
  "iban",
  "upstash_redis_rest_token",
  "redistoken",
  "redis_token",
  "privatekey",
  "private_key",
]);

function redactStringValue(val: string): string {
  if (val.startsWith("postgres://") || val.startsWith("postgresql://")) {
    return "[REDACTED_DATABASE_URL]";
  }
  if (val.startsWith("redis://") || val.startsWith("rediss://")) {
    return "[REDACTED_REDIS_URL]";
  }
  return val;
}

export function redactSensitiveData(data: any): any {
  if (data === null || data === undefined) return data;
  if (typeof data === "string") return redactStringValue(data);
  if (typeof data !== "object") return data;

  if (Array.isArray(data)) {
    return data.map((item) => redactSensitiveData(item));
  }

  const sanitized: Record<string, any> = {};
  for (const [key, val] of Object.entries(data)) {
    const lowerKey = key.toLowerCase();
    if (
      SENSITIVE_KEYS.has(lowerKey) ||
      lowerKey.includes("secret") ||
      lowerKey.includes("password") ||
      lowerKey.includes("token") ||
      lowerKey.includes("database_url") ||
      lowerKey.includes("direct_url") ||
      lowerKey.includes("connection_string") ||
      lowerKey.includes("iban") ||
      lowerKey.includes("api_key")
    ) {
      sanitized[key] = "[REDACTED]";
    } else if (typeof val === "object" && val !== null) {
      sanitized[key] = redactSensitiveData(val);
    } else if (typeof val === "string") {
      sanitized[key] = redactStringValue(val);
    } else {
      sanitized[key] = val;
    }
  }
  return sanitized;
}

export class Logger {
  private level: LogLevel;

  constructor(level: LogLevel = "info") {
    this.level = level;
  }

  private shouldLog(level: LogLevel): boolean {
    const levels: Record<LogLevel, number> = {
      debug: 10,
      info: 20,
      warn: 30,
      error: 40,
    };
    return levels[level] >= levels[this.level];
  }

  private format(level: LogLevel, message: string, context?: LogContext): string {
    const entry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...(context ? redactSensitiveData(context) : {}),
    };
    return JSON.stringify(entry);
  }

  debug(message: string, context?: LogContext): void {
    if (this.shouldLog("debug")) {
      console.debug(this.format("debug", message, context));
    }
  }

  info(message: string, context?: LogContext): void {
    if (this.shouldLog("info")) {
      console.info(this.format("info", message, context));
    }
  }

  warn(message: string, context?: LogContext): void {
    if (this.shouldLog("warn")) {
      console.warn(this.format("warn", message, context));
    }
  }

  error(message: string, context?: LogContext): void {
    if (this.shouldLog("error")) {
      console.error(this.format("error", message, context));
    }
  }
}

export const logger = new Logger((process.env.LOG_LEVEL as LogLevel) || "info");
