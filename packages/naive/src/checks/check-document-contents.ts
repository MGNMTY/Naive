// What each activity's document must contain, held against the records the activity writes.
//   node packages/naive/src/checks/check-document-contents.ts [--json]
//
// One register per function, `document-contents.json` in its folder. Every one of the 13 functions (FUNCTIONS) must have
// one, except those document-contents/no-register.json names, a list that may only shrink. Each register has a file of its own
// beside that list for the numbers that may only shrink, so a function's register is written without touching another's.
// The register of a function says, per activity, the document it produces and the contents that document must hold,
// each taken from a published template or a named method. The activity's own element says which records it writes.
// This check holds the two against each other, so a document cannot claim a content item no record can carry.
//
// It fails when:
//   - an item said to be held, or partly held, names a field that the schema of no record type defines;
//   - an item said to be held names a record type the activity does not write (a partly held item may, because the
//     rest of it is closed some other way, which its fix names);
//   - an item not held names no way to close it (other-record, add-field or drop);
//   - an item names a holder that is no record type, or names one when it is held or being dropped;
//   - a function has no register and is not on the list of those without one, or is on it and has one; or a register or a
//     name on the list belongs to none of the 13 functions; or a register has no baseline file;
//   - an activity of the function, or a process with no activity under it, has no row, or a row belongs to another
//     function. A process with no activity gets a row of its own, under its own number;
//   - more items are unheld, partly held or absent, or more of them name no holder, than the register's baseline allows;
//   - a register holds more items than its own `items` says. That number is no baseline: it goes up with an item that is
//     added, in the same change.
//
// It does not judge whether the contents are right: that is the register's own research, named per row in `source`.
// An item marked absent is a claim with an owner, not a proof; what is proved here is that every item said to be
// held really is, so the covered count can never be inflated.

import { join } from "node:path";
import { Effect } from "effect";
import { Files, readJson } from "../core/effect/fs.ts";
import { runMain } from "../core/effect/run.ts";
import { parseFieldPath, schemaHasPath } from "../core/field-path.ts";
import { FUNCTIONS } from "../core/venture-paths.ts";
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
/**
 * One register's gap today, which may only shrink (EE-409): the registry of baselines refuses a file whose numbers add up
 * to more than on main. `unheld` counts the partly held and the absent together and `absent` counts the absent again, so an
 * item that falls from partly held to absent makes the sum grow, and no other item pays for it.
 */
export type Baseline = { readonly unheld: number; readonly absent: number; readonly noHolder: number };
export type Register = {
  readonly version: string; readonly note: string; readonly function: string;
  /** How many contents the rows hold. It may grow, and a change that adds one says so here. */
  readonly items: number;
  readonly rows: readonly Row[];
};

const FUNCTIONS_DIR = "packages/naive/src/functions";
/** Holds the list of functions with no register yet, and one baseline file per register. */
const BASELINES_DIR = "packages/naive/src/checks/document-contents";
const NO_REGISTER = `${BASELINES_DIR}/no-register.json`;
const registerOf = (fn: string): string => `${FUNCTIONS_DIR}/${fn}/document-contents.json`;
const baselineOf = (fn: string): string => `${BASELINES_DIR}/${fn}.json`;

/** What is wrong with which functions have a register: `found` is the folders that hold one, `without` the listed gaps. Pure. */
export const registerProblems = (found: readonly string[], without: readonly string[]): readonly string[] => {
  const known: readonly string[] = FUNCTIONS;
  return [
    ...known.filter((f) => !found.includes(f) && !without.includes(f)).map((f) => `${f} has no register: ${registerOf(f)} is not there, and ${NO_REGISTER} does not name it`),
    ...found.filter((f) => without.includes(f)).map((f) => `${f} has a register and ${NO_REGISTER} still says it has none: take it off the list`),
    ...found.filter((f) => !known.includes(f)).map((f) => `${registerOf(f)} is in ${f}, which is none of the 13 functions`),
    ...without.filter((f) => !known.includes(f)).map((f) => `${NO_REGISTER} names ${f}, which is none of the 13 functions`),
  ];
};

/** What one register's contents count today, in the terms of its baseline. Pure. */
export const gapOf = (items: readonly Item[]): Baseline & { readonly partly: number } => {
  const absent = items.filter((i) => i.state === "absent").length, partly = items.filter((i) => i.state === "partly").length;
  return { unheld: partly + absent, partly, absent, noHolder: items.filter((i) => i.state !== "held" && i.fix !== "drop" && (i.holder ?? null) === null).length };
};

/** Every number of a register that is above what it may be. Partly held ones may be what the unheld leave beside the absent. Pure. */
export const countProblems = (fn: string, register: Register, baseline: Baseline): readonly string[] => {
  const items = register.rows.flatMap((r) => r.contents), gap = gapOf(items);
  const most = { ...baseline, partly: baseline.unheld - baseline.absent };
  return [
    ...(["unheld", "partly", "absent", "noHolder"] as const).filter((k) => gap[k] > most[k]).map((k) => `${k} is ${gap[k]} in ${registerOf(fn)}, above the baseline of ${most[k]} in ${baselineOf(fn)}, which may only shrink`),
    ...(items.length > register.items ? [`${registerOf(fn)} holds ${items.length} contents and says ${register.items}: write the new number in its items`] : []),
  ];
};

/** What a register does not cover of its function, and what it holds of another's. Pure. */
export const coverProblems = (fn: string, register: Register, elements: readonly { readonly id: string; readonly level: number }[]): readonly string[] => {
  const category = String(FUNCTIONS.findIndex((f) => f === fn) + 1), has = new Set(register.rows.map((r) => r.activity));
  const missing = unitsOf(category, elements).filter((id) => !has.has(id)), strays = [...has].filter((id) => id.split(".")[0] !== category);
  return [
    ...(missing.length ? [`${missing.length} activities or processes have no row in ${registerOf(fn)}: ${missing.slice(0, 5).join(", ")}`] : []),
    ...(strays.length ? [`${registerOf(fn)} holds rows of another function: ${strays.slice(0, 5).join(", ")}`] : []),
  ];
};

/** The record type a field names, and the path inside it: `icp-profile.jobs[].name` is icp-profile and jobs[].name. */
export const splitField = (field: string): { readonly type: string; readonly path: string } | null => {
  const at = field.indexOf(".");
  return at < 1 ? null : { type: field.slice(0, at), path: field.slice(at + 1) };
};

/** The file a record type's schema is in, as the data model names it: nine types are filed under another name, as icp is in icp-profile. */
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
  const fs = yield* Files;
  const found: string[] = [];
  for (const name of yield* fs.list(join(at, FUNCTIONS_DIR))) if (yield* fs.exists(join(at, registerOf(name)))) found.push(name);
  const { functions: without } = (yield* readJson(join(at, NO_REGISTER))) as { readonly functions: readonly string[] };
  const { elements } = (yield* readJson(join(at, FUNCTIONS_DIR, "pcf.json"))) as { readonly elements: readonly { readonly id: string; readonly level: number }[] };
  const problems = [...registerProblems(found, without)];
  const rows: Row[] = [];
  let shrank = false;
  for (const fn of found) {
    const register = (yield* readJson(join(at, registerOf(fn)))) as Register;
    rows.push(...register.rows);
    problems.push(...coverProblems(fn, register, elements));
    if (!(yield* fs.exists(join(at, baselineOf(fn))))) { problems.push(`${registerOf(fn)} has no baseline: ${baselineOf(fn)} is not there`); continue; }
    const { counts } = (yield* readJson(join(at, baselineOf(fn)))) as { readonly counts: Baseline };
    problems.push(...countProblems(fn, register, counts));
    const gap = gapOf(register.rows.flatMap((r) => r.contents));
    if (gap.unheld < counts.unheld || gap.absent < counts.absent || gap.noHolder < counts.noHolder) shrank = true;
  }
  const records = readDataModel().records;
  const known = new Set(records.map((r) => r.id));
  const findings = rows.flatMap((r) => findingsFor(r, known));
  const items = rows.flatMap((r) => r.contents);
  const gap = gapOf(items);
  const holders = holdersByFunction(rows, new Map(records.map((r) => [r.id, r.function ?? null] as const)));
  return { rows: rows.length, count: { items: items.length, held: items.length - gap.unheld, partly: gap.partly, absent: gap.absent }, findings, problems: problems as readonly string[], shrank, noHolder: gap.noHolder, holders, registers: found.length, without: without.length };
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const r = await runMain(checkDocumentContents());
  if (r) {
    if (process.argv.includes("--json")) {
      console.log(JSON.stringify({ count: r.count, noHolder: r.noHolder, byFunction: Object.fromEntries(r.holders.byFunction), findings: r.findings }, null, 1));
    }
    for (const [f, n] of [...r.holders.byFunction].sort((a, b) => b[1] - a[1])) console.log(`note  ${n} unheld contents would be held by a record of ${f}`);
    for (const f of r.findings) console.log(`FAIL  ${f}`);
    for (const p of r.problems) console.log(`FAIL  ${p}`);
    if (r.shrank) console.log(`note  ${r.count.absent + r.count.partly} items are unheld, below a register's baseline: lower it in ${BASELINES_DIR}/`);
    if (!r.findings.length && !r.problems.length) {
      console.log(`pass  ${r.registers} ${r.registers === 1 ? "register" : "registers"}, ${r.count.items} contents of ${r.rows} documents: ${r.count.held} held by a field that exists, ${r.count.partly} partly, ${r.count.absent} with no record behind them`);
      console.log(`pass  ${r.without} functions have no register yet; every activity and bare process of the others has a row`);
      console.log(`pass  ${r.holders.named} of the ${r.holders.named + r.noHolder} unheld contents that need one name the record that would hold them, ${r.noHolder} do not`);
    }
    process.exit(r.findings.length || r.problems.length ? 1 : 0);
  }
  process.exit(1);
}
