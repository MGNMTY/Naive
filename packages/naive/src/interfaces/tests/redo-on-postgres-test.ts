// A record changes while a run waits for a person: the steps that rest on it are done again, then the person is asked again
// (../../engine/program/redo.ts, EE-583), on a real Postgres. Every command is a program of its own, so nothing but the
// database carries over, and the durable engine is the real one. The process is made up for the test and asks no model, and
// the person is played by the test. The rules are those of docs/master/B15-programs/models/redo/Redo.tla.
//   node packages/naive/src/interfaces/tests/redo-on-postgres-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { Effect, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { runPromise } from "../../core/effect/run.ts";
import { boxes, settingUp, SUPPLIERS } from "../../engine/program/beside-for-tests.ts";
import { Keeper } from "../../engine/program/keeper.ts";
import { startRun, type Started } from "../../engine/program/start.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { signedIn, signOut } from "../signed-in.ts";
import "../../router/router.ts";

const me = fileURLToPath(import.meta.url);
const FOUNDER = "test-key-founder", AI = "test-key-founders-ai";

/** One program at work for the founder: puts a record, starts, runs again, or answers. Prints what came of it. */
const child = async ([does, a, b]: readonly string[]): Promise<void> => {
  process.env["NAIVE_KEY"] = FOUNDER;
  const say = (v: unknown): void => { process.stdout.write(`\n${JSON.stringify(v)}\n`); };
  await runPromise(signedIn((dir, who) => Effect.gen(function* () {
    const tell = (ran: Started): void => { say(ran.kind === "under-way" ? { refused: ran.why } : { outcome: ran.trace.outcome, run: ran.trace.run, waitsOn: ran.trace.waitsOn, notes: ran.trace.lines.map((l) => l.note) }); };
    if (does === "put") {
      const rec = JSON.parse(b!) as { readonly id: string };
      return say(yield* (yield* Keeper)(dir).write({ run: "by-hand", task: "test", actor: "test", person: who.person }, a!, { id: rec.id, value: rec }, [], []));
    }
    if (does === "answer") return tell(yield* startRun(settingUp, dir, { saved: {}, answer: { run: a!, wait: b!, answer: "confirm", by: who.person } }));
    const at = yield* startRun(settingUp, dir, { saved: {} });
    if (does === "start" || at.kind !== "ran") return tell(at);
    return tell(yield* startRun(settingUp, dir, { saved: {}, answer: { run: at.trace.run!, wait: at.trace.waitsOn!, answer: does as "confirm", by: who.person } }));
  })).pipe(Effect.catch((e) => Effect.sync(() => { say({ refused: e.message }); }))));
  await signOut();
};
type Said = { readonly refused?: string; readonly ok?: boolean; readonly outcome?: string; readonly run?: string; readonly waitsOn?: string; readonly notes?: readonly string[] };

if (process.argv[2] === "child") { await child(process.argv.slice(3)); process.exit(0); }

const { startPostgres } = await import("../../store/postgres/postgres-for-tests.ts");
const pg = await startPostgres();
after(() => { pg.stop(); });
type Value = Readonly<Record<string, unknown>>;

/** An empty database of its own with one supplier in it, and the founder who may ask. */
const business = async () => {
  const db = await pg.database(), dir = mkdtempSync(join(tmpdir(), "naive-redo-pg-"));
  writeFileSync(join(dir, "naive.config.json"), "{}");
  await pg.sql(db, makeTables.pipe(Effect.andThen(found({
    business: { id: "magnanimity", name: "Magnanimity" }, people: [{ id: "test-person", name: "Test Person", role: "founder", key: FOUNDER, aiKey: AI }],
    rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
  })), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  const begin = (...args: readonly string[]) => {
    const p = spawn(process.execPath, [me, "child", ...args], { env: { ...process.env, NODE_TEST_CONTEXT: undefined, NAIVE_DATABASE_URL: pg.url("naive_app", db), NAIVE_JOBS_URL: pg.url("naive_jobs", db) }, stdio: ["ignore", "pipe", "pipe"] });
    let out = "", err = "";
    p.stdout.on("data", (x) => { out += String(x); }); p.stderr.on("data", (x) => { err += String(x); });
    return { kill: () => p.kill("SIGKILL"), said: new Promise<Said>((done, fail) => p.on("close", () => { try { done(JSON.parse(out.trim().split("\n").at(-1)!) as Said); } catch { fail(new Error(`it said nothing: ${err.slice(-2000)}`)); } })) };
  };
  const does = (...args: readonly string[]) => begin(...args).said;
  const rows = <A extends object>(q: string) => pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe<A>(q)));
  const put = async (place: string, v: Value): Promise<void> => { const w = await does("put", place, JSON.stringify(v)); assert.equal(w.ok, true, JSON.stringify(w)); };
  const project = async (): Promise<Value> => (await rows<{ value: Value }>("select value from version where type = 'project' order by n desc limit 1"))[0]!.value;
  const drafts = () => rows<{ value: Value; asks: boolean }>("select value, asks from draft where type = 'project' and verdict is null");
  await put(SUPPLIERS, boxes);
  return { begin, does, rows, put, project, drafts };
};
const OTHER = { ...boxes, name: "TEST Other boxes" }, OLD = "TEST ONLY for TEST Boxes", NEW = "TEST ONLY for TEST Other boxes";
/** A business whose run asks about the project, and whose supplier changed after it asked. */
const changed = async () => {
  const b = await business(), first = await b.does("start");
  assert.deepEqual([first.outcome, (await b.project())["purpose"]], ["waiting", OLD], JSON.stringify(first));
  await b.put(SUPPLIERS, OTHER);
  const about = async (): Promise<unknown> => (await b.rows<{ about: string }>("select value ->> 'about' as about from version where type = 'request' order by n desc limit 1"))[0]?.about;
  return { ...b, first, about };
};

describe("a record that changes under a question on Postgres", { concurrency: 2 }, () => {
  test("the work is done again before the person is asked again, by the same run (NothingOldIsAsked)", async () => {
    const b = await changed(), next = await b.does("start");
    assert.deepEqual([next.outcome, next.run, (await b.project())["purpose"]], ["waiting", b.first.run, NEW], JSON.stringify(next));
    assert.ok(next.notes?.some((n) => /sup-1 changed while this was asked/.test(n)), JSON.stringify(next));
    const done = await b.does("confirm");
    assert.deepEqual([done.outcome, (await b.project())["status"], await b.about()], ["done", "active", NEW], JSON.stringify(done));
  });

  test("a yes to the old work is not taken (NoYesToOldWork)", async () => {
    const b = await changed();
    // Nobody looks in between: the answer is the first the run hears of the change.
    const next = await b.does("answer", String(b.first.run), String(b.first.waitsOn));
    assert.deepEqual([next.outcome, (await b.project())["status"], (await b.project())["purpose"], await b.about()], ["waiting", "proposed", NEW, undefined], JSON.stringify(next));
    assert.equal((await b.does("confirm")).outcome, "done");
  });

  test("a program killed at eight moments while it does the steps again leaves nothing old to say yes to (rd-forgets.cfg)", async () => {
    // The first is killed as soon as the step's new work is written, and the others by the clock.
    for (const ms of [null, 900, 1200, 1500, 1800, 2100, 2500, 3000]) {
      const b = await changed(), going = b.begin("start"), said = going.said.then(() => true, () => false);
      if (ms === null) while ((await b.project())["purpose"] !== NEW) await sleep(5); else await sleep(ms);
      going.kill();
      await said;
      const next = await b.does("start");
      assert.deepEqual([next.outcome, next.run, (await b.project())["purpose"], (await b.project())["status"]], ["waiting", b.first.run, NEW, "proposed"], `${ms}: ${JSON.stringify(next)}`);
      const done = await b.does("confirm");
      assert.deepEqual([done.outcome, await b.about(), (await b.drafts()).length], ["done", NEW, 0], `${ms}: ${JSON.stringify(done)}`);
    }
  });
});
