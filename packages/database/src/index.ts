export * from "@prisma/client";
import { PrismaClient } from "@prisma/client";

declare global {
  // eslint-disable-next-line no-var
  var prismaGlobal: PrismaClient | undefined;
}

export function cleanDatabaseUrl(raw?: string, isDirect: boolean = false): string | undefined {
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
    const region = process.env.SUPABASE_REGION?.trim();
    if (!region) {
      // Do not guess a Supabase pooler region. A wrong region causes the
      // misleading "tenant or user not found" failure and hides the real
      // deployment configuration issue. Keep the supplied direct endpoint.
      if (!cleaned.includes("sslmode=")) {
        cleaned += (cleaned.includes("?") ? "&" : "?") + "sslmode=require";
      }
      return cleaned;
    }

    let query = queryPart;
    if (!isDirect && !query.includes("pgbouncer=")) {
      query += (query.includes("?") ? "&" : "?") + "pgbouncer=true";
    }
    if (!query.includes("sslmode=")) {
      query += (query.includes("?") ? "&" : "?") + "sslmode=require";
    }
    const port = isDirect ? 5432 : 6543;
    cleaned = `${scheme}${poolerUser}:${pass}@aws-0-${region}.pooler.supabase.com:${port}${pathPart}${query}`;
  }

  // 5. Ensure tenant qualification, sslmode=require and pgbouncer=true for Supabase pooler connections
  if (cleaned.includes("pooler.supabase.com")) {
    const poolerUserMatch = cleaned.match(/^(postgres(?:ql)?:\/\/)([^:@]+)(:[^@]+@)/i);
    if (poolerUserMatch && poolerUserMatch[1] && poolerUserMatch[2] && poolerUserMatch[3]) {
      const scheme = poolerUserMatch[1];
      const user = poolerUserMatch[2];
      const restCreds = poolerUserMatch[3];
      if (!user.includes(".")) {
        const projectRef =
          process.env.SUPABASE_PROJECT_REF ||
          process.env.NEXT_PUBLIC_SUPABASE_PROJECT_REF ||
          process.env.NEXT_PUBLIC_SUPABASE_URL?.match(/https:\/\/([a-z0-9_-]+)\.supabase\.co/i)?.[1];
        if (projectRef) {
          cleaned = `${scheme}${user}.${projectRef}${restCreds}${cleaned.slice(poolerUserMatch[0].length)}`;
        }
      }
    }

    if (!isDirect) {
      cleaned = cleaned.replace(/:5432(?=[/?#]|$)/, ":6543");
      if (!cleaned.includes("pgbouncer=")) {
        cleaned += (cleaned.includes("?") ? "&" : "?") + "pgbouncer=true";
      }
    } else {
      cleaned = cleaned.replace(/:6543(?=[/?#]|$)/, ":5432");
      cleaned = cleaned.replace(/[?&]pgbouncer=true(&|$)/, (m, g) => (g === "&" ? (m.startsWith("?") ? "?" : "") : ""));
      cleaned = cleaned.replace(/\?$/, "");
    }
    if (!cleaned.includes("sslmode=")) {
      cleaned += (cleaned.includes("?") ? "&" : "?") + "sslmode=require";
    }
  }
  return cleaned;
}

export let isDatabaseUrlConfiguredWithRedisProtocol = false;

export function findPostgresUrl(): string | undefined {
  if (process.env.DATABASE_URL && process.env.DATABASE_URL.trim().startsWith("rediss://")) {
    isDatabaseUrlConfiguredWithRedisProtocol = true;
    return undefined;
  }

  if (process.env.DATABASE_URL) {
    const cleaned = cleanDatabaseUrl(process.env.DATABASE_URL, false);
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
  process.env.DIRECT_URL = cleanDatabaseUrl(process.env.DIRECT_URL, true);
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
export * from "./admission-crypto";
export * from "./venue-seating-services";
export * from "./invitation-activities-services";
