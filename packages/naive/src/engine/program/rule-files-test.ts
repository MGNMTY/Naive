// A hand-written rule on a business whose records are on Postgres (./rule-files.ts). A `when` rule and a rule task read files
// by the path a record has in a folder. On a database there is no folder, and a rule that finds nothing says the business
// has none, so an activity counted as met with nothing done.
//
// Real: a Postgres of the test's own with its tables and rights, the runner and the durable engine, and `recordsUnder` and
// `departmentsOf`, which the rules of every function read through. Made up: the two activities, on Finance 9.1.1.
//   node packages/naive/src/engine/program/rule-files-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted, Result } from "effect";
import { IoError, type NaiveError } from "../../core/effect/errors.ts";
import { Files, type FilesShape, NodeFs } from "../../core/effect/fs.ts";
import { runPromise } from "../../core/effect/run.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive } from "../../store/postgres/records.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { departmentsOf, lastFinished, readRecord, recordsUnder } from "../workflow-facts.ts";
import type { CodeBody, CodeStep, Test } from "./code.ts";
import { onPostgres } from "./postgres-keeper.ts";
import { activity, asWhen, has, process as programFor, task, type Activity, type Rec } from "./program.ts";
import { onRecords } from "./rule-files.ts";
import { startRun } from "./start.ts";
import "../../router/router.ts";

const TODAY = "2027-05-01", FOUNDER = "test-key-founder", REQUESTS = "operations/requests";
process.env["NAIVE_NOW"] = `${TODAY}T09:00:00Z`;
const pg = await startPostgres();
after(() => { pg.stop(); });

const request = (id: string, status = "requested") => ({ id, wants: "budget", about: `Test ${id}`, from: "9.1.1.1", raised: TODAY, status });
const by = (step: string, run: Test): CodeStep => ({ element: null, from: "finance/test", step, kind: "test", run });
const someRequest: Test = Effect.fnUntraced(function* (ctx) {
  const n = (yield* recordsUnder(ctx.dir, REQUESTS)).length;
  return { holds: n > 0, why: `the business has ${n} requests` };
});
const twoFunctions: Test = Effect.fnUntraced(function* (ctx) {
  const n = (yield* departmentsOf(ctx.dir)).length;
  return { holds: n > 1, why: `the business runs ${n} functions` };
});
const fromOf = (id: string): string => `from-${id.replaceAll(".", "-")}`;
/** An activity that is needed when its rule says so, and leaves one request. */
const asks = (id: string, run: Test): Activity => activity({
  title: `Test ${id}`, entry: { says: "a day begins", reads: [], holds: () => true }, exit: { says: "it asked", reads: [REQUESTS], check: (f) => ({ ok: !!f.records.get(REQUESTS)?.some((r) => r.id === fromOf(id)), why: "it asked" }) },
  when: [asWhen(by(id, run))],
  tasks: { [`${id}.N1`]: task.code.compute({ title: "Ask", reads: [], writes: REQUESTS, compute: (): readonly Rec[] => [{ id: fromOf(id), value: request(fromOf(id)) }] }) },
});
const finance = { id: "9.1.1", level: 3, apqc: { name: "Perform planning, budgeting and forecasting" } };

/** Runs the activities once in a business that holds these requests, or twice, and says how it ended and which requests it holds then. */
const ran = async (activities: Readonly<Record<string, Activity>>, holds: readonly string[], twice = false) => {
  const db = await pg.database();
  await pg.sql(db, makeTables.pipe(Effect.andThen(found({
    business: { id: "test", name: "Test" }, people: [{ id: "test-person", name: "Test Person", role: "founder", key: FOUNDER }],
    rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
  })), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  process.env["NAIVE_JOBS_URL"] = pg.url("naive_jobs", db);
  const rt = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)), maxConnections: 6 }))));
  try {
    const held = await rt.context();
    return await runPromise(Effect.gen(function* () {
      const records = yield* Records, who = yield* records.connect(FOUNDER);
      for (const id of holds) yield* records.change(who, { type: "request", id, base: 0, value: request(id), reads: "as before" });
      const start = onPostgres(FOUNDER, () => startRun(programFor(finance, { activities }), "/no-folder", { saved: {} })), did = yield* start, next = twice ? yield* start : null;
      assert.ok(did.kind === "ran", "the run starts");
      return { trace: did.trace, again: next?.kind === "ran" ? next.trace : null, recorded: did.recorded, requests: (yield* records.list(who, "request")).map((k) => k.id).toSorted() };
    }).pipe(Effect.provideContext(held)));
  } finally { await rt.dispose(); }
};

test("a `when` rule sees the records the tables hold, so its activity opens and writes", async () => {
  const { trace, requests } = await ran({ "9.1.1.1": asks("9.1.1.1", someRequest) }, ["a"]);
  assert.deepEqual([trace.outcome, requests], ["done", ["a", fromOf("9.1.1.1")]]);
});

test("a `when` rule that finds no record where the tables hold none says the activity is not needed now", async () => {
  const { trace, requests } = await ran({ "9.1.1.1": asks("9.1.1.1", someRequest) }, []);
  assert.deepEqual([trace.outcome, requests], ["done", []]);
  assert.match(String(trace.lines.find((l) => l.activity === "9.1.1.1")?.note), /not needed now .*has 0 requests/);
});

test("a `when` rule about what no table holds is refused by name: its activity is never met, and the others go on", async () => {
  const { trace, recorded, requests } = await ran({ "9.1.1.1": asks("9.1.1.1", twoFunctions), "9.1.1.2": asks("9.1.1.2", someRequest) }, ["a"]);
  assert.deepEqual(requests, ["a", fromOf("9.1.1.2")], "the activity after it still does its work");
  assert.equal(trace.outcome, "waiting", "the run is not done");
  assert.match(trace.why, /9\.1\.1\.1 .*venture\.json/);
  assert.ok(!trace.lines.some((l) => l.activity === "9.1.1.1" && l.state === "met"), "nothing says it is met");
  assert.notEqual(recorded?.outcome, "done", "the run log does not say done");
  assert.ok(!recorded?.steps?.includes("9.1.1.1"), "nor names it among what is met");
});

test("a rule task about what no table holds fails by name", async () => {
  const run: CodeBody = Effect.fnUntraced(function* (ctx) { return { ok: (yield* departmentsOf(ctx.dir)).length === 0, why: "the business runs no function" }; });
  const rules = activity({ title: "Test", entry: has(REQUESTS), exit: { says: "ok", reads: [], check: () => ({ ok: true, why: "ok" }) }, tasks: { "9.1.1.1.N1": task.code.rule("Check", { element: null, from: "finance/test", step: "check", kind: "body", run }) } });
  const { trace } = await ran({ "9.1.1.1": rules }, ["a"]);
  assert.notEqual(trace.outcome, "done");
  assert.match(trace.lines.map((l) => l.note).join("\n"), /venture\.json/);
});

/** Asks through a store that holds these records. */
const asked = <A>(rule: (_dir: string) => Effect.Effect<A, NaiveError, "kernel/Files">, holds: Readonly<Record<string, readonly Rec[]>> = {}) =>
  runPromise(onRecords((place) => Effect.succeed(holds[place] ?? []), "/no-folder", rule("/no-folder")).pipe(Effect.result));

test("a rule reads a record a type keeps by itself, and the records of a folder under the names their files have", async () => {
  assert.deepEqual(await asked((dir) => readRecord(dir, "governance/board.json"), { "governance/board": [{ id: "board", value: { boards: ["Test"] } }] }), Result.succeed({ boards: ["Test"] }));
  assert.deepEqual(await asked((dir) => readRecord(dir, "governance/board.json")), Result.succeed(null), "none is there");
  assert.deepEqual(await asked((dir) => recordsUnder(dir, "decisions", ".decision.json"), { decisions: [{ id: "b", value: { id: "b" } }, { id: "a", value: { id: "a" } }] }),
    Result.succeed([{ name: "a.decision.json", record: { id: "a" } }, { name: "b.decision.json", record: { id: "b" } }]));
});

test("a rule that takes a file it cannot read for one that is not there is refused all the same, and names each", async () => {
  const got = await asked((dir) => Effect.zip(departmentsOf(dir), recordsUnder(dir, "no-such-folder")));
  assert.ok(Result.isFailure(got) && got.failure._tag === "Refused");
  assert.match(got.failure.message, /venture\.json and no-such-folder/);
});

test("a rule reads records of a type that has no route of its own", async () => {
  assert.deepEqual(await asked((dir) => recordsUnder(dir, "operations/handoffs"), { handoff: [{ id: "a", value: { id: "a" } }] }), Result.succeed([{ name: "a.json", record: { id: "a" } }]));
});

test("a path below a record, the business's own folder and a file's date are not records, so each is refused", async () => {
  const files = (does: (_fs: FilesShape, _dir: string) => Effect.Effect<unknown, NaiveError>) => asked((dir) => Effect.flatMap(Files, (fs) => does(fs, dir)), { competitor: [{ id: "a", value: { id: "a" } }] });
  for (const [does, names] of [[(fs, dir) => fs.exists(`${dir}/competitors/a/notes/b.json`), /competitors\/a\/notes\/b\.json/], [(fs, dir) => fs.list(dir), /the list of its folders/], [(fs, dir) => fs.stat(`${dir}/competitors/a.json`), /when competitors\/a\.json was saved/]] as const satisfies readonly (readonly [Parameters<typeof files>[0], RegExp])[]) {
    const got = await files(does);
    assert.ok(Result.isFailure(got) && got.failure._tag === "Refused" && names.test(got.failure.message), String(names));
  }
});

test("a rule reads what the code itself ships as it is, because that is no part of the business", async () => {
  const own = new URL("./code.ts", import.meta.url).pathname;
  assert.deepEqual(await asked(() => Effect.flatMap(Files, (fs) => fs.exists(own))), Result.succeed(true));
});

test("a rule that counts from its process's last finished run reads the run log the tables keep", async () => {
  const sinceLast: Test = Effect.fnUntraced(function* (ctx) { const at = yield* lastFinished(ctx); return { holds: at === null, why: `it last finished ${at ?? "never"}` }; });
  const { trace, again } = await ran({ "9.1.1.1": asks("9.1.1.1", sinceLast) }, ["a"], true);
  assert.equal(trace.outcome, "done");
  assert.match(String(again?.lines.find((l) => l.activity === "9.1.1.1")?.note), /not needed now .*it last finished 2027-05-01/);
});

test("a store that cannot be reached is a failure, never a business with no records", async () => {
  const got = await runPromise(onRecords(() => Effect.fail(new IoError({ path: "store", op: "read", cause: "gone" })), "/no-folder", recordsUnder("/no-folder", REQUESTS)).pipe(Effect.result));
  assert.ok(Result.isFailure(got) && got.failure._tag === "IoError");
});
