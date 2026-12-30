// What changed beneath a record: `shaken` names each record under it, however far down, that has a newer version than the one
// read, with the fewest steps to it. It asks each record once, so records that rest on each other in a circle cost no more
// than others. It is held to a plain walk that follows every way, on made-up records where many rest on each other, for a
// person who sees every type and for one who sees some.
//   node packages/naive/src/store/postgres/changed-beneath-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { PgClient } from "@effect/sql-pg";
import { Effect, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { startPostgres } from "./postgres-for-tests.ts";
import { found, makeTables } from "./tables.ts";

type Row = { readonly type: string; readonly id: string; readonly was: number; readonly is_now: number; readonly steps: number };
type Record_ = readonly [type: string, id: string];

const pg = await startPostgres(), db = await pg.database(), BUSINESS = "test-business";
await pg.sql(db, makeTables.pipe(Effect.andThen(found({
  business: { id: BUSINESS, name: "Test business" },
  people: [{ id: "test-founder", name: "Test founder", role: "founder", key: "key-founder" }, { id: "test-helper", name: "Test helper", role: "helper", key: "key-helper" }],
  rights: { founder: { "*": ["read", "write", "approve"] }, helper: { a: ["read"], b: ["read"] } }, gated: [],
})), Effect.provide(NodeFs)));
await pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe(`
  create function every_way(kind text, rid text) returns table (type text, id text, was int, is_now int, steps int) language sql stable set search_path = public, pg_temp as $$
    with recursive walk as (
      select r.on_type, r.on_id, r.on_n, 1 as steps from rests_on r where r.business = here() and r.type = kind and r.id = rid and r.n = newest(kind, rid)
      union select r.on_type, r.on_id, r.on_n, w.steps + 1 from walk w join rests_on r on r.business = here() and r.type = w.on_type and r.id = w.on_id and r.n = newest(w.on_type, w.on_id) where w.steps < 50
    )
    select w.on_type, w.on_id, w.on_n, newest(w.on_type, w.on_id), min(w.steps) from walk w where newest(w.on_type, w.on_id) > w.on_n group by 1, 2, 3, 4 $$`)));
await pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (sql) => sql`grant execute on function every_way(text, text) to naive_app`));
const app = ManagedRuntime.make(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)), maxConnections: 1 }));
after(async () => { await app.dispose(); pg.stop(); });

/** What the person who holds `key` is told changed beneath a record, in one order. */
const told = (key: string, way: "shaken" | "every_way", [type, id]: Record_): Promise<readonly Row[]> => app.runPromise(Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  return yield* sql.withTransaction(Effect.gen(function* () {
    yield* sql`select * from sign_in(${key}, ${null})`;
    return yield* sql<Row>`select * from ${sql.literal(way)}(${type}, ${id}) order by steps, type, id, was`;
  }));
}));
/** Puts the records there as they are, past the doors: this is about reading them. */
const put = (versions: readonly (readonly [...Record_, n: number])[], reads: readonly (readonly [...Record_, n: number, ...Record_, on_n: number])[]): Promise<void> => pg.sql(db, Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  yield* sql.withTransaction(Effect.gen(function* () {
    yield* sql`set local session_replication_role = replica`;
    yield* sql`delete from rests_on`;
    yield* sql`delete from version`;
    yield* Effect.forEach(versions, ([type, id, n]) => sql`insert into version (business, type, id, n, value, person, approved) values (${BUSINESS}, ${type}, ${id}, ${n}, '{}', 'test-founder', true)`);
    yield* Effect.forEach(reads, ([type, id, n, onType, onId, onN]) => sql`insert into rests_on values (${BUSINESS}, ${type}, ${id}, ${n}, ${onType}, ${onId}, ${onN}) on conflict do nothing`);
  }));
}));

test("a change far down is told with the fewest steps to it, and a record that did not change is not", async () => {
  await put([["a", "1", 1], ["a", "2", 1], ["b", "3", 1], ["b", "3", 2], ["b", "4", 1]], [["a", "1", 1, "a", "2", 1], ["a", "1", 1, "b", "4", 1], ["a", "2", 1, "b", "3", 1]]);
  assert.deepEqual(await told("key-founder", "shaken", ["a", "1"]), [{ type: "b", id: "3", was: 1, is_now: 2, steps: 2 }]);
  assert.deepEqual(await told("key-founder", "shaken", ["b", "4"]), []);
});

test("two records that rest on each other: a change to one is told to both", async () => {
  await put([["a", "1", 1], ["a", "1", 2], ["a", "2", 1]], [["a", "1", 2, "a", "2", 1], ["a", "2", 1, "a", "1", 1]]);
  assert.deepEqual(await told("key-founder", "shaken", ["a", "1"]), [{ type: "a", id: "1", was: 1, is_now: 2, steps: 2 }]);
  assert.deepEqual(await told("key-founder", "shaken", ["a", "2"]), [{ type: "a", id: "1", was: 1, is_now: 2, steps: 1 }]);
});

test("a chain is followed for fifty steps", async () => {
  const chain = Array.from({ length: 53 }, (_, i): Record_ => ["a", String(i)]);
  await put(chain.flatMap(([t, id]) => [[t, id, 1], [t, id, 2]] as const), chain.slice(1).map(([t, id], i) => ["a", String(i), 2, t, id, 1] as const));
  const seen = await told("key-founder", "shaken", ["a", "0"]);
  assert.deepEqual(seen, await told("key-founder", "every_way", ["a", "0"]));
  assert.equal(seen.length, 50);
});

test("on made-up records with many circles it says what the walk along every way says, for each person", async () => {
  let seed = 7;
  const upTo = (n: number): number => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
  let told_ = 0, circles = 0;
  for (let round = 0; round < 30; round++) {
    const all = Array.from({ length: 4 + upTo(6) }, (_, i) => ({ at: ["a", "b", "c"][upTo(3)]!, id: String(i), n: 1 + upTo(3) }));
    const versions = all.flatMap((r) => Array.from({ length: r.n }, (_, i) => [r.at, r.id, i + 1] as const));
    const reads = versions.flatMap(([type, id, n]) => Array.from({ length: upTo(4) }, () => { const on = all[upTo(all.length)]!; return [type, id, n, on.at, on.id, 1 + upTo(on.n)] as const; }));
    await put(versions, reads);
    for (const key of ["key-founder", "key-helper"]) for (const r of all) {
      const now = await told(key, "shaken", [r.at, r.id]);
      assert.deepEqual(now, await told(key, "every_way", [r.at, r.id]), `round ${round}, ${key}, ${r.at}/${r.id}: ${JSON.stringify(reads)}`);
      told_ += now.length;
      if (now.some((x) => x.type === r.at && x.id === r.id)) circles++;
    }
  }
  assert.ok(told_ > 200 && circles > 20, `the records were too plain to show anything: ${told_} told, ${circles} in a circle`);
});
