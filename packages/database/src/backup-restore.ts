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
    "platform_settings",
    "events",
    "event_schedules",
    "event_brands",
    "guest_groups",
    "guests",
    "rsvps",
    "registrations",
    "ticket_types",
    "orders",
    "order_items",
    "payments",
    "tickets",
    "gates",
    "admission_credentials",
    "check_ins",
    "invitation_templates",
    "invitations",
    "ai_wallets",
    "ai_usages",
    "ai_credit_adjustments",
    "message_templates",
    "message_campaigns",
    "message_recipients",
    "message_delivery_events",
    "communication_preferences",
    "audit_logs",
  ];

  const backup: BackupData = {
    timestamp: new Date().toISOString(),
    version: "phase9-dr-v2-33-tables",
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
  "platform_settings",
  "ai_wallets",
  "events",
  "event_schedules",
  "event_brands",
  "guest_groups",
  "guests",
  "rsvps",
  "registrations",
  "ticket_types",
  "orders",
  "order_items",
  "payments",
  "tickets",
  "gates",
  "admission_credentials",
  "check_ins",
  "invitation_templates",
  "invitations",
  "ai_usages",
  "ai_credit_adjustments",
  "message_templates",
  "message_campaigns",
  "message_recipients",
  "message_delivery_events",
  "communication_preferences",
  "audit_logs",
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
