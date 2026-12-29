// What was erased leaves the database's files too, or the erasing says that it is not finished (./erased-files.ts).
// Postgres keeps an old row for as long as somebody might still read it. A write that is open in any database of the
// server counts, and so does a long read in the same one.
//   node packages/naive/src/store/postgres/erased-files-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { inspect } from "node:util";
import { PgClient } from "@effect/sql-pg";
import { Deferred, Effect, Exit, Fiber, Layer, ManagedRuntime, Redacted, Schedule } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs, VentureFs } from "../../core/effect/fs.ts";
import { emptyFiles } from "./erased-files.ts";
import { startPostgres } from "./postgres-for-tests.ts";
import { Records, RecordsLive } from "./records.ts";
import { found, makeRecordTables, makeTables } from "./tables.ts";

type Row = Record<string, unknown>;
const B = "test-business", KEY = "key-founder", OWNER = "naive_files_owner";
const pg = await startPostgres(), elsewhere = await pg.database();
const eraseText = await Effect.runPromise(Effect.flatMap(VentureFs, (fs) => fs.readText(new URL("./erase.sql", import.meta.url).pathname)).pipe(Effect.provide(NodeFs)));
const runSql = (q: string) => Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe<Row>(q));
const undo: (() => Promise<void>)[] = [];
after(async () => { for (const one of undo) await one(); await pg.stop(); });
await pg.sql("postgres", runSql(`do $$ begin if not exists (select 1 from pg_roles where rolname = '${OWNER}') then create role ${OWNER}; end if; end $$`));

/** A business in a database of its own, whose tables belong to somebody who is no superuser, as on a hosted Postgres. */
const business = async () => {
  const db = await pg.database();
  await pg.sql("postgres", runSql(`alter database ${db} owner to ${OWNER}`));
  const owner = ManagedRuntime.make(Layer.merge(PgClient.layer({ url: Redacted.make(pg.url("owner", db)), startupParameters: { role: OWNER } }), NodeFs));
  const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) }))));
  undo.push(() => app.dispose(), () => owner.dispose());
  await owner.runPromise(makeTables.pipe(Effect.andThen(makeRecordTables), Effect.andThen(found({
    business: { id: B, name: "Test business" }, people: [{ id: "test-founder", name: "Test founder", role: "founder", key: KEY }],
    rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
  })), Effect.andThen(runSql(`do $e$ begin\n${eraseText}\nend $e$`))));
  const word = `Zyxwv${db}`;
  await app.runPromise(Effect.gen(function* () {
    const r = yield* Records, who = yield* r.connect(KEY);
    yield* r.change(who, { type: "competitor", id: "rival", base: 0, value: { id: "rival", name: "Test rival", kind: "competitor", basis: "guess", offering: "Test offering", stance: `${word} said so` }, reads: [] });
    // Two for one reader: a value that comes back is what Postgres writes down among a table's common values.
    for (const title of ["Test one", "Test two"]) yield* r.file(who, { title, reader: word, body: `Dear ${word}`, reads: [{ type: "competitor", id: "rival", n: 1 }] });
  }));
  const own = (q: string) => owner.runPromise(runSql(q));
  return {
    db, own, app,
    erase: () => own(`select * from erase('${B}', 'test-founder', array['${word}'])`),
    /** Asks once, and gives back the words of a refusal. */
    ask: () => owner.runPromise(emptyFiles.pipe(Effect.as("finished"), Effect.timeout("30 seconds"), Effect.catch((e) => Effect.succeed(inspect(e, { depth: 8 }))))),
    /** Asks until it is done. Another test's write on the same server may stand in the way for a moment. */
    finish: () => owner.runPromise(emptyFiles.pipe(Effect.retry({ schedule: Schedule.spaced("250 millis"), times: 400 }))),
    /** The files that hold the word, read as the server's superuser. */
    files: () => pg.sql(db, runSql("checkpoint").pipe(Effect.andThen(runSql(`select c.relname from pg_class c where c.relkind in ('r', 't', 'i') and pg_relation_filepath(c.oid) is not null and position(convert_to('${word}', 'UTF8') in pg_read_binary_file(pg_relation_filepath(c.oid))) > 0 order by 1`)))).then((rows) => rows.map((r) => r["relname"])),
    finished: () => own("select left_files_at is not null as done from erased").then((rows) => rows.map((r) => r["done"])),
  };
};

/** Keeps a transaction open until the answer is called. */
const hold = async (db: string, ...statements: readonly string[]) => {
  const client = ManagedRuntime.make(PgClient.layer({ url: Redacted.make(pg.url("owner", db)), maxConnections: 1 }));
  const open = Deferred.makeUnsafe<void>(), end = Deferred.makeUnsafe<void>();
  const held = client.runFork(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.withTransaction(Effect.gen(function* () {
    for (const s of statements) yield* sql.unsafe(s);
    yield* Deferred.succeed(open, undefined);
    yield* Deferred.await(end);
  }))));
  await Effect.runPromise(Effect.raceFirst(Deferred.await(open), Effect.flatMap(Fiber.await(held), (x) => Exit.isFailure(x) ? Effect.failCause(x.cause) : Effect.void)));
  return async () => { await Effect.runPromise(Deferred.succeed(end, undefined)); await Effect.runPromise(Fiber.await(held)); await client.dispose(); };
};

/** Nothing says finished while the transaction is open, however often it is asked. Once it ends, the word is in no file. */
const waitsFor = async (b: Awaited<ReturnType<typeof business>>, letGo: () => Promise<void>, why: RegExp) => {
  try {
    await b.erase();
    for (const _ of [1, 2]) {
      assert.match(await b.ask(), why);
      assert.ok((await b.files()).length > 0, "a file still holds the word");
      assert.ok((await b.finished()).every((done) => done === false), "the erasing is not down as finished");
    }
  } finally { await letGo(); }
  await b.finish();
  assert.deepEqual(await b.files(), []);
  assert.ok((await b.finished()).every((done) => done === true));
};

test("a write that stays open in another database: not finished, however often it is asked, and gone once it ends", async () => {
  await waitsFor(await business(), await hold(elsewhere, "create table held (i int)"), /not finished.*still open/s);
});

test("a read that stays open in the same database: not finished, and gone once it ends", async () => {
  const b = await business();
  await waitsFor(b, await hold(b.db, "set transaction isolation level repeatable read", "select 1 from pg_class"), /not finished.*still open/s);
});

test("a table that somebody keeps in use: refused in the end, so that nobody waits behind it for ever", async () => {
  const b = await business();
  const letGo = await hold(b.db, "lock table version in access share mode");
  const said = await b.erase().then(b.ask).finally(letGo);
  assert.match(said, /not finished.*in use/s);
  await b.finish();
  assert.deepEqual(await b.files(), []);
});

test("what Postgres keeps about a table's values goes too, and the record's own table", async () => {
  const b = await business();
  await b.own("analyze");
  const before = await b.files();
  for (const table of ["pg_statistic", "version", "document"]) assert.ok(before.includes(table), `${table} holds the word before: ${before}`);
  assert.ok(before.some((name) => String(name).includes("competitor")), `the record's own table holds it before: ${before}`);
  await b.erase();
  await b.finish();
  assert.deepEqual(await b.files(), []);
});

test("a master record written again on a later day: the period it held before loses the word too", async () => {
  const b = await business();
  // The first version moves two days back, with its period, so that the next one closes it.
  await b.own(`do $$ begin
    perform set_config('naive.engine', 'yes', true);
    update version set at = at - interval '2 days' where type = 'competitor';
    update competitor set during = daterange(current_date - 2, null);
  end $$`);
  await b.app.runPromise(Effect.gen(function* () {
    const r = yield* Records, who = yield* r.connect(KEY);
    yield* r.change(who, { type: "competitor", id: "rival", base: 1, value: { id: "rival", name: "Test rival", kind: "competitor", basis: "guess", offering: "Test offering", stance: "nobody said so" }, reads: [] });
  }));
  const periods = () => b.own("select n::int as n, lower(during) = current_date - 2 as early, upper(during) = current_date as closed, stance from competitor order by n");
  const [first, second] = await periods();
  assert.deepEqual([first?.["n"], first?.["early"], first?.["closed"], second?.["stance"]], [1, true, true, "nobody said so"]);
  assert.match(String(first?.["stance"]), /^Zyxwv/, "the closed period holds the word before");
  await b.erase();
  assert.deepEqual(await periods(), [{ ...first, stance: "[erased] said so" }, second], "the word goes, and the periods stay as they were");
  await b.finish();
  assert.deepEqual(await b.files(), []);
});

test("with nothing erased no table is written anew, and the app may not ask", async () => {
  const b = await business(), file = () => b.own("select pg_relation_filenode('version') as file").then((rows) => rows[0]?.["file"]);
  const was = await file();
  await b.finish();
  assert.equal(await file(), was);
  await b.erase();
  assert.ok(Exit.isFailure(await b.app.runPromise(Effect.exit(emptyFiles))));
  assert.deepEqual(await b.finished().then((all) => all.some(Boolean)), false);
});
