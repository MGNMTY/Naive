// A person's no is kept with its reason and the day they named (EE-644), on a real Postgres. Every command is a program of
// its own, so nothing but the database carries over, and the durable engine is the real one. The process is made up for the
// test and asks no model, and the person is played by the test. The rules are those of
// docs/master/B15-programs/models/kept-no/KeptNo.tla.
//   node packages/naive/src/interfaces/tests/no-is-kept-on-postgres-test.ts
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
import { create, placeOf } from "../../engine/program/acts.ts";
import { leaving } from "../../engine/program/ask-first.ts";
import { Keeper } from "../../engine/program/keeper.ts";
import { activity, every, has, process as program, task } from "../../engine/program/program.ts";
import { startRun, type Started } from "../../engine/program/start.ts";
import { Project } from "../../records/types/project.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { signedIn, signOut } from "../signed-in.ts";
import "../../router/router.ts";

const me = fileURLToPath(import.meta.url);
const FOUNDER = "test-key-founder", AI = "test-key-founders-ai";
const PROJECTS = placeOf(Project), SUPPLIERS = placeOf(Supplier), WHY = "we do not change over; not this year";

/** Code works a project out from the supplier's name, and a person says who answers for it. */
const setUp = program({ id: "13.2.8", level: 3 }, { maxTries: 1, activities: { "13.2.8.1": activity({ title: "Set up a project", entry: has(SUPPLIERS), exit: every(PROJECTS, "has a sponsor", (r) => (r.value["sponsor"] ? null : "has none")), tasks: {
  "13.2.8.1.N1": leaving(task.code.compute({ title: "Work it out", act: create(Project), reads: [Supplier], compute: (f) => [{ id: "boxes", value: { id: "boxes", name: "TEST boxes", purpose: `TEST ONLY: change over to ${String(f.records.get(SUPPLIERS)?.[0]?.value["name"])}`, manager: "ben", status: "proposed" } }] }), ["sponsor"]),
  "13.2.8.1.N2": task.person({ title: "Say who answers for it", act: create(Project), reads: [Supplier], asks: { id: "sponsor", text: "Who answers for this project?" }, fill: ["sponsor"], confirm: {} }),
} }) } });

/** One program at work for the founder: puts a record, starts, says no or ends. Prints what came of it. */
const child = async ([does, a, b, until]: readonly string[]): Promise<void> => {
  process.env["NAIVE_KEY"] = FOUNDER;
  const say = (v: unknown): void => { process.stdout.write(`\n${JSON.stringify(v)}\n`); };
  await runPromise(signedIn((dir, who) => Effect.gen(function* () {
    if (does === "put") {
      const rec = JSON.parse(b!) as { readonly id: string };
      return say(yield* (yield* Keeper)(dir).write({ run: "by-hand", task: "test", actor: "test", person: who.person }, a!, { id: rec.id, value: rec }, [], []));
    }
    const answer = does === "no" ? { run: a!, wait: b!, answer: "reject" as const, why: WHY, by: who.person, ...(until ? { until } : {}) } : does === "end" ? { run: a!, wait: b!, answer: "end" as const } : null;
    const ran: Started = yield* startRun(setUp, dir, { saved: {}, ...(answer ? { answer } : {}) });
    say(ran.kind === "under-way" ? { refused: ran.why } : { outcome: ran.trace.outcome, why: ran.trace.why, run: ran.trace.run, wait: ran.trace.waitsOn, recorded: ran.recorded?.outcome, asks: ran.trace.lines.findLast((l) => l.wait === ran.trace.waitsOn)?.question });
  })).pipe(Effect.catch((e) => Effect.sync(() => { say({ refused: e.message }); }))));
  await signOut();
};
type Asks = { readonly records?: readonly { readonly before?: string; readonly value: Readonly<Record<string, unknown>> }[] };
type Said = { readonly refused?: string; readonly ok?: boolean; readonly outcome?: string; readonly why?: string; readonly run?: string; readonly wait?: string; readonly recorded?: string; readonly asks?: Asks };

if (process.argv[2] === "child") { await child(process.argv.slice(3)); process.exit(0); }

const { startPostgres } = await import("../../store/postgres/postgres-for-tests.ts");
const pg = await startPostgres();
after(() => { pg.stop(); });
const DAY1 = "2026-06-01T09:00:00.000Z", DAY2 = "2026-06-02T09:00:00.000Z", DAY9 = "2026-06-09T09:00:00.000Z";

/** An empty database of its own with a supplier, and the founder who may ask. */
const business = async () => {
  const db = await pg.database(), dir = mkdtempSync(join(tmpdir(), "naive-kept-no-pg-"));
  writeFileSync(join(dir, "naive.config.json"), "{}");
  await pg.sql(db, makeTables.pipe(Effect.andThen(found({
    business: { id: "magnanimity", name: "Magnanimity" }, people: [{ id: "test-person", name: "Test Person", role: "founder", key: FOUNDER, aiKey: AI }],
    rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
  })), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  const begin = (day: string, ...args: readonly string[]) => {
    const p = spawn(process.execPath, [me, "child", ...args], { env: { ...process.env, NODE_TEST_CONTEXT: undefined, NAIVE_NOW: day, NAIVE_DATABASE_URL: pg.url("naive_app", db), NAIVE_JOBS_URL: pg.url("naive_jobs", db) }, stdio: ["ignore", "pipe", "pipe"] });
    let out = "", err = "";
    p.stdout.on("data", (x) => { out += String(x); }); p.stderr.on("data", (x) => { err += String(x); });
    return { kill: () => p.kill("SIGKILL"), said: new Promise<Said>((done, fail) => p.on("close", () => { try { done(JSON.parse(out.trim().split("\n").at(-1)!) as Said); } catch { fail(new Error(`it said nothing: ${err.slice(-2000)}`)); } })) };
  };
  const does = (day: string, ...args: readonly string[]) => begin(day, ...args).said;
  const supplier = async (name: string): Promise<void> => { const w = await does(DAY1, "put", SUPPLIERS, JSON.stringify({ id: "sup-1", name, supplies: ["boxes"], status: "approved" })); assert.equal(w.ok, true, JSON.stringify(w)); };
  const noes = async (): Promise<readonly { readonly by: string; readonly why: string; readonly until?: string }[]> => (await pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe<{ noes: readonly { by: string; why: string }[] | null }>("select ended -> 'noes' as noes from run where ended is not null order by closed desc limit 1"))))[0]?.noes ?? [];
  await supplier("TEST Boxes");
  const t = await does(DAY1, "start");
  assert.ok(t.wait?.startsWith("confirm/"), JSON.stringify(t));
  /** Ends the run where it asks to try again. */
  const ends = async (n: Said): Promise<Said> => { assert.ok(n.wait?.startsWith("end-or-retry/"), JSON.stringify(n)); return does(DAY1, "end", n.run!, n.wait!); };
  return { begin, does, supplier, noes, ends, run: t.run!, wait: t.wait! };
};

describe("a person's no is kept, on Postgres", { concurrency: 2 }, () => {
  test("the next run asks nobody, and a changed supplier brings the question back with what they said", async () => {
    const b = await business();
    await b.ends(await b.does(DAY1, "no", b.run, b.wait));
    assert.deepEqual((await b.noes()).map((n) => [n.by, n.why]), [["test-person", WHY]]);
    const next = await b.does(DAY2, "start");
    assert.deepEqual([next.wait, next.recorded], [undefined, "incomplete"], JSON.stringify(next));
    assert.match(next.why!, /test-person said no to boxes on 2026-06-01: we do not change over; not this year/);
    await b.supplier("TEST Crates");
    const again = await b.does(DAY2, "start"), [asked] = again.asks?.records ?? [];
    assert.equal(asked?.value["purpose"], "TEST ONLY: change over to TEST Crates", JSON.stringify(again));
    assert.match(asked?.before ?? "", /sup-1 changed since test-person said no on 2026-06-01/);
  });

  test("the day they named brings it back", async () => {
    const b = await business();
    await b.ends(await b.does(DAY1, "no", b.run, b.wait, "2026-06-09"));
    assert.equal((await b.does(DAY2, "start")).wait, undefined);
    assert.ok((await b.does(DAY9, "start")).asks?.records?.[0]?.before?.includes("2026-06-09 is the day"));
  });

  test("a program killed at five moments while it takes the no keeps it, and the next run asks nobody", async () => {
    const b = await business();
    let n: Said = { run: b.run, wait: b.wait };
    // A start that only reads where the run stands takes about as long as the way to the no, so the moments fit a slow computer too.
    const began = performance.now();
    await b.does(DAY1, "start");
    const whole = performance.now() - began;
    for (const part of [0.7, 0.85, 1, 1.1, 1.25]) { const p = b.begin(DAY1, "no", b.run, b.wait); p.said.catch(() => null); await sleep(whole * part); p.kill(); await sleep(50); }
    // Whatever the last one had come to, starting the process carries the same run on with the answer it was given.
    n = await b.does(DAY1, "start");
    if (n.wait?.startsWith("confirm/")) n = await b.does(DAY1, "no", n.run!, n.wait);
    assert.equal(n.run, b.run, "the same run goes on");
    await b.ends(n);
    assert.deepEqual((await b.noes()).map((x) => [x.by, x.why]), [["test-person", WHY]]);
    assert.equal((await b.does(DAY2, "start")).wait, undefined);
  });
});
