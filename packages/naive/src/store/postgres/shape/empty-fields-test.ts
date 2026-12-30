// A field a record must have, and may leave empty, is kept empty: its schema says "required" and allows null, as a business
// with no parent has. A record that leaves such a field out altogether is still refused, by its schema at the door and by
// its table for whoever goes round the door.
//   node packages/naive/src/store/postgres/shape/empty-fields-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../../core/effect/fs.ts";
import { readDataModel } from "../../../records/index.ts";
import { startPostgres } from "../postgres-for-tests.ts";
import { Records, RecordsLive } from "../records.ts";
import { found, makeRecordTables, makeTables } from "../tables.ts";
import { shapeOfRecords } from "./all-tables.ts";

const pg = await startPostgres(), db = await pg.database();
await pg.sql(db, makeTables.pipe(Effect.andThen(makeRecordTables), Effect.andThen(found({
  business: { id: "test-business", name: "Test business" }, people: [{ id: "test-founder", name: "Test founder", role: "founder", key: "key-founder" }],
  rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
})), Effect.provide(NodeFs)));
const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) }))));
after(async () => { await app.dispose(); await pg.stop(); });

type Value = Record<string, unknown>;
/** What went wrong, in the database's own words where it was the database. */
const why = (e: unknown): string => { const { message, cause, reason } = e as { readonly message?: string; readonly cause?: unknown; readonly reason?: { readonly cause?: unknown } }; const under = reason?.cause ?? cause; return under ? why(under) : String(message); };
const door = (type: string, value: Value) => app.runPromise(Effect.gen(function* () {
  const r = yield* Records, who = yield* r.connect("key-founder");
  yield* r.change(who, { type, id: String(value["id"]), base: 0, value: value as never, reads: [] });
}).pipe(Effect.as("kept"), Effect.catch((e) => Effect.succeed(why(e)))));
const round = (type: string, value: Value) => app.runPromise(Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  yield* sql.withTransaction(Effect.gen(function* () {
    yield* sql`select * from sign_in(${"key-founder"}, ${null})`;
    yield* sql`select change(${type}, ${String(value["id"])}, 0, ${JSON.stringify(value)}::text::json, null, null)`;
  }));
}).pipe(Effect.as("kept"), Effect.catch((e) => Effect.succeed(why(e)))));
const row = async (table: string, id: string) => (await app.runPromise(Effect.gen(function* () {
  const r = yield* Records, sql = yield* SqlClient.SqlClient, who = yield* r.connect("key-founder");
  return yield* r.as(who, sql.unsafe<Value>(`select * from ${table} where id = '${id}'`));
})))[0];

const VENTURE = { id: "test-business", name: "Test business", parent: null, phase: "discovery", owner: "self", status: "active", layers: { purpose: false, knowledge: false, operations: false, evidence: false } };

test("a business with no parent is kept, and its row says nothing there", async () => {
  assert.equal(await door("venture", VENTURE), "kept");
  assert.equal((await row("venture", "test-business"))?.["parent"], null);
});

test("a business that does not say whether it has a parent is refused at the door and by the table", async () => {
  const { parent: _parent, ...rest } = { ...VENTURE, id: "test-business" };
  assert.match(await door("venture", rest), /parent/);
  assert.match(await round("venture", { ...rest, id: "test-other" }), /parent/);
});

test("a field that may not be empty is still refused when it is, by the table too", async () => {
  assert.match(await door("venture", { ...VENTURE, name: null }), /name/);
  assert.match(await round("venture", { ...VENTURE, id: "test-third", name: null }), /name/);
});

type Schema = { readonly properties?: Readonly<Record<string, { readonly type?: string | readonly string[]; readonly enum?: readonly unknown[] }>>; readonly required?: readonly string[] };
const mayBeEmpty = (type: string): readonly string[] => { const at = readDataModel().records.find((r) => r.id === type)?.schema; if (!at) return []; const s = JSON.parse(readFileSync(new URL(`../../../../../../${at}`, import.meta.url), "utf8")) as Schema; return (s.required ?? []).filter((f) => { const p = s.properties?.[f]; return p !== undefined && ((Array.isArray(p.type) && p.type.includes("null")) || p.enum?.includes(null) === true); }); };

test("every record type with a field that must be there and may be empty keeps it empty, and is refused without it", async () => {
  const found = shapeOfRecords().tables.flatMap((t) => mayBeEmpty(t.type).flatMap((f) => { const c = t.columns.find((x) => x.field === f); return c ? [{ t, c }] : []; }));
  assert.ok(found.length >= 3, "people, assets and businesses have one at least");
  // Everything else the table wants gets a value of its column's kind: the tables are asked here, and not the schemas.
  const filler = { text: "x", numeric: 1, boolean: true, timestamptz: "2026-12-01T09:00:00Z", date: "2026-12-01", "text[]": ["x"], jsonb: {} } as const;
  // A record with a lifecycle also has to begin in a state its lifecycle knows.
  const { moves } = JSON.parse(readFileSync(new URL("../person-moves.json", import.meta.url), "utf8")) as { readonly moves: readonly { readonly type: string; readonly list: string; readonly at: string; readonly rows: readonly string[] | null }[] };
  const begins = (type: string): Readonly<Record<string, string>> => Object.fromEntries(moves.flatMap((m) => { const to = m.rows?.find((r) => r.startsWith("absent>"))?.slice("absent>".length); return m.type === type && m.list === "" && to ? [[m.at, to]] : []; }));
  for (const [n, { t, c }] of found.entries()) {
    // A list of people names a founder, or it is refused for that.
    const own: Value = t.type === "people" ? { people: [{ role: "founder" }] } : {};
    const full: Value = { ...Object.fromEntries(t.columns.filter((x) => x.required).map((x) => [x.field, filler[x.type]])), ...begins(t.type), ...own };
    assert.equal(await round(t.type, { ...full, id: `test-empty-${n}`, [c.field]: null }), "kept", `${t.type}.${c.field}`);
    const { [c.field]: _out, ...without } = full as Readonly<Record<string, unknown>>;
    assert.match(await round(t.type, { ...without, id: `test-without-${n}` }), new RegExp(c.field), `${t.type} without ${c.field}`);
  }
});
