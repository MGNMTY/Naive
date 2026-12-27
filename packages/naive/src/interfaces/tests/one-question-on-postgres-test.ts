// One question that waits for a person holds up only the work that needs its answer (EE-645), on a real Postgres. Every
// command is a program of its own, so nothing but the database carries over, and the durable engine is the real one. The
// process is made up for the test and asks no model, and the person is played by the test. The rules are those of
// docs/master/B15-programs/models/one-question/OneQuestion.tla.
//   node packages/naive/src/interfaces/tests/one-question-on-postgres-test.ts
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
import { create, modify, placeOf } from "../../engine/program/acts.ts";
import { Keeper } from "../../engine/program/keeper.ts";
import { activity, every, has, process as program, task, type Activity, type Rec } from "../../engine/program/program.ts";
import { startRun, type Started } from "../../engine/program/start.ts";
import { Project } from "../../records/types/project.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { signedIn, signOut } from "../signed-in.ts";
import "../../router/router.ts";

const me = fileURLToPath(import.meta.url);
const FOUNDER = "test-key-founder", AI = "test-key-founders-ai";
const PROJECTS = placeOf(Project), SUPPLIERS = placeOf(Supplier);
const project = (id: string): Rec["value"] => ({ id, name: `TEST ${id}`, purpose: "TEST ONLY", sponsor: "ana", manager: "ben", status: "proposed" });

/** Asks a person to say yes to one project. It reads no other, so the questions stand beside each other. */
const asks = (id: string, at: string): Activity => activity({ title: `Approve ${id}`, entry: has(SUPPLIERS), exit: every(PROJECTS, `${id} is active`, (r) => (r.id === id && r.value["status"] !== "active" ? `${id} is not active` : null)), tasks: {
  [`${at}.N1`]: task.person({ title: "Say yes", act: modify(Project, ["status"]), reads: [], asks: { id: "go", text: `Go ahead with ${id}?` }, only: (r) => r.id === id && r.value["status"] !== "active", confirm: { status: "active" } }),
} });
/** Two questions, then work that needs neither, and work that waits for the first. */
const three = program({ id: "13.2.7", level: 3 }, { maxTries: 1, activities: {
  "13.2.7.1": asks("one", "13.2.7.1"),
  "13.2.7.2": asks("two", "13.2.7.2"),
  "13.2.7.3": activity({ title: "Set up the free one", entry: has(SUPPLIERS), exit: every(PROJECTS, "is there", () => null), tasks: {
    "13.2.7.3.N1": task.code.compute({ title: "Write it", act: create(Project, "id", { ids: ["free"] }), reads: [Supplier], compute: () => [{ id: "free", value: project("free") }] }),
  } }),
} });

/** One program at work for the founder: puts a record, starts, or answers. Prints what came of it. */
const child = async ([does, a, b]: readonly string[]): Promise<void> => {
  process.env["NAIVE_KEY"] = FOUNDER;
  const say = (v: unknown): void => { process.stdout.write(`\n${JSON.stringify(v)}\n`); };
  await runPromise(signedIn((dir, who) => Effect.gen(function* () {
    if (does === "put") {
      const rec = JSON.parse(b!) as { readonly id: string };
      return say(yield* (yield* Keeper)(dir).write({ run: "by-hand", task: "test", actor: "test", person: who.person }, a!, { id: rec.id, value: rec }, [], []));
    }
    const ran: Started = yield* startRun(three, dir, { saved: {}, ...(does === "answer" ? { answer: { run: a!, wait: b!, answer: "confirm" as const, by: who.person } } : {}) });
    say(ran.kind === "under-way" ? { refused: ran.why } : { outcome: ran.trace.outcome, run: ran.trace.run, waits: [...(ran.trace.waitsOn ? [ran.trace.waitsOn] : []), ...(ran.trace.alsoWaitsOn ?? [])] });
  })).pipe(Effect.catch((e) => Effect.sync(() => { say({ refused: e.message }); }))));
  await signOut();
};
type Said = { readonly refused?: string; readonly ok?: boolean; readonly outcome?: string; readonly run?: string; readonly waits?: readonly string[] };

if (process.argv[2] === "child") { await child(process.argv.slice(3)); process.exit(0); }

const { startPostgres } = await import("../../store/postgres/postgres-for-tests.ts");
const pg = await startPostgres();
after(() => { pg.stop(); });
type Value = Readonly<Record<string, unknown>>;

/** An empty database of its own with a supplier and the two projects that are asked about, and the founder who may ask. */
const business = async () => {
  const db = await pg.database(), dir = mkdtempSync(join(tmpdir(), "naive-one-question-pg-"));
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
  /** The projects by id, with their status and how many versions each has. */
  const projects = async (): Promise<Readonly<Record<string, readonly [status: unknown, versions: number]>>> => Object.fromEntries((await rows<{ id: string; status: string; n: number }>("select distinct on (id) id, value ->> 'status' as status, n from version where type = 'project' order by id, n desc")).map((r) => [r.id, [r.status, Number(r.n)]]));
  for (const [place, v] of [[SUPPLIERS, { id: "sup-1", name: "TEST Boxes", supplies: ["boxes"], status: "approved" }], [PROJECTS, project("one")], [PROJECTS, project("two")]] as const) await put(place, v);
  const t = await does("start");
  assert.deepEqual([t.outcome, t.waits?.length], ["waiting", 2], JSON.stringify(t));
  return { begin, does, projects, run: t.run!, one: t.waits![0]!, two: t.waits![1]! };
};
const DONE = { free: ["proposed", 1], one: ["active", 2], two: ["active", 2] };

describe("one question holds up only the work that needs it, on Postgres", { concurrency: 2 }, () => {
  test("the free work is done and two questions stand, and they are answered in the other order (EachAnswerOnce)", async () => {
    const b = await business();
    assert.deepEqual((await b.projects())["free"], ["proposed", 1]);
    const next = await b.does("answer", b.run, b.two);
    assert.deepEqual([next.outcome, next.waits], ["waiting", [b.one]], JSON.stringify(next));
    assert.deepEqual([(await b.does("answer", b.run, b.one)).outcome, await b.projects()], ["done", DONE]);
  });

  test("two people answer at the same moment: one is taken, the other is told or taken, and none is lost", async () => {
    const b = await business();
    await Promise.all([b.does("answer", b.run, b.one), b.does("answer", b.run, b.two)]);
    for (const wait of [b.one, b.two]) { const at = await b.does("start"); if (at.waits?.includes(wait)) await b.does("answer", b.run, wait); }
    assert.deepEqual(await b.projects(), DONE);
  });

  test("a program killed at six moments while it takes one answer keeps that answer and the other question (oq-loses.cfg, oq-order.cfg)", async () => {
    await Promise.all([0, 1].map(async (lane) => {
      for (const ms of [500, 800, 1100, 1400, 1800, 2300].filter((_, i) => i % 2 === lane)) {
        const b = await business(), going = b.begin("answer", b.run, b.two), said = going.said.then(() => true, () => false);
        await sleep(ms);
        going.kill();
        await said;
        const at = await b.does("start");
        // Killed before the answer was kept, both questions stand. Killed after, only the other one does, as it was put.
        const left = at.waits ?? [];
        assert.ok(at.outcome === "waiting" && left.includes(b.one) && left.every((w) => w === b.one || w === b.two), `${ms}: ${JSON.stringify(at)}`);
        for (const wait of left) await b.does("answer", b.run, wait);
        assert.deepEqual(await b.projects(), DONE, `${ms}: ${JSON.stringify(at)}`);
      }
    }));
  });
});
