// What a run builds on a draft nobody has accepted yet, through the real router (docs/master/B15-programs/run-lifecycle.md,
// 8.13, model HeldChain.tla). A purchase order spends money, so the door holds an agent's order. Three tasks fill one
// order, a fourth writes a request from it, and a person answers once. What must hold: the tasks see their run's draft and
// that it is held; the request waits with the order and goes live with it; a no takes both back; a draft another writer
// made is seen by no task; a check counts nothing that is held; and a run killed after any write ends the same.
//   node packages/naive/src/engine/program/held-chain-test.ts
// The file is its own child: `child <dir> <n>` starts the run in a process killed at its nth write, and `child <dir> <n> yes`
// answers it in one.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect, ManagedRuntime } from "effect";
import { ModelFake } from "../../core/effect/model.ts";
import { theRouter, useRouter } from "../../core/effect/router-port.ts";
import { PurchaseOrder } from "../../records/types/purchase-order.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { decisions } from "../decisions.ts";
import { settle } from "../gate-drafts.ts";
import { checkTree } from "../../platform/check-timeline.ts";
import { create, modify, placeOf } from "./acts.ts";
import { activity, every, has, judged, met, process as program, task, type Activity, type Facts, type Program, type Rec, type Task } from "./program.ts";
import { programLayer, runProgram, type RunTrace, type Said } from "./run.ts";

// The router is reached by path, as held-test.ts reaches it, so engine does not import router.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

const ORDERS = placeOf(PurchaseOrder), REQUESTS = placeOf(Request);
type Value = Rec["value"];
const order: Value = { id: "po-1", supplier: "sup-1", currency: "USD", lines: [{ item: "Box", quantity: 10, unit_price: 2 }], status: "draft" };
/** This business holds every order for a person, by a rule of its own. A program would otherwise keep its own draft of one live (EE-531). */
const HOLDS = { gate: { rules: [{ id: "all-orders", routes: [`${ORDERS}/**`], actors: ["agent"], then: "draft", why: "Ana reads every order" }] } };
const orders = (f: Facts): readonly Rec[] => f.records.get(ORDERS) ?? [];
/** What each task was given of the orders, live or held. A replay works a task out again from the same reads, so each is kept once. */
const seen = new Map<string, readonly string[]>();
const saw = (who: string, f: Facts): void => { seen.set(who, orders(f).map((r) => `${r.id} ${r.held ? "held" : "live"}`)); };
/** A task that sets one field of every order that lacks it. */
const fill = (who: string, field: "payment_terms" | "delivery_date" | "note", value: string): Task => task.code.compute({
  title: `Fill ${field}`, act: modify(PurchaseOrder, [field]), reads: [PurchaseOrder],
  compute: (f) => { saw(who, f); return orders(f).filter((r) => r.value[field] === undefined).map((r) => ({ id: r.id, value: { ...r.value, [field]: value } })); },
});
const start: Task = task.code.compute({ title: "Draft the order", act: create(PurchaseOrder), reads: [], compute: (f) => (orders(f).length ? [] : [{ id: "po-1", value: order }]) });
const room: Task = task.code.compute({ title: "Ask for room", act: create(Request), reads: [PurchaseOrder], compute: (f) => {
  saw("room", f);
  return orders(f).map((r) => ({ id: `room-${r.id}`, value: { id: `room-${r.id}`, wants: "shelf", about: `Room for ${r.id} on ${String(r.value["delivery_date"])}`, from: "4.2.4", status: "requested" } }));
} });
const approve: Task = task.person({
  title: "Approve the spend", act: modify(PurchaseOrder, ["status"]), reads: [PurchaseOrder], asks: { id: "spend", text: "Place this order?" }, confirm: { status: "approved" }, only: (r) => r.value["id"] === "po-1",
  shows: (r) => `pay ${String(r.value["payment_terms"] ?? "on no terms yet")}, by ${String(r.value["delivery_date"] ?? "no day yet")}`,
});
const whole = every(ORDERS, "is approved whole", (r) => (r.value["status"] !== "approved" ? "not approved" : r.value["payment_terms"] === undefined ? "no terms" : r.value["delivery_date"] === undefined ? "no day" : null));
const of = (activities: Readonly<Record<string, Activity>>, maxTries = 1): Program => program({ id: "4.2.4", level: 3 }, { maxTries, activities });
const buying = (tasks: Readonly<Record<string, Task>>, exit = whole): Activity => activity({ title: "Order", entry: has(placeOf(Supplier)), exit, tasks });
const buy = of({
  "4.2.4.1": buying({ N1: start, N2: fill("terms", "payment_terms", "net 30"), N3: fill("day", "delivery_date", "2027-01-30"), N4: room, N5: approve }),
  "4.2.4.2": activity({ title: "After", entry: met("4.2.4.1"), exit: every(REQUESTS, "is live", () => null), tasks: { N1: task.code.compute({ title: "Look", act: create(Request), reads: [PurchaseOrder], compute: (f) => { saw("after", f); return []; } }) } }),
});

const business = (runs: Program, over: { readonly dir?: string; readonly config?: unknown; readonly model?: string } = {}) => {
  seen.clear();
  const dir = over.dir ?? mkdtempSync(join(tmpdir(), "naive-chain-"));
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  if (over.dir === undefined) {
    put("venture.json", { id: "acme", name: "Acme", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
    put(`${placeOf(Supplier)}/sup-1.json`, { id: "sup-1", name: "Boxes Ltd", status: "approved" });
    put("naive.config.json", over.config ?? HOLDS);
  }
  const model = ModelFake(() => ({ text: over.model ?? "", calls: [], usage: null, model: "stand-in" }));
  /** Each call is a runtime of its own over the run's journal on disk, as each command a founder gives is a process of its own. */
  const run = async (answer?: { readonly run: string; readonly wait: string; readonly by: string } & Said): Promise<RunTrace> => {
    const rt = ManagedRuntime.make(programLayer(runs, dir, { model }));
    try { return await rt.runPromise(runProgram(runs, dir, answer ? { answer } : {})); } finally { await rt.dispose(); }
  };
  const list = (folder: string): readonly string[] => (existsSync(join(dir, folder)) ? readdirSync(join(dir, folder)).toSorted() : []);
  return {
    dir, put, run,
    says: (t: RunTrace, answer: "confirm" | "reject", why?: string) => run({ run: t.run!, wait: String(t.waitsOn), by: "ana", answer, ...(why === undefined ? {} : { why }) }),
    faults: () => checkTree(dir).errors,
    drafts: () => list("_drafts").filter((f) => f.endsWith(".draft")).map((f) => f.replace(/^.*__(.*)\.json\.draft$/, "$1")),
    live: (place: string) => list(place).map((f) => JSON.parse(readFileSync(join(dir, place, f), "utf8")) as Value),
    /** A write by somebody who is not this run, through the same door. */
    other: (id: string, value: Value, actor: "agent" | "person" = "agent", from: readonly string[] = []) => {
      const rt = ManagedRuntime.make(programLayer(runs, dir, { model }));
      return rt.runPromise(theRouter()!({ venture: `./${dir.split("/").at(-1)}`, workspace: dirname(dir), route: id, action: "write", input: value, actor, actor_id: actor === "agent" ? "supply-chain-agent" : "bo", via: "cli", provenance: { ...(actor === "agent" ? { agent: { id: "supply-chain-agent", session: "run:another/N1" } } : {}), derived_from: [...from] } })).finally(() => rt.dispose());
    },
  };
};
const question = (t: RunTrace): string => t.lines.findLast((l) => l.wait === t.waitsOn)?.note ?? "";
const notes = (t: RunTrace, node: string): readonly string[] => t.lines.filter((l) => l.node === node).map((l) => l.note);
const ROOM = `${REQUESTS}/room-po-1`;

if (process.argv[2] === "child") {
  const [dir = "", n = "1", wait] = process.argv.slice(3), door = theRouter()!, b = business(buy, { dir });
  const waiting = wait === undefined ? null : await b.run();
  let writes = 0;
  useRouter((ask) => door(ask).pipe(Effect.tap(() => Effect.sync(() => { if (++writes === Number(n)) process.kill(process.pid, "SIGKILL"); }))));
  await (waiting ? b.says(waiting, "confirm") : b.run());
  process.exit(0);
}

test("three tasks fill one held order, each seeing that it is held, and the person is asked once for the whole", async () => {
  const b = business(buy), t = await b.run();
  assert.deepEqual([...seen], [["terms", ["po-1 held"]], ["day", ["po-1 held"]], ["room", ["po-1 held"]]]);
  assert.equal(question(t), `Place this order?\npo-1: pay net 30, by 2027-01-30\nWaiting with it, and taken back with a no: ${ROOM}\nWaiting on a person to confirm or reject po-1`);
  const done = await b.says(t, "confirm");
  assert.equal(done.outcome, "done", done.why);
  assert.equal(done.lines.filter((l) => l.wait).length, 1, "one question for the activity");
  assert.deepEqual(b.live(ORDERS), [{ ...order, payment_terms: "net 30", delivery_date: "2027-01-30", status: "approved" }]);
  assert.deepEqual(seen.get("after"), ["po-1 live"]);
});

test("a request built on the held order waits with it, though nobody guards requests, and goes live once the order is", async () => {
  const b = business(buy), t = await b.run();
  assert.deepEqual([b.live(REQUESTS), b.live(ORDERS), b.drafts()], [[], [], ["room-po-1", "po-1"]]);
  assert.match(notes(t, ROOM).join("\n"), /held as a draft with what it was built on/);
  const done = await b.says(t, "confirm");
  assert.equal(b.live(REQUESTS)[0]?.["about"], "Room for po-1 on 2027-01-30");
  assert.deepEqual(b.drafts(), []);
  assert.match(notes(done, ROOM).at(-1) ?? "", /now that what it was built on is live/);
});

test("the founder's list of decisions names the order that waits, and not the request that only waits with it", async () => {
  const b = business(buy), asked = () => decisions(b.dir).decisions.filter((d) => d.source === "draft").map((d) => d.question);
  await b.run();
  assert.deepEqual(asked(), [`Accept the agent's draft of ${ORDERS}/po-1.json`]);
  settle(b.dir, `_drafts/${ORDERS.replaceAll("/", "__")}__po-1.json.draft`);
  assert.deepEqual(asked(), [`Accept the agent's draft of ${ROOM}.json`], "one whose base is gone is not lost from sight");
});

test("the door itself holds an agent's write that names a waiting draft, and takes a person's", async () => {
  const b = business(buy), ask = { id: "extra", wants: "shelf", about: "More room", from: "4.2.4", status: "requested" };
  await b.run();
  const draft = `_drafts/${ORDERS.replaceAll("/", "__")}__po-1.json.draft`;
  const held = (await b.other(`${REQUESTS}/extra`, ask, "agent", [draft])).result as { readonly draft: boolean; readonly gate_rule?: string };
  assert.deepEqual([held.draft, held.gate_rule], [true, "built-on-draft"]);
  assert.deepEqual(b.live(REQUESTS), []);
  assert.equal((await b.other(`${REQUESTS}/extra`, ask, "person", [draft])).ok, true);
  assert.equal(b.live(REQUESTS).length, 1);
});

test("a no takes back the order and what was built on it, says so, and the next try starts from nothing", async () => {
  const b = business(buy), after = await b.says(await b.run(), "reject", "too dear");
  assert.deepEqual([b.live(REQUESTS), b.live(ORDERS), b.drafts()], [[], [], []]);
  assert.equal(notes(after, `${ORDERS}/po-1`).at(-1), "taken back: ana said no: too dear");
  assert.equal(notes(after, ROOM).at(-1), `taken back, because it was built on ${ORDERS}/po-1: ana said no: too dear`);
  assert.deepEqual(b.faults(), [], "the log says both drafts were taken back, so no check finds one missing");
  const again = await b.run({ run: after.run!, wait: String(after.waitsOn), answer: "retry" } as never);
  assert.match(question(again), /pay net 30, by 2027-01-30/);
  assert.deepEqual(b.drafts(), ["room-po-1", "po-1"]);
});

test("a draft another writer made is seen by no task, and one that takes the place of the run's own takes back what was built on it", async () => {
  const b = business(buy);
  assert.equal((await b.other(`${ORDERS}/po-9`, { ...order, id: "po-9" })).ok, true);
  const t = await b.run();
  assert.deepEqual([...seen.values()].flat().filter((x) => x.includes("po-9")), []);
  assert.deepEqual(b.drafts(), ["room-po-1", "po-1", "po-9"]);
  await b.other(`${ORDERS}/po-1`, { ...order, note: "another's" });
  const after = await b.says(t, "confirm");
  assert.match(notes(after, ROOM).at(-1) ?? "", /taken back, because it was built on .*po-1: somebody settled or replaced this draft/);
  assert.deepEqual([b.live(ORDERS), b.live(REQUESTS)], [[], []], "a yes to words that were replaced makes nothing live");
});

test("a check counts no held record and no verdict on one, and no activity opens on one", async () => {
  const filled = buying({ N1: start, N2: fill("terms", "payment_terms", "net 30"), N3: fill("day", "delivery_date", "2027-01-30") }, every(ORDERS, "exists", () => null));
  const alone = await business(of({ "4.2.4.1": filled })).run();
  assert.match(question(alone), /holds 0 records, and at least 1 is needed/);
  const next = await business(of({ "4.2.4.1": { ...filled, exit: every(placeOf(Supplier), "is there", () => null) }, "4.2.4.2": activity({ title: "Next", entry: has(ORDERS), exit: whole, tasks: { N1: room } }) })).run();
  assert.deepEqual([next.outcome, next.why], ["waiting", `4.2.4.2 waits on ${ORDERS} exists`]);
  const said = await business(of({ "4.2.4.1": buying({ N1: start, N2: task.worker.judge({ title: "Judge it", judges: ORDERS, question: { id: "fair", text: "Fair?" }, answers: ["yes", "no"] }) }, judged("N2", "yes")) }), { model: "yes" }).run();
  assert.ok(said.lines.some((l) => l.note === "po-1: yes"), "the judge was shown the held order");
  assert.match(question(said), /N2 has judged nothing in this run/);
  const verdicts: string[] = [], tell = (reads: boolean): Task => task.code.compute({ title: "Read the verdict", act: create(Request), reads: reads ? [PurchaseOrder] : [], compute: (f) => { verdicts.push(`${reads ? "names orders" : "does not"}: ${f.verdicts.get("N2")?.size}`); return []; } });
  await business(of({ "4.2.4.1": buying({ N1: start, N2: task.worker.judge({ title: "Judge it", judges: ORDERS, question: { id: "fair", text: "Fair?" }, answers: ["yes", "no"] }), N3: tell(true), N4: tell(false) }) }), { model: "yes" }).run();
  assert.deepEqual([...new Set(verdicts)], ["names orders: 1", "does not: 0"], "a task that does not name orders cannot build on a held one through its verdict");
});

const killed = (dir: string, ...rest: readonly string[]): void => {
  const child = spawnSync(process.execPath, [fileURLToPath(import.meta.url), "child", dir, ...rest], { encoding: "utf8", env: { ...process.env, NODE_TEST_CONTEXT: "" } });
  assert.equal(child.signal, "SIGKILL", child.stderr);
};
test("a run killed after any of its writes is picked up and ends the same, with one question", async () => {
  for (const n of [1, 2, 3, 4]) {
    const b = business(buy);
    killed(b.dir, String(n));
    const t = await b.run();
    assert.match(question(t), /pay net 30, by 2027-01-30\nWaiting with it, and taken back with a no: .*room-po-1\n/, `killed at write ${n}`);
    const done = await b.says(t, "confirm");
    assert.deepEqual([done.outcome, done.lines.filter((l) => l.wait).length, b.live(ORDERS).length, b.live(REQUESTS).length, b.drafts()], ["done", 1, 1, 1, []], `killed at write ${n}`);
  }
  // The yes makes the order live, then the request. A run killed after either is given the same answer again.
  for (const n of [1, 2]) {
    const b = business(buy);
    await b.run();
    killed(b.dir, String(n), "yes");
    const done = await b.run();
    assert.deepEqual([done.outcome, done.lines.filter((l) => l.wait).length, b.live(ORDERS).length, b.live(REQUESTS).length, b.drafts()], ["done", 1, 1, 1, []], `killed at write ${n} of the yes`);
  }
});

test("an order accepted outside the run carries what was built on it, and a run that closes leaves nothing waiting for nobody", async () => {
  const b = business(buy), t = await b.run(), draft = `_drafts/${ORDERS.replaceAll("/", "__")}__po-1.json.draft`;
  assert.equal((await b.other(`${ORDERS}/po-1`, JSON.parse(readFileSync(join(b.dir, draft), "utf8")) as Value, "person")).ok, true);
  settle(b.dir, draft, { by: "bo" });
  await b.says(t, "confirm");
  assert.equal(b.live(REQUESTS).length, 1);
  const c = business(of({ "4.2.4.1": buying({ N1: start, N2: room }, every(placeOf(Supplier), "is there", () => null)) })), over = await c.run();
  assert.equal(over.outcome, "done");
  assert.match(notes(over, ROOM).at(-1) ?? "", /the run closed before what it was built on was accepted/);
  assert.deepEqual([c.live(REQUESTS), c.drafts()], [[], ["po-1"]], "the order still waits for a person, as before");
});

const agree: Task = task.person({ title: "Agree the room", act: modify(Request, ["status"]), reads: [Request], asks: { id: "room", text: "Make room?" }, confirm: { status: "approved" } });
const guarded = { gate: { ...HOLDS.gate, fail_closed: [REQUESTS] } };

test("a guarded record built on another that waits is asked about only once the first is live", async () => {
  const b = business(of({ "4.2.4.1": buying({ N1: start, N2: fill("terms", "payment_terms", "net 30"), N3: fill("day", "delivery_date", "2027-01-30"), N4: room, N5: agree, N6: approve, N7: agree }) }), { config: guarded });
  const t = await b.run();
  assert.match(question(t), /^Place this order\?/);
  assert.ok(t.lines.some((l) => l.task === "N5" && l.note === `room-po-1 is not asked about yet: it was built on ${ORDERS}/po-1, which waits for a person first`), JSON.stringify(t.lines));
  const next = await b.says(t, "confirm");
  assert.match(question(next), /^Make room\?/);
  assert.equal((await b.says(next, "confirm")).outcome, "done");
  assert.equal(b.live(REQUESTS)[0]?.["status"], "approved");
});

test("two guarded records are never each built on the other, so one of them can always be accepted", async () => {
  const back = task.code.compute({ title: "Change the order from the request", act: modify(PurchaseOrder, ["note"]), reads: [PurchaseOrder, Request], compute: (f) => orders(f).map((r) => ({ id: r.id, value: { ...r.value, note: `room: ${(f.records.get(REQUESTS) ?? []).length}` } })) });
  const t = await business(of({ "4.2.4.1": buying({ N1: start, N2: room, N3: back, N4: approve }) }), { config: guarded }).run();
  assert.match(notes(t, `${ORDERS}/po-1`).join("\n"), /was built on it and both wait for a person/);
  assert.match(question(t), /^Place this order\?/);
});

test("where the gate keeps rival drafts side by side, a run's next change to its own draft is no rival", async () => {
  const b = business(buy, { config: { gate: { fail_closed: [ORDERS], variants: true } } }), t = await b.run();
  assert.match(question(t), /pay net 30, by 2027-01-30/);
  assert.deepEqual(readdirSync(join(b.dir, "_drafts")).filter((f) => /\.draft\.[b-z]$/.test(f)), []);
  assert.equal((await b.says(t, "confirm")).outcome, "done");
});

test("nothing is built on a draft whose live order changed under it", async () => {
  const live = { ...order, status: "approved", note: "old" };
  let b: ReturnType<typeof business> | null = null;
  const first = task.code.compute({ title: "Change the terms", act: modify(PurchaseOrder, ["payment_terms"]), reads: [PurchaseOrder], compute: (f) => orders(f).filter((r) => !r.value["payment_terms"]).map((r) => ({ id: r.id, value: { ...r.value, payment_terms: "net 30" } })) });
  const second = task.code.compute({ title: "Change the day", act: modify(PurchaseOrder, ["delivery_date"]), reads: [PurchaseOrder], compute: (f) => { b?.put(`${ORDERS}/po-1.json`, { ...live, note: "newer" }); return orders(f).filter((r) => !r.value["delivery_date"]).map((r) => ({ id: r.id, value: { ...r.value, delivery_date: "2027-01-30" } })); } });
  b = business(of({ "4.2.4.1": buying({ N1: first, N2: second, N3: approve }) }));
  b.put(`${ORDERS}/po-1.json`, live);
  const t = await b.run();
  assert.match(notes(t, `${ORDERS}/po-1`).at(-1) ?? "", /the live record changed after this run drafted a change to it/);
  await b.says(t, "confirm");
  assert.equal(b.live(ORDERS)[0]?.["note"], "newer");
});
