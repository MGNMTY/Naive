// A question about a missing record names what the waiting work checks in it, on a real Postgres (RL-15,
// ../../engine/program/looked-at.ts). Marketing and Sales met it: a founder said what the product is, nothing asked whether
// it is on sale, and the work stayed held without a word. Every command is a program of its own, so nothing but the
// database carries over. The process is made up for the test and asks no model.
//   node packages/naive/src/interfaces/tests/looked-at-on-postgres-test.ts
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
type Asked = { readonly place: string; readonly fill: readonly string[]; readonly checks: unknown; readonly until: unknown; readonly back: string | null };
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
    say({ outcome: t.outcome, run: t.run!, why: t.why, ...(q?.kind === "lacks" ? { asked: q.records.map((r) => ({ place: r.place, fill: r.fill, checks: r.checks ?? null, until: r.until ?? null, back: r.back ?? null })) } : {}) });
  })).pipe(Effect.catch((e) => Effect.sync(() => { say({ refused: e.message }); }))));
  await signOut();
};

if (process.argv[2] === "child") { await child(process.argv.slice(3)); process.exit(0); }

const { startPostgres } = await import("../../store/postgres/postgres-for-tests.ts");
const pg = await startPostgres();
after(() => { pg.stop(); });

/** An empty database of its own with one supplier in it and one founder. */
const business = async () => {
  const db = await pg.database(), dir = mkdtempSync(join(tmpdir(), "naive-looked-at-pg-"));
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

describe("a question about a missing record on Postgres", { concurrency: 3 }, () => {
  test("it names the field the waiting work checks and what it has to be, and the answer sets the work going", async () => {
    const b = await business(), t = await b.does();
    assert.deepEqual(t.asked?.map((a) => [a.place, a.checks, a.until]), [[PRODUCTS, [{ field: "status", has: ["live"] }], [ON_SALE]]], JSON.stringify(t));
    const done = await b.does(JSON.stringify({ ...BOXES, status: "live" }));
    assert.deepEqual([done.outcome, done.run], ["done", t.run], JSON.stringify(done));
    assert.deepEqual((await b.products()).map((v) => [v.person, v.value["status"]]), [["test-person", "live"]]);
  });

  test("an answer that would leave the work waiting comes back once with the reason, and nothing is in the database before", async () => {
    const b = await business();
    await b.does();
    const back = await b.does(JSON.stringify(BOXES));
    assert.equal(back.outcome, "waiting", JSON.stringify(back));
    assert.match(String(back.asked?.[0]?.back), /status/);
    assert.deepEqual(await b.products(), []);
    const done = await b.does(JSON.stringify({ status: "live" }));
    assert.equal(done.outcome, "done", JSON.stringify(done));
    assert.equal((await b.products())[0]?.value["name"], BOXES["name"], "what they gave before is kept");
  });
});
