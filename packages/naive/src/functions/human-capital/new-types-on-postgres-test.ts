// Each of Human Capital's 22 record types on a real Postgres. A record with every field its schema names is written
// through the door, and read back from the record and from the type's own table; a second version replaces the row; and a
// value the schema refuses leaves nothing behind. The records are test values, never a business's own.
//   node packages/naive/src/functions/human-capital/new-types-on-postgres-test.ts
import assert from "node:assert/strict";
import test, { after } from "node:test";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { readSchema } from "../../records/index.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive, type Session } from "../../store/postgres/records.ts";
import { tableFor } from "../../store/postgres/shape/table-from-schema.ts";
import { found, makeRecordTables, makeTables } from "../../store/postgres/tables.ts";
import { proposal, type Node } from "./new-types-for-tests.ts";

type Row = Readonly<Record<string, unknown>>;
const DB = `naive_people_types_${process.pid}`, OWNER = "naive_people_types_owner", BUSINESS = "test-shop", KEY = "test-key-founder";
const pg = await startPostgres();
const server = ManagedRuntime.make(PgClient.layer({ url: Redacted.make(pg.url("owner", "postgres")) }));
const admin = (q: string) => server.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe(q)));
await admin(`do $$ begin if not exists (select 1 from pg_roles where rolname = '${OWNER}') then create role ${OWNER}; end if; end $$`);
await admin(`create database ${DB} owner ${OWNER}`);
const owner = ManagedRuntime.make(Layer.merge(PgClient.layer({ url: Redacted.make(pg.url("owner", DB)), startupParameters: { role: OWNER } }), NodeFs));
await owner.runPromise(makeTables);
await owner.runPromise(makeRecordTables);
await owner.runPromise(found({ business: { id: BUSINESS, name: "Test shop" }, people: [{ id: "test-founder", name: "Test founder", role: "owner", key: KEY }], rights: { owner: { "*": ["read", "write", "approve"] } }, gated: [] }));
const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", DB)) }))));
after(async () => {
  await app.dispose(); await owner.dispose();
  await admin(`drop database ${DB} (force)`);
  await server.dispose(); await pg.stop();
});

/** Asks the records something through the door, as the test founder. */
const through = <A, E>(work: (r: typeof Records.Service, s: Session) => Effect.Effect<A, E, SqlClient.SqlClient>) => Effect.gen(function* () {
  const r = yield* Records;
  return yield* work(r, yield* r.connect(KEY));
});
const write = (type: string, id: string, base: number, value: Node) => through((r, s) => r.change(s, { type, id, base, value, reads: [], task: "a test" }));
const rowOf = (type: string, id: string) => app.runPromise(through((r, s) => r.as(s, Effect.flatMap(SqlClient.SqlClient, (sql) =>
  sql.unsafe<Row>(`select * from ${tableFor(type, readSchema(type) as never).name} where id = $1`, [id])))));

const WORDS = "Test words, with 'quotes' and Ри";
/** A value with every field a schema names. */
const filled = (s: Node): unknown => {
  if (Array.isArray(s["enum"])) return s["enum"][0];
  if (s["const"] !== undefined) return s["const"];
  if (s["type"] === "object") return Object.fromEntries(Object.entries((s["properties"] ?? {}) as Readonly<Record<string, Node>>).map(([k, v]) => [k, filled(v)]));
  if (s["type"] === "array") return [filled((s["items"] ?? { type: "string" }) as Node)];
  if (s["type"] === "boolean") return true;
  if (s["type"] === "integer" || s["type"] === "number") return s["minimum"] ?? 1;
  if (s["format"] === "date") return "2026-01-05";
  if (s["format"] === "date-time") return "2026-01-05T09:00:00Z";
  if (s["format"] === "uri") return "https://example.test/a";
  if (typeof s["pattern"] === "string") return ["test-id", "USD", "US", "09:00", "2026-01", "-05:00", "P30D", "11-1011.00", "7.1"].find((v) => new RegExp(s["pattern"] as string).test(v)) ?? assert.fail(`no test value matches ${s["pattern"]}`);
  return WORDS;
};

for (const { id: type } of proposal.types) test(`${type} is kept whole and fills its own table`, async () => {
  const schema = readSchema(type) as Node, table = tableFor(type, schema as never);
  const value = { ...(filled(schema) as Node), id: "test-one", venture: BUSINESS };
  await app.runPromise(write(type, "test-one", 0, value));
  const [kept] = await app.runPromise(through((r, s) => r.list(s, type)));
  assert.deepEqual(kept?.value, value, "the record comes back as written");

  const [row, ...more] = await rowOf(type, "test-one");
  assert.ok(row && more.length === 0, "one row for one record");
  const plain = table.columns.filter((c) => ["string", "number", "boolean"].includes(typeof value[c.field as keyof typeof value]));
  assert.ok(plain.length > 0, "the type has columns of its own");
  for (const c of plain) assert.ok(row[c.name] !== null && row[c.name] !== undefined, `${c.name} is filled`);

  const words = plain.find((c) => value[c.field as keyof typeof value] === WORDS) ?? assert.fail("the type has a field for words");
  await app.runPromise(write(type, "test-one", 1, { ...value, [words.field]: "Second words" }));
  const again = await rowOf(type, "test-one");
  assert.deepEqual([again.length, Number(again[0]?.["n"]), again[0]?.[words.name]], [1, 2, "Second words"], "a second version replaces the row");

  const refused = await app.runPromise(Effect.exit(write(type, "test-bad", 0, { ...value, id: "test-bad", not_a_field: true })));
  assert.equal(refused._tag, "Failure", "a record the schema refuses is refused");
  assert.equal((await rowOf(type, "test-bad")).length, 0, "and leaves no row");
});
