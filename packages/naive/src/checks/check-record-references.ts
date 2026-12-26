// Checks that every reference a business's records make points at a record that is there. The data model declares the
// references (`refs`: a field and the record type it points at), and packages/naive/src/records/record-references.ts
// says how a value names a record of each type. This check reads every record of every type with a reference that names
// this check, takes each value at the reference's field, inside lists too, and fails for each value that points at nothing.
//
//   node packages/naive/src/checks/check-record-references.ts <workspace or venture dir>
//   node packages/naive/src/checks/check-record-references.ts          Naive's own example businesses
//   node packages/naive/src/checks/check-record-references.ts --lower  print their baseline lowered to today, never raised
//
//   FAIL   a value points at no record of its type, or a record cannot be read
//   note   a value nothing here can judge: its reference names no check, or its type is kept in another system
//          (knowledge/sources.json). Notes never fail the check, and nothing they name is counted as resolved
//
// Each business is checked on its own records. A draft (_drafts/), a private copy and the store's internals (.naive/)
// are not records of it: they are not judged, and a value that points at one is caught. A null value points at nothing
// on purpose. It exits 1 on a FAIL and 2 when it cannot run.
//
// The example businesses held references to missing records when the check started. record-references.json lists them, and
// the list only shrinks. It speaks for the example businesses alone: a check of a business by name never reads it.
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { CannotRun, Refused, type NaiveError } from "../core/effect/errors.ts";
import { readJson, VentureFs } from "../core/effect/fs.ts";
import { out } from "../core/effect/print.ts";
import { runMain } from "../core/effect/run.ts";
import { valuesAt } from "../core/field-path.ts";
import { logicalFiles, ventureFile } from "../core/venture-paths.ts";
import { readDataModel, venturePaths } from "../records/index.ts";
import { addressOf, REFERENCES_CHECK, whyUnresolved, type RecordType } from "../records/record-references.ts";
import { knownRoles } from "../roles/roles.ts";
import { LOCAL, sourcesOfEffect } from "../store/connectors/index.ts";
import { ANY, rulesOf } from "../store/connectors/resolve.ts";
import { venturesIn } from "./check-goals.ts";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
const EXAMPLES = "packages/naive/src/records/examples";
export const BASELINE = "packages/naive/src/checks/record-references.json";
export type Baseline = { readonly says: string; readonly dangling: readonly string[] };

/** One value of one reference: the record that holds it, the field, the value as text and the type it points at. */
export type Value = { readonly record: string; readonly field: string; readonly value: string; readonly to: string };
/** What the check says of one business. */
export type Findings = {
  readonly dangling: readonly Value[];
  /** Files that are not JSON, by path. */
  readonly unreadable: readonly string[];
  /** Values whose target type is kept in another system, with that system's id in the source map. */
  readonly elsewhere: readonly (Value & { readonly source: string })[];
  /** References a record uses and no check resolves, as type.field, each with the reason. */
  readonly unresolved: ReadonlyMap<string, string>;
  /** How many values were found at a record. */
  readonly resolved: number;
};

/** One file of a business: its logical path and its records, which is one except in a log of JSON lines. Null when it is not JSON. */
type RecordFile = { readonly path: string; readonly bodies: readonly unknown[] | null };
/** What the check reads of one business. */
type Business = { readonly files: readonly RecordFile[]; readonly shipped: ReadonlyMap<string, ReadonlySet<string>>; readonly elsewhere: ReadonlyMap<string, string> };

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const escaped = (s: string): string => s.replace(/[.+^${}()|[\]\\]/g, "\\$&");

/** The place a record type's files sit, as a pattern over a whole path: the route in the first group, the file's own name for the record in the second. */
const placesOf = (records: readonly RecordType[]) => records.flatMap((type) => venturePaths(type).map((p) => {
  const [before = "", ...after] = p.replaceAll("**/", "").split("*");
  // A decision sits in decisions/ at the top or in a decisions/ folder beside what it decides (EE-054).
  const deep = p.startsWith("decisions/") || p.startsWith("**/") ? "(?:[^/]+/)*" : "";
  return { type: type.id, weight: p.replace(/\*/g, "").length, re: new RegExp(`^(${deep}${escaped(before)}${after.length ? "([^/]*)" : ""})${after.map(escaped).join("[^/]*")}$`) };
}));

/** Which record type claims a path, its route and the file's name for the record. The most specific place wins; a path under a `_` or `.` folder is no record. */
const claimer = (records: readonly RecordType[]) => {
  const places = placesOf(records).sort((a, b) => b.weight - a.weight);
  return (path: string): { readonly type: string; readonly route: string; readonly name: string } | null => {
    if (path.split("/").some((s) => /^[_.]/.test(s))) return null;
    for (const { type, re } of places) { const m = re.exec(path); if (m) return { type, route: m[1] ?? path, name: m[2] ?? "" }; }
    return null;
  };
};

/** Every value that names a record of each type held in the business. */
function heldIn(b: Business, records: readonly RecordType[]): ReadonlyMap<string, ReadonlySet<string>> {
  const addresses = new Map(records.map((r) => [r.id, addressOf(r)]));
  const claims = claimer(records);
  const held = new Map<string, Set<string>>([...b.shipped].map(([type, ids]) => [type, new Set(ids)]));
  for (const f of b.files) {
    const at = claims(f.path), address = at && addresses.get(at.type);
    if (!at || !address) continue;
    const add = (name: unknown): void => { if (typeof name === "string") held.set(at.type, (held.get(at.type) ?? new Set()).add(name)); };
    const body = f.bodies?.[0];
    if (address.how === "entries") for (const id of valuesAt(body, address.at)) add(id);
    if (address.how === "one") add(at.route.replace(/\.jsonl?$/, ""));
    if (address.how !== "file") continue;
    const id = isObject(body) && typeof body.id === "string" ? body.id : at.name;
    add(id); add(at.route);
    if (at.type === "goal") for (const m of valuesAt(body, "measures[].id")) add(`${id}/${String(m)}`);
  }
  return held;
}

/** What the check says of one business, from what was read. Pure. */
export function findingsOf(b: Business, records: readonly RecordType[]): Findings {
  const byId = new Map(records.map((r) => [r.id, r]));
  const claims = claimer(records), held = heldIn(b, records);
  const dangling: Value[] = [], unreadable: string[] = [], elsewhere: (Value & { source: string })[] = [], unresolved = new Map<string, string>();
  let resolved = 0;
  for (const f of b.files) {
    const type = byId.get(claims(f.path)?.type ?? "");
    if (!type) continue;
    if (!f.bodies) { unreadable.push(f.path); continue; }
    for (const ref of type.refs ?? []) {
      const values = f.bodies.flatMap((body) => valuesAt(body, ref.field)).flat().filter((v) => v !== null);
      if (!values.length || (ref.checked_by !== null && ref.checked_by !== REFERENCES_CHECK)) continue;
      if (ref.checked_by === null) { unresolved.set(`${type.id}.${ref.field}`, whyUnresolved(type, ref, byId.get(ref.to), null) ?? "its data model entry names no check"); continue; }
      for (const v of values) {
        const value = { record: f.path, field: ref.field, value: typeof v === "string" ? v : JSON.stringify(v), to: ref.to };
        const source = b.elsewhere.get(ref.to);
        if (typeof v === "string" && held.get(ref.to)?.has(v)) resolved++;
        else if (source !== undefined) elsewhere.push({ ...value, source });
        else dangling.push(value);
      }
    }
  }
  return { dangling, unreadable, elsewhere, unresolved, resolved };
}

const parsed = (path: string, text: string): readonly unknown[] | null => {
  try { return path.endsWith(".jsonl") ? text.split("\n").filter((l) => l.trim()).map((l): unknown => JSON.parse(l)) : [JSON.parse(text)]; } catch { return null; }
};

/** The ids of the records Naive ships, for the types a business points at, with the roles the business adds. */
const shippedFor = Effect.fnUntraced(function* (dir: string): Effect.fn.Return<Business["shipped"], NaiveError, "kernel/Files"> {
  const fs = yield* VentureFs;
  const naive = (path: string) => join(ROOT, "packages/naive", path);
  const strings = (values: readonly unknown[]) => values.filter((v) => typeof v === "string");
  const references: string[] = [];
  for (const layer of yield* fs.list(naive("src/records/layers"))) {
    const file = naive(`src/records/layers/${layer}/references/references.json`);
    if (yield* fs.exists(file)) references.push(...strings(valuesAt(yield* readJson(file), "references[].id")));
  }
  const roles = yield* Effect.try({ try: () => knownRoles(dir), catch: (cause) => new CannotRun({ message: `the roles of ${dir} cannot be read`, cause }) });
  return new Map([
    ["role", roles],
    ["naics", new Set(strings(valuesAt(yield* readJson(naive("src/functions/naics.json")), "codes[].code")))],
    ["reference", new Set(references)],
    // A business uses the detector Naive ships when it has no copy of its own (packages/naive/src/engine/detectors.ts).
    ["detector", new Set((yield* fs.list(naive("template/governance/detectors"))).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -".json".length)))],
  ]);
});

/** The record types a business keeps in another system, each with that system's id in knowledge/sources.json. */
const elsewhereFor = Effect.fnUntraced(function* (dir: string): Effect.fn.Return<Business["elsewhere"], NaiveError, "kernel/Files"> {
  return new Map(rulesOf(yield* sourcesOfEffect(dir)).filter((r) => r.attribute === ANY && r.system_of_record !== LOCAL).map((r) => [r.record, r.system_of_record]));
});

/** What the check reads of one business: its record files, what Naive ships and what is kept elsewhere. */
const businessAt = Effect.fnUntraced(function* (dir: string): Effect.fn.Return<Business, NaiveError, "kernel/Files"> {
  const fs = yield* VentureFs;
  const records = readDataModel().records;
  const claims = claimer(records);
  const files: RecordFile[] = [];
  for (const path of (yield* Effect.sync(() => logicalFiles(dir))).sort()) {
    if (/\.jsonl?$/.test(path) && claims(path)) files.push({ path, bodies: parsed(path, yield* fs.readText(ventureFile(dir, path))) });
  }
  return { files, shipped: yield* shippedFor(dir), elsewhere: yield* elsewhereFor(dir) };
});

/** Reads one business and says what its references point at. */
export const referencesOf = Effect.fn("referencesOf")((dir: string) => Effect.map(businessAt(dir), (b) => findingsOf(b, readDataModel().records)));

/** Every value that names a record held in one business, by record type. packages/naive/src/checks/check-roles.ts holds the business's own roles to it. */
export const heldRecords = Effect.fn("heldRecords")((dir: string) => Effect.map(businessAt(dir), (b) => heldIn(b, readDataModel().records)));

/** Reads every business at or under a folder, each with its path. */
const businessesIn = Effect.fnUntraced(function* (dir: string): Effect.fn.Return<readonly (readonly [string, Findings])[], NaiveError, "kernel/Files"> {
  const dirs = yield* venturesIn(dir);
  if (!dirs.length) return yield* new CannotRun({ message: `no business (venture.json) in ${dir} or below it` });
  return yield* Effect.forEach(dirs, (d) => Effect.map(referencesOf(d), (f) => [d, f] as const));
});

/** Prints what was found, leaving out the values `listed` holds, and fails on any other. */
const report = Effect.fnUntraced(function* (businesses: readonly (readonly [string, Findings])[], listed: readonly string[]): Effect.fn.Return<void, NaiveError, "kernel/Files"> {
  let failed = 0, resolved = 0;
  for (const [business, f] of businesses) {
    const at = (path: string) => join(business, path);
    const dangling = f.dangling.filter((v) => !listed.includes(lineOf(business, v)));
    resolved += f.resolved; failed += dangling.length + f.unreadable.length;
    for (const [ref, why] of f.unresolved) yield* out(`note  ${business}: nothing checks ${ref}: ${why}`);
    for (const v of f.elsewhere) yield* out(`note  ${at(v.record)}: ${v.field} names "${v.value}", a record of type ${v.to} kept in ${v.source}, which is not read here`);
    for (const path of f.unreadable) yield* out(`FAIL  ${at(path)} is not JSON, so its references cannot be read`);
    for (const v of dangling) yield* out(`FAIL  ${at(v.record)}: ${v.field} names "${v.value}", which is no record of type ${v.to}`);
  }
  if (failed) return yield* new Refused({ rule: "record-references", message: `${failed} ${failed === 1 ? "problem" : "problems"} in the references of ${businesses.length} ${businesses.length === 1 ? "business" : "businesses"}` });
  yield* out(`pass  ${resolved} references in ${businesses.length} ${businesses.length === 1 ? "business" : "businesses"} each point at a record${listed.length ? `; ${listed.length} that do not are listed in ${BASELINE}, which only shrinks` : ""}`);
});

/** One dangling value of an example business as the baseline writes it. */
const lineOf = (business: string, v: Value): string => `${relative(join(ROOT, EXAMPLES), join(business, v.record))} ${v.field} ${v.value}`;

/** Naive's own example businesses against the list of the values that point at nothing there. */
const checkExamples = Effect.fnUntraced(function* (lower: boolean): Effect.fn.Return<void, NaiveError, "kernel/Files"> {
  const businesses = yield* businessesIn(join(ROOT, EXAMPLES));
  const baseline = (yield* readJson(join(ROOT, BASELINE))) as Baseline;
  const today = new Set(businesses.flatMap(([dir, f]) => f.dangling.map((v) => lineOf(dir, v))));
  if (lower) return yield* out(JSON.stringify({ ...baseline, dangling: baseline.dangling.filter((l) => today.has(l)) }, null, 2));
  const gone = baseline.dangling.filter((l) => !today.has(l));
  if (gone.length) return yield* new Refused({ rule: "record-references", message: `${gone.length} listed in ${BASELINE} now point at a record or are gone; take them off the list with --lower: ${gone.join("; ")}` });
  yield* report(businesses, baseline.dangling);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const dir = process.argv.slice(2).find((a) => !a.startsWith("--"));
  await runMain(dir === undefined ? checkExamples(process.argv.includes("--lower")) : Effect.flatMap(businessesIn(dir), (b) => report(b, [])));
}
