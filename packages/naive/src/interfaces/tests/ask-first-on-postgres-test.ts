// A new record that lacks what only a person can say, on a real Postgres (EE-582, ../../engine/program/ask-first.ts). Every
// command is a program of its own, so nothing but the database carries over, and the durable engine is the real one. The
// process is made up for the test and asks no model.
//   node packages/naive/src/interfaces/tests/ask-first-on-postgres-test.ts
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
import { leaving } from "../../engine/program/ask-first.ts";
import { Keeper } from "../../engine/program/keeper.ts";
import { activity, every, has, process as programFor, task } from "../../engine/program/program.ts";
import { startRun } from "../../engine/program/start.ts";
import { Project } from "../../records/types/project.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { signedIn, signOut } from "../signed-in.ts";
import "../../router/router.ts";

const me = fileURLToPath(import.meta.url), FOUNDER = "test-key-founder", PROJECTS = placeOf(Project), SUPPLIERS = placeOf(Supplier);
const settingUp = programFor({ id: "13.2.3", level: 3 }, { maxTries: 1, activities: { "13.2.3.1": activity({
  title: "Set up a project", entry: has(SUPPLIERS), exit: every(PROJECTS, "has a sponsor", (r) => (r.value["sponsor"] ? null : "has none")),
  tasks: {
    "13.2.3.1.N1": leaving(task.code.compute({ title: "Set the project up", act: create(Project), reads: [Supplier], compute: (f) => [{ id: "boxes", value: { id: "boxes", name: "TEST boxes", purpose: `TEST ONLY: ${String(f.records.get(SUPPLIERS)?.[0]?.value["name"])}` } }] }), ["sponsor"]),
    "13.2.3.1.N2": task.person({ title: "Say who answers for it", act: create(Project), reads: [Supplier], asks: { id: "sponsor", text: "Who answers for this project?" }, fill: ["sponsor"], confirm: {} }),
  },
}) } });

type Said = { readonly refused?: string; readonly ok?: boolean; readonly outcome?: string; readonly run?: string; readonly waitsOn?: string; readonly shown?: Readonly<Record<string, unknown>> };
/** One program at work as the founder: puts a supplier, starts the process, or answers its open question. Prints what came of it. */
const child = async ([does, a]: readonly string[]): Promise<void> => {
  process.env["NAIVE_KEY"] = FOUNDER;
  const say = (v: Said): void => { process.stdout.write(`\n${JSON.stringify(v)}\n`); };
  await runPromise(signedIn((dir, who) => Effect.gen(function* () {
    if (does === "put") {
      const value = { id: "sup-1", name: a, status: "approved", supplies: ["boxes"] };
      const w = yield* (yield* Keeper)(dir).write({ run: "by-hand", task: "test", actor: "test", person: who.person }, SUPPLIERS, { id: "sup-1", value }, [], []);
      return say({ ok: w.ok, ...(w.error === undefined ? {} : { refused: w.error }) });
    }
    let ran = yield* startRun(settingUp, dir, { saved: {} });
    if (ran.kind === "ran" && does !== "start") ran = yield* startRun(settingUp, dir, { saved: {}, answer: { run: ran.trace.run!, wait: String(ran.trace.waitsOn), by: who.person, ...(does === "no" ? { answer: "reject" as const } : { answer: "confirm" as const, ...(a ? { fill: { sponsor: a } } : {}) }) } });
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

/** An empty database of its own with one supplier in it and one founder. */
const business = async () => {
  const db = await pg.database(), dir = mkdtempSync(join(tmpdir(), "naive-ask-first-pg-"));
  writeFileSync(join(dir, "naive.config.json"), "{}");
  await pg.sql(db, makeTables.pipe(Effect.andThen(found({ business: { id: "magnanimity", name: "Magnanimity" }, people: [{ id: "test-person", name: "Test Person", role: "founder", key: FOUNDER }], rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [] })), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  const does = (...args: readonly string[]): Promise<Said> => new Promise((done, fail) => {
    const p = spawn(process.execPath, [me, "child", ...args], { cwd: dir, env: { ...process.env, NODE_TEST_CONTEXT: undefined, NAIVE_DATABASE_URL: pg.url("naive_app", db), NAIVE_JOBS_URL: pg.url("naive_jobs", db) }, stdio: ["ignore", "pipe", "pipe"] });
    let out = "", err = "";
    p.stdout.on("data", (x) => { out += String(x); }); p.stderr.on("data", (x) => { err += String(x); });
    p.on("close", () => { try { done(JSON.parse(out.trim().split("\n").at(-1)!) as Said); } catch { fail(new Error(`it said nothing: ${err.slice(-2000)}`)); } });
  });
  const rows = <A extends object>(q: string) => pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe<A>(q)));
  assert.deepEqual(await does("put", "Boxes Ltd"), { ok: true });
  /** Everything the database holds of the project, live or as a draft. */
  const project = async () => ({ live: await rows<{ n: number; person: string; value: Readonly<Record<string, unknown>> }>("select n, person, value from version where type = 'project'"), drafts: (await rows("select 1 from draft where type = 'project'")).length });
  return { does, rows, project };
};
const none = { live: [], drafts: 0 };

describe("asking a person before a record exists, on Postgres", { concurrency: 3 }, () => {
  test("nothing is written until they answer, and their yes writes it once, as them, with what it rests on", async () => {
    const b = await business(), t = await b.does("start");
    assert.deepEqual(t.shown, { id: "boxes", name: "TEST boxes", purpose: "TEST ONLY: Boxes Ltd" }, JSON.stringify(t));
    assert.deepEqual(await b.project(), none);
    const done = await b.does("yes", "ana");
    assert.deepEqual([done.outcome, done.run], ["done", t.run], JSON.stringify(done));
    const { live, drafts } = await b.project();
    assert.deepEqual([drafts, live.map((v) => [v.n, v.person, v.value["sponsor"]])], [0, [[1, "test-person", "ana"]]]);
    assert.deepEqual(await b.rows("select on_type, on_id, on_n from rests_on where type = 'project'"), [{ on_type: "supplier", on_id: "sup-1", on_n: 1 }]);
  });

  test("the supplier changes while the question stands: their words are kept, and only a yes to the new words counts", async () => {
    const b = await business();
    await b.does("start");
    await b.does("put", "Crates Ltd");
    // The run looks again when it is next opened, so the yes below is to the words as they stand now.
    const seen = await b.does("start");
    assert.equal(seen.shown?.["purpose"], "TEST ONLY: Crates Ltd", JSON.stringify(seen));
    assert.deepEqual(await b.project(), none);
    await b.does("yes", "ana");
    assert.equal((await b.project()).live[0]?.value["purpose"], "TEST ONLY: Crates Ltd");
    assert.deepEqual(await b.rows("select on_n from rests_on where type = 'project'"), [{ on_n: 2 }]);
  });

  test("a no leaves nothing in the database", async () => {
    const b = await business();
    await b.does("start");
    assert.match(String((await b.does("no")).waitsOn), /^end-or-retry\//);
    assert.deepEqual(await b.project(), none);
  });
});
