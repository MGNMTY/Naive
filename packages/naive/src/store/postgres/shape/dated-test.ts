// A master record keeps the period each of its versions held, on a real Postgres.
//   node packages/naive/src/store/postgres/shape/dated-test.ts
//
// What the model says must be true of a dated master record is in
// docs/master/B7-ownership-and-master-records/models/dated-master-record/README.md. This runs it against the database:
// a later version closes the period the one before it held instead of overwriting it, two writes on one day leave one
// row, Postgres itself refuses an overlap, and the table can be made again from the history with its periods intact.
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../../core/effect/fs.ts";
import { readSchema } from "../../../records/index.ts";
import { Records, RecordsLive, type Session } from "../records.ts";
import { startPostgres } from "../postgres-for-tests.ts";
import { found, makeRecordTables, makeTables } from "../tables.ts";
import { isDated, refillFor } from "./all-tables.ts";
import { tableFor } from "./table-from-schema.ts";

type Row = Record<string, unknown>;
const DB = `naive_dated_${process.pid}`, OWNER = "naive_dated_owner", B = "magnanimity";
const pg = await startPostgres();
const server = ManagedRuntime.make(PgClient.layer({ url: Redacted.make(pg.url("owner", "postgres")) }));
const admin = (q: string) => server.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe(q)));
await admin(`do $$ begin if not exists (select 1 from pg_roles where rolname = '${OWNER}') then create role ${OWNER}; end if; end $$`);
await admin(`create database ${DB} owner ${OWNER}`);
const owner = ManagedRuntime.make(Layer.merge(PgClient.layer({ url: Redacted.make(pg.url("owner", DB)), startupParameters: { role: OWNER } }), NodeFs));
const asOwner = (q: string) => owner.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe<Row>(q)));
/** `version` is forced, so touching the history marks itself as the engine, as the write path does. */
const history = (q: string) => owner.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) =>
  sql.withTransaction(Effect.flatMap(sql.unsafe("select set_config('naive.engine', 'yes', true)"), () => sql.unsafe<Row>(q)))));
await owner.runPromise(makeTables);
await owner.runPromise(makeRecordTables);
await owner.runPromise(found({ business: { id: B, name: "Magnanimity" }, people: [{ id: `${B}-ada`, name: "Test founder", role: "owner", key: "test-key-ada" }], rights: { owner: { "*": ["read", "write", "approve"] } }, gated: [] }));

// A competitor is master data, so its table keeps a period per version. A request is an event, so its table has none.
const table = tableFor("competitor", readSchema("competitor") as never);

const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", DB)) }))));
const write = (id: string, base: number, value: Record<string, unknown>) => app.runPromise(Effect.gen(function* () {
  const r = yield* Records;
  const s = yield* r.connect("test-key-ada");
  return yield* r.change(s, { type: "competitor", id, base, value: value as never, reads: [], task: "t" });
}).pipe(Effect.orDie));
const ask = <A, E>(work: (r: typeof Records.Service, s: Session) => Effect.Effect<A, E>) => app.runPromise(Effect.gen(function* () {
  const r = yield* Records;
  const s = yield* r.connect("test-key-ada");
  return yield* work(r, s);
}).pipe(Effect.orDie));

const rival = (name: string, more: Record<string, unknown> = {}) =>
  ({ id: "rival", name, kind: "competitor", basis: "public-source", offering: "Test offering", does: ["one thing"], ...more });

/** Moves a version back in time, the only way a test can have more than one day, then rebuilds the periods. */
const onDay = async (id: string, n: number, daysAgo: number) => {
  await history(`update version set at = now() - interval '${daysAgo} days' where type = 'competitor' and id = '${id}' and n = ${n}`);
};
/** The refill reads the history, which is forced, so all of it runs as one transaction with the engine's mark. */
const refill = () => owner.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) =>
  sql.withTransaction(Effect.forEach(refillFor(table), (q) => sql.unsafe<Row>(q), { discard: true }))));
const periods = (id: string) => asOwner(`select name, lower(during)::text as starts, upper(during)::text as ends, n from ${table.name} where id = '${id}' order by lower(during)`);

const cases: readonly (readonly [string, () => Promise<boolean>, string])[] = [
  ["a master record's table keeps a period, an event's does not", async () => {
    const cols = await asOwner(`select column_name from information_schema.columns where table_name = '${table.name}' and column_name = 'during'`);
    const event = await asOwner("select column_name from information_schema.columns where table_name = 'request' and column_name = 'during'");
    return isDated("competitor") && !isDated("request") && cols.length === 1 && event.length === 0;
  }, "the class decides it: master is dated, an event is not"],

  ["the first version holds from today, with no end", async () => {
    await write("a", 0, rival("First name"));
    const rows = await periods("a");
    const today = new Date().toISOString().slice(0, 10);
    return rows.length === 1 && rows[0]?.starts === today && rows[0]?.ends === null;
  }, "one row, open ended, starting today"],

  ["a later version closes the period the one before it held, and does not overwrite it", async () => {
    await onDay("a", 1, 3);
    await refill();
    await write("a", 1, rival("Second name"));
    const rows = await periods("a");
    const today = new Date().toISOString().slice(0, 10);
    return rows.length === 2
      && rows[0]?.name === "First name" && rows[0]?.ends === today
      && rows[1]?.name === "Second name" && rows[1]?.starts === today && rows[1]?.ends === null;
  }, "the old version keeps the days it held and the new one starts today"],

  ["what the record said before is still readable at the date it said it", async () => {
    const rows = await asOwner(`select name from ${table.name} where id = 'a' and during @> (current_date - 1)`);
    return rows.length === 1 && rows[0]?.name === "First name";
  }, "an as-of read of yesterday finds the version that held yesterday"],

  ["two writes on one day leave one row for that day, the later one", async () => {
    await write("a", 2, rival("Third name"));
    const rows = await periods("a");
    return rows.length === 2 && rows[1]?.name === "Third name" && rows[1]?.ends === null && rows[0]?.name === "First name";
  }, "a period is a day, so the day's last value is the day's value, and no earlier day moves"],

  ["the history keeps every version, including the two written on one day", async () => {
    const rows = await history("select n, value ->> 'name' as name from version where type = 'competitor' and id = 'a' order by n");
    return rows.length === 3 && rows[2]?.name === "Third name" && rows[1]?.name === "Second name";
  }, "the table collapses a day, the history never does"],

  ["the database itself refuses two versions holding on one day", async () => {
    const said = await asOwner(`insert into ${table.name} (business, id, n, during, name, kind, basis, offering) values ('${B}', 'a', 99, daterange(current_date, null), 'Overlapping', 'competitor', 'guess', 'x')`)
      .then(() => "went in").catch((e: unknown) => {
        // The reason is Postgres's own, under Effect's wrapper.
        const chain = (x: unknown): string => x === null || typeof x !== "object" ? "" : `${String((x as { message?: string }).message ?? "")} ${String((x as { code?: string }).code ?? "")} ${chain((x as { cause?: unknown }).cause)}`;
        return chain(e);
      });
    const rows = await periods("a");
    return said !== "went in" && /23P01|23505|overlap|exclu|duplicate/i.test(said) && rows.length === 2;
  }, "primary key (business, id, during without overlaps) is the invariant, not our code"],

  ["a question about the record now reads the period that covers today", async () => {
    const now = await ask((r, s) => r.only(s, "competitor", { name: "Third name" }));
    const old = await ask((r, s) => r.only(s, "competitor", { name: "First name" }));
    return now.length === 1 && now[0]?.id === "a" && old.length === 0;
  }, "the version that held three days ago is not the record now"],

  ["counting by a column counts each record once, not once per version", async () => {
    const counts = await ask((r, s) => r.tally(s, "competitor", "kind"));
    const here = counts.find((c) => c.is === "competitor");
    return here?.n === 1;
  }, "a record with three versions is one competitor"],

  ["every period can be made again from the history alone", async () => {
    const before = await periods("a");
    await asOwner(`delete from ${table.name}`);
    await refill();
    const after = await periods("a");
    return JSON.stringify(before.map((r) => [r["name"], r["starts"], r["ends"]])) === JSON.stringify(after.map((r) => [r["name"], r["starts"], r["ends"]]));
  }, "the table is only ever a copy, periods and all"],

  ["a record written and then taken back leaves its last period closed, not open", async () => {
    await write("b", 0, rival("Short lived"));
    await onDay("b", 1, 2);
    await refill();
    const rows = await periods("b");
    return rows.length === 1 && rows[0]?.ends === null;
  }, "one version alone still holds from its day with no end"],
];

let held = 0;
for (const [says, run, why] of cases) {
  try { const ok = await run(); if (ok) { held += 1; console.log(`pass  ${says}`); } else console.log(`FAIL  ${says}\n      ${why}`); }
  catch (e) { console.log(`FAIL  ${says}\n      ${(e as Error).message}`); }
}
console.log(`${held} of ${cases.length} hold`);
await app.dispose(); await owner.dispose();
await admin(`drop database ${DB} (force)`).catch(() => undefined);
await server.dispose(); await pg.stop();
if (held !== cases.length) process.exitCode = 1;
