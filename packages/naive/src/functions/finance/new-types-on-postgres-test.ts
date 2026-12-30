// The 11 record types Finance's documents need, each kept by a business on a real Postgres: the door takes a record with
// every field its schema names, reads it back whole, and its own table has a row for it. The values are made up from the
// schema, so a field somebody adds later is tried too.
//   node packages/naive/src/functions/finance/new-types-on-postgres-test.ts
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { registryOf } from "../../records/validate.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive } from "../../store/postgres/records.ts";
import { found, makeRecordTables, makeTables } from "../../store/postgres/tables.ts";
import { type Node, proposal } from "./new-types-for-tests.ts";

const KEY = "key-founder", BUSINESS = "test-business", registry = registryOf();
const pg = await startPostgres(), db = await pg.database();
await pg.sql(db, makeTables.pipe(Effect.andThen(makeRecordTables), Effect.andThen(found({
  business: { id: BUSINESS, name: "Test business" }, people: [{ id: "test-founder", name: "Test founder", role: "founder", key: KEY }],
  rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
})), Effect.provide(NodeFs)));
const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) }))));
after(async () => { await app.dispose(); pg.stop(); });

type Json = string | number | boolean | null | readonly Json[] | { readonly [k: string]: Json };
const isNode = (x: unknown): x is Node => typeof x === "object" && x !== null && !Array.isArray(x);
const nodeIn = (x: unknown, k: string): Node => { const v = isNode(x) ? x[k] : undefined; return isNode(v) ? v : {}; };
/** Words for a field whose schema says what they look like: the first one that fits is taken. */
const WORDS = ["test-1", "USD", "US", "2026", "1234", "03-31", "123456", "TEST5678901234567890"];
/** A made up value a schema takes, with every field it names. */
const madeUp = (s: Node, file: Node): Json => {
  const ref = s["$ref"];
  if (typeof ref === "string") {
    const [name, inside] = ref.split("#"), whole = name ? registry.get(name) : file, home = isNode(whole) ? whole : {};
    return madeUp((inside ?? "").split("/").filter(Boolean).reduce<Node>((at, k) => nodeIn(at, k), home), home);
  }
  if (s["const"] !== undefined) return s["const"] as Json;
  if (Array.isArray(s["enum"])) return (s["enum"] as readonly Json[])[0] ?? null;
  const type = Array.isArray(s["type"]) ? (s["type"] as readonly unknown[]).find((t) => t !== "null") : s["type"];
  if (type === "number" || type === "integer") return Number(s["minimum"] ?? 1);
  if (type === "boolean") return true;
  if (type === "array") return [madeUp(nodeIn(s, "items"), file)];
  if (type === "object" || s["properties"]) return Object.fromEntries(Object.keys(nodeIn(s, "properties")).slice(0, Number(s["maxProperties"] ?? Infinity)).map((k) => [k, madeUp(nodeIn(nodeIn(s, "properties"), k), file)]));
  return s["format"] === "date" ? "2026-03-02" : s["format"] === "date-time" ? "2026-03-02T09:00:00Z" : WORDS.find((w) => new RegExp(String(s["pattern"] ?? "")).test(w)) ?? "no word fits";
};

for (const { id: type } of proposal.types) test(`a business keeps the record type ${type} with every field, and its table has a row for it`, async () => {
  const schema = registry.get(`${type}.schema.json`);
  assert.ok(isNode(schema), "the type has a schema");
  const made = madeUp(schema, schema), id = `test-${type}`;
  assert.ok(isNode(made));
  const value = { ...made, $schema: undefined, id, ...("venture" in made ? { venture: BUSINESS } : {}) };
  const { kept, rows } = await app.runPromise(Effect.gen(function* () {
    const r = yield* Records, sql = yield* SqlClient.SqlClient, who = yield* r.connect(KEY);
    yield* r.change(who, { type, id, base: 0, value: JSON.parse(JSON.stringify(value)), reads: [] });
    const all = yield* r.list(who, type);
    return { kept: all.find((k) => k.id === id)?.value, rows: yield* r.as(who, sql.unsafe(`select id from ${type.replaceAll("-", "_")} where id = '${id}'`)) };
  }));
  const { venture: _named, ...back } = { venture: null, ...kept }, { venture: _asked, ...sent } = { venture: null, ...JSON.parse(JSON.stringify(value)) as Node };
  assert.deepEqual(back, sent);
  assert.equal(rows.length, 1);
});
