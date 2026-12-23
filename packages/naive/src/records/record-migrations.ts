// The pure v -> v + 1 migrations of the real record types (B1 R5), one per breaking change to a type's schema.
// The schema catalog check reads them. Nothing converts records already on file yet: a business that holds records of
// an old version needs each one passed through its migration.

import type { RecordMigration } from "./schema-version.ts";

/** Hours a timesheet once called sick or leave are only away: whoever approves the hours reads every line (EE-533). */
const timesheetWithoutReasons: RecordMigration = {
  type: "timesheet",
  from: 1,
  to: 2,
  description: "sick and leave become away",
  migrate: (record) => {
    const entries: unknown = record["entries"];
    if (!Array.isArray(entries)) return { ...record };
    return {
      ...record,
      entries: entries.map((e: unknown) =>
        typeof e === "object" && e !== null && "pay_code" in e && (e.pay_code === "sick" || e.pay_code === "leave") ? { ...e, pay_code: "away" } : e),
    };
  },
};

export const RECORD_MIGRATIONS: readonly RecordMigration[] = [timesheetWithoutReasons];
