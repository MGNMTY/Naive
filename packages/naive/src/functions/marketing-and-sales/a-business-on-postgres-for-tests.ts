// The business of one test kept on a real Postgres, for run-one-activity-for-tests.ts: the same activities and the same
// comparison as in a folder. Nothing here stands in for the database: a person of the business puts the records in and
// answers what waits, through the same calls the product makes (../../store/postgres/records.ts), and what is there is read
// back from the tables as that person. The runs are remembered by the engine the product keeps in the same database.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { threadId } from "node:worker_threads";
import { PgClient } from "@effect/sql-pg";
import { ConfigProvider, Effect, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { placeOf } from "../../engine/program/acts.ts";
import { postgresKeeper } from "../../engine/program/postgres-keeper.ts";
import { handleAt, onlyIdOf } from "../../engine/program/records.ts";
import { readDataModel } from "../../records/index.ts";
import { engine, JobsDatabase, makeJobTables } from "../../store/postgres/jobs.ts";
import type { TestServer } from "../../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive, type Value } from "../../store/postgres/records.ts";
import { found, makeRecordTables, makeTables } from "../../store/postgres/tables.ts";
import { asKept, fileOf, type Home, NoSuchBusiness, VENTURE } from "./run-one-activity-for-tests.ts";

const KEY = "test-key-founder", FOUNDER = "test-founder";
/** The record types whose every change by an agent waits for a person here, because the folder's own gate holds the changes these activities make to them. */
const GATED = ["campaign", "channel", "sales-order"];
let types: ReadonlySet<string> | null = null;
/** The names of the record types, read once. */
const readTypes = (): ReadonlySet<string> => types ??= new Set(readDataModel().records.map((r) => r.id));
const on = <A>(server: TestServer, database: string, statement: string): Promise<readonly A[]> => server.sql(database, Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe<A & object>(statement)));

/** The database every test business is copied from: all of the product's tables, and one business with its founder. */
export const templateOn = async (server: TestServer): Promise<string> => {
  const name = await server.database();
  await server.sql(name, makeTables.pipe(Effect.andThen(makeRecordTables), Effect.andThen(found({
    business: { id: VENTURE.id, name: VENTURE.name }, people: [{ id: FOUNDER, name: "Test Founder", role: "founder", key: KEY }],
    rights: { founder: { "*": ["read", "write", "approve"] } }, gated: GATED,
  })), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(server.url("owner", name))));
  return name;
};

/** Empties every table that holds something, but for the business, its people and their rights, and the engine's own count of its versions. */
const EMPTY = `do $$ declare filled text; begin
  select string_agg(format('%I.%I', n.nspname, c.relname), ', ') into filled from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname in ('public', 'jobs') and c.relkind = 'r' and c.relname not in ('business', 'person', 'member', 'role_right', 'gated', 'access', 'seal') and c.relname not like '%migrations' and pg_relation_size(c.oid) > 0;
  if filled is not null then execute 'truncate ' || filled || ' cascade'; end if;
end $$`;

/**
 * A business in a database of its own, copied from the template. `open` gives it to one test at a time, and it is empty
 * again after each: signing in again for each of the 876 runs costs more than the runs do.
 */
export const onPostgres = async (server: TestServer, template: string): Promise<{ readonly open: () => Promise<Home>; readonly drop: () => Promise<void> }> => {
  const name = `${template}_${threadId}_${process.hrtime.bigint()}`, dir = mkdtempSync(join(tmpdir(), "naive-no-business-here-"));
  await on(server, "postgres", `create database ${name} template ${template}`);
  const rt = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(server.url("naive_app", name)), maxConnections: 6 }))));
  const { records, sql, founder } = await rt.runPromise(Effect.gen(function* () { const records = yield* Records; return { records, sql: yield* SqlClient.SqlClient, founder: yield* records.connect(KEY) }; }));
  const jobs = engine().pipe(Layer.provide(JobsDatabase), Layer.provide(ConfigProvider.layer(ConfigProvider.fromUnknown({ NAIVE_JOBS_URL: server.url("naive_jobs", name) }))), Layer.orDie);
  const recOf = (type: string, id: string, value: Value): readonly [string, Value] => {
    if (!readTypes().has(type)) throw new Error(`the database holds a ${type}, which is no record type`);
    return [fileOf({ record: handleAt(type), id }), value];
  };
  const home: Home = {
    dir, keeper: () => postgresKeeper(records, sql, founder, jobs), engine: jobs,
    // A person saves what they changed and nothing else, so a record that stands as it was gets no new version.
    put: (all) => rt.runPromise(Effect.forEach(all, Effect.fnUntraced(function* (r) {
      const type = r.record.id, id = onlyIdOf(placeOf(r.record)) ?? r.id, value = asKept(r.value), was = (yield* records.history(founder, type, id)).at(-1);
      if (was && JSON.stringify(was.value) === JSON.stringify(value)) return;
      yield* records.change(founder, { type, id, base: was?.n ?? 0, value, reads: [] });
    }), { discard: true }).pipe(Effect.catchTag("SchemaInvalid", (e) => Effect.sync(() => { throw new NoSuchBusiness(e.message); })))),
    accept: () => rt.runPromise(Effect.gen(function* () {
      const held = yield* records.waiting(founder);
      for (const d of held) yield* records.decide(founder, d.draft, true, undefined, undefined, d.rev);
      return held.length > 0;
    })),
    look: () => rt.runPromise(Effect.gen(function* () {
      const types = yield* records.as(founder, sql<{ type: string }>`select distinct type from version`), held = yield* records.waiting(founder);
      const live = (yield* Effect.forEach(types, ({ type }) => records.list(founder, type))).flat(), called = yield* records.called(founder);
      return { files: new Map<string, Value>([["venture.json", { ...VENTURE, name: called }], ...[...live, ...held].map((k) => recOf(k.type, k.id, k.value))]), held: held.length > 0 };
    })),
    close: async () => { await on(server, name, EMPTY); },
  };
  return { open: () => Promise.resolve(home), drop: async () => { await rt.dispose(); rmSync(dir, { recursive: true, force: true }); await on(server, "postgres", `drop database ${name} with (force)`); } };
};
