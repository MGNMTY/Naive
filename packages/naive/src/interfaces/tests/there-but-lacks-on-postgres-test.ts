// A record that is there but lacks what the waiting work checks is asked about for just that part, on a real Postgres (RL-16,
// ../../engine/program/wants.ts). Marketing and Sales met it: the product was written down without a word on whether it is
// on sale, and the work stayed held with nobody asked. Every command is a program of its own, so nothing but the
// database carries over. The process is made up for the test and asks no model.
//   node packages/naive/src/interfaces/tests/there-but-lacks-on-postgres-test.ts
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
import { Product } from "../../records/types/product.record.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { signedIn, signOut } from "../signed-in.ts";
import "../../router/router.ts";

const me = fileURLToPath(import.meta.url), FOUNDER = "test-key-founder", PRODUCTS = placeOf(Product), GOALS = placeOf(Goal);
const ON_SALE = "a product is on sale";
const onSale: Guard = { says: ON_SALE, reads: [PRODUCTS], holds: (f) => (f.records.get(PRODUCTS) ?? []).some((r) => r.value["status"] === "live") };
const selling = programFor({ id: "13.2.3", level: 3 }, { maxTries: 1, activities: { "13.2.3.1": activity({
  title: "Set a goal for what is on sale", entry: onSale, exit: every(GOALS, "is there", () => null),
  tasks: { "13.2.3.1.N1": task.code.compute({ title: "Write the goal", act: create(Goal), reads: [Product], compute: () => [{ id: "goal-1", value: { id: "goal-1", statement: "TEST ONLY: sell ten boxes", kind: "product" } }] }) },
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
    if (ran.kind === "ran" && fill !== undefined) ran = yield* startRun(selling, dir, { saved: {}, answer: { run: ran.trace.run!, wait: String(ran.trace.waitsOn), by: who.person, answer: "confirm", records: { [PRODUCTS]: { answer: "confirm", fill: JSON.parse(fill) as Value } } } });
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
  const db = await pg.database(), dir = mkdtempSync(join(tmpdir(), "naive-there-but-lacks-pg-"));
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
  const products = () => rows<{ person: string; value: Value }>("select person, value from version where type = 'product'");
  return { does, products };
};
const BOXES: Value = { id: "boxes", name: "TEST boxes", description: "TEST ONLY: boxes of parts" };

describe("a record that is there but lacks something, on Postgres", { concurrency: 2 }, () => {
  test("it is asked about for just that part, and the answer adds it to the record and sets the work going", async () => {
    const b = await business(), first = await b.does(), short = JSON.stringify(BOXES);
    await b.does(short);
    const taken = await b.does(short);
    assert.deepEqual([taken.outcome, taken.run, taken.asked], ["waiting", first.run, undefined], `they stood by their words, so this run asks no more: ${JSON.stringify(taken)}`);
    const next = await b.does();
    assert.notEqual(next.run, first.run);
    assert.deepEqual(next.asked?.map((a) => [a.place, a.there, a.fill, a.checks, a.until]), [[PRODUCTS, "test-boxes", [], [{ field: "status", has: ["live"] }], [ON_SALE]]], JSON.stringify(next));
    const done = await b.does(JSON.stringify({ status: "live" }));
    assert.deepEqual([done.outcome, done.run], ["done", next.run], JSON.stringify(done));
    assert.deepEqual((await b.products()).map((v) => [v.person, v.value["name"], v.value["status"]]), [["test-person", BOXES["name"], undefined], ["test-person", BOXES["name"], "building"], ["test-person", BOXES["name"], "live"]]);
  });
});
