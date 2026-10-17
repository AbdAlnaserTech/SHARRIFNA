export * from "@prisma/client";
import { PrismaClient } from "@prisma/client";

declare global {
  // eslint-disable-next-line no-var
  var prismaGlobal: PrismaClient | undefined;
}

export function cleanDatabaseUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  let cleaned = raw.trim();
  
  // 1. Remove BOM and zero-width spaces
  cleaned = cleaned.replace(/^[\uFEFF\u200B]+/, "");

  // 2. If it contains postgresql:// or postgres:// anywhere inside, extract from that point
  const pgIdx = cleaned.search(/postgres(ql)?:\/\//i);
  if (pgIdx >= 0) {
    cleaned = cleaned.slice(pgIdx);
  } else {
    // Strip common CLI / bash export / key assignment prefixes
    let changed = true;
    while (changed) {
      changed = false;
      if ((cleaned.startsWith('"') && cleaned.endsWith('"')) || (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
        cleaned = cleaned.slice(1, -1).trim();
        changed = true;
      }
      const prefixMatch = cleaned.match(/^(export\s+)?(DATABASE_URL|DIRECT_URL|POSTGRES_URL|POSTGRES_PRISMA_URL)\s*[:=]\s*/i);
      if (prefixMatch) {
        cleaned = cleaned.slice(prefixMatch[0].length).trim();
        changed = true;
      }
    }
  }

  // 3. Trim trailing quotes, semicolons, whitespace
  cleaned = cleaned.replace(/["';\s]+$/, "");

  // 4. Automatically transform direct Supabase IPv6 endpoints to IPv4-compatible pooler
  const directMatch = cleaned.match(/^(postgres(?:ql)?:\/\/)([^:]+):([^@]+)@db\.([a-z0-9_-]+)\.supabase\.co(?::5432)?(\/[^?#]+)?(.*)$/i);
  if (directMatch) {
    const [, scheme, user, pass, projectRef, pathPart = "/postgres", queryPart = ""] = directMatch;
    const userSafe = user || "postgres";
    const poolerUser = userSafe.includes(".") ? userSafe : `${userSafe}.${projectRef}`;
    const region = process.env.SUPABASE_REGION || "eu-west-1";
    let query = queryPart;
    if (!query.includes("pgbouncer=")) {
      query += (query.includes("?") ? "&" : "?") + "pgbouncer=true";
    }
    if (!query.includes("sslmode=")) {
      query += (query.includes("?") ? "&" : "?") + "sslmode=require";
    }
    cleaned = `${scheme}${poolerUser}:${pass}@aws-0-${region}.pooler.supabase.com:6543${pathPart}${query}`;
  }

  // 5. Ensure sslmode=require for Supabase pooler connections
  if (cleaned.includes("pooler.supabase.com") && !cleaned.includes("sslmode=")) {
    cleaned += (cleaned.includes("?") ? "&" : "?") + "sslmode=require";
  }
  return cleaned;
}

export let isDatabaseUrlConfiguredWithRedisProtocol = false;

export function findPostgresUrl(): string | undefined {
  const candidates = [
    { key: "DATABASE_URL", val: process.env.DATABASE_URL },
    { key: "DIRECT_URL", val: process.env.DIRECT_URL },
    { key: "POSTGRES_PRISMA_URL", val: process.env.POSTGRES_PRISMA_URL },
    { key: "POSTGRES_URL", val: process.env.POSTGRES_URL },
    { key: "POSTGRES_URL_NON_POOLING", val: process.env.POSTGRES_URL_NON_POOLING },
    { key: "SUPABASE_DATABASE_URL", val: process.env.SUPABASE_DATABASE_URL },
  ];

  if (process.env.DATABASE_URL && process.env.DATABASE_URL.trim().startsWith("rediss://")) {
    isDatabaseUrlConfiguredWithRedisProtocol = true;
  }

  for (const item of candidates) {
    if (!item.val) continue;
    const cleaned = cleanDatabaseUrl(item.val);
    if (cleaned && (cleaned.startsWith("postgresql://") || cleaned.startsWith("postgres://"))) {
      return cleaned;
    }
  }
  return undefined;
}

const validPgUrl = findPostgresUrl();
if (validPgUrl) {
  process.env.DATABASE_URL = validPgUrl;
}

if (process.env.DIRECT_URL) {
  process.env.DIRECT_URL = cleanDatabaseUrl(process.env.DIRECT_URL);
}

export const prisma =
  globalThis.prismaGlobal ??
  new PrismaClient({
    datasources: validPgUrl
      ? {
          db: {
            url: validPgUrl,
          },
        }
      : undefined,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

globalThis.prismaGlobal = prisma;

export * from "./services";
export * from "./backup-restore";
