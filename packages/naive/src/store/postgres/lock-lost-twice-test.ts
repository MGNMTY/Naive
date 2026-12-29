// The database cuts every connection and for a moment lets no new one in, so the connection the job engine opens in the
// place of its lost one fails as well. The engine holds its places in the jobs again within eight seconds, and it ends
// within eight seconds when it is told to end at that moment. A command that waits for it promises an answer in 15.
//   node packages/naive/src/store/postgres/lock-lost-twice-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { ConfigProvider, Effect, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { engine, JobsDatabase, makeJobTables } from "./jobs.ts";
import { startPostgres } from "./postgres-for-tests.ts";

const pg = await startPostgres();
after(() => pg.stop());

const wait = (ms: number): Promise<void> => new Promise((done) => { setTimeout(done, ms); });
const ask = <A extends object>(db: string, text: string) => pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe<A>(text)));

/** The run the engine works on. It holds two locks, one for its place in the run and one for its number as a copy, and counts as holding its places only with both. */
const RUN = "test-run", PLACES = 2;

/** An engine at work on a database of its own, that holds its places. */
const working = async () => {
  const db = await pg.database();
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  const held = async (): Promise<boolean> => (await ask<{ n: number }>("postgres", `select count(*)::int as n from pg_locks l join pg_database d on d.oid = l.database where d.datname = '${db}' and l.locktype = 'advisory'`))[0]!.n >= PLACES;
  const until = async (): Promise<void> => { while (!(await held())) await wait(50); };
  const copy = ManagedRuntime.make(engine(RUN).pipe(Layer.provide(JobsDatabase), Layer.provide(ConfigProvider.layer(ConfigProvider.fromUnknown({ NAIVE_JOBS_URL: pg.url("naive_jobs", db) })))));
  await copy.context();
  await until();
  return {
    copy, until,
    cut: async (ms: number): Promise<void> => {
      await ask("postgres", `alter database ${db} allow_connections false`);
      await ask("postgres", `select pg_terminate_backend(pid) from pg_stat_activity where datname = '${db}'`);
      await wait(ms);
      await ask("postgres", `alter database ${db} allow_connections true`);
    },
  };
};
const seconds = async (work: () => Promise<unknown>): Promise<number> => { const from = performance.now(); await work(); return (performance.now() - from) / 1000; };

test("an engine that goes on holds its places again", { timeout: 60_000 }, async (t) => {
  const { copy, cut, until } = await working();
  try {
    await cut(1500);
    const took = await seconds(until);
    t.diagnostic(`${took.toFixed(1)} s`);
    assert.ok(took <= 8, `it held no place for ${took.toFixed(1)} s`);
  } finally { await copy.dispose(); }
});

test("an engine that is told to end while the database lets nothing in ends", { timeout: 60_000 }, async (t) => {
  const { copy, cut } = await working();
  const open = cut(300), took = await seconds(async () => { await wait(100); await copy.dispose(); });
  await open;
  t.diagnostic(`${took.toFixed(1)} s`);
  assert.ok(took <= 8, `it took ${took.toFixed(1)} s to end`);
});
