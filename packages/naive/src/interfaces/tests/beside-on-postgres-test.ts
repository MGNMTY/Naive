// What a rerun does with a record its steps made before (../../engine/program/beside.ts, EE-597), on a real Postgres. Every
// command is a program of its own, so nothing but the database carries over, and the durable engine is the real one. The
// process is made up for the test and asks no model, and the person is played by the test. The rules are those of
// docs/master/B15-programs/models/beside/Beside.tla.
//   node packages/naive/src/interfaces/tests/beside-on-postgres-test.ts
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
import { boxes, cancelling, GRADE, grading, PROJECTS, REQUESTS, SET_UP, settingUp, SUPPLIERS } from "../../engine/program/beside-for-tests.ts";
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
    if (does === "rerun") return tell(yield* startRun(settingUp, dir, { rerun: { run: a!, step: SET_UP, by: who.person }, saved: {} }));
    if (does === "grade") return tell(yield* startRun(grading, dir, { ...(a ? { rerun: { run: a, step: GRADE, by: who.person } } : {}), saved: {} }));
    if (does === "cancels") return tell(yield* startRun(cancelling(), dir, { rerun: { run: a!, step: SET_UP, by: who.person }, saved: {} }));
    if (does === "cancel") {
      const asked = yield* startRun(cancelling(), dir, { saved: {} });
      return tell(asked.kind !== "ran" ? asked : yield* startRun(cancelling(), dir, { saved: {}, answer: { run: asked.trace.run!, wait: asked.trace.waitsOn!, answer: "reject", by: who.person } }));
    }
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
const business = async (supplier: Value = boxes) => {
  const db = await pg.database(), dir = mkdtempSync(join(tmpdir(), "naive-beside-pg-"));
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
  await put(SUPPLIERS, supplier);
  return { begin, does, rows, put, project, drafts };
};
/** A business whose project a person approved, and the run that did it. */
const approved = async () => {
  const b = await business();
  await b.does("start");
  const done = await b.does("confirm");
  assert.equal(done.outcome, "done", JSON.stringify(done));
  assert.equal((await b.project())["status"], "active");
  return { ...b, old: done.run! };
};
const OTHER = { ...boxes, name: "TEST Other boxes" }, NEW = "TEST ONLY for TEST Other boxes";

describe("an approved record and its new version on Postgres", { concurrency: 2 }, () => {
  test("the approved version stays in force while the new one waits, and a yes puts it in its place (InForceUntilYes)", async () => {
    const b = await approved(), was = await b.project();
    await b.put(SUPPLIERS, OTHER);
    const next = await b.does("rerun", b.old);
    assert.equal(next.outcome, "waiting", JSON.stringify(next));
    assert.deepEqual(await b.project(), was);
    assert.deepEqual((await b.drafts()).map((d) => [d.value, d.asks]), [[{ ...was, purpose: NEW }, true]]);
    const done = await b.does("confirm");
    assert.equal(done.outcome, "done", JSON.stringify(done));
    assert.deepEqual(await b.project(), { ...was, purpose: NEW });
    assert.equal((await b.rows<{ about: string }>("select value ->> 'about' as about from version where type = 'request' order by n desc limit 1"))[0]?.about, NEW);
  });

  test("a no leaves it as it was, and the run finishes (InForceUntilYes, Ends)", async () => {
    const b = await approved(), was = await b.project();
    await b.put(SUPPLIERS, OTHER);
    await b.does("rerun", b.old);
    const done = await b.does("reject");
    assert.equal(done.outcome, "done", JSON.stringify(done));
    assert.deepEqual(await b.project(), was);
    assert.deepEqual(await b.drafts(), []);
  });

  test("a version nobody approved is replaced at once, and one a person wrote waits (ReplacedAtOnce, KeepsTheirWords)", async () => {
    const b = await business();
    await b.does("start");
    await b.does("reject");
    const old = await b.does("end");
    assert.equal(old.outcome, "ended", JSON.stringify(old));
    await b.put(SUPPLIERS, OTHER);
    const next = await b.does("rerun", old.run!);
    assert.equal((await b.project())["purpose"], NEW, JSON.stringify(next));
    assert.deepEqual(await b.drafts(), []);
    await b.does("reject");
    const again = await b.does("end");
    await b.put(PROJECTS, { ...await b.project(), manager: "cleo" });
    await b.put(SUPPLIERS, { ...boxes, name: "TEST Third boxes" });
    await b.does("rerun", again.run!);
    assert.deepEqual([(await b.project())["purpose"], (await b.drafts()).map((d) => [d.value["purpose"], d.value["manager"]])], [NEW, [["TEST ONLY for TEST Third boxes", "cleo"]]]);
  });

  test("a version somebody's assistant wrote outside a run waits to be replaced too, as in a folder", async () => {
    const b = await approved(), asks = async () => (await b.rows<{ value: Value }>("select value from version where type = 'request' order by n desc limit 1"))[0]!.value;
    await b.put(REQUESTS, { ...await asks(), raised: "2026-12-01" });
    await b.rows("update version set via = 'test-assistant', task = null, approved = false where type = 'request' and n = 2");
    const theirs = await asks();
    await b.put(SUPPLIERS, OTHER);
    await b.does("rerun", b.old);
    const done = await b.does("confirm");
    assert.deepEqual(await asks(), theirs, JSON.stringify(done));
    assert.deepEqual((await b.rows<{ value: Value }>("select value from draft where type = 'request' and verdict is null")).map((d) => [d.value["about"], d.value["raised"]]), [[NEW, "2026-12-01"]]);
  });

  test("a step that changes a record keeps a person's words, and its newer version takes the place of its older one (KeepsTheirWords, OneWaits)", async () => {
    const b = await business({ ...boxes, status: "candidate" }), waits = async () => (await b.rows<{ value: Value }>("select value from draft where type = 'supplier' and verdict is null")).map((d) => [d.value["note"], d.value["supplies"]]);
    const old = await b.does("grade");
    assert.equal(old.outcome, "done", JSON.stringify(old));
    const theirs = { ...boxes, status: "candidate", note: "TEST good people" };
    await b.put(SUPPLIERS, theirs);
    const same = await b.does("grade", old.run!);
    assert.deepEqual(await waits(), [], JSON.stringify(same));
    await b.put(SUPPLIERS, { ...theirs, supplies: ["boxes", "tape"] });
    await b.does("grade", old.run!);
    assert.deepEqual(await waits(), [["2 kinds", ["boxes", "tape"]]]);
    await b.put(SUPPLIERS, { ...theirs, supplies: ["boxes", "tape", "labels"] });
    const last = await b.does("grade", old.run!);
    assert.deepEqual(await waits(), [["3 kinds", ["boxes", "tape", "labels"]]], JSON.stringify(last));
  });

  test("a no that says something in a record nobody approved yet says it in what stands, and the next rerun asks again", async () => {
    const b = await business();
    await b.does("start");
    await b.does("reject");
    const old = await b.does("end");
    await b.put(PROJECTS, { ...await b.project(), manager: "cleo" });
    const was = await b.project();
    await b.put(SUPPLIERS, OTHER);
    const next = await b.does("cancels", old.run!);
    assert.deepEqual((await b.drafts()).map((d) => d.value["purpose"]), [NEW], JSON.stringify(next));
    const done = await b.does("cancel");
    assert.deepEqual([await b.project(), await b.drafts()], [{ ...was, status: "cancelled" }, []], JSON.stringify(done));
    const over = await b.does("end"), again = await b.does("cancels", over.run!);
    assert.deepEqual((await b.drafts()).map((d) => d.value["purpose"]), [NEW], JSON.stringify(again));
  });

  test("killed at eight moments, the rerun leaves one waiting version and never touches the approved one (OneWaits)", async () => {
    const b = await approved(), was = await b.project();
    await b.put(SUPPLIERS, OTHER);
    let landed = 0;
    for (const wait of [900, 1100, 1300, 1500, 1700, 1900, 2200, 2600]) {
      const p = landed ? b.begin("start") : b.begin("rerun", b.old);
      const said = p.said.then(() => true, () => false);
      await new Promise((go) => { setTimeout(go, wait); });
      p.kill();
      if (!(await said)) landed += (await b.rows("select 1 from run where closed is null")).length ? 1 : 0;
      assert.deepEqual(await b.project(), was);
      assert.ok((await b.drafts()).length <= 1);
    }
    const next = (await b.rows("select 1 from run where closed is null")).length ? await b.does("start") : await b.does("rerun", b.old);
    assert.equal(next.outcome, "waiting", JSON.stringify(next));
    assert.deepEqual((await b.drafts()).map((d) => d.value["purpose"]), [NEW]);
    assert.equal((await b.does("confirm")).outcome, "done");
    assert.equal((await b.project())["purpose"], NEW);
  });
});
