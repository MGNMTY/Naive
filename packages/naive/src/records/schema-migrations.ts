// Breaking-change CI check for versioned record schemas (B1 R5).
// Pure check function usable in CI and unit tests: fails when any record schema makes a breaking
// change without a version bump and an unbroken v -> v + 1 pure migration chain.

import {
  checkSchemaEvolution,
  type RecordMigration,
  type RecordSchemaVersion,
} from "./schema-version.ts";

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

/**
 * Compares a catalog of record schemas before and after a change against registered pure migrations.
 * Flags removed record types and any breaking schema evolution lacking a version bump or migration chain.
 * Pure.
 */
export function checkSchemaCatalog(
  before: readonly RecordSchemaVersion[],
  after: readonly RecordSchemaVersion[],
  migrations: readonly RecordMigration[],
): SchemaCheckResult {
  const afterByType = new Map(after.map((s) => [s.type, s] as const));
  const findings: SchemaCheckFinding[] = [];
  let checked = 0;

  for (const prev of before) {
    checked++;
    const next = afterByType.get(prev.type);
    if (!next) {
      findings.push({
        type: prev.type,
        fromVersion: prev.version,
        toVersion: 0,
        reasons: [`record type ${prev.type} was removed without a retirement migration`],
      });
      continue;
    }
    const evo = checkSchemaEvolution(prev, next, migrations);
    if ("reasons" in evo) {
      findings.push({
        type: prev.type,
        fromVersion: prev.version,
        toVersion: next.version,
        reasons: evo.reasons,
      });
    }
  }

  return {
    ok: findings.length === 0,
    checked,
    findings,
  };
}
