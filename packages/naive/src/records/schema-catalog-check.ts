// The real record schema catalog check (B1 R5, open build b1-wire-schema-check). Skeleton: the bodies are not built.
//
// The builder fills the bodies so that:
// - readRecordSchemaCatalog reads every real record schema, the *.schema.json files directly in
//   packages/naive/src/records, at the working tree or at a git ref (origin/main for main's copies). A schema's
//   record type is its file name without .schema.json, and its version is its top-level "x-schema-version" when it
//   has one, else 1.
// - registeredMigrations reads the pure v -> v + 1 record migrations the repository registers.
// - runSchemaCatalogCheck runs checkSchemaCatalog (schema-migrations.ts) with main's copies as "before" and the
//   working tree as "after", turns each finding into the line "<type>: v<from> to v<to>: <reasons joined by '; '>",
//   and compares those lines with the shrink-only baseline schema-catalog-baseline.json the way
//   check-contact-details.ts does: a finding the baseline lacks fails, and a baseline line no longer found fails
//   until the baseline is lowered.
// - The command line reads --base <ref> (default origin/main), prints the verdict and exits 1 when the result is not ok. It is a step of node test.ts, whose
//   arguments also name "packages/naive/src/records", so quick-check runs it when any record schema changes.


import type { RecordMigration, RecordSchemaVersion } from "./schema-version.ts";

export const SCHEMA_DIR = "packages/naive/src/records";
export const BASELINE = "packages/naive/src/records/schema-catalog-baseline.json";
export const BASE_REF = "origin/main";

export interface SchemaCatalogRun {
  readonly ok: boolean;
  /** How many record schemas of the base the check compared. */
  readonly checked: number;
  /** Every finding of checkSchemaCatalog, one line each. */
  readonly findings: readonly string[];
  /** Findings the baseline does not list, and baseline lines no longer found. */
  readonly errors: readonly string[];
}

/** The real record schemas at the working tree (ref undefined) or at a git ref such as origin/main. */
export function readRecordSchemaCatalog(_root: string, _ref?: string): readonly RecordSchemaVersion[] {
  // not built
  return [];
}

/** The pure v -> v + 1 record migrations the repository registers. */
export function registeredMigrations(_root: string): readonly RecordMigration[] {
  // not built
  return [];
}

/** checkSchemaCatalog over the real record schemas against the base ref's copies, judged against the baseline. */
export function runSchemaCatalogCheck(_root: string, _base: string = BASE_REF): SchemaCatalogRun {
  // not built
  return { ok: false, checked: 0, findings: [], errors: ["schema-catalog-check is not built"] };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const result = runSchemaCatalogCheck(process.cwd());
  console.log(result.ok ? `schema catalog: ${result.checked} record schemas checked against ${BASE_REF}, no finding outside the baseline` : `schema catalog: ${result.errors.join("; ")}`);
  if (!result.ok) process.exitCode = 1;
}
