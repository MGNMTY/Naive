// What each record type's class obliges, held against what the repository really does.
//   node packages/naive/src/checks/check-record-obligations.ts [--json] [--class master|transactional|reference|derived]
//   node packages/naive/src/checks/check-record-obligations.ts --fix   lower the baseline to today's counts, never raise it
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
//   - a record type that is worked out when it is read (../records/computed-on-read.ts, EE-639) has a file at its
//     address in an example business or the template, or is not of the derived class;
//   - any count the baseline names is above it, or below it. record-obligations.json beside this file holds the
//     baseline, one number per obligation a check can read and one for the record types with no class. It may only
//     shrink, so a change that lowers a count lowers its number in the same change, by hand or with --fix, and no
//     later change can grow back into the room. It does not name retention or a list's owner.
//
// A derived record type that still has a file and is not on that list does not fail: the money summary, whose
// computation is owed, the venture package, and where a fact is used, which a person writes. They are printed.
//
// It does not fail a record type for having no class: check-data-model.ts already requires a class on every workspace
// and venture record type Naive ships, and an app's own types may leave it out. It counts them against the baseline.

import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { Effect } from "effect";
import type { NaiveError } from "../core/effect/errors.ts";
import { VentureFs, writeJson } from "../core/effect/fs.ts";
import { runMain } from "../core/effect/run.ts";
import { CLASSES, type DataClass, type Known, type Owed, unkept } from "../records/obligations.ts";
import { COMPUTED_ON_READ, isComputedOnRead } from "../records/computed-on-read.ts";
import { globRegExp, readDataModel } from "../records/index.ts";
import { isDated, shapeOfRecords } from "../store/postgres/shape/all-tables.ts";
import { handOver } from "../../../effect-base/src/run.ts";
import recorded from "./record-obligations.json" with { type: "json" };

/** The counts the baseline names: every obligation a check can read today, and the record types with no class. */
export type Baseline = Readonly<Record<Exclude<Owed, "a-retention-period" | "an-owner-of-the-list"> | "unclassed", number>>;

/** Where the baseline's numbers are kept. */
export const BASELINE_FILE = "packages/naive/src/checks/record-obligations.json";

/**
 * Today's gap, which may only shrink (EE-409). Every obligation a check can read today is kept: a master record type's
 * table is dated, an event's is not, and no computed record type has a table of its own.
 *
 * `a-retention-period` and `an-owner-of-the-list` are not here, and are reported rather than baselined, because no field
 * in the repository holds either: every record type of those classes owes them, so the number follows from the classes
 * and no change to the code can lower it. It becomes a baseline on the day a field exists to hold it.
 */
export const BASELINE: Baseline = recorded.counts;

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

/** The counts a baseline names, in its order. */
const named = (baseline: Baseline) => Object.keys(baseline) as (keyof Baseline)[];

/** Every count above the baseline, in the order the baseline names them. Pure. */
export const over = (counts: Baseline, baseline: Baseline = BASELINE): readonly string[] =>
  named(baseline).flatMap((k) => (counts[k] > baseline[k] ? [`${counts[k]} record types leave ${k} unkept, over the baseline of ${baseline[k]}`] : []));

/** Every count below the baseline, which is then lowered in the same change so no later one grows into the room. Pure. */
export const under = (counts: Baseline, baseline: Baseline = BASELINE): readonly string[] =>
  named(baseline).flatMap((k) => (counts[k] < baseline[k]
    ? [`${k} is ${counts[k]}, under its baseline of ${baseline[k]}: lower it to ${counts[k]} in ${BASELINE_FILE} in this same change (run this check with --fix)`]
    : []));

/** The baseline with each number lowered to today's count, and none raised. Pure. */
export const lowered = (counts: Baseline, baseline: Baseline = BASELINE): Baseline =>
  Object.fromEntries(named(baseline).map((k) => [k, Math.min(baseline[k], counts[k])])) as Baseline;

/** What breaks a type's promise to be worked out on read: a file at its address, or a listed type that is not computed. */
export const fileProblems = (records: readonly { readonly id: string; readonly data?: string; readonly paths?: readonly string[] }[], listed: readonly string[], files: readonly string[]): readonly string[] => listed.flatMap((id) => {
  const r = records.find((x) => x.id === id);
  if (!r) return [`${id} is listed as worked out on read, and the data model holds no such record type`];
  if (r.data !== "derived") return [`${id} is listed as worked out on read, and its class is ${r.data ?? "none"}, not derived`];
  const at = (r.paths ?? []).map((p) => globRegExp(p));
  return files.filter((f) => at.some((re) => re.test(f))).map((f) => `${f} keeps ${id}, which is worked out when it is read and stored nowhere (EE-639)`);
});

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
/** The folders of the repository that hold a business's records: the examples, the template a new one starts from, and a business kept in the repository. */
const KEPT = ["packages/naive/src/records/examples", "packages/naive/template", "instance"];

/** Every file under a folder, from the repository's root. A folder that is not there holds none. */
const filesUnder = Effect.fnUntraced(function* (folder: string): Effect.fn.Return<readonly string[], NaiveError, "kernel/Files"> {
  const fs = yield* VentureFs;
  const st = yield* fs.stat(join(ROOT, folder));
  if (!st?.isDirectory) return st ? [folder] : [];
  const below: string[] = [];
  for (const name of yield* fs.list(join(ROOT, folder))) below.push(...(yield* filesUnder(`${folder}/${name}`)));
  return below;
});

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
  const files = (yield* Effect.forEach(KEPT, filesUnder)).flat();
  const kept = fileProblems(model.records, COMPUTED_ON_READ, files);
  return { rows, counts, failures: [...failures(rows), ...kept], keptTwice: keptTwice(rows), over: over(counts), under: under(counts), tables: shape.tables.length };
});

/** The report once the baseline file is lowered to it, so what is left to say is what no lowering settles. */
const fixed = Effect.fnUntraced(function* () {
  const found = yield* checkRecordObligations();
  yield* writeJson(join(ROOT, BASELINE_FILE), { ...recorded, counts: lowered(found.counts) });
  return { ...found, under: [] };
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const argv = process.argv.slice(2);
  const at = argv.indexOf("--class");
  const only = at >= 0 && at + 1 < argv.length ? argv[at + 1] as DataClass : null;
  runMain((argv.includes("--fix") ? fixed() : checkRecordObligations()).pipe(Effect.map((out) => {
    if (handOver([...out.failures, ...out.over, ...out.under], `${out.rows.length} record types`)) return;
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
      console.log(`worked out when read, with no table and no file: ${COMPUTED_ON_READ.join(", ")}; derived and still kept in a file: ${out.rows.filter((r) => r.data === "derived" && !isComputedOnRead(r.type)).map((r) => r.type).join(", ") || "none"}`);
      if (out.keptTwice.length) console.log(`a person decides, for each of these, whether it is really derived or really a fact of its own: ${out.keptTwice.join(", ")}`);
    }
    for (const f of out.failures) console.log(`FAIL ${f}`);
    for (const o of [...out.over, ...out.under]) console.log(`FAIL ${o}`);
    if (out.failures.length + out.over.length + out.under.length > 0) process.exitCode = 1;
  })));
}
