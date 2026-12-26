// Every field Finance's register says holds part of a document, or points to on Finance's own records, kept and read back on a real Postgres.
//   node packages/naive/src/functions/finance/held-fields-test.ts
//
// The register (document-contents.json) is held against the record schemas by check-document-contents.ts, which proves
// that a field is defined. This proves the next step: a record carrying that field is accepted at the door, and the
// field comes back from the record type's own table with the same value. The business is Magnanimity by name alone:
// every value here is made from the schema and none of it is a fact about the business.
import { readFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { PgClient } from "@effect/sql-pg";
import { splitField, type Register } from "../../checks/check-document-contents.ts";
import { NodeFs } from "../../core/effect/fs.ts";
import { parseFieldPath } from "../../core/field-path.ts";
import { asksForVenture, type Json, registryOf, type Schema, Validator } from "../../records/validate.ts";
import { readDataModel } from "../../records/index.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive } from "../../store/postgres/records.ts";
import { tableFor } from "../../store/postgres/shape/table-from-schema.ts";
import { found, makeRecordTables, makeTables } from "../../store/postgres/tables.ts";

type Row = Record<string, unknown>;
const KEY = "test-key-founder";
const register = JSON.parse(readFileSync(new URL("./document-contents.json", import.meta.url), "utf8")) as Register;
const ours = new Set(readDataModel().records.filter((r) => r.function === "finance").map((r) => r.id));
/** The fields of Finance's own records that a note points to, for a content another activity writes. */
const pointedTo = (note: string): string[] =>
  [...note.matchAll(/`([a-z][a-z0-9-]*)\.([a-zA-Z_][\w.[\]]*)`/g)].filter((m) => ours.has(m[1] ?? "")).map((m) => `${m[1]}.${m[2]}`);
const fields = [...new Set(register.rows.flatMap((r) => r.contents.flatMap((i) => [...i.fields, ...pointedTo(i.note)])))].sort();
const registry = registryOf();
const validator = new Validator(registry);
const fileOf = new Map(readDataModel().records.flatMap((r) => r.schema ? [[r.id, r.schema.replace(/^.*\//, "")] as const] : []));

type Node = { readonly [k: string]: unknown };
const pointed = (s: Node, file: string): readonly [Node, string] => {
  if (typeof s["$ref"] !== "string") return [s, file];
  const [name, inside] = s["$ref"].split("#") as [string, string | undefined];
  const home = name || file;
  let at = registry.get(home) as unknown as Node;
  for (const k of (inside ?? "").split("/").filter(Boolean)) at = at[k] as Node;
  return pointed(at, home);
};
const words = ["test-only", "2026-01", "2026-Q1", "2026", "USD", "US", "a1", "A1", "ABCDEF", "00", "1.0.0", "test-only/a1", "test@example.com", "2026-01-31", "0000.00", "847130", "TESTONLY000000000000", "https://example.com"];

/** A value the schema accepts: its required parts, and the parts on the way to the field wanted. */
const make = (given: Node, home: string, want: readonly string[]): Json => {
  const [s, file] = pointed(given, home);
  if (s["const"] !== undefined) return s["const"] as Json;
  if (Array.isArray(s["enum"])) return (s["enum"] as Json[]).find((x) => x !== null) ?? null;
  const either = (s["oneOf"] ?? s["anyOf"]) as Node[] | undefined;
  if (either && s["type"] === undefined) return make(either.find((x) => x["type"] !== "null") ?? {}, file, want);
  const type = Array.isArray(s["type"]) ? (s["type"] as string[]).find((t) => t !== "null") : s["type"];
  if (type === "object" || s["properties"]) {
    const props = (s["properties"] ?? {}) as Record<string, Node>;
    const names = new Set([...((s["required"] ?? []) as string[]), ...(want[0] !== undefined && props[want[0]] ? [want[0]] : [])]);
    return Object.fromEntries([...names].map((k) => [k, make(props[k] ?? {}, file, k === want[0] ? want.slice(1) : [])]));
  }
  if (type === "array") {
    const n = Math.max(1, Number(s["minItems"] ?? 1));
    return Array.from({ length: n }, () => make((s["items"] ?? {}) as Node, file, want));
  }
  if (type === "number" || type === "integer") return Number(s["minimum"] ?? (s["exclusiveMinimum"] !== undefined ? Number(s["exclusiveMinimum"]) + 1 : 1));
  if (type === "boolean") return true;
  if (s["format"] === "date") return "2026-01-31";
  if (s["format"] === "date-time") return "2026-01-31T09:00:00.000Z";
  const pattern = typeof s["pattern"] === "string" ? new RegExp(s["pattern"], "u") : undefined;
  return words.find((w) => (!pattern || pattern.test(w)) && w.length >= Number(s["minLength"] ?? 0)) ?? `no word fits ${String(s["pattern"])}`;
};

/** A record that carries the field, with whatever else the schema then asks for beside it. */
const recordWith = (type: string, path: readonly string[]): { readonly value: Record<string, Json>; readonly wrong: readonly string[] } => {
  const file = fileOf.get(type) as string, schema = registry.get(file) as Schema;
  const node = schema as unknown as Node;
  const value = make(node, file, path) as Record<string, Json>;
  if (asksForVenture(schema)) value["venture"] = "magnanimity";
  let wrong = validator.validate(value as Json, schema, file);
  for (let round = 0; wrong.length && round < 5; round++) {
    for (const w of wrong) {
      const lacks = /'?([\w-]+)'? is (?:a required property|a dependency of)/.exec(w.message)?.[1];
      const prop = lacks === undefined ? undefined : (node["properties"] as Record<string, Node>)[lacks];
      if (lacks !== undefined && prop !== undefined && !w.path.includes("/")) value[lacks] = make(prop, file, []);
    }
    wrong = validator.validate(value as Json, schema, file);
  }
  return { value, wrong: wrong.map((w) => `${w.path}: ${w.message}`) };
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

/** The field as the record type's own table gives it back, from its column or from what the row keeps whole. */
const keptAndRead = Effect.fn("keptAndRead")(function* (type: string, path: readonly string[], n: number, value: Record<string, Json>) {
  const r = yield* Records, sql = yield* SqlClient.SqlClient;
  const s = yield* r.connect(KEY), id = `t${n}`;
  yield* r.change(s, { type, id, base: 0, value: value["id"] === undefined ? value : { ...value, id }, reads: [], task: "held-fields-test" });
  const table = tableFor(type, registry.get(fileOf.get(type) as string) as never, (f) => registry.get(f) as never);
  const [first = "", ...inside] = path;
  const column = table.columns.find((c) => c.field === first);
  const from = first === "id" ? "to_jsonb(id)" : column ? `to_jsonb(${column.name})` : `rest -> '${first}'`;
  const rows = yield* r.as(s, sql.unsafe<Row>(`select ${from} as it from ${table.name} where id = '${id}'`));
  return at(rows[0]?.["it"], inside);
});

const same = (a: unknown, b: unknown): boolean => isDeepStrictEqual(a, b)
  || (typeof b === "string" && typeof a === "string" && Date.parse(a) === Date.parse(b));

let held = 0;
const failed: string[] = [];
for (const [n, field] of fields.entries()) {
  const split = splitField(field);
  const steps = split ? parseFieldPath(split.path) : null;
  if (!split || !steps) { failed.push(`${field}: not a field path`); continue; }
  const path = split.path.replaceAll("[]", "").split(".");
  const { value, wrong } = recordWith(split.type, path);
  if (wrong.length) { failed.push(`${field}: no valid record made, ${wrong.join("; ")}`); continue; }
  const sent = split.path === "id" ? `t${n}` : at(value, path);
  const out = await app.runPromise(Effect.result(keptAndRead(split.type, path, n, value)));
  if (out._tag === "Failure") failed.push(`${field}: ${JSON.stringify(out.failure).slice(0, 300)}`);
  else if (sent === undefined || !same(out.success, sent)) failed.push(`${field}: sent ${JSON.stringify(sent)}, came back ${JSON.stringify(out.success)}`);
  else held += 1;
}
for (const f of failed) console.log(`FAIL  ${f}`);
console.log(`${failed.length ? "FAIL" : "pass"}  ${held} of the ${fields.length} fields Finance's documents rest on are kept and read back, over ${new Set(fields.map((f) => splitField(f)?.type)).size} record types`);
await app.dispose();
await pg.stop();
if (failed.length) process.exitCode = 1;
