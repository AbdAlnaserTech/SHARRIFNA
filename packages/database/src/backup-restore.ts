import { newDb } from "pg-mem";
import * as fs from "fs";
import * as path from "path";

export interface BackupData {
  timestamp: string;
  version: string;
  tables: Record<string, any[]>;
}

export function createDatabaseBackup(db: any): BackupData {
  const tablesToBackup = [
    "users",
    "organizations",
    "organization_members",
    "organization_subscriptions",
    "plans",
    "plan_entitlements",
    "events",
    "guests",
    "ticket_types",
    "orders",
    "order_items",
    "tickets",
    "admission_credentials",
    "check_ins",
    "ai_wallets",
    "ai_credit_adjustments",
    "message_campaigns",
  ];

  const backup: BackupData = {
    timestamp: new Date().toISOString(),
    version: "phase9-dr-v1",
    tables: {},
  };

  for (const table of tablesToBackup) {
    try {
      backup.tables[table] = db.public.many(`SELECT * FROM "${table}";`);
    } catch (e: any) {
      backup.tables[table] = [];
    }
  }

  return backup;
}

export const DEPENDENCY_RESTORE_ORDER = [
  "users",
  "organizations",
  "plans",
  "plan_entitlements",
  "organization_members",
  "organization_subscriptions",
  "ai_wallets",
  "events",
  "guests",
  "ticket_types",
  "orders",
  "order_items",
  "tickets",
  "admission_credentials",
  "check_ins",
  "ai_credit_adjustments",
  "message_campaigns",
];

export function restoreDatabaseBackup(targetDb: any, backup: BackupData): { restoredTables: number; restoredRows: number } {
  let totalRows = 0;
  let totalTables = 0;

  // Restore in foreign-key dependency order
  const tableKeys = Object.keys(backup.tables);
  const orderedTables = [
    ...DEPENDENCY_RESTORE_ORDER.filter((t) => tableKeys.includes(t)),
    ...tableKeys.filter((t) => !DEPENDENCY_RESTORE_ORDER.includes(t)),
  ];

  for (const table of orderedTables) {
    const rows = backup.tables[table];
    if (!rows || rows.length === 0) continue;
    totalTables++;
    for (const row of rows) {
      const keys = Object.keys(row);
      const cols = keys.map((k) => `"${k}"`).join(", ");
      const vals = keys
        .map((k) => {
          const v = row[k];
          if (v === null || v === undefined) return "NULL";
          if (typeof v === "number" || typeof v === "boolean") return String(v);
          if (v instanceof Date) return `'${v.toISOString()}'`;
          return `'${String(v).replace(/'/g, "''")}'`;
        })
        .join(", ");

      targetDb.public.none(`
        INSERT INTO "${table}" (${cols}) VALUES (${vals})
        ON CONFLICT DO NOTHING;
      `);
      totalRows++;
    }
  }

  return { restoredTables: totalTables, restoredRows: totalRows };
}
