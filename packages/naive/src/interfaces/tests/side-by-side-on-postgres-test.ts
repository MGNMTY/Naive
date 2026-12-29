// Two processes started by two commands run side by side on one real Postgres: neither waits for the other's AI call, and
// a run whose command dies is still taken over at once (../../store/postgres/jobs.ts). Every command is a program of its
// own and the durable engine is the real one. The processes are made up for the test, and the model is a stand-in that
// answers when the test says so.
//   node packages/naive/src/interfaces/tests/side-by-side-on-postgres-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ConfigProvider, Effect, Layer, ManagedRuntime, Redacted } from "effect";
import * as Sharding from "effect/cluster/Sharding";
import * as Snowflake from "effect/cluster/Snowflake";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { runPromise } from "../../core/effect/run.ts";
import { create, placeOf } from "../../engine/program/acts.ts";
import { activity, process as programFor, task, type Program } from "../../engine/program/program.ts";
import { startRun } from "../../engine/program/start.ts";
import { Request } from "../../records/types/request.record.ts";
import { engine, JobsDatabase, makeJobTables } from "../../store/postgres/jobs.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { signedIn, signOut } from "../signed-in.ts";
import "../../router/router.ts";

const me = fileURLToPath(import.meta.url), FOUNDER = "test-key-founder", REQUESTS = placeOf(Request);
/** One process that asks a model for one request, and is done once that request is there. */
const asks = (id: string): Program => programFor({ id, level: 3 }, { maxTries: 1, activities: { [`${id}.1`]: activity({
  title: "Ask for a shelf", entry: { says: "always", reads: [], holds: () => true },
  exit: { says: "the request is there", reads: [REQUESTS], check: (f) => { const ok = (f.records.get(REQUESTS) ?? []).some((r) => r.id === `shelf-${id.replaceAll(".", "-")}`); return { ok, why: ok ? "it is there" : "it is not there" }; } },
  tasks: { [`${id}.1.N1`]: task.worker.generate({ title: "Write it", act: create(Request), reads: [], fills: ["id", "wants", "about", "from", "status"], prompt: { id: `shelf-${id.replaceAll(".", "-")}`, text: `Ask for the shelf of ${id}` } }) },
}) } });

type Said = { readonly refused?: string; readonly outcome?: string; readonly notes?: readonly string[] };
/** One command: starts one process as the founder, and prints what came of it. */
const child = async (id: string): Promise<void> => {
  process.env["NAIVE_KEY"] = FOUNDER;
  const say = (v: Said): void => { process.stdout.write(`\n${JSON.stringify(v)}\n`); };
  await runPromise(signedIn((dir) => Effect.gen(function* () {
    const ran = yield* startRun(asks(id), dir);
    say(ran.kind === "under-way" ? { refused: ran.why } : { outcome: ran.trace.outcome, notes: ran.trace.lines.map((l) => l.note) });
  }).pipe(Effect.catch((e) => Effect.sync(() => { say({ refused: e.message }); })))));
  await signOut();
};

if (process.argv[2] === "child") { await child(process.argv[3]!); process.exit(0); }

const { startPostgres } = await import("../../store/postgres/postgres-for-tests.ts");
const pg = await startPostgres();
after(() => { pg.stop(); });
const soon = (ms: number): Promise<"late"> => new Promise((done) => { setTimeout(() => { done("late"); }, ms).unref(); });
const until = async (ok: () => boolean, what: string): Promise<void> => { for (let n = 0; !ok(); n++) { assert.ok(n < 600, what); await soon(50); } };

/** A model behind a real address. It answers a process named in `held` only once that name is taken out. */
const model = async () => {
  const held = new Set<string>(), asked: string[] = [];
  const server = createServer((req, res) => {
    let body = "";
    req.on("data", (x) => { body += String(x); });
    req.on("end", () => {
      const id = /Ask for the shelf of ([0-9.]+[0-9])/.exec(body)![1]!, value = { id: `shelf-${id.replaceAll(".", "-")}`, wants: "shelf", about: "TEST ONLY", from: id, status: "requested" };
      asked.push(id);
      const answer = (): void => { if (held.has(id) && !res.destroyed) { setTimeout(answer, 20); return; } res.setHeader("content-type", "application/json"); res.end(JSON.stringify({ model: "stand-in", choices: [{ message: { content: JSON.stringify([value]) } }] })); };
      answer();
    });
  });
  await new Promise<void>((done) => { server.listen(0, "127.0.0.1", done); });
  after(() => { server.closeAllConnections(); server.close(); });
  return { held, asked, url: `http://127.0.0.1:${(server.address() as AddressInfo).port}` };
};

/** An empty database of its own with one founder, whose commands ask the stand-in model. */
const business = async () => {
  const db = await pg.database(), dir = mkdtempSync(join(tmpdir(), "naive-side-by-side-")), ai = await model();
  writeFileSync(join(dir, "naive.config.json"), "{}");
  await pg.sql(db, makeTables.pipe(Effect.andThen(found({ business: { id: "magnanimity", name: "Magnanimity" }, people: [{ id: "test-person", name: "Test Person", role: "founder", key: FOUNDER }], rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [] })), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  const start = (id: string) => {
    const p = spawn(process.execPath, [me, "child", id], { cwd: dir, env: { ...process.env, NODE_TEST_CONTEXT: undefined, NAIVE_DATABASE_URL: pg.url("naive_app", db), NAIVE_JOBS_URL: pg.url("naive_jobs", db), NAIVE_MODEL_BASE_URL: ai.url, NAIVE_MODEL: "stand-in" }, stdio: ["ignore", "pipe", "pipe"] });
    let out = "", err = "";
    p.stdout.on("data", (x) => { out += String(x); }); p.stderr.on("data", (x) => { err += String(x); });
    const said = new Promise<Said>((done) => { p.on("close", () => { try { done(JSON.parse(out.trim().split("\n").at(-1)!) as Said); } catch { done({ refused: `it said nothing: ${err.slice(-1500)}` }); } }); });
    after(() => { p.kill("SIGKILL"); });
    return { said, kill: () => p.kill("SIGKILL") };
  };
  /** Starts one whose AI call stays open, and comes back once the model was asked. */
  const stuck = async (id: string) => { ai.held.add(id); const run = start(id); await until(() => ai.asked.includes(id), `${id} never asked its model`); return run; };
  const one = async (query: string): Promise<number> => Number((await pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe<{ n: string }>(query))))[0]!.n);
  return { ai, start, stuck, one };
};
const HERE = "select count(*) as n from pg_stat_activity where datname = current_database() and pid <> pg_backend_pid()";

describe("two processes at once, on Postgres", { concurrency: 2 }, () => {
  test("a second process starts, asks its model and finishes while the first one's AI call is still open", async () => {
    const b = await business(), first = await b.stuck("13.2.2");
    const second = await Promise.race([b.start("13.2.3").said, soon(15_000)]);
    assert.notEqual(second, "late", "the second process waited for the first one's AI call");
    assert.equal((second as Said).outcome, "done", JSON.stringify(second));
    b.ai.held.clear();
    const done = await first.said;
    assert.equal(done.outcome, "done", JSON.stringify(done));
    assert.deepEqual(b.ai.asked.toSorted(), ["13.2.2", "13.2.3"], "each model was asked once");
  });

  test("while a model is asked, the database holds no open transaction, and no lock but the run's own and its copy's number", async () => {
    const b = await business(), run = await b.stuck("13.2.2");
    // The engine looks for work in transactions of a few milliseconds. Every lock but an advisory one ends with its
    // transaction, so one that is open for the AI call shows as a transaction that is older than those.
    await soon(1500);
    assert.equal(await b.one(`${HERE} and xact_start < clock_timestamp() - interval '1 second'`), 0);
    // One says that a command has this run, one that a copy of the engine does, and one holds that copy's number.
    assert.equal(await b.one("select count(*) as n from pg_locks l join pg_stat_activity a using (pid) where a.datname = current_database() and l.locktype = 'advisory' and l.granted"), 3);
    b.ai.held.clear();
    assert.equal((await run.said).outcome, "done");
  });

  test("a run whose command is killed in its AI call is taken over at once, while another process goes on", async () => {
    const b = await business(), other = await b.stuck("13.2.3"), dies = await b.stuck("13.2.2");
    dies.kill();
    await dies.said;
    b.ai.held.delete("13.2.2");
    const again = await Promise.race([b.start("13.2.2").said, soon(15_000)]);
    assert.notEqual(again, "late", "the run waited for the dead command's locks");
    assert.equal((again as Said).outcome, "done", JSON.stringify(again));
    b.ai.held.clear();
    assert.equal((await other.said).outcome, "done");
  });

  test("a run that was opened before every run had an engine of its own goes on, and ends", async () => {
    const b = await business(), dies = await b.stuck("13.2.2");
    dies.kill();
    await dies.said;
    // Then one engine worked on all runs, in the group `default` with its 300 places.
    assert.ok(await b.one("with moved as (update jobs.cluster_messages set shard_id = 'default:7' returning 1) select count(*) as n from moved") > 0);
    b.ai.held.clear();
    const again = await Promise.race([b.start("13.2.2").said, soon(15_000)]);
    assert.notEqual(again, "late", "nobody finds the steps the run had done");
    assert.equal((again as Said).outcome, "done", JSON.stringify(again));
    assert.equal(await b.one("select count(*) as n from jobs.cluster_messages where shard_id like 'default:%'"), 0);
  });

  test("the same process started twice at once is one run: the second is told it is under way", async () => {
    const b = await business(), first = await b.stuck("13.2.2"), second = await b.start("13.2.2").said;
    assert.match(String(second.refused), /another process is running 13\.2\.2/, JSON.stringify(second));
    b.ai.held.clear();
    assert.equal((await first.said).outcome, "done");
    assert.deepEqual(b.ai.asked, ["13.2.2"]);
  });

  // A message is numbered by the millisecond, the copy's number and a count, so two copies with one number make the same.
  const copies = async () => {
    const db = await pg.database(), jobs = JobsDatabase.pipe(Layer.provide(ConfigProvider.layer(ConfigProvider.fromUnknown({ NAIVE_JOBS_URL: pg.url("naive_jobs", db) }))));
    await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
    const copy = (run: string) => {
      const rt = ManagedRuntime.make(engine(run, { lockExpires: "3 seconds" }).pipe(Layer.provide(jobs)));
      after(() => rt.dispose());
      return { number: () => rt.runPromise(Effect.flatMap(Sharding.Sharding, (s) => Effect.map(s.getSnowflake, Snowflake.machineId))) };
    };
    return { db, copy };
  };

  test("no two copies of the engine have one number, from their first message on", async () => {
    const { copy } = await copies(), all = [copy("a"), copy("b"), copy("c")];
    const first = await Promise.all(all.map((c) => c.number()));
    await soon(4000);
    assert.deepEqual(await Promise.all(all.map((c) => c.number())), first, "a number changed after a message could have been sent");
    assert.equal(new Set(first).size, 3, `the copies are numbered ${first.join(", ")}`);
  });

  test("a copy that loses its session, and finds its number taken, goes on under another", async () => {
    const { db, copy } = await copies(), a = copy("a"), was = await a.number();
    let done = (): void => undefined;
    const held = new Promise<void>((ok) => { done = ok; });
    after(() => { done(); });
    await new Promise<void>((taken, fail) => {
      pg.sql(db, Effect.gen(function* () {
        const sql = yield* SqlClient.SqlClient;
        yield* sql.withTransaction(Effect.gen(function* () {
          yield* sql.unsafe("select pg_terminate_backend(pid) from pg_locks where locktype = 'advisory' and granted and database = (select oid from pg_database where datname = current_database())");
          yield* sql.unsafe(`select pg_advisory_xact_lock(hashtextextended('copy ${was}', 0))`);
          taken();
          yield* Effect.promise(() => held);
        }));
      })).catch(fail);
    });
    for (let n = 0; (await a.number()) === was; n++) { assert.ok(n < 150, "it kept a number that another copy holds"); await soon(100); }
    done();
  });
});
