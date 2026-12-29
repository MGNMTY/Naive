// Every field a function's register says holds part of a document, or points to on that function's own records, kept
// and read back on a real Postgres. It covers every register it finds, so a new one needs no test of its own.
//   node packages/naive/src/checks/held-fields-test.ts [function]
//
// The registers (functions/<name>/document-contents.json) are held against the record schemas by
// check-document-contents.ts, which proves that a field is defined. This proves the next step: a record carrying that
// field is accepted at the door, and the field comes back from the record type's own table with the same value.
// A computed record is stored nowhere, so its fields are counted apart and never called kept. The business is
// Magnanimity by name alone: every value is made from the schema and none of it is a fact about the business.
import { readFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { PgClient } from "@effect/sql-pg";
import { definesPath, registersIn, splitField, type Register } from "./check-document-contents.ts";
import { NodeFs } from "../core/effect/fs.ts";
import { parseFieldPath } from "../core/field-path.ts";
import { asksForVenture, type Json, registryOf, type Schema, Validator } from "../records/validate.ts";
import { readDataModel } from "../records/index.ts";
import { startPostgres } from "../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive } from "../store/postgres/records.ts";
import { shapeOfRecords } from "../store/postgres/shape/all-tables.ts";
import { tableFor } from "../store/postgres/shape/table-from-schema.ts";
import { found, makeRecordTables, makeTables } from "../store/postgres/tables.ts";

type Row = Record<string, unknown>;
const KEY = "test-key-founder";
const root = new URL("../../../..", import.meta.url).pathname;
const only = process.argv[2];
const model = readDataModel().records;
/** The fields a register rests on: those its items name, and those its notes point to on the function's own records. */
const fieldsOf = (register: Register): readonly string[] => {
  const ours = new Set(model.filter((r) => r.function === register.function).map((r) => r.id));
  const pointedTo = (note: string): string[] =>
    [...note.matchAll(/`([a-z][a-z0-9-]*)\.([a-zA-Z_][\w.[\]]*)`/g)].filter((m) => ours.has(m[1] ?? "") && definesPath(m[1] ?? "", m[2] ?? "")).map((m) => `${m[1]}.${m[2]}`);
  return [...new Set(register.rows.flatMap((r) => r.contents.flatMap((i) => [...i.fields, ...pointedTo(i.note)])))];
};
const files = await Effect.runPromise(registersIn(root).pipe(Effect.provide(NodeFs)));
const registers = files.map((f) => JSON.parse(readFileSync(`${root}/${f}`, "utf8")) as Register).filter((r) => only === undefined || r.function === only);
if (!registers.length) throw new Error(only === undefined ? "no register was found" : `no register for ${only}`);
const wanted = new Map(registers.map((r) => [r.function, fieldsOf(r)] as const));
const fields = [...new Set([...wanted.values()].flat())].sort();
const registry = registryOf();
const validator = new Validator(registry);
const fileOf = new Map(model.flatMap((r) => r.schema ? [[r.id, r.schema.replace(/^.*\//, "")] as const] : []));

type Node = { readonly [k: string]: unknown };
const pointed = (s: Node, file: string): readonly [Node, string] => {
  if (typeof s["$ref"] !== "string") return [s, file];
  const [name, inside] = s["$ref"].split("#") as [string, string | undefined];
  const home = name || file;
  let at = registry.get(home) as unknown as Node;
  for (const k of (inside ?? "").split("/").filter(Boolean)) at = at[k] as Node;
  return pointed(at, home);
};
const words = ["test-only", "2026-01", "2026-Q1", "2026", "USD", "US", "a1", "A1", "ABCDEF", "test-only/a1", "test@example.com", "https://example.com"];

/** Text a pattern accepts: the shortest walk through it, one character for each class. Null when it uses more than this reads. */
const fits = (pattern: string): string | null => {
  const pool = [..."0a1bAcBCxZ9-_./: @#+DH"];
  let at = 0;
  const one = (): string | null => {
    const c = pattern[at++];
    if (c === "^" || c === "$") return "";
    if (c === ".") return "a";
    if (c === "[") {
      const from = at - 1;
      while (pattern[at] !== "]") at += pattern[at] === "\\" ? 2 : 1;
      at++;
      const set = new RegExp(`^${pattern.slice(from, at)}$`, "u");
      return pool.find((x) => set.test(x)) ?? null;
    }
    if (c === "\\") {
      const e = pattern[at++] ?? "";
      return /[dwsDWS]/.test(e) ? pool.find((x) => new RegExp(`^\\${e}$`, "u").test(x)) ?? null : e === "b" ? "" : e;
    }
    if (c !== "(") return c ?? null;
    const looks = pattern.startsWith("?!", at) || pattern.startsWith("?=", at) || pattern.startsWith("?<", at);
    if (pattern[at] === "?") at += pattern.startsWith("?<", at) ? 3 : 2;
    const inside = any();
    at++;
    return looks ? "" : inside;
  };
  const run = (): string | null => {
    let out: string | null = "";
    while (at < pattern.length && pattern[at] !== ")" && pattern[at] !== "|") {
      const x = one();
      const many = /^(?:\{(\d+)(?:,\d*)?\}|([*+?]))/.exec(pattern.slice(at));
      at += many?.[0].length ?? 0;
      const times: number = many === null ? 1 : many[1] !== undefined ? Number(many[1]) : many[2] === "+" ? 1 : 0;
      out = out === null || (x === null && times > 0) ? null : out + (x ?? "").repeat(times);
    }
    return out;
  };
  const any = (): string | null => {
    let out = run();
    while (pattern[at] === "|") { at++; const next = run(); out ??= next; }
    return out;
  };
  const made = any();
  return made !== null && new RegExp(pattern, "u").test(made) ? made : null;
};

const text = (s: Node): Json => {
  if (s["format"] === "date") return "2026-01-31";
  if (s["format"] === "date-time") return "2026-01-31T09:00:00.000Z";
  const pattern = typeof s["pattern"] === "string" ? s["pattern"] : undefined, least = Number(s["minLength"] ?? 0);
  const word = words.find((w) => (pattern === undefined || new RegExp(pattern, "u").test(w)) && w.length >= least);
  return word ?? (pattern === undefined ? "test-only ".repeat(Math.ceil(least / 10)) : fits(pattern)) ?? `no word fits ${pattern ?? ""}`;
};

/** A value the schema accepts: its required parts, and the parts on the way to the field wanted. */
const make = (given: Node, home: string, want: readonly string[]): Json => {
  const [s, file] = pointed(given, home);
  if (s["const"] !== undefined) return s["const"] as Json;
  if (Array.isArray(s["enum"])) return (s["enum"] as Json[]).find((x) => x !== null) ?? null;
  const either = (s["oneOf"] ?? s["anyOf"]) as Node[] | undefined;
  if (either && s["type"] === undefined && s["properties"] === undefined) {
    const choices = either.filter((x) => x["type"] !== "null");
    const goes = choices.find((x) => { const [p] = pointed(x, file); return want[0] !== undefined && ((p["items"] ?? p) as Node)["properties"] !== undefined; });
    return make(goes ?? choices[0] ?? {}, file, want);
  }
  const type = Array.isArray(s["type"]) ? (s["type"] as string[]).find((t) => t !== "null") : s["type"];
  if (type === "object" || s["properties"]) return object(s, file, want);
  if (type === "array") {
    const n = Math.max(1, Number(s["minItems"] ?? 1));
    return Array.from({ length: n }, () => make((s["items"] ?? {}) as Node, file, want));
  }
  if (type === "number" || type === "integer") return Number(s["minimum"] ?? (s["exclusiveMinimum"] !== undefined ? Number(s["exclusiveMinimum"]) + 1 : 1));
  return type === "boolean" ? true : text(s);
};

/**
 * An object with its required parts and the one wanted. Where the schema asks for more (one field needs another, or a
 * status needs its date), it looks for the nearest object that is accepted: a part added, or a word of a list changed,
 * always going on from the one with the fewest things wrong.
 */
const object = (s: Node, file: string, want: readonly string[]): Json => {
  const props = (s["properties"] ?? {}) as Record<string, Node>, [first] = want;
  const part = (k: string): Json => make(props[k] ?? {}, file, k === first ? want.slice(1) : []);
  const names = new Set([...((s["required"] ?? []) as string[]), ...(first !== undefined && props[first] ? [first] : [])]);
  type Tried = { readonly value: Record<string, Json>; readonly wrong: number };
  const judged = (value: Record<string, Json>): Tried => ({ value, wrong: validator.validate(value as Json, s as unknown as Schema, file).length });
  const start = judged(Object.fromEntries([...names].map((k) => [k, part(k)])));
  const open = [start], seen = new Set([JSON.stringify(start.value)]);
  for (let round = 0; round < 60 && open.length; round++) {
    open.sort((a, b) => a.wrong - b.wrong || Object.keys(a.value).length - Object.keys(b.value).length);
    const near = open.shift() as Tried;
    if (near.wrong === 0) return near.value;
    for (const [k, p] of Object.entries(props)) {
      const list = pointed(p, file)[0]["enum"] as Json[] | undefined;
      const next = near.value[k] === undefined ? [part(k), ...(list ?? [])] : list ?? [];
      for (const v of next) {
        const value = { ...near.value, [k]: v }, name = JSON.stringify(value);
        if (!seen.has(name)) { seen.add(name); open.push(judged(value)); }
      }
    }
  }
  return start.value;
};

/** A record that carries the field, and what is still wrong with it when none could be made. */
const recordWith = (type: string, path: readonly string[]): { readonly value: Record<string, Json>; readonly wrong: readonly string[] } => {
  const file = fileOf.get(type) as string, schema = registry.get(file) as Schema;
  const value = make(schema as unknown as Node, file, path) as Record<string, Json>;
  if (asksForVenture(schema)) value["venture"] = "magnanimity";
  // The people list is refused when nobody on it could approve everything, so a founder stands behind the person tried.
  if (type === "people" && Array.isArray(value["people"])) value["people"] = [...value["people"], { id: "test-founder", name: "Test Founder", role: "founder" }];
  return { value, wrong: validator.validate(value as Json, schema, file).map((w) => `${w.path}: ${w.message}`) };
};

/** Two made records as one: objects and lists part by part, and the second's word where both say something. */
const joined = (a: Json | undefined, b: Json | undefined): Json => {
  if (Array.isArray(a) && Array.isArray(b)) return Array.from({ length: Math.max(a.length, b.length) }, (_, n) => joined(a[n], b[n]));
  if (!isObject(a) || !isObject(b)) return b ?? a ?? null;
  return Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, joined(a[k], b[k])]));
};
const isObject = (v: Json | undefined): v is Record<string, Json> => typeof v === "object" && v !== null && !Array.isArray(v);
/**
 * A test plan with all that the store asks of one before it is registered (../store/postgres/registered.sql). The store
 * takes results and a verdict only after that, so a field inside them is written in a second change.
 */
const registeredPlan = (): Record<string, Json> => {
  const parts = ["thesis.falsified_if", "assumptions", "method.who", "method.recruitment", "method.asked_or_observed", "measures.threshold.value", "measures.judged_by", "exclusions", "on_pass.what", "on_fail.what", "registered_at", "registered_by"];
  return joined(parts.map((p) => recordWith("pre-registration", p.split(".")).value as Json).reduce(joined), { status: "registered" }) as Record<string, Json>;
};

const pg = await startPostgres();
const db = await pg.database();
await pg.sql(db, makeTables.pipe(Effect.andThen(makeRecordTables), Effect.andThen(found({
  business: { id: "magnanimity", name: "Magnanimity" },
  people: [{ id: "test-person", name: "Test Person", role: "founder", key: KEY }],
  rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
})), Effect.provide(NodeFs)));
const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) }))));

/** Follows a path into a value, taking the first entry of a list. */
const at = (v: unknown, path: readonly string[]): unknown => {
  const here = Array.isArray(v) ? v[0] as unknown : v;
  const [k, ...more] = path;
  return k === undefined ? here : at((here as Row | undefined)?.[k], more);
};

const shape = shapeOfRecords();
const stored = new Set(shape.tables.map((t) => t.type));
/** Why a record type is stored nowhere: it is computed from others. The store says so, not this test. */
const computed = new Map(shape.owed.filter((o) => model.find((r) => r.id === o.type)?.data === "derived").map((o) => [o.type, o.why] as const));

/** The field as the record type's own table gives it back, from its column or from what the row keeps whole. */
const keptAndRead = Effect.fn("keptAndRead")(function* (type: string, path: readonly string[], n: number, value: Record<string, Json>) {
  const r = yield* Records, sql = yield* SqlClient.SqlClient;
  const s = yield* r.connect(KEY), id = `t${n}`;
  const change = (base: number, given: Record<string, Json>) =>
    r.change(s, { type, id, base, value: given["id"] === undefined ? given : { ...given, id }, reads: [], task: "held-fields-test" });
  if (type === "pre-registration" && (value["results"] !== undefined || value["verdict"] !== undefined)) {
    yield* change(0, registeredPlan());
    yield* change(1, joined(joined(registeredPlan(), recordWith(type, ["results", "observed"]).value), { ...value, status: "registered" }) as Record<string, Json>);
  } else yield* change(0, value);
  const table = tableFor(type, registry.get(fileOf.get(type) as string) as never, (f) => registry.get(f) as never);
  const [first = "", ...inside] = path;
  // A record type with no column of its own has no table, so the door's own history is where it is read.
  if (!stored.has(type)) return at((yield* r.history(s, type, id))[0]?.value, path);
  const column = table.columns.find((c) => c.field === first);
  const from = first === "id" ? "to_jsonb(id)" : column ? `to_jsonb(${column.name})` : `rest -> '${first}'`;
  const rows = yield* r.as(s, sql.unsafe<Row>(`select ${from} as it from ${table.name} where id = '${id}'`));
  return at(rows[0]?.["it"], inside);
});

const same = (a: unknown, b: unknown): boolean => isDeepStrictEqual(a, b)
  || (typeof b === "string" && typeof a === "string" && Date.parse(a) === Date.parse(b));

type Found = { readonly kept: boolean; readonly computed: boolean; readonly why: string };

/** Writes one field and says whether it came back. */
const tryField = async (field: string, n: number): Promise<Found> => {
  const lost = (why: string): Found => ({ kept: false, why, computed: false });
  const split = splitField(field), steps = split ? parseFieldPath(split.path) : null;
  if (!split || !steps) return lost("not a field path");
  if (!fileOf.has(split.type)) return lost(`${split.type} has no schema`);
  const why = computed.get(split.type);
  if (why !== undefined) return { kept: false, why, computed: true };
  const path = split.path.replaceAll("[]", "").split(".");
  const { value, wrong } = recordWith(split.type, path);
  if (wrong.length) return lost(`no valid record made, ${wrong.join("; ")}`);
  const sent = split.path === "id" ? `t${n}` : at(value, path);
  const out = await app.runPromise(Effect.result(keptAndRead(split.type, path, n, value)));
  if (out._tag === "Failure") return lost(JSON.stringify(out.failure).slice(0, 300));
  return sent !== undefined && same(out.success, sent) ? { kept: true, computed: false, why: "" } : lost(`sent ${JSON.stringify(sent)}, came back ${JSON.stringify(out.success)}`);
};

// A test plan is there, so no strategy document waits for one: that rule is live-after-test.ts's to try, not this one's.
await app.runPromise(Effect.gen(function* () {
  const r = yield* Records;
  yield* r.change(yield* r.connect(KEY), { type: "pre-registration", id: "test-plan", base: 0, value: { ...recordWith("pre-registration", ["id"]).value, id: "test-plan" }, reads: [], task: "held-fields-test" });
}));

const results = new Map<string, Found>();
for (const [n, field] of fields.entries()) results.set(field, await tryField(field, n));
let bad = 0;
for (const [field, r] of results) if (!r.kept && !r.computed) { bad += 1; console.log(`FAIL  ${field}: ${r.why}`); }
for (const [name, mine] of wanted) {
  const kept = mine.filter((f) => results.get(f)?.kept).length;
  const worked = mine.filter((f) => { const r = results.get(f); return r !== undefined && !r.kept && r.computed; }).length;
  console.log(`${kept + worked === mine.length ? "pass" : "FAIL"}  ${name}: ${kept} of the ${mine.length} fields its documents rest on are kept and read back${worked ? `, and ${worked} are of a computed record, which is stored nowhere` : ""}`);
}
await app.dispose();
await pg.stop();
if (bad) process.exitCode = 1;
