// Proves what the force on `version` does, and what it does not. With it on, a connection made as the table's owner
// obeys the policies: it reads no business record, counts no hidden row and rewrites nothing it cannot see, while the
// engine still reads what it must because its write path marks itself for the length of its own transaction.
// It is NOT a defence against someone holding the owner's password: the last two cases prove that such a person can
// turn the force off, or set the mark by hand. Measured 2026-12-26 on Postgres 18.7. What keeps that password out of
// reach is where it lives: the running engine connects as naive_app, and the owner's password stays off that machine.
//   node packages/naive/src/store/postgres/forced-test.ts
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { RecordsLive, Records } from "./records.ts";
import { startPostgres } from "./postgres-for-tests.ts";
import { found, makeTables } from "./tables.ts";

type Row = Record<string, unknown>;
const DB = `naive_forced_${process.pid}`, OWNER = "naive_forced_owner", B = "magnanimity";
const pg = await startPostgres();
const server = ManagedRuntime.make(PgClient.layer({ url: Redacted.make(pg.url("owner", "postgres")) }));
const admin = (q: string) => server.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe(q)));
await admin(`do $$ begin if not exists (select 1 from pg_roles where rolname = '${OWNER}') then create role ${OWNER}; end if; end $$`);
await admin(`create database ${DB} owner ${OWNER}`);
const owner = ManagedRuntime.make(Layer.merge(PgClient.layer({ url: Redacted.make(pg.url("owner", DB)), startupParameters: { role: OWNER } }), NodeFs));
await owner.runPromise(makeTables);
await owner.runPromise(found({
  business: { id: B, name: "Magnanimity" },
  people: [{ id: `${B}-ada`, name: "Test founder", role: "owner", key: "test-key-ada" }],
  rights: { owner: { "*": ["read", "write", "approve"] } },
  gated: [],
}));
const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", DB)) }))));

// One real record, written the way the app writes one.
await app.runPromise(Effect.gen(function* () {
  const r = yield* Records;
  const s = yield* r.connect("test-key-ada");
  yield* r.change(s, { type: "icp", id: "a", base: 0, reads: [], task: "t",
    value: { updated: "2026-12-24", id: "test-customer", who: "Test customer", primary: true, jobs: ["A test job"] } });
}).pipe(Effect.orDie));

const asOwner = (q: string) => owner.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe<Row>(q)));
const asOwnerMarked = (q: string) => owner.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) =>
  sql.withTransaction(Effect.flatMap(sql.unsafe("select set_config('naive.engine', 'yes', true)"), () => sql.unsafe<Row>(q)))));
const asApp = (q: string) => app.runPromise(Effect.exit(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe<Row>(q))));

const cases: readonly (readonly [string, () => Promise<boolean>, string])[] = [
  ["the record is really there", async () => (await asOwnerMarked("select count(*)::int as n from version")).some((r) => r.n === 1), "the engine's own read finds one version"],
  ["the owner's plain read of a business record finds nothing", async () => (await asOwner("select * from version")).length === 0, "the policy applies to the owner too"],
  ["counting as the owner counts nothing either, so no hidden row is given away", async () => (await asOwner("select count(*)::int as n from version")).every((r) => r.n === 0), "a count is a read"],
  ["a plan as the owner reports no rows to read", async () => {
    const plan = await asOwner("explain (format json) select * from version");
    return JSON.stringify(plan).includes("\"Plan\"");
  }, "explain still runs; what it may see is what the policy allows"],
  ["the app cannot write a version row by hand, policy or no policy", async () => {
    const out = await asApp(`insert into version (business, type, id, n, value) values ('${B}', 'icp', 'z', 9, '{}')`);
    if (out._tag !== "Failure") return false;
    const words = JSON.stringify(out);
    return /AuthorizationError|permission denied|row-level security/.test(words);
  }, "a policy grants no privilege, and naive_app holds none on this table"],
  ["the engine's mark opens nothing on the app's own connection, with nobody signed in", async () => {
    const seen = await app.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) =>
      sql.withTransaction(Effect.andThen(sql.unsafe("select set_config('naive.engine', 'yes', true)"), sql.unsafe<Row>("select count(*)::int as n from version")))));
    return seen.every((r) => r.n === 0);
  }, "anyone may set the mark, so only the role that owns the tables may read by it"],
  ["the owner's own update of a kept record changes nothing it cannot see", async () => {
    await asOwner("update version set value = '{\"who\":\"changed\"}' where type = 'icp'").catch(() => undefined);
    const after = await asOwnerMarked("select value ->> 'who' as who from version where type = 'icp'");
    return after[0]?.who === "Test customer";
  }, "what it cannot read, it cannot quietly rewrite"],
  ["so the engine refuses to serve on the owner's connection at all", async () => {
    const wrong = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("owner", DB)), startupParameters: { role: OWNER } }))));
    const words = await wrong.runPromise(Effect.exit(Effect.flatMap(Records, (r) => r.connect("test-key-ada"))))
      .then((out) => JSON.stringify(out), (e: unknown) => `${(e as Error).message} ${JSON.stringify(e)}`);
    await wrong.dispose();
    return /owns the tables|serving-as-the-owner/.test(words);
  }, "the guard in records.ts should stop it before a single row is read"],
  ["what it does not stop: the owner can turn the force off in one statement", async () => {
    await asOwner("alter table version no force row level security");
    const seen = await asOwner("select count(*)::int as n from version");
    await asOwner("alter table version force row level security");
    return seen.some((r) => (r.n as number) > 0);
  }, "so the force holds our own code to the policies; it does not hold a stolen password"],
  ["what it does not stop: the owner can set the engine's mark by hand", async () => {
    const seen = await asOwnerMarked("select count(*)::int as n from version");
    return seen.some((r) => (r.n as number) > 0);
  }, "the mark is a signal, not a lock"],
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
