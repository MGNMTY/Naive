// Two tasks of one run that fill one record a person has to approve, on a real Postgres (docs/master/B15-programs/
// run-lifecycle.md 8.13). There a draft written again is another draft with a name of its own, and in a folder it keeps its
// file. Every command is a program of its own, so nothing but the database carries over, and the durable engine is the real
// one. The process is made up for the test and asks no model.
//   node packages/naive/src/interfaces/tests/refill-on-postgres-test.ts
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
import { create, modify, placeOf } from "../../engine/program/acts.ts";
import { Keeper } from "../../engine/program/keeper.ts";
import { activity, every, has, process as programFor, task, type Facts, type Task } from "../../engine/program/program.ts";
import { startRun } from "../../engine/program/start.ts";
import { Project } from "../../records/types/project.record.ts";
import { PurchaseOrder } from "../../records/types/purchase-order.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { signedIn, signOut } from "../signed-in.ts";
import "../../router/router.ts";

const me = fileURLToPath(import.meta.url), FOUNDER = "test-key-founder", ORDERS = placeOf(PurchaseOrder), SUPPLIERS = placeOf(Supplier), PROJECTS = placeOf(Project), REQUESTS = placeOf(Request), BUY = "4.2.4.1";
const at = (f: Facts, place: string) => f.records.get(place) ?? [];
const draft = task.code.compute({ title: "Draft the order", act: create(PurchaseOrder), reads: [Supplier], compute: () => [{ id: "po-1", value: { id: "po-1", supplier: "sup-1", currency: "USD", lines: [{ item: "Box", quantity: 10, unit_price: 2 }], status: "draft" } }] });
const fill = task.code.compute({ title: "Say what it is for", act: modify(PurchaseOrder, ["note"]), reads: [PurchaseOrder, Project], compute: (f) => at(f, ORDERS).map((r) => ({ id: r.id, value: { ...r.value, note: String(at(f, PROJECTS)[0]?.value["name"]) } })) });
const room = task.code.compute({ title: "Ask for room", act: create(Request), reads: [PurchaseOrder], compute: (f) => at(f, ORDERS).map((r) => ({ id: `room-${r.id}`, value: { id: `room-${r.id}`, wants: "shelf", about: `Room for ${r.id}`, from: "4.2.4", status: "requested" } })) });
const approve = task.person({ title: "Approve the spend", act: modify(PurchaseOrder, ["status"]), reads: [PurchaseOrder], asks: { id: "spend", text: "Place this order?" }, confirm: { status: "approved" }, only: (r) => r.value["status"] === "draft" });
const buying = (tasks: readonly Task[]) => programFor({ id: "4.2.4", level: 3 }, { maxTries: 1, activities: { [BUY]: activity({
  title: "Order", entry: has(SUPPLIERS), exit: every(ORDERS, "is approved", (r) => (r.value["status"] === "approved" ? null : "is not")), tasks: Object.fromEntries(tasks.map((t, n) => [`${BUY}.N${n + 1}`, t])),
}) } });
/** The request is written from the whole order, or from the order before its note is filled in. */
const PROGRAMS: Readonly<Record<string, ReturnType<typeof buying>>> = { whole: buying([draft, fill, room, approve]), early: buying([draft, room, fill, approve]) };

type Said = { readonly refused?: string; readonly ok?: boolean; readonly outcome?: string; readonly notes?: readonly string[] };
const VALUES: Readonly<Record<string, (name: string) => Readonly<Record<string, unknown>>>> = {
  [SUPPLIERS]: (name) => ({ id: "sup-1", name, status: "approved", supplies: ["boxes"] }),
  [PROJECTS]: (name) => ({ id: "boxes", name, purpose: "TEST ONLY", sponsor: "test-person" }),
};
/** One program at work as the founder: writes a record by hand, starts the process, or says yes to its open question. Prints what came of it. */
const child = async ([does, place = "", name = ""]: readonly string[]): Promise<void> => {
  process.env["NAIVE_KEY"] = FOUNDER;
  const say = (v: Said): void => { process.stdout.write(`\n${JSON.stringify(v)}\n`); };
  await runPromise(signedIn((dir, who) => Effect.gen(function* () {
    if (does === "put") {
      const value = VALUES[place]!(name), w = yield* (yield* Keeper)(dir).write({ run: "by-hand", task: "test", actor: "test", person: who.person }, place, { id: String(value["id"]), value }, [], []);
      return say({ ok: w.ok, ...(w.error === undefined ? {} : { refused: w.error }) });
    }
    const buy = PROGRAMS[place]!;
    let ran = yield* startRun(buy, dir, { saved: {} });
    if (ran.kind === "ran" && does !== "start") ran = yield* startRun(buy, dir, { saved: {}, answer: { run: ran.trace.run!, wait: String(ran.trace.waitsOn), by: who.person, answer: does === "yes" ? "confirm" : "reject" } });
    if (ran.kind === "under-way") return say({ refused: ran.why });
    say({ outcome: ran.trace.outcome, notes: ran.trace.lines.map((l) => l.note) });
  })).pipe(Effect.catch((e) => Effect.sync(() => { say({ refused: e.message }); }))));
  await signOut();
};

if (process.argv[2] === "child") { await child(process.argv.slice(3)); process.exit(0); }

const { startPostgres } = await import("../../store/postgres/postgres-for-tests.ts");
const pg = await startPostgres();
after(() => { pg.stop(); });

/** An empty database of its own with a supplier and a project in it, and one founder who approves every order. */
const business = async () => {
  const db = await pg.database(), dir = mkdtempSync(join(tmpdir(), "naive-refill-pg-"));
  writeFileSync(join(dir, "naive.config.json"), "{}");
  await pg.sql(db, makeTables.pipe(Effect.andThen(found({ business: { id: "magnanimity", name: "Magnanimity" }, people: [{ id: "test-person", name: "Test Person", role: "founder", key: FOUNDER }], rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [PurchaseOrder.id] })), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  const does = (...args: readonly string[]): Promise<Said> => new Promise((done, fail) => {
    const p = spawn(process.execPath, [me, "child", ...args], { cwd: dir, env: { ...process.env, NODE_TEST_CONTEXT: undefined, NAIVE_DATABASE_URL: pg.url("naive_app", db), NAIVE_JOBS_URL: pg.url("naive_jobs", db) }, stdio: ["ignore", "pipe", "pipe"] });
    let out = "", err = "";
    p.stdout.on("data", (x) => { out += String(x); }); p.stderr.on("data", (x) => { err += String(x); });
    p.on("close", () => { try { done(JSON.parse(out.trim().split("\n").at(-1)!) as Said); } catch { fail(new Error(`it said nothing: ${err.slice(-2000)}`)); } });
  });
  assert.deepEqual([await does("put", SUPPLIERS, "Boxes Ltd"), await does("put", PROJECTS, "TEST boxes")], [{ ok: true }, { ok: true }]);
  const rows = <A extends object>(q: string) => pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (x) => x.unsafe<A>(q)));
  /** Every live version a run wrote, with what it rests on. */
  const live = async () => (await rows<{ is: string; note: string | null; on: string | null }>(`select v.type || ' ' || v.id || ' ' || v.n as is, v.value ->> 'note' as note,
    (select string_agg(r.on_type || ' ' || r.on_id || ' ' || r.on_n, ', ' order by r.on_type) from rests_on r where (r.type, r.id, r.n) = (v.type, v.id, v.n)) as on from version v where v.type in ('purchase-order', 'request') order by 1`));
  const open = async () => (await rows<{ type: string }>("select type from draft where verdict is null order by type")).map((d) => d.type);
  return { does, live, open };
};

describe("two tasks that fill one draft, on Postgres", { concurrency: 3 }, () => {
  for (const order of ["whole", "early"]) test(`a person is asked once, for the ${order === "whole" ? "whole order" : "order, with a request written from it before its last field was filled in"}, and one yes makes both live`, async () => {
    const b = await business(), t = await b.does("start", order);
    assert.deepEqual([t.outcome, await b.live(), await b.open()], ["waiting", [], ["purchase-order", "request"]], JSON.stringify(t));
    const yes = await b.does("yes", order);
    assert.equal(yes.outcome, "done", JSON.stringify(yes));
    assert.deepEqual(await b.live(), [
      { is: "purchase-order po-1 1", note: "TEST boxes", on: "project boxes 1, supplier sup-1 1" },
      { is: "request room-po-1 1", note: null, on: "purchase-order po-1 1" },
    ]);
    assert.deepEqual(await b.open(), []);
  });

  test("a no takes both back", async () => {
    const b = await business(), t = await b.does("start", "whole");
    assert.deepEqual(await b.open(), ["purchase-order", "request"], JSON.stringify(t));
    await b.does("no", "whole");
    assert.deepEqual([await b.live(), await b.open()], [[], []]);
  });
});
