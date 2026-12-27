// An answer for a second record of one type is written beside the first, on a real Postgres (RL-19, ../../engine/program/
// lacks.ts). Marketing and Sales met it: the second sales order took the first one's id, so the first was left only as an
// older version. Every command is a program of its own, so nothing but the database carries over. The process is made up
// for the test and asks no model.
//   node packages/naive/src/interfaces/tests/way-through-on-postgres-test.ts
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
import { activity, every, process as programFor, task, type Guard } from "../../engine/program/program.ts";
import { startRun } from "../../engine/program/start.ts";
import { Goal } from "../../records/types/goal.record.ts";
import { SalesOrder } from "../../records/types/sales-order.record.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { signedIn, signOut } from "../signed-in.ts";
import "../../router/router.ts";

const me = fileURLToPath(import.meta.url), FOUNDER = "test-key-founder", ORDERS = placeOf(SalesOrder), GOALS = placeOf(Goal);
const TWO = "two customers or more have placed an order";
const twoBuy: Guard = { says: TWO, reads: [ORDERS], holds: (f) => new Set((f.records.get(ORDERS) ?? []).flatMap((r) => r.value["customer"] ?? [])).size > 1 };
const selling = programFor({ id: "13.2.3", level: 3 }, { maxTries: 1, activities: { "13.2.3.1": activity({
  title: "Set a goal for the key customers", entry: twoBuy, exit: every(GOALS, "is there", () => null),
  tasks: { "13.2.3.1.N1": task.code.compute({ title: "Write the goal", act: create(Goal), reads: [SalesOrder], compute: () => [{ id: "goal-1", value: { id: "goal-1", statement: "TEST ONLY: sell ten boxes", kind: "product" } }] }) },
}) } });

type Value = Readonly<Record<string, unknown>>;
type Asked = { readonly place: string; readonly fill: readonly string[]; readonly checks: unknown; readonly until: unknown; readonly back: string | null; readonly there: string | null };
type Said = { readonly refused?: string; readonly outcome?: string; readonly run?: string; readonly why?: string; readonly asked?: readonly Asked[] };
/** One program at work as the founder: starts the process, or answers the question that is open with these fields. */
const child = async ([fill]: readonly string[]): Promise<void> => {
  process.env["NAIVE_KEY"] = FOUNDER;
  const say = (v: Said): void => { process.stdout.write(`\n${JSON.stringify(v)}\n`); };
  await runPromise(signedIn((dir, who) => Effect.gen(function* () {
    let ran = yield* startRun(selling, dir, { saved: {} });
    if (ran.kind === "ran" && fill !== undefined) ran = yield* startRun(selling, dir, { saved: {}, answer: { run: ran.trace.run!, wait: String(ran.trace.waitsOn), by: who.person, answer: "confirm", records: { [ORDERS]: { answer: "confirm", fill: JSON.parse(fill) as Value } } } });
    if (ran.kind === "under-way") return say({ refused: ran.why });
    const t = ran.trace, q = t.lines.findLast((l) => l.wait === t.waitsOn)?.question;
    say({ outcome: t.outcome, run: t.run!, why: t.why, ...(q?.kind === "lacks" ? { asked: q.records.map((r) => ({ place: r.place, fill: r.fill, checks: r.checks ?? null, until: r.until ?? null, back: r.back ?? null, there: r.there ?? null })) } : {}) });
  })).pipe(Effect.catch((e) => Effect.sync(() => { say({ refused: e.message }); }))));
  await signOut();
};

if (process.argv[2] === "child") { await child(process.argv.slice(3)); process.exit(0); }

const { startPostgres } = await import("../../store/postgres/postgres-for-tests.ts");
const pg = await startPostgres();
after(() => { pg.stop(); });

/** An empty database of its own with one supplier in it and one founder. */
const business = async () => {
  const db = await pg.database(), dir = mkdtempSync(join(tmpdir(), "naive-way-through-pg-"));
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
  const orders = () => rows<{ id: string; value: Value }>("select id, value from version where type = 'sales-order' order by id");
  return { does, orders };
};
const order = (customer: string): string => JSON.stringify({ customer, issue_date: "2026-12-27", lines: [{ id: "l-1", description: "TEST ONLY", quantity: 1 }] });

describe("a second record of one type, on Postgres", { concurrency: 2 }, () => {
  test("the answer is written beside the first record, and is not sent back", async () => {
    const b = await business();
    await b.does();
    const next = await b.does(order("test-bakery"));
    assert.deepEqual(next.asked?.map((a) => [a.place, a.there, a.back]), [[ORDERS, null, null]], JSON.stringify(next));
    const done = await b.does(order("test-cafe"));
    assert.equal(done.outcome, "done", JSON.stringify(done));
    assert.deepEqual((await b.orders()).map((o) => [o.id, o.value["customer"]]), [["sales-order-1", "test-bakery"], ["sales-order-2", "test-cafe"]]);
  });
});
