// What each activity's document must contain, held against the records the activity writes.
//   node packages/naive/src/checks/check-document-contents.ts [--json]
//
// The register of a function says, per activity, the document it produces and the contents that document must hold,
// each taken from a published template or a named method. The activity's own element says which records it writes.
// This check holds the two against each other, so a document cannot claim a content item no record can carry.
//
// It fails when:
//   - an item said to be held, or partly held, names a field that the schema of no record type defines;
//   - an item said to be held, or partly held, names a record type the activity does not write;
//   - an item not held names no way to close it (other-record, add-field or drop);
//   - an item names a holder that is no record type, or names one when it is held or being dropped;
//   - more items are unheld, or more of them name no holder, than the baseline below, which may only shrink.
//
// It does not judge whether the contents are right: that is the register's own research, named per row in `source`.
// An item marked absent is a claim with an owner, not a proof; what is proved here is that every item said to be
// held really is, so the covered count can never be inflated.

import { join } from "node:path";
import { Effect } from "effect";
import { readJson } from "../core/effect/fs.ts";
import { runMain } from "../core/effect/run.ts";
import { parseFieldPath, schemaHasPath } from "../core/field-path.ts";
import { readDataModel, readSchema } from "../records/index.ts";
const root = new URL("../../../..", import.meta.url).pathname;

/** One thing a document must hold, and whether a record the activity writes can hold it. */
export type Item = {
  readonly item: string;
  readonly state: "held" | "partly" | "absent";
  /** The fields that hold it, as `<record type>.<field path>`, empty when nothing does. */
  readonly fields: readonly string[];
  /** What would close it: another record type that already exists, a field a definition lacks, or dropping it. */
  readonly fix: "other-record" | "add-field" | "drop" | null;
  /**
   * The record type that would hold it once the fix is made, which says which function owns the work.
   * Null while the row still names it in prose alone, and null for an item already held or being dropped.
   */
  readonly holder?: string | null;
  readonly note: string;
};
export type Row = {
  readonly activity: string;
  readonly pcf: number | null;
  readonly name: string;
  readonly document: string;
  readonly alternative: string | null;
  readonly basis: string | null;
  readonly source: string | null;
  /** The record types the activity writes, as its element declares them. */
  readonly writes: readonly string[];
  readonly contents: readonly Item[];
};
export type Register = { readonly version: string; readonly note: string; readonly function: string; readonly rows: readonly Row[] };

/** Today's gap, which may only shrink (EE-409). Lower it when a row is closed; never raise it. */
export const BASELINE = { items: 420, held: 38, partly: 57, absent: 325, noHolder: 7 };

export const REGISTERS = ["packages/naive/src/functions/strategy/document-contents.json"];

/** The record type a field names, and the path inside it: `icp-profile.jobs[].name` is icp-profile and jobs[].name. */
export const splitField = (field: string): { readonly type: string; readonly path: string } | null => {
  const at = field.indexOf(".");
  return at < 1 ? null : { type: field.slice(0, at), path: field.slice(at + 1) };
};

/** Whether a record type's schema defines a field path. A type with no schema defines nothing. */
export const definesPath = (type: string, path: string): boolean => {
  const steps = parseFieldPath(path);
  if (!steps) return false;
  try {
    return schemaHasPath(readSchema(type) as never, steps);
  } catch {
    return false;
  }
};

/** Every finding, worst first: a field that no schema defines, then one on a record the activity does not write. */
export const findingsFor = (r: Row, known: ReadonlySet<string>): string[] => {
  const out: string[] = [];
  for (const i of r.contents) {
    const at = `${r.activity} ${r.document}: "${i.item}"`;
    if (i.state === "absent" && i.fields.length) out.push(`${at} is absent and still names ${i.fields.join(", ")}`);
    if (i.state !== "absent" && !i.fields.length) out.push(`${at} is ${i.state} and names no field`);
    if (i.state !== "held" && i.fix === null) out.push(`${at} is ${i.state} and names no way to close it`);
    if (i.state === "held" && i.fix !== null) out.push(`${at} is held and still names a fix`);
    const holder = i.holder ?? null;
    if (holder !== null) {
      if (!known.has(holder)) out.push(`${at} names ${holder} as its holder, which is no record type of the data model`);
      else if (i.state === "held") out.push(`${at} is held and still names a holder`);
      else if (i.fix === "drop") out.push(`${at} is being dropped and still names a holder`);
    }
    for (const f of i.fields) {
      const split = splitField(f);
      if (!split) { out.push(`${at} names ${f}, which is not <record type>.<field>`); continue; }
      if (!known.has(split.type)) out.push(`${at} names ${f}, and ${split.type} is no record type of the data model`);
      else if (!definesPath(split.type, split.path)) out.push(`${at} names ${f}, which the ${split.type} schema does not define`);
      else if (i.state === "held" && !r.writes.includes(split.type)) {
        out.push(`${at} is held by ${f}, but the activity writes ${r.writes.length ? r.writes.join(", ") : "nothing"}`);
      }
    }
  }
  return out;
};

/** Which function owns each holder, so a gap another function owns is a count rather than a reading of the prose. */
export const holdersByFunction = (rows: readonly Row[], owner: ReadonlyMap<string, string | null>) => {
  const out = new Map<string, number>();
  let named = 0;
  for (const r of rows) {
    for (const i of r.contents) {
      const holder = i.holder ?? null;
      if (holder === null) continue;
      named++;
      const f = owner.get(holder) ?? "none";
      out.set(f, (out.get(f) ?? 0) + 1);
    }
  }
  return { named, byFunction: out };
};

/** Every finding and the counts, read from the registers. */
export const checkDocumentContents = Effect.fn("checkDocumentContents")(function* (at: string = root) {
  const known = new Set(readDataModel().records.map((r) => r.id));
  const rows: Row[] = [];
  for (const file of REGISTERS) rows.push(...((yield* readJson(join(at, file))) as Register).rows);
  const findings = rows.flatMap((r) => findingsFor(r, known));
  const items = rows.flatMap((r) => r.contents);
  const count = { items: items.length, held: 0, partly: 0, absent: 0 };
  for (const i of items) count[i.state]++;
  const records = readDataModel().records;
  const owner = new Map(records.map((r) => [r.id, r.function ?? null] as const));
  const holders = holdersByFunction(rows, owner);
  const noHolder = items.filter((i) => i.state !== "held" && i.fix !== "drop" && (i.holder ?? null) === null).length;
  const grew = (["items", "partly", "absent"] as const).filter((k) => count[k] > BASELINE[k]);
  if (noHolder > BASELINE.noHolder) grew.push("noHolder" as never);
  const shrank = count.absent + count.partly < BASELINE.absent + BASELINE.partly;
  return { rows: rows.length, count, findings, grew: grew as readonly string[], shrank, noHolder, holders };
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const r = await runMain(checkDocumentContents());
  if (r) {
    if (process.argv.includes("--json")) {
      console.log(JSON.stringify({ count: r.count, noHolder: r.noHolder, byFunction: Object.fromEntries(r.holders.byFunction), findings: r.findings }, null, 1));
    }
    for (const [f, n] of [...r.holders.byFunction].sort((a, b) => b[1] - a[1])) console.log(`note  ${n} unheld contents would be held by a record of ${f}`);
    for (const f of r.findings) console.log(`FAIL  ${f}`);
    for (const k of r.grew) console.log(`FAIL  ${k} is above the baseline in this file, which may only shrink`);
    if (r.shrank) console.log(`note  ${r.count.absent + r.count.partly} items are unheld, down from ${BASELINE.absent + BASELINE.partly}: lower BASELINE in this file`);
    if (!r.findings.length && !r.grew.length) {
      console.log(`pass  ${r.count.items} contents of ${r.rows} documents: ${r.count.held} held by a field that exists, ${r.count.partly} partly, ${r.count.absent} with no record behind them`);
      console.log(`pass  ${r.holders.named} of the ${r.holders.named + r.noHolder} unheld contents that need one name the record that would hold them, ${r.noHolder} do not`);
    }
    process.exit(r.findings.length || r.grew.length ? 1 : 0);
  }
  process.exit(1);
}
