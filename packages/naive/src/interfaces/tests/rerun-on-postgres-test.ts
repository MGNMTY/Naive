// Running a process again from one of its steps on a real Postgres (../../engine/program/rerun.ts). Every command is a
// program of its own, so nothing but the database carries over, and the durable engine is the real one. The process is made
// up for the test and asks no model. Each case names the rule of docs/master/B15-programs/models/rerun/Rerun.tla it holds.
//   node packages/naive/src/interfaces/tests/rerun-on-postgres-test.ts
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
import { Keeper } from "../../engine/program/keeper.ts";
import { process as programFor } from "../../engine/program/program.ts";
import { answerTo, openQuestions } from "../../engine/program/questions.ts";
import { APPROVE, boxes, buying, caring, CASES, ORDER, REPLY, RETURN, SORT, SUPPLIER, SUPPLIERS, wants } from "../../engine/program/rerun-for-tests.ts";
import { startRun, type Started } from "../../engine/program/start.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { signedIn, signOut } from "../signed-in.ts";
import "../../router/router.ts";

const me = fileURLToPath(import.meta.url);
const FOUNDER = "test-key-founder", AI = "test-key-founders-ai", READER = "test-key-bookkeeper";
/** The same process under another name, for a run that is not its own. */
const other = programFor({ id: "4.2.5", level: 3 }, { activities: buying.activities });

/** One program at work, as whoever holds the key: puts records, starts, answers, or runs again. Prints what came of it. */
const child = async ([key, does, a, b, by]: readonly string[]): Promise<void> => {
  process.env["NAIVE_KEY"] = key;
  const say = (v: unknown): void => { process.stdout.write(`\n${JSON.stringify(v)}\n`); };
  await runPromise(signedIn((dir, who) => Effect.gen(function* () {
    const tell = (ran: Started): void => { say(ran.kind === "under-way" ? { refused: ran.why } : { outcome: ran.trace.outcome, run: ran.trace.run, waitsOn: ran.trace.waitsOn, line: ran.recorded, carried: ran.trace.lines.filter((l) => l.carried).map((l) => l.activity), worked: [...new Set(ran.trace.lines.filter((l) => l.op !== undefined).map((l) => l.activity))].toSorted() }); };
    if (does === "put") {
      const rec = JSON.parse(b!) as { readonly id: string };
      return say(yield* (yield* Keeper)(dir).write({ run: "by-hand", task: "test", actor: "test", person: who.person }, a!, { id: rec.id, value: rec }, [], []));
    }
    if (does === "rerun") return tell(yield* startRun(buying, dir, { rerun: { run: a!, step: b!, by: by ?? who.person }, saved: {} }));
    if (does === "rerun-other") return tell(yield* startRun(other, dir, { rerun: { run: a!, step: b!, by: who.person }, saved: {} }));
    if (does === "case") return tell(yield* startRun(caring, dir, { subject: a!, saved: {} }));
    if (does === "case-ends") { const at = yield* startRun(caring, dir, { subject: a!, saved: {} }); if (at.kind === "ran") return tell(yield* startRun(caring, dir, { subject: a!, saved: {}, answer: { run: at.trace.run!, wait: at.trace.waitsOn!, answer: "end" } })); }
    if (does === "rerun-case") return tell(yield* startRun(caring, dir, { rerun: { run: a!, step: b!, by: who.person }, saved: {} }));
    if (does === "start") return tell(yield* startRun(buying, dir, { saved: {} }));
    const [q] = yield* openQuestions(dir, { process: buying.id });
    // The questions of a process are read from the programs Naive ships, so this made-up one is answered by its wait.
    const at = q === undefined ? yield* startRun(buying, dir, { saved: {} }) : null;
    if (at?.kind === "ran" && at.trace.waitsOn) return tell(yield* startRun(buying, dir, { saved: {}, answer: { run: at.trace.run!, wait: at.trace.waitsOn, answer: does === "end" ? "end" : "confirm", by: who.person } }));
    return tell(yield* startRun(buying, dir, { saved: {}, answer: answerTo(q!, does === "end" ? "end" : { answer: "confirm" }, who.person) }));
  })).pipe(Effect.catch((e) => Effect.sync(() => { say({ refused: e.message }); }))));
  await signOut();
};
type Said = { readonly refused?: string; readonly outcome?: string; readonly run?: string; readonly waitsOn?: string; readonly carried?: readonly string[]; readonly worked?: readonly string[]; readonly line?: { readonly rerun?: unknown; readonly carried?: readonly string[]; readonly steps?: readonly string[] } | null; readonly ok?: boolean };

if (process.argv[2] === "child") { await child(process.argv.slice(3)); process.exit(0); }

const { startPostgres } = await import("../../store/postgres/postgres-for-tests.ts");
const pg = await startPostgres();
after(() => { pg.stop(); });

/** An empty database of its own with one customer's wish in it, and whoever may ask. */
const business = async () => {
  const db = await pg.database(), dir = mkdtempSync(join(tmpdir(), "naive-rerun-pg-"));
  writeFileSync(join(dir, "naive.config.json"), "{}");
  await pg.sql(db, makeTables.pipe(Effect.andThen(found({
    business: { id: "magnanimity", name: "Magnanimity" },
    people: [{ id: "test-person", name: "Test Person", role: "founder", key: FOUNDER, aiKey: AI }, { id: "test-bookkeeper", name: "Test Bookkeeper", role: "bookkeeper", key: READER }],
    rights: { founder: { "*": ["read", "write", "approve"] }, bookkeeper: { invoice: ["read", "write"] } }, gated: [],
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
  assert.equal((await does(FOUNDER, "put", CASES, JSON.stringify(wants))).ok, true);
  return { begin, does, rows };
};
/** A business whose process ran up to its question about the money and was ended there. An order an AI wrote waits for a yes first, as in a folder. */
const ended = async () => {
  const b = await business(), first = await b.does(FOUNDER, "start");
  assert.ok(first.waitsOn, JSON.stringify(first));
  const asked = await b.does(FOUNDER, "yes");
  assert.ok(asked.worked?.includes(APPROVE), JSON.stringify(asked));
  const old = await b.does(FOUNDER, "end");
  assert.equal(old.outcome, "ended", JSON.stringify(old));
  return { ...b, old: old.run! };
};
const DONE_AGAIN = [RETURN, ORDER, APPROVE];

describe("running a process again on Postgres", { concurrency: 2 }, () => {
  test("a new run takes over what still passes, does the rest, and is finished in another program; the old run stays as it was", async () => {
    const b = await ended(), row = `select to_jsonb(run) as row from run where run = '${b.old}'`, was = await b.rows(row);
    assert.equal((await b.does(FOUNDER, "put", SUPPLIERS, JSON.stringify({ ...boxes, name: "TEST Other boxes" }))).ok, true);
    const next = await b.does(FOUNDER, "rerun", b.old, ORDER);
    assert.equal(next.outcome, "waiting", JSON.stringify(next));
    assert.notEqual(next.run, b.old);
    assert.deepEqual([next.carried, next.worked], [[SUPPLIER], DONE_AGAIN]);
    const order = async (rows: string) => (await b.rows<{ note: string }>(`select value ->> 'note' as note from ${rows}`)).map((r) => r.note);
    assert.deepEqual(await order("version where type = 'purchase-order'"), ["from TEST Boxes"], "the order a person approved stays in force");
    assert.deepEqual(await order("draft where type = 'purchase-order' and verdict is null"), ["from TEST Other boxes"], "and the new one waits for their yes");
    const done = await b.does(FOUNDER, "yes");
    assert.deepEqual([done.outcome, done.run], ["done", next.run], JSON.stringify(done));
    assert.deepEqual(done.line?.rerun, { from: b.old, step: ORDER, by: "test-person" });
    assert.deepEqual(done.line?.carried, [SUPPLIER]);
    assert.deepEqual(await b.rows(row), was);
    const last = await b.does(FOUNDER, "rerun", done.run!, APPROVE);
    assert.deepEqual([last.outcome, last.carried?.toSorted()], ["done", [RETURN, SUPPLIER, ORDER]], "a run that finished well can be run again, and so can a rerun");
  });

  test("a step before it whose records no longer pass runs again (CarriesOnlyProven)", async () => {
    const b = await ended();
    await b.does(FOUNDER, "put", SUPPLIERS, JSON.stringify({ ...boxes, status: "suspended" }));
    const next = await b.does(FOUNDER, "rerun", b.old, ORDER);
    assert.deepEqual(next.carried, []);
    assert.ok(next.worked?.includes(SUPPLIER), JSON.stringify(next));
  });

  test("it is refused for a run nobody knows, a step it has not, another process's run, and while a run is open", async () => {
    const b = await ended(), runs = "select 1 from run";
    const refused = async (why: RegExp, ...args: readonly string[]): Promise<void> => { const got = await b.does(...args); assert.match(got.refused ?? "", why, JSON.stringify(got)); };
    await refused(/no finished run nobody/, FOUNDER, "rerun", "nobody", ORDER);
    await refused(/no finished run 00000000/, FOUNDER, "rerun", "00000000-0000-4000-8000-000000000000", ORDER);
    await refused(/no step 4\.2\.4\.9.*4\.2\.4\.3 \(Write the order\)/, FOUNDER, "rerun", b.old, "4.2.4.9");
    await refused(/is a run of supply-chain\/4\.2\.4/, FOUNDER, "rerun-other", b.old, ORDER);
    assert.equal((await b.rows(runs)).length, 1, "nothing was opened");
    const open = await b.does(FOUNDER, "start");
    await refused(/under way already/, FOUNDER, "rerun", b.old, ORDER);
    assert.equal((await b.does(FOUNDER, "start")).run, open.run, "the open run stands");
  });

  test("only a person runs it again: an assistant, a borrowed name and somebody who may not read it are refused (APersonAsked)", async () => {
    const b = await ended();
    assert.match((await b.does(AI, "rerun", b.old, ORDER)).refused ?? "", /only a person runs a process again/);
    assert.match((await b.does(FOUNDER, "rerun", b.old, ORDER, "somebody-else")).refused ?? "", /only a person runs a process again/);
    assert.match((await b.does(READER, "rerun", b.old, ORDER)).refused ?? "", /no finished run/);
    assert.equal((await b.rows("select 1 from run")).length, 1);
  });

  test("a process that runs once for each record is run again for the record its run was for, and not once that has ended", async () => {
    const b = await business(), first = await b.does(FOUNDER, "case", "case-1");
    assert.ok(first.waitsOn, JSON.stringify(first));
    const old = await b.does(FOUNDER, "case-ends", "case-1");
    const next = await b.does(FOUNDER, "rerun-case", old.run!, REPLY);
    assert.deepEqual([next.outcome, next.carried], ["waiting", [SORT]], JSON.stringify(next));
    assert.deepEqual(await b.rows("select name from run order by opened"), [{ name: "4.2.6#case-1" }, { name: "4.2.6#case-1" }]);
    const again = await b.does(FOUNDER, "case-ends", "case-1");
    await b.does(FOUNDER, "put", CASES, JSON.stringify({ ...wants, severity: "P3", status: "closed" }));
    assert.match((await b.does(FOUNDER, "rerun-case", again.run!, REPLY)).refused ?? "", /case-1 has ended/);
  });

  test("the database takes the mark of a rerun with the opening, and never changes it after", async () => {
    const b = await ended();
    await b.does(FOUNDER, "rerun", b.old, ORDER);
    await assert.rejects(b.rows("do $$ begin set local role naive_app; update run set rerun = null; end $$"), (e: unknown) => /permission denied for table run/.test(JSON.stringify(e, Object.getOwnPropertyNames(e)) + String((e as { cause?: { cause?: unknown } }).cause?.cause)));
    assert.equal((await b.rows("select 1 from run where rerun is not null")).length, 1);
  });

  test("two people ask at once: one run is opened (OneRunOpen)", async () => {
    const b = await ended(), both = await Promise.all([1, 2, 3].map(() => b.does(FOUNDER, "rerun", b.old, ORDER)));
    assert.equal(both.filter((x) => x.refused === undefined).length, 1, JSON.stringify(both));
    assert.equal((await b.rows("select 1 from run where closed is null")).length, 1);
    assert.equal((await b.rows("select 1 from run")).length, 2);
  });

  test("killed at ten moments, whoever starts the process next goes on with the same rerun (StaysARerun, Finishes)", async (t) => {
    const whole = await ended(), from = performance.now();
    await whole.does(FOUNDER, "rerun", whole.old, ORDER);
    const long = performance.now() - from, left: string[] = [];
    const once = async (part: number): Promise<void> => {
      const b = await ended(), dying = b.begin(FOUNDER, "rerun", b.old, ORDER), timer = setTimeout(() => dying.kill(), long * part);
      await dying.said.catch(() => null);
      clearTimeout(timer);
      const [had] = await b.rows<{ run: string; rerun: { step?: string } | null }>("select run::text as run, rerun from run where closed is null"), when = `killed at ${part}`;
      left.push(`${part}: ${had ? "the run was open" : "no run yet"}`);
      if (had) assert.equal(had.rerun?.step, ORDER, `${when}: an open rerun always says so`);
      const next = had ? await b.does(FOUNDER, "start") : await b.does(FOUNDER, "rerun", b.old, ORDER);
      if (had) assert.equal(next.run, had.run, `${when}: ${JSON.stringify(next)}`);
      const done = await b.does(FOUNDER, "yes");
      assert.deepEqual([done.outcome, done.run, done.line?.carried], ["done", next.run, [SUPPLIER]], `${when}: ${JSON.stringify(done)}`);
      assert.equal((await b.rows("select 1 from run")).length, 2, when);
      assert.equal((await b.rows("select 1 from version where type = 'purchase-order' union all select 1 from draft where type = 'purchase-order' and verdict is null")).length, 1, `${when}: the order says what the approved one says, so it is written once and nothing waits`);
    };
    for (const pair of [[0.3, 0.4], [0.5, 0.55], [0.6, 0.65], [0.7, 0.75], [0.85, 0.95]]) await Promise.all(pair.map(once));
    t.diagnostic(left.join("; "));
    assert.ok(left.some((l) => l.endsWith("open")), "at least one was killed while its run was open");
  });
});
