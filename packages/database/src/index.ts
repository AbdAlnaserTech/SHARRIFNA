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

  // 4. Ensure sslmode=require for Supabase pooler connections
  if (cleaned.includes("pooler.supabase.com") && !cleaned.includes("sslmode=")) {
    cleaned += (cleaned.includes("?") ? "&" : "?") + "sslmode=require";
  }
  return cleaned;
}

const rawDbUrl = process.env.DATABASE_URL || process.env.POSTGRES_PRISMA_URL || process.env.POSTGRES_URL;
const cleanedDbUrl = cleanDatabaseUrl(rawDbUrl);
if (cleanedDbUrl) {
  process.env.DATABASE_URL = cleanedDbUrl;
}

if (process.env.DIRECT_URL) {
  process.env.DIRECT_URL = cleanDatabaseUrl(process.env.DIRECT_URL);
}

export const prisma =
  globalThis.prismaGlobal ??
  new PrismaClient({
    datasources: cleanedDbUrl
      ? {
          db: {
            url: cleanedDbUrl,
          },
        }
      : undefined,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

globalThis.prismaGlobal = prisma;

export * from "./services";
export * from "./backup-restore";
