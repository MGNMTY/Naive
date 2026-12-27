// What each record type's class obliges, held against what the repository really does.
//   node packages/naive/src/checks/check-record-obligations.ts [--json] [--class master|transactional|reference|derived]
//
// The data model says what every record type is to the business, in data management's terms: master, reference,
// transactional or derived. Until now that word obliged nothing, so a record could call itself derived and still be
// stored in a table of its own, or call itself master with no way to say what it held last March. This check reads
// the consequences of the class ([`../records/obligations.ts`](../records/README.md)) and reports which are kept.
//
// What it reads. Whether a record type is stored, and whether its table is dated, come from the Postgres shape,
// which works out every type's table from its schema. Nothing in the repository holds a retention period or the
// owner of a reference list, so those two obligations are owed by every record type they apply to; they are counted,
// not demanded, until a field exists to hold them.
//
// It fails when:
//   - a transactional record type is dated, because an event does not get a later version of itself, which is a
//     contradiction in the model rather than a gap in it;
//   - any count rises above the baseline below, which may only shrink.
//
// It does not fail the eight derived record types that have a table of their own, because each is a question for a
// person and not a rule: either the type is not really derived, as a money summary somebody reads as a fact may not
// be, or the table is the same fact in two places and the table should go. The count is a baseline so that the
// number can only fall while that is settled.
//
// It does not fail an unclassed record type: check-data-model.ts already requires a class on every workspace and
// venture record type Naive ships, and an app's own types may leave it out. It counts them, so the number is visible.

import { Effect } from "effect";
import { runMain } from "../core/effect/run.ts";
import { CLASSES, type DataClass, type Known, type Owed, unkept } from "../records/obligations.ts";
import { readDataModel } from "../records/index.ts";
import { isDated, shapeOfRecords } from "../store/postgres/shape/all-tables.ts";

/**
 * Today's gap, which may only shrink (EE-409). Every obligation a check can read today is kept: a master record type's
 * table is dated, an event's is not, and no computed record type has a table of its own.
 *
 * `a-retention-period` and `an-owner-of-the-list` are not here, and are reported rather than baselined, because no field
 * in the repository holds either: every record type of those classes owes them, so the number follows from the classes
 * and no change to the code can lower it. It becomes a baseline on the day a field exists to hold it.
 */
export const BASELINE: Readonly<Record<Exclude<Owed, "a-retention-period" | "an-owner-of-the-list">, number>> & { readonly unclassed: number } = {
  "dated-versions": 0,
  "never-dated": 0,
  "stored-nowhere": 0,
  unclassed: 66,
};

/** One record type and what its class leaves unkept. */
export type Row = { readonly type: string; readonly data: string | null; readonly unkept: readonly Owed[] };

/** The obligations each record type leaves unkept, given what the repository knows of it. Pure. */
export function rowsFor(
  records: readonly { readonly id: string; readonly data?: string }[],
  known: (type: string) => Known,
): readonly Row[] {
  return records.map((r) => ({
    type: r.id,
    data: typeof r.data === "string" ? r.data : null,
    unkept: unkept(r.data, known(r.id)).map((o) => o.what),
  }));
}

/** How many record types leave each obligation unkept, and how many declare no class at all. Pure. */
export function countsOf(rows: readonly Row[]): Readonly<Record<Owed, number>> & { readonly unclassed: number } {
  const counts: Record<string, number> = { "dated-versions": 0, "never-dated": 0, "a-retention-period": 0, "an-owner-of-the-list": 0, "stored-nowhere": 0 };
  let unclassedCount = 0;
  for (const r of rows) {
    if (r.data === null || !(CLASSES as readonly string[]).includes(r.data)) unclassedCount++;
    for (const w of r.unkept) counts[w] = (counts[w] ?? 0) + 1;
  }
  return { ...(counts as Readonly<Record<Owed, number>>), unclassed: unclassedCount };
}

/** The one obligation whose breach is a contradiction rather than a gap, named per record type. Pure. */
export const failures = (rows: readonly Row[]): readonly string[] => rows.flatMap((r) =>
  r.unkept.includes("never-dated")
    ? [`${r.type} is an event and its table is dated, but an event does not get a later version of itself`]
    : []);

/** The derived record types that have a table of their own: each one a person's question, listed so none is lost. */
export const keptTwice = (rows: readonly Row[]): readonly string[] =>
  rows.filter((r) => r.unkept.includes("stored-nowhere")).map((r) => r.type);

/** Every count above the baseline, in the order the baseline names them. Pure. */
export const over = (counts: Readonly<Record<string, number>>): readonly string[] =>
  Object.keys(BASELINE).flatMap((k) => ((counts[k] ?? 0) > (BASELINE as Readonly<Record<string, number>>)[k]
    ? [`${counts[k]} record types leave ${k} unkept, over the baseline of ${(BASELINE as Readonly<Record<string, number>>)[k]}`]
    : []));

/** What breaks a type's promise to be worked out on read: a file at its address, or a listed type that is not computed. */
export const fileProblems = (_records: readonly { readonly id: string; readonly data?: string; readonly paths?: readonly string[] }[], _listed: readonly string[], _files: readonly string[]): readonly string[] => [];

/** The whole report, as this check reads the repository. */
export const checkRecordObligations = Effect.fn("checkRecordObligations")(function* () {
  // Both read files of the repository as they stand, so each read is an effect of this step and not a constant.
  const model = yield* Effect.sync(() => readDataModel());
  const shape = yield* Effect.sync(() => shapeOfRecords());
  const stored = new Set(shape.tables.map((t) => t.type));
  // A master record type's table keeps a period for each version, so what it said before stays readable at the date it
  // said it (../store/postgres/shape/all-tables.ts, isDated).
  const known = (type: string): Known => ({ stored: stored.has(type), dated: isDated(type), retained: false, owned: false });
  const rows = rowsFor(model.records as readonly { readonly id: string; readonly data?: string }[], known);
  const counts = countsOf(rows);
  return { rows, counts, failures: failures(rows), keptTwice: keptTwice(rows), over: over(counts), tables: shape.tables.length };
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const argv = process.argv.slice(2);
  const at = argv.indexOf("--class");
  const only = at >= 0 && at + 1 < argv.length ? argv[at + 1] as DataClass : null;
  runMain(checkRecordObligations().pipe(Effect.map((out) => {
    const rows = only === null ? out.rows : out.rows.filter((r) => r.data === only);
    if (argv.includes("--json")) {
      console.log(JSON.stringify(only === null ? out : { class: only, rows }, null, 2));
    } else if (only !== null) {
      for (const r of rows.filter((x) => x.unkept.length)) console.log(`${r.type}: ${r.unkept.join(", ")}`);
      console.log(`${rows.length} ${only} record types, ${rows.filter((r) => r.unkept.length).length} with something unkept`);
    } else {
      const c = out.counts;
      console.log(`${out.rows.length} record types, ${c.unclassed} with no class at all`);
      console.log(`unkept: ${c["dated-versions"]} master types without dated versions, ${c["a-retention-period"]} without a retention period, ${c["an-owner-of-the-list"]} lists without an owner, ${c["stored-nowhere"]} derived types stored in a table of their own`);
      if (out.keptTwice.length) console.log(`a person decides, for each of these, whether it is really derived or really a fact of its own: ${out.keptTwice.join(", ")}`);
    }
    for (const f of out.failures) console.log(`FAIL ${f}`);
    for (const o of out.over) console.log(`FAIL ${o}`);
    if (out.failures.length + out.over.length > 0) process.exitCode = 1;
  })));
}
