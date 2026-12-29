// Which of a process's own records rest on an older input, on a real Postgres (../../engine/program/behind.ts). Every
// command is a program of its own, so nothing but the database carries over, and the durable engine is the real one. The
// process is made up for the test and asks no model.
//   node packages/naive/src/interfaces/tests/behind-on-postgres-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect, Redacted } from "effect";
import { NodeFs } from "../../core/effect/fs.ts";
import { runPromise } from "../../core/effect/run.ts";
import { create, modify, placeOf } from "../../engine/program/acts.ts";
import { Keeper } from "../../engine/program/keeper.ts";
import { activity, every, has, process as programFor, task, type Behind, type Facts } from "../../engine/program/program.ts";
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
let told: readonly Behind[] | undefined;
/** Two tasks fill one order, a third writes a request from it, and a person approves the order. A later run brings the note up to date when the facts say it rests on something older. */
const buy = programFor({ id: "4.2.4", level: 3 }, { maxTries: 1, behind: true, activities: { [BUY]: activity({
  title: "Order", entry: has(SUPPLIERS), exit: every(ORDERS, "is approved", (r) => (r.value["status"] === "approved" ? null : "is not")),
  tasks: {
    [`${BUY}.N1`]: task.code.compute({ title: "Draft the order", act: create(PurchaseOrder), reads: [Supplier], compute: (f) => { told = f.behind; return at(f, ORDERS).length ? [] : [{ id: "po-1", value: { id: "po-1", supplier: "sup-1", currency: "USD", lines: [{ item: "Box", quantity: 10, unit_price: 2 }], status: "draft" } }]; } }),
    [`${BUY}.N2`]: task.code.compute({ title: "Say what it is for", act: modify(PurchaseOrder, ["note"]), reads: [PurchaseOrder, Project], compute: (f) =>
      at(f, ORDERS).filter((r) => r.value["note"] === undefined || f.behind?.some((b) => b.place === ORDERS && b.record === PROJECTS)).map((r) => ({ id: r.id, value: { ...r.value, note: String(at(f, PROJECTS)[0]?.value["name"]) } })) }),
    [`${BUY}.N3`]: task.code.compute({ title: "Ask for room", act: create(Request), reads: [PurchaseOrder], compute: (f) => at(f, REQUESTS).length ? [] : at(f, ORDERS).map((r) => ({ id: `room-${r.id}`, value: { id: `room-${r.id}`, wants: "shelf", about: `Room for ${r.id}`, from: "4.2.4", status: "requested" } })) }),
    [`${BUY}.N4`]: task.person({ title: "Approve the spend", act: modify(PurchaseOrder, ["status"]), reads: [PurchaseOrder], asks: { id: "spend", text: "Place this order?" }, confirm: { status: "approved" }, only: (r) => r.held !== undefined || r.value["status"] === "draft" }),
  },
}) } });

type Said = { readonly refused?: string; readonly ok?: boolean; readonly outcome?: string; readonly told?: readonly Behind[]; readonly notes?: readonly string[] };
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
    let ran = yield* startRun(buy, dir, { saved: {} });
    if (ran.kind === "ran" && does === "yes") ran = yield* startRun(buy, dir, { saved: {}, answer: { run: ran.trace.run!, wait: String(ran.trace.waitsOn), by: who.person, answer: "confirm" } });
    if (ran.kind === "under-way") return say({ refused: ran.why });
    say({ outcome: ran.trace.outcome, notes: ran.trace.lines.map((l) => l.note), ...(told ? { told } : {}) });
  })).pipe(Effect.catch((e) => Effect.sync(() => { say({ refused: e.message }); }))));
  await signOut();
};

if (process.argv[2] === "child") { await child(process.argv.slice(3)); process.exit(0); }

const { startPostgres } = await import("../../store/postgres/postgres-for-tests.ts");
const pg = await startPostgres();
after(() => { pg.stop(); });

/** An empty database of its own with a supplier and a project in it, and one founder who approves every order. */
const business = async () => {
  const db = await pg.database(), dir = mkdtempSync(join(tmpdir(), "naive-behind-pg-"));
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
  const first = await does("start"), yes = await does("yes");
  assert.equal(yes.outcome, "done", JSON.stringify([first, yes]));
  return { does };
};
const shown = (s: Said): readonly string[] => { assert.ok(s.told, JSON.stringify(s)); return s.told.map((b) => `${b.place}/${b.id} of ${b.element} rests on ${b.record}/${b.input}`).toSorted(); };

describe("records that rest on an older input, on Postgres", { concurrency: 2 }, () => {
  test("nothing is shown until an input changes, and then each task's own, though one draft held what two tasks wrote", async () => {
    const b = await business();
    assert.deepEqual(shown(await b.does("start")), []);
    await b.does("put", SUPPLIERS, "Crates Ltd");
    const one = await b.does("start");
    assert.deepEqual(shown(one), [`${ORDERS}/po-1 of ${BUY} rests on ${SUPPLIERS}/sup-1`]);
    assert.match(`${one.told![0]!.read} ${String(one.told![0]!.now)}`, /^([0-9a-f]{12}) (?!\1)[0-9a-f]{12}$/);
  });

  test("once it is worked out again and approved it is no longer shown, and what was written from the older order is", async () => {
    const b = await business();
    await b.does("put", PROJECTS, "TEST crates");
    const seen = await b.does("start");
    assert.deepEqual(shown(seen), [`${ORDERS}/po-1 of ${BUY} rests on ${PROJECTS}/boxes`]);
    const yes = await b.does("yes");
    assert.equal(yes.outcome, "done", JSON.stringify([seen, yes]));
    assert.deepEqual(shown(await b.does("start")), [`${REQUESTS}/room-po-1 of ${BUY} rests on ${ORDERS}/po-1`]);
  });
});
