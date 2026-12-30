// What each activity's document must contain, held against the records the activity writes.
//   node packages/naive/src/checks/check-document-contents.ts [--json]
//
// One register per function, each found by its own file rather than listed here, and each holding its own
// baseline, so a function's register is written without touching another's.
// The register of a function says, per activity, the document it produces and the contents that document must hold,
// and names per row the published document or the named method it cites. The activity's own element says which records it writes.
// This check holds the two against each other, so a document cannot claim a content item no record can carry.
//
// It fails when:
//   - an item said to be held, or partly held, names a field that the schema of no record type defines;
//   - an item said to be held names a record type the activity does not write (a partly held item may, because the
//     rest of it is closed some other way, which its fix names);
//   - an item not held names no way to close it (other-record, add-field or drop);
//   - an item names a holder that is no record type, or names one when it is held or being dropped;
//   - more items are unheld, or more of them name no holder, than that register's own baseline, which may only shrink;
//   - more activities, or processes with no activity under them, lack a row than that baseline allows, or a row
//     belongs to another function. A process with no activity gets a row of its own, under its own number.
//
// It does not judge whether the contents are right: that is the register's own research, named per row in `source`.
// An item marked absent is a claim with an owner, not a proof; what is proved here is that every item said to be
// held really is, so the covered count can never be inflated.

import { join } from "node:path";
import { Effect } from "effect";
import { Files, readJson } from "../core/effect/fs.ts";
import { runMain } from "../core/effect/run.ts";
import { parseFieldPath, schemaHasPath } from "../core/field-path.ts";
import { readDataModel, readSchema } from "../records/index.ts";
import { handOver } from "../../../effect-base/src/run.ts";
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
/** One function's gap today, which may only shrink (EE-409). Lower it when a row is closed; never raise it. */
export type Baseline = {
  readonly items: number; readonly held: number; readonly partly: number; readonly absent: number; readonly noHolder: number;
  /** The activities, and processes with no activity, that no row covers yet. */
  readonly uncovered: number;
};
export type Register = {
  readonly version: string; readonly note: string; readonly function: string;
  /** This register's own counts, so each function's register may be written without touching another's. */
  readonly baseline: Baseline;
  readonly rows: readonly Row[];
};

/** Every function's register, found rather than listed, so a new function adds one file and nothing else. */
export const registersIn = Effect.fn("registersIn")(function* (at: string) {
  const fs = yield* Files;
  const dir = join(at, "packages/naive/src/functions");
  const out: string[] = [];
  for (const name of yield* fs.list(dir)) {
    if (yield* fs.exists(join(dir, name, "document-contents.json"))) out.push(`packages/naive/src/functions/${name}/document-contents.json`);
  }
  return out;
});

/** The record type a field names, and the path inside it: `icp-profile.jobs[].name` is icp-profile and jobs[].name. */
export const splitField = (field: string): { readonly type: string; readonly path: string } | null => {
  const at = field.indexOf(".");
  return at < 1 ? null : { type: field.slice(0, at), path: field.slice(at + 1) };
};

/** The file a record type's schema is in, as the data model names it: four types share a schema under another name. */
const schemaFileOf = (type: string): string => {
  const entry = readDataModel().records.find((r) => r.id === type);
  return entry?.schema ? entry.schema.replace(/^.*\//, "") : type;
};

/** Whether a record type's schema defines a field path. A type with no schema defines nothing. */
export const definesPath = (type: string, path: string): boolean => {
  const steps = parseFieldPath(path);
  if (!steps) return false;
  try {
    return schemaHasPath(readSchema(schemaFileOf(type)) as never, steps);
  } catch {
    return false;
  }
};

/**
 * What a function's register must cover: every activity, and every process that has no activity under it,
 * since such a process produces its document itself. Read from the framework, never listed by hand.
 */
export const unitsOf = (category: string, elements: readonly { readonly id: string; readonly level: number }[]): string[] => {
  const mine = elements.filter((e) => e.id.split(".")[0] === category);
  const hasActivity = new Set(mine.filter((e) => e.level === 4).map((e) => e.id.split(".").slice(0, 3).join(".")));
  return mine.filter((e) => e.level === 4 || (e.level === 3 && !hasActivity.has(e.id))).map((e) => e.id);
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
  const registers: { readonly file: string; readonly register: Register }[] = [];
  for (const file of yield* registersIn(at)) {
    const register = (yield* readJson(join(at, file))) as Register;
    registers.push({ file, register });
    rows.push(...register.rows);
  }
  const findings = rows.flatMap((r) => findingsFor(r, known));
  const items = rows.flatMap((r) => r.contents);
  const count = { items: items.length, held: 0, partly: 0, absent: 0 };
  for (const i of items) count[i.state]++;
  const records = readDataModel().records;
  const owner = new Map(records.map((r) => [r.id, r.function ?? null] as const));
  const holders = holdersByFunction(rows, owner);
  const noHolder = items.filter((i) => i.state !== "held" && i.fix !== "drop" && (i.holder ?? null) === null).length;
  const grew: string[] = [];
  const pcf = (yield* readJson(join(at, "packages/naive/src/functions/pcf.json"))) as { readonly elements: readonly { readonly id: string; readonly level: number }[] };
  let uncovered = 0;
  for (const { file, register } of registers) {
    // A function's category is the number its own rows start with; a register with no row covers nothing yet.
    const category = register.rows[0]?.activity.split(".")[0];
    if (category !== undefined) {
      const has = new Set(register.rows.map((r) => r.activity));
      const missing = unitsOf(category, pcf.elements).filter((id) => !has.has(id));
      uncovered += missing.length;
      if (missing.length > register.baseline.uncovered) grew.push(`${missing.length} activities or processes have no row in ${file}, above its own baseline of ${register.baseline.uncovered}, which may only shrink: ${missing.slice(0, 5).join(", ")}`);
      const strays = register.rows.filter((r) => r.activity.split(".")[0] !== category).map((r) => r.activity);
      if (strays.length) grew.push(`${file} holds rows of another function: ${strays.slice(0, 5).join(", ")}`);
    }
    const mine = register.rows.flatMap((r) => r.contents);
    const own = { items: mine.length, held: 0, partly: 0, absent: 0, noHolder: mine.filter((i) => i.state !== "held" && i.fix !== "drop" && (i.holder ?? null) === null).length };
    for (const i of mine) own[i.state]++;
    for (const k of ["items", "partly", "absent", "noHolder"] as const) {
      if (own[k] > register.baseline[k]) grew.push(`${k} is ${own[k]} in ${file}, above its own baseline of ${register.baseline[k]}, which may only shrink`);
    }
  }
  const shrank = registers.some(({ register }) => {
    const mine = register.rows.flatMap((r) => r.contents);
    return mine.filter((i) => i.state !== "held").length < register.baseline.absent + register.baseline.partly;
  });
  return { rows: rows.length, count, findings, grew: grew as readonly string[], shrank, noHolder, holders, registers: registers.length, uncovered };
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const r = await runMain(checkDocumentContents());
  if (r) {
    if (handOver([...r.findings, ...r.grew], `${r.registers} registers, ${r.count.items} contents of ${r.rows} documents`)) process.exit();
    if (process.argv.includes("--json")) {
      console.log(JSON.stringify({ count: r.count, noHolder: r.noHolder, byFunction: Object.fromEntries(r.holders.byFunction), findings: r.findings }, null, 1));
    }
    for (const [f, n] of [...r.holders.byFunction].sort((a, b) => b[1] - a[1])) console.log(`note  ${n} unheld contents would be held by a record of ${f}`);
    for (const f of r.findings) console.log(`FAIL  ${f}`);
    for (const k of r.grew) console.log(`FAIL  ${k}`);
    if (r.shrank) console.log(`note  ${r.count.absent + r.count.partly} items are unheld, below a register's own baseline: lower its baseline`);
    if (!r.findings.length && !r.grew.length) {
      console.log(`pass  ${r.registers} ${r.registers === 1 ? "register" : "registers"}, ${r.count.items} contents of ${r.rows} documents: ${r.count.held} held by a field that exists, ${r.count.partly} partly, ${r.count.absent} with no record behind them`);
      console.log(`pass  ${r.uncovered} activities or processes of those functions have no row yet`);
      console.log(`pass  ${r.holders.named} of the ${r.holders.named + r.noHolder} unheld contents that need one name the record that would hold them, ${r.noHolder} do not`);
    }
    process.exit(r.findings.length || r.grew.length ? 1 : 0);
  }
  process.exit(1);
}
