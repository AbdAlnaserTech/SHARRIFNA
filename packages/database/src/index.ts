export * from "@prisma/client";
import { PrismaClient } from "@prisma/client";

declare global {
  // eslint-disable-next-line no-var
  var prismaGlobal: PrismaClient | undefined;
}

export function cleanDatabaseUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  let cleaned = raw.trim();
  let changed = true;
  while (changed) {
    changed = false;
    if ((cleaned.startsWith('"') && cleaned.endsWith('"')) || (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
      cleaned = cleaned.slice(1, -1).trim();
      changed = true;
    }
    if (cleaned.startsWith("DATABASE_URL=")) {
      cleaned = cleaned.slice("DATABASE_URL=".length).trim();
      changed = true;
    }
    if (cleaned.startsWith("DIRECT_URL=")) {
      cleaned = cleaned.slice("DIRECT_URL=".length).trim();
      changed = true;
    }
  }
  if (cleaned.includes("pooler.supabase.com") && !cleaned.includes("sslmode=")) {
    cleaned += (cleaned.includes("?") ? "&" : "?") + "sslmode=require";
  }
  return cleaned;
}

if (process.env.DATABASE_URL) {
  process.env.DATABASE_URL = cleanDatabaseUrl(process.env.DATABASE_URL);
}
if (process.env.DIRECT_URL) {
  process.env.DIRECT_URL = cleanDatabaseUrl(process.env.DIRECT_URL);
}

const cleanedDbUrl = process.env.DATABASE_URL;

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
