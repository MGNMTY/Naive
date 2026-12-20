// Breaking-change CI check for versioned record schemas (B1 R5).
import type { RecordMigration, RecordSchemaVersion } from "./schema-version.ts";

export interface SchemaCheckFinding {
  readonly type: string;
  readonly fromVersion: number;
  readonly toVersion: number;
  readonly reasons: readonly string[];
}

export interface SchemaCheckResult {
  readonly ok: boolean;
  readonly checked: number;
  readonly findings: readonly SchemaCheckFinding[];
}

export function checkSchemaCatalog(
  _before: readonly RecordSchemaVersion[],
  _after: readonly RecordSchemaVersion[],
  _migrations: readonly RecordMigration[],
): SchemaCheckResult {
  return { ok: false, checked: 0, findings: [{ type: "*", fromVersion: 0, toVersion: 0, reasons: ["not implemented"] }] };
}
