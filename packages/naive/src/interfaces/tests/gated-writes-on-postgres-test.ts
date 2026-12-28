// A record type the business wants to approve itself, written by an activity that asks nobody, on a real Postgres (../../
// engine/program/run.ts, docs/master/B15-programs/run-lifecycle.md 8.13). Every command is a program of its own, so
// nothing but the database carries over, and the durable engine is the real one. The process is made up for the test.
//   node packages/naive/src/interfaces/tests/gated-writes-on-postgres-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { runPromise } from "../../core/effect/run.ts";
import { create, placeOf } from "../../engine/program/acts.ts";
import { activity, process as programFor, task } from "../../engine/program/program.ts";
import { startRun } from "../../engine/program/start.ts";
import { Request } from "../../records/types/request.record.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { signedIn, signOut } from "../signed-in.ts";
import "../../router/router.ts";

const me = fileURLToPath(import.meta.url), FOUNDER = "test-key-founder", REQUESTS = placeOf(Request);
const asking = programFor({ id: "7.1.1", level: 3 }, { activities: { "7.1.1.5": activity({
  title: "Ask for a budget", entry: { says: "always", reads: [], holds: () => true }, exit: { says: "a request is written", reads: [REQUESTS], check: (f) => { const ok = (f.records.get(REQUESTS) ?? []).length > 0; return { ok, why: ok ? "it is written" : "no request is written yet" }; } },
  tasks: { "7.1.1.5.N1": task.code.compute({ title: "Ask for it", act: create(Request), reads: [], compute: (f) => (f.records.get(REQUESTS) ?? []).length ? [] : [{ id: "wants-budget", value: { id: "wants-budget", wants: "budget", about: "TEST ONLY", from: "7.1.1.5", status: "requested" } }] }) },
}) } });

type Said = { readonly refused?: string; readonly outcome?: string; readonly run?: string; readonly waitsOn?: string; readonly shown?: Readonly<Record<string, unknown>> };
/** One program at work as the founder: puts a supplier, starts the process, or answers its open question. Prints what came of it. */
const child = async ([does]: readonly string[]): Promise<void> => {
  process.env["NAIVE_KEY"] = FOUNDER;
  const say = (v: Said): void => { process.stdout.write(`\n${JSON.stringify(v)}\n`); };
  await runPromise(signedIn((dir, who) => Effect.gen(function* () {
    let ran = yield* startRun(asking, dir, { saved: {} });
    if (ran.kind === "ran" && does !== "start") ran = yield* startRun(asking, dir, { saved: {}, answer: { run: ran.trace.run!, wait: String(ran.trace.waitsOn), by: who.person, ...(does === "no" ? { answer: "reject" as const, why: "not this year" } : { answer: "confirm" as const }) } });
    if (ran.kind === "under-way") return say({ refused: ran.why });
    const t = ran.trace, q = t.lines.findLast((l) => l.wait === t.waitsOn)?.question;
    say({ outcome: t.outcome, run: t.run!, ...(t.waitsOn ? { waitsOn: t.waitsOn } : {}), ...(q?.kind === "confirm" ? { shown: q.records[0]!.value } : {}) });
  })).pipe(Effect.catch((e) => Effect.sync(() => { say({ refused: e.message }); }))));
  await signOut();
};

if (process.argv[2] === "child") { await child(process.argv.slice(3)); process.exit(0); }

const { startPostgres } = await import("../../store/postgres/postgres-for-tests.ts");
const pg = await startPostgres();
after(() => { pg.stop(); });

/** An empty database of its own with one founder, who approves every request. */
const business = async () => {
  const db = await pg.database(), dir = mkdtempSync(join(tmpdir(), "naive-gated-pg-"));
  writeFileSync(join(dir, "naive.config.json"), "{}");
  await pg.sql(db, makeTables.pipe(Effect.andThen(found({ business: { id: "magnanimity", name: "Magnanimity" }, people: [{ id: "test-person", name: "Test Person", role: "founder", key: FOUNDER }], rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [Request.id] })), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  const does = (...args: readonly string[]): Promise<Said> => new Promise((done, fail) => {
    const p = spawn(process.execPath, [me, "child", ...args], { cwd: dir, env: { ...process.env, NODE_TEST_CONTEXT: undefined, NAIVE_DATABASE_URL: pg.url("naive_app", db), NAIVE_JOBS_URL: pg.url("naive_jobs", db) }, stdio: ["ignore", "pipe", "pipe"] });
    let out = "", err = "";
    p.stdout.on("data", (x) => { out += String(x); }); p.stderr.on("data", (x) => { err += String(x); });
    p.on("close", () => { try { done(JSON.parse(out.trim().split("\n").at(-1)!) as Said); } catch { fail(new Error(`it said nothing: ${err.slice(-2000)}`)); } });
  });
  const rows = <A extends object>(q: string) => pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe<A>(q)));
  /** Everything the database holds of the request: who wrote and approved it, and what waits. */
  const request = async () => ({ live: await rows("select n, person, via, approved from version where type = 'request'"), waiting: (await rows("select 1 from draft where type = 'request' and verdict is null")).length });
  return { does, request };
};

describe("a record type the business approves itself, on Postgres", { concurrency: 2 }, () => {
  test("the run asks once for the yes, and is done after it", async () => {
    const b = await business(), t = await b.does("start");
    assert.match(String(t.waitsOn), /^confirm\//, JSON.stringify(t));
    assert.deepEqual([t.shown?.["wants"], await b.request()], ["budget", { live: [], waiting: 1 }]);
    const done = await b.does("yes");
    assert.deepEqual([done.outcome, done.run], ["done", t.run], JSON.stringify(done));
    const { live, waiting } = await b.request();
    assert.deepEqual([waiting, live], [0, [{ n: 1, person: "test-person", via: null, approved: true }]]);
  });

  test("a no leaves no request, and nobody is asked again about the same words", async () => {
    const b = await business();
    await b.does("start");
    assert.match(String((await b.does("no")).waitsOn), /^end-or-retry\//);
    assert.deepEqual(await b.request(), { live: [], waiting: 0 });
  });
});
