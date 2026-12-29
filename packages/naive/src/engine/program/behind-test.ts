// Which of a process's own records rest on an older version of what was read for them (./behind.ts, docs/master/
// B15-programs/run-lifecycle.md 8.2), on the real runner, the real door and a folder. The person is played by the test, and
// no model is asked.
//   node packages/naive/src/engine/program/behind-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { ManagedRuntime } from "effect";
import { ModelFake } from "../../core/effect/model.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { Project } from "../../records/types/project.record.ts";
import { PurchaseOrder } from "../../records/types/purchase-order.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { versionOf } from "../../store/records.ts";
import { create, modify, placeOf } from "./acts.ts";
import { leaving } from "./ask-first.ts";
import { activity, every, process as program, task, type Behind, type Facts, type Program, type Task } from "./program.ts";
import { programLayer, runProgram, type RunTrace, type Said } from "./run.ts";

// The router is reached by path, as held-test.ts reaches it, so engine does not import router.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

const PROJECTS = placeOf(Project), SUPPLIERS = placeOf(Supplier), ORDERS = placeOf(PurchaseOrder), REQUESTS = placeOf(Request), SET_UP = "13.2.3.1", BUY = "4.2.4.1";
type Value = Readonly<Record<string, unknown>>;
const records = (f: Facts, place: string) => f.records.get(place) ?? [];
const always = { says: "always", reads: [], holds: () => true };
/** What a task was told of the records that rest on something older, in the last run. */
let told: readonly Behind[] | undefined | "nothing asked" = "nothing asked";
const nameNow = (f: Facts): string => `TEST ONLY: ${String(records(f, SUPPLIERS)[0]?.value["name"] ?? "nobody")}`;

const setUp = task.code.compute({ title: "Set the project up", act: create(Project), reads: [Supplier], compute: (f) => { told = f.behind; return [{ id: "boxes", value: { id: "boxes", name: "TEST boxes", purpose: nameNow(f), sponsor: "ana" } }]; } });
/** Works a project out again only when the facts say it rests on something older. */
const again = task.code.compute({ title: "Bring the project up to date", act: modify(Project, ["purpose"]), reads: [Supplier, Project], compute: (f) =>
  records(f, PROJECTS).filter((r) => f.behind?.some((b) => b.place === PROJECTS && b.id === r.id)).map((r) => ({ id: r.id, value: { ...r.value, purpose: nameNow(f) } })) });
const projects = (id: string, tasks: readonly Task[], asks = true): Program => program({ id, level: 3 }, {
  maxTries: 1, ...(asks ? { behind: true as const } : {}),
  activities: { [`${id}.1`]: activity({ title: "Set up a project", entry: always, exit: every(PROJECTS, "is there", () => null), tasks: Object.fromEntries(tasks.map((t, n) => [`${id}.1.N${n + 1}`, t])) }) },
});

/** This business holds every order for a person, by a rule of its own. A program would otherwise keep its own draft of one live (EE-531). */
const HOLDS = { gate: { rules: [{ id: "all-orders", routes: [`${ORDERS}/**`], actors: ["agent"], then: "draft", why: "Ana reads every order" }] } };
const business = (config?: Value) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-behind-")), at = (rel: string) => ventureFile(dir, rel);
  const put = (rel: string, v: unknown) => { mkdirSync(dirname(at(rel)), { recursive: true }); writeFileSync(at(rel), JSON.stringify(v)); };
  const get = (rel: string): Value => JSON.parse(readFileSync(at(rel), "utf8")) as Value;
  put("venture.json", { id: "acme", name: "Acme", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, finance: true } });
  if (config) put("naive.config.json", config);
  const supplier = (name: string): string => { const v = { id: "sup-1", name, status: "approved" }; put(`${SUPPLIERS}/sup-1.json`, v); return versionOf(v); };
  // Each call is a program of its own that starts and ends, as each command a founder gives is.
  const run = async (p: Program, answer?: Said & { readonly run: string; readonly wait: string; readonly by: string }, subject?: string): Promise<RunTrace> => {
    told = "nothing asked";
    const rt = ManagedRuntime.make(programLayer(p, dir, { model: ModelFake(() => ({ text: "", calls: [], usage: null, model: "stand-in" })) }));
    try { return await rt.runPromise(runProgram(p, dir, { ...(answer ? { answer } : {}), ...(subject ? { subject } : {}) })); } finally { await rt.dispose(); }
  };
  const done = async (p: Program, subject?: string): Promise<void> => { const t = await run(p, undefined, subject); assert.equal(t.outcome, "done", t.lines.map((l) => l.note).join("\n")); };
  const yes = async (p: Program, t: RunTrace, fill?: Value): Promise<void> => {
    const after = await run(p, { answer: "confirm", ...(fill ? { fill } : {}), run: t.run!, wait: String(t.waitsOn), by: "ana" });
    assert.equal(after.outcome, "done", after.lines.map((l) => l.note).join("\n"));
  };
  return { put, get, supplier, run, done, yes, log: () => (existsSync(at("provenance.jsonl")) ? readFileSync(at("provenance.jsonl"), "utf8") : ""), gone: (rel: string) => rmSync(at(rel)) };
};
const looks = projects("13.2.3", [setUp]);

test("a later run is told which record rests on an older input, which activity read it, and both versions", async () => {
  const b = business(), read = b.supplier("Boxes Ltd");
  await b.done(looks);
  assert.deepEqual(told, [], "the first run has no record yet");
  const now = b.supplier("Crates Ltd");
  await b.done(looks);
  assert.deepEqual(told, [{ place: PROJECTS, id: "boxes", element: SET_UP, record: SUPPLIERS, input: "sup-1", read, now }]);
});

test("nothing is shown while no input has changed, or once it says again what was read", async () => {
  const b = business(); b.supplier("Boxes Ltd");
  await b.done(looks); await b.done(looks);
  assert.deepEqual(told, []);
  b.supplier("Crates Ltd"); b.supplier("Boxes Ltd");
  await b.done(looks);
  assert.deepEqual(told, []);
});

test("an input that is gone is shown with no version that stands", async () => {
  const b = business(), read = b.supplier("Boxes Ltd");
  await b.done(looks);
  b.gone(`${SUPPLIERS}/sup-1.json`);
  await b.done(looks);
  assert.deepEqual(told, [{ place: PROJECTS, id: "boxes", element: SET_UP, record: SUPPLIERS, input: "sup-1", read, now: null }]);
});

test("another process's record is not shown, though this one reads both", async () => {
  const b = business(); b.supplier("Boxes Ltd");
  await b.done(projects("13.2.4", [setUp]));
  b.supplier("Crates Ltd");
  await b.done(looks);
  assert.deepEqual(told, []);
});

test("a record that was taken away is not shown", async () => {
  const b = business(); b.supplier("Boxes Ltd");
  await b.done(looks);
  b.supplier("Crates Ltd"); b.gone(`${PROJECTS}/boxes.json`);
  await b.run(looks);
  assert.deepEqual(told, []);
});

test("it only shows: nothing is written because of it", async () => {
  const b = business(); b.supplier("Boxes Ltd");
  await b.done(looks);
  b.supplier("Crates Ltd");
  const project = b.get(`${PROJECTS}/boxes.json`), log = b.log();
  await b.done(looks);
  assert.deepEqual([b.get(`${PROJECTS}/boxes.json`), b.log()], [project, log]);
});

test("a program that does not ask is told nothing", async () => {
  const b = business(), quiet = projects("13.2.3", [setUp], false); b.supplier("Boxes Ltd");
  await b.done(quiet); b.supplier("Crates Ltd"); await b.done(quiet);
  assert.equal(told, undefined);
});

test("once the program works the record out again, it is no longer shown", async () => {
  const b = business(), p = projects("13.2.3", [setUp, again]); b.supplier("Boxes Ltd");
  await b.done(p); b.supplier("Crates Ltd"); await b.done(p);
  assert.equal((told as readonly Behind[]).length, 1);
  assert.equal(b.get(`${PROJECTS}/boxes.json`)["purpose"], "TEST ONLY: Crates Ltd");
  await b.done(p);
  assert.deepEqual(told, []);
});

test("a record a person completed before it existed rests on what the step before them read", async () => {
  const b = business(), read = b.supplier("Boxes Ltd");
  const left = projects("13.2.3", [
    leaving(task.code.compute({ title: "Set the project up", act: create(Project), reads: [Supplier], compute: (f) => { told = f.behind; return records(f, PROJECTS).length ? [] : [{ id: "boxes", value: { id: "boxes", name: "TEST boxes", purpose: nameNow(f) } }]; } }), ["sponsor"]),
    task.person({ title: "Say who answers for it", act: create(Project), reads: [Supplier], asks: { id: "sponsor", text: "Who answers for this project?" }, fill: ["sponsor"], confirm: {}, only: (r) => r.value["sponsor"] === undefined }),
  ]);
  await b.yes(left, await b.run(left), { sponsor: "ana" });
  const now = b.supplier("Crates Ltd");
  await b.done(left);
  assert.deepEqual(told, [{ place: PROJECTS, id: "boxes", element: SET_UP, record: SUPPLIERS, input: "sup-1", read, now }]);
});

test("what a person accepted rests on what every task of the draft read, and what was built on the draft rests on the record it became", async () => {
  const b = business(HOLDS), was = b.supplier("Boxes Ltd"), project = { id: "boxes", name: "TEST boxes", purpose: "TEST ONLY", sponsor: "ana" };
  b.put(`${PROJECTS}/boxes.json`, project);
  const buy = program({ id: "4.2.4", level: 3 }, { maxTries: 1, behind: true, activities: { [BUY]: activity({ title: "Order", entry: always, exit: every(ORDERS, "is approved", (r) => (r.value["status"] === "approved" ? null : "is not")), tasks: {
    [`${BUY}.N1`]: task.code.compute({ title: "Draft the order", act: create(PurchaseOrder), reads: [Supplier], compute: (f) => { told = f.behind; return records(f, ORDERS).length ? [] : [{ id: "po-1", value: { id: "po-1", supplier: "sup-1", currency: "USD", lines: [{ item: "Box", quantity: 10, unit_price: 2 }], status: "draft" } }]; } }),
    [`${BUY}.N2`]: task.code.compute({ title: "Say what it is for", act: modify(PurchaseOrder, ["note"]), reads: [PurchaseOrder, Project], compute: (f) => records(f, ORDERS).filter((r) => r.value["note"] === undefined).map((r) => ({ id: r.id, value: { ...r.value, note: String(records(f, PROJECTS)[0]?.value["name"]) } })) }),
    [`${BUY}.N3`]: task.code.compute({ title: "Ask for room", act: create(Request), reads: [PurchaseOrder], compute: (f) => records(f, ORDERS).map((r) => ({ id: `room-${r.id}`, value: { id: `room-${r.id}`, wants: "shelf", about: `Room for ${r.id}`, from: "4.2.4", status: "requested" } })) }),
    [`${BUY}.N4`]: task.person({ title: "Approve the spend", act: modify(PurchaseOrder, ["status"]), reads: [PurchaseOrder], asks: { id: "spend", text: "Place this order?" }, confirm: { status: "approved" }, only: (r) => r.value["status"] === "draft" }),
  } }) } });
  await b.yes(buy, await b.run(buy));
  await b.done(buy);
  assert.deepEqual(told, [], "nothing changed since the yes");
  const now = b.supplier("Crates Ltd"), renamed = { ...project, name: "TEST crates" }, order = b.get(`${ORDERS}/po-1.json`), moved = { ...order, note: "TEST by hand" };
  b.put(`${PROJECTS}/boxes.json`, renamed); b.put(`${ORDERS}/po-1.json`, moved);
  await b.done(buy);
  const seen = told as readonly Behind[], on = (place: string, record: string) => seen.filter((x) => x.place === place && x.record === record);
  assert.deepEqual(on(ORDERS, SUPPLIERS), [{ place: ORDERS, id: "po-1", element: BUY, record: SUPPLIERS, input: "sup-1", read: was, now }]);
  assert.deepEqual(on(ORDERS, PROJECTS), [{ place: ORDERS, id: "po-1", element: BUY, record: PROJECTS, input: "boxes", read: versionOf(project), now: versionOf(renamed) }]);
  assert.deepEqual(on(REQUESTS, ORDERS), [{ place: REQUESTS, id: "room-po-1", element: BUY, record: ORDERS, input: "po-1", read: versionOf(order), now: versionOf(moved) }]);
  assert.equal(seen.length, 3, JSON.stringify(seen, null, 1));
});

test("a run about one record is told about that record's own, and not about those of another", async () => {
  const b = business(), was = { id: "boxes", name: "TEST boxes", purpose: "TEST ONLY", sponsor: "ana" };
  b.put(`${PROJECTS}/boxes.json`, was); b.supplier("Boxes Ltd"); b.put(`${SUPPLIERS}/sup-2.json`, { id: "sup-2", name: "Tape Ltd", status: "approved" });
  const order = program({ id: "4.2.4", level: 3 }, { maxTries: 1, behind: true, subject: Supplier, activities: { [BUY]: activity({ title: "Order", entry: always, exit: every(ORDERS, "is there", () => null), tasks: {
    [`${BUY}.N1`]: task.code.compute({ title: "Draft the order", act: create(PurchaseOrder), reads: [Supplier, Project], compute: (f) => { told = f.behind; const of = records(f, SUPPLIERS)[0]!.id; return [{ id: `po-${of}`, value: { id: `po-${of}`, supplier: of, currency: "USD", lines: [{ item: "Box", quantity: 10, unit_price: 2 }], status: "draft" } }]; } }),
  } }) } });
  await b.done(order, "sup-1"); await b.done(order, "sup-2");
  const renamed = { ...was, name: "TEST crates" };
  b.put(`${PROJECTS}/boxes.json`, renamed);
  for (const sup of ["sup-1", "sup-2"]) {
    await b.done(order, sup);
    assert.deepEqual(told, [{ place: ORDERS, id: `po-${sup}`, element: BUY, record: PROJECTS, input: "boxes", read: versionOf(was), now: versionOf(renamed) }]);
  }
});
