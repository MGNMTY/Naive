// Checks that every reference a business's records make points at a record that is there. The data model declares the
// references (`refs`: a field and the record type it points at), and packages/naive/src/records/record-references.ts
// says how a value names a record of each type. This check reads every record of every type with a reference that names
// this check, takes each value at the reference's field, inside lists too, and fails for each value that points at nothing.
//
//   node packages/naive/src/checks/check-record-references.ts <workspace or venture dir>
//   node packages/naive/src/checks/check-record-references.ts          Naive's own example businesses
//   node packages/naive/src/checks/check-record-references.ts --lower  print their baseline lowered to today, never raised
//   node packages/naive/src/checks/check-record-references.ts --signed-in
//          the business that the key in NAIVE_KEY opens, in the database at NAIVE_DATABASE_URL. It prints neither of them
//
//   FAIL   a value points at no record of its type, or a record cannot be read
//   note   a value nothing here can judge: its reference names no check, or its type is kept in another system
//          (knowledge/sources.json), or the person signed in may not read its type or that list. Notes never fail the check, and
//          nothing they name is counted as resolved
//
// Each business is checked on its own records. A draft (_drafts/), a private copy and the store's internals (.naive/)
// are not records of it: they are not judged, and a value that points at one is caught. A null value points at nothing
// on purpose. A business nested in another's folder is checked on its own. It exits 1 on a FAIL and 2 when it cannot run.
//
// A business is read by one of two readers, `filesIn` a folder and `rowsOf` a database, and everything after them is the
// same, so both are judged alike. A record of a database is named by the path it would have in a folder. The database
// reader goes through the signed-in person's `Records` (../store/postgres/records.ts) and not through the port of the same
// name in ../store/records.ts, which has no adapter for Postgres and cannot say that a person may not read a type. It reads
// everything at one moment, so a record written while it reads is never half seen.
//
// The example businesses held references to missing records when the check started. record-references.json lists them, and
// the list only shrinks. It speaks for the example businesses alone: a check of a business by name never reads it.
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { PgClient } from "@effect/sql-pg";
import { Config, Effect, Layer, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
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
import { ANY, rulesOf, type SourceMap } from "../store/connectors/resolve.ts";
import { Records, RecordsLive } from "../store/postgres/records.ts";
import { pathAt } from "../store/records-folder.ts";
import { venturesIn } from "./check-goals.ts";
import { handOver } from "../../../effect-base/src/run.ts";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
/** The record type that says which types a business keeps in another system. */
const SOURCES = "knowledge-sources";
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
  /** Values found nowhere the person signed in may look, each with the type they may not read: the target's own, or the list of what is kept in another system. */
  readonly unseen: readonly (Value & { readonly behind: string })[];
  /** References a record uses and no check resolves, as type.field, each with the reason. */
  readonly unresolved: ReadonlyMap<string, string>;
  /** How many values were found at a record. */
  readonly resolved: number;
};

/** What a record's place says of it: its type, the place's own name for it, and its route. In a database, which keeps no place, it has the route of each place of its type. */
type Claim = { readonly type: string; readonly name: string; readonly routes: readonly string[] };
/** One file of a business: its logical path, what that says, and its records, which is one except in a log of JSON lines. Null when it is not JSON. */
type RecordFile = { readonly path: string; readonly at: Claim; readonly bodies: readonly unknown[] | null };
/** Who read a business, and the record types they may not read. */
type Unread = { readonly by: string; readonly types: ReadonlySet<string> };
/** What the check reads of one business. */
type Business = { readonly files: readonly RecordFile[]; readonly shipped: ReadonlyMap<string, ReadonlySet<string>>; readonly elsewhere: ReadonlyMap<string, string>; readonly unread?: Unread };

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const escaped = (s: string): string => s.replace(/[.+^${}()|[\]\\]/g, "\\$&");

/** The place a record type's files sit, as a pattern over a whole path: the route in the first group, the file's own name for the record in the second. */
const placesOf = (records: readonly RecordType[]) => records.flatMap((type) => venturePaths(type).map((p) => {
  const [before = "", ...after] = p.replaceAll("**/", "").split("*");
  // A decision sits in decisions/ at the top or in a decisions/ folder beside what it decides (EE-054).
  const deep = p.startsWith("decisions/") || p.startsWith("**/") ? "(?:[^/]+/)*" : "";
  return { type: type.id, weight: p.replace(/\*/g, "").length, re: new RegExp(`^(${deep}${escaped(before)}${after.length ? "([^/]*)" : ""})${after.map(escaped).join("[^/]*")}$`) };
}));

/** Which record type claims a path, the file's name for the record and its route. The most specific place wins; a path under a `_` or `.` folder is no record. */
const claimer = (records: readonly RecordType[]) => {
  const places = placesOf(records).sort((a, b) => b.weight - a.weight);
  return (path: string): Claim | null => {
    if (path.split("/").some((s) => /^[_.]/.test(s))) return null;
    for (const { type, re } of places) { const m = re.exec(path); if (m) return { type, name: m[2] ?? "", routes: [m[1] ?? path] }; }
    return null;
  };
};

/** Every value that names a record of each type held in the business. */
function heldIn(b: Business, records: readonly RecordType[]): ReadonlyMap<string, ReadonlySet<string>> {
  const addresses = new Map(records.map((r) => [r.id, addressOf(r)]));
  const held = new Map<string, Set<string>>([...b.shipped].map(([type, ids]) => [type, new Set(ids)]));
  for (const f of b.files) {
    const at = f.at, address = addresses.get(at.type);
    if (!address) continue;
    const add = (name: unknown): void => { if (typeof name === "string") held.set(at.type, (held.get(at.type) ?? new Set()).add(name)); };
    const body = f.bodies?.[0];
    if (address.how === "entries") for (const id of valuesAt(body, address.at)) add(id);
    if (address.how === "one") for (const route of at.routes) add(route.replace(/\.jsonl?$/, ""));
    if (address.how !== "file") continue;
    const id = isObject(body) && typeof body.id === "string" ? body.id : at.name;
    for (const name of [id, ...at.routes]) add(name);
    if (at.type === "goal") for (const m of valuesAt(body, "measures[].id")) add(`${id}/${String(m)}`);
  }
  return held;
}

/** What the check says of one business, from what was read. Pure. */
export function findingsOf(b: Business, records: readonly RecordType[]): Findings {
  const byId = new Map(records.map((r) => [r.id, r]));
  const held = heldIn(b, records);
  const dangling: Value[] = [], unseen: (Value & { behind: string })[] = [], unreadable: string[] = [], elsewhere: (Value & { source: string })[] = [], unresolved = new Map<string, string>();
  let resolved = 0;
  for (const f of b.files) {
    const type = byId.get(f.at.type);
    if (!type) continue;
    if (!f.bodies) { unreadable.push(f.path); continue; }
    for (const ref of type.refs ?? []) {
      const values = f.bodies.flatMap((body) => valuesAt(body, ref.field)).flat().filter((v) => v !== null);
      if (!values.length || (ref.checked_by !== null && ref.checked_by !== REFERENCES_CHECK)) continue;
      if (ref.checked_by === null) { unresolved.set(`${type.id}.${ref.field}`, whyUnresolved(type, ref, byId.get(ref.to), null) ?? "its data model entry names no check"); continue; }
      for (const v of values) {
        const value = { record: f.path, field: ref.field, value: typeof v === "string" ? v : JSON.stringify(v), to: ref.to };
        const source = b.elsewhere.get(ref.to), behind = [ref.to, SOURCES].find((type) => b.unread?.types.has(type));
        if (typeof v === "string" && held.get(ref.to)?.has(v)) resolved++;
        else if (source !== undefined) elsewhere.push({ ...value, source });
        else if (behind !== undefined) unseen.push({ ...value, behind });
        else dangling.push(value);
      }
    }
  }
  return { dangling, unreadable, elsewhere, unseen, unresolved, resolved };
}

const parsed = (path: string, text: string): readonly unknown[] | null => {
  try { return path.endsWith(".jsonl") ? text.split("\n").filter((l) => l.trim()).map((l): unknown => JSON.parse(l)) : [JSON.parse(text)]; } catch { return null; }
};

/** The ids of the records Naive ships, for the types a business points at, with the roles the business in a folder adds. */
const shippedFor = Effect.fnUntraced(function* (dir?: string): Effect.fn.Return<Business["shipped"], NaiveError, "kernel/Files"> {
  const fs = yield* VentureFs;
  const naive = (path: string) => join(ROOT, "packages/naive", path);
  const strings = (values: readonly unknown[]) => values.filter((v) => typeof v === "string");
  const references: string[] = [];
  for (const layer of yield* fs.list(naive("src/records/layers"))) {
    const file = naive(`src/records/layers/${layer}/references/references.json`);
    if (yield* fs.exists(file)) references.push(...strings(valuesAt(yield* readJson(file), "references[].id")));
  }
  const roles = yield* Effect.try({ try: () => knownRoles(dir), catch: (cause) => new CannotRun({ message: `the roles of ${dir ?? "Naive's library"} cannot be read`, cause }) });
  return new Map([
    ["role", roles],
    ["naics", new Set(strings(valuesAt(yield* readJson(naive("src/functions/naics.json")), "codes[].code")))],
    ["reference", new Set(references)],
    // A business uses the detector Naive ships when it has no copy of its own (packages/naive/src/engine/detectors.ts).
    ["detector", new Set((yield* fs.list(naive("template/governance/detectors"))).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -".json".length)))],
  ]);
});

/** The record types a business keeps in another system, each with that system's id in knowledge/sources.json. */
const elsewhereIn = (map: SourceMap): Business["elsewhere"] =>
  new Map(rulesOf(map).filter((r) => r.attribute === ANY && r.system_of_record !== LOCAL).map((r) => [r.record, r.system_of_record]));

/** The records of the business in a folder. */
const filesIn = Effect.fnUntraced(function* (dir: string, records: readonly RecordType[]): Effect.fn.Return<Business, NaiveError, "kernel/Files"> {
  const fs = yield* VentureFs;
  const claims = claimer(records);
  const files: RecordFile[] = [];
  for (const path of (yield* Effect.sync(() => logicalFiles(dir))).sort()) {
    const at = /\.jsonl?$/.test(path) ? claims(path) : null;
    if (at) files.push({ path, at, bodies: parsed(path, yield* fs.readText(ventureFile(dir, path))) });
  }
  return { files, shipped: yield* shippedFor(dir), elsewhere: elsewhereIn(yield* sourcesOfEffect(dir)) };
});

/** Reads one business and says what its references point at. */
export const referencesOf = Effect.fn("referencesOf")(function* (dir: string): Effect.fn.Return<Findings, NaiveError, "kernel/Files"> {
  const records = readDataModel().records;
  return findingsOf(yield* filesIn(dir, records), records);
});

/** The record types a business keeps that this check reads: each with a reference it judges, each one of those points at, and the source map. */
const typesRead = (records: readonly RecordType[]): readonly RecordType[] => {
  const judged = records.flatMap((r) => (r.refs ?? []).filter((x) => x.checked_by === null || x.checked_by === REFERENCES_CHECK).flatMap((x) => [r.id, x.to]));
  const read = new Set([...judged, SOURCES]);
  // Naive ships the roles, and a business adds its own.
  return records.filter((r) => read.has(r.id) && (r.level === "venture" || r.id === "role"));
};

/** The records of the business a key opens in a database, as far as whoever holds the key may read them, with the business's id. */
const rowsOf = Effect.fnUntraced(function* (key: Redacted.Redacted, records: readonly RecordType[]) {
  const kept = yield* Records, who = yield* kept.connect(Redacted.value(key));
  const claims = claimer(records);
  const files: RecordFile[] = [], types = new Set<string>();
  for (const type of typesRead(records)) {
    const rows = yield* kept.list(who, type.id).pipe(Effect.catchTag("Refused", (e) => e.rule === "no-right" ? Effect.succeed(null) : Effect.fail(e)));
    if (rows === null) { types.add(type.id); continue; }
    for (const { id, value } of rows) {
      // An id that no path of its type can hold is judged all the same, under its type and id.
      const paths = venturePaths(type).map((p) => pathAt(p, id)).filter((p) => p !== null);
      const routes = paths.flatMap((p) => { const at = claims(p); return at?.type === type.id ? at.routes : []; });
      files.push({ path: paths[0] ?? `${type.id}/${id}`, at: { type: type.id, name: id, routes }, bodies: [value] });
    }
  }
  files.sort((a, b) => (a.path < b.path ? -1 : 1));
  const own = files.filter((f) => f.at.type === "role").flatMap((f) => valuesAt(f.bodies?.[0], "id")).filter((id) => typeof id === "string");
  const shipped = yield* shippedFor();
  const business: Business = {
    files, shipped: new Map([...shipped, ["role", new Set([...(shipped.get("role") ?? []), ...own])]]),
    elsewhere: elsewhereIn((files.find((f) => f.at.type === SOURCES)?.bodies?.[0] ?? {}) as SourceMap), unread: { by: who.person, types },
  };
  return [who.business, business] as const;
});

/** Every value that names a record held in one business, by record type. packages/naive/src/checks/check-roles.ts holds the business's own roles to it. */
export const heldRecords = Effect.fn("heldRecords")(function* (dir: string): Effect.fn.Return<ReadonlyMap<string, ReadonlySet<string>>, NaiveError, "kernel/Files"> {
  const records = readDataModel().records;
  return heldIn(yield* filesIn(dir, records), records);
});

/** Reads every business at or under a folder, each with its path. */
const businessesIn = Effect.fnUntraced(function* (dir: string): Effect.fn.Return<readonly (readonly [string, Findings])[], NaiveError, "kernel/Files"> {
  const dirs = yield* venturesIn(dir);
  if (!dirs.length) return yield* new CannotRun({ message: `no business (venture.json) in ${dir} or below it` });
  return yield* Effect.forEach(dirs, (d) => Effect.map(referencesOf(d), (f) => [d, f] as const));
});

/** Why a database could not be read, in words that hold neither the key nor the address. What was said stays in the cause, which is not printed. */
const unanswered = (cause: unknown): CannotRun => cause instanceof CannotRun ? cause
  : new CannotRun({ message: cause instanceof Refused ? cause.message : "the database at NAIVE_DATABASE_URL gave no answer, so nothing was checked", cause });

/** Checks the business that NAIVE_KEY opens in the database at NAIVE_DATABASE_URL. */
const checkSignedIn = Effect.fnUntraced(function* (): Effect.fn.Return<void, NaiveError, "kernel/Files"> {
  const { url, key } = yield* Config.all({ url: Config.Redacted("NAIVE_DATABASE_URL"), key: Config.Redacted("NAIVE_KEY") }).pipe(
    Effect.mapError(() => new CannotRun({ message: "set NAIVE_DATABASE_URL to the database's address and NAIVE_KEY to the key Naive gave you" })));
  const records = readDataModel().records;
  const database = RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url, maxConnections: 1 })));
  const [id, business] = yield* Effect.flatMap(SqlClient.SqlClient, (sql) => sql.withTransaction(rowsOf(key, records))).pipe(
    Effect.provideService(SqlClient.BeginTransaction, "BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY"),
    Effect.provide(database), Effect.mapError(unanswered));
  if (business.unread?.types.size) yield* out(`note  ${id}: ${business.unread.by} may not read ${[...business.unread.types].sort().join(", ")}, so records of these types were not checked`);
  if (business.unread?.types.has(SOURCES)) yield* out(`note  ${id}: ${SOURCES} says which types are kept in another system, so a value that names a record not found here is not called missing`);
  yield* report([[id, findingsOf(business, records)]], [], business.unread?.by);
});

/** Prints what was found, leaving out the values `listed` holds, and fails on any other. */
const report = Effect.fnUntraced(function* (businesses: readonly (readonly [string, Findings])[], listed: readonly string[], reader?: string): Effect.fn.Return<void, NaiveError, "kernel/Files"> {
  let failed = 0, resolved = 0;
  const found = businesses.flatMap(([business, f]) => [
    ...f.unreadable.map((path) => ({ message: "it is not JSON, so its references cannot be read", file: relative(ROOT, join(business, path)) })),
    ...f.dangling.filter((v) => !listed.includes(lineOf(business, v))).map((v) => ({ message: `${v.field} names "${v.value}", which is no record of type ${v.to}`, file: relative(ROOT, join(business, v.record)) })),
  ]);
  if (handOver(found)) return;
  for (const [business, f] of businesses) {
    const at = (path: string) => join(business, path);
    const dangling = f.dangling.filter((v) => !listed.includes(lineOf(business, v)));
    resolved += f.resolved; failed += dangling.length + f.unreadable.length;
    for (const [ref, why] of f.unresolved) yield* out(`note  ${business}: nothing checks ${ref}: ${why}`);
    for (const v of f.elsewhere) yield* out(`note  ${at(v.record)}: ${v.field} names "${v.value}", a record of type ${v.to} kept in ${v.source}, which is not read here`);
    for (const v of f.unseen) {
      const by = reader ?? "the reader";
      const why = v.behind === v.to ? `, which ${by} may not read` : ` that is not here. It may be kept in another system: ${SOURCES} says so, and ${by} may not read that`;
      yield* out(`note  ${at(v.record)}: ${v.field} names "${v.value}", a record of type ${v.to}${why}, so whether it is there is not known`);
    }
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
  if (gone.length && handOver(gone.map((l) => ({ message: `listed as pointing at nothing, and it points at a record now or is gone: ${l}`, file: BASELINE })))) return;
  if (gone.length) return yield* new Refused({ rule: "record-references", message: `${gone.length} listed in ${BASELINE} now point at a record or are gone; take them off the list with --lower: ${gone.join("; ")}` });
  yield* report(businesses, baseline.dangling);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const dir = process.argv.slice(2).find((a) => !a.startsWith("--"));
  const signedIn = process.argv.includes("--signed-in");
  if (signedIn) await runMain(dir === undefined ? checkSignedIn() : Effect.fail(new CannotRun({ message: "name a folder or pass --signed-in, not both" })));
  else await runMain(dir === undefined ? checkExamples(process.argv.includes("--lower")) : Effect.flatMap(businessesIn(dir), (b) => report(b, [])));
}
