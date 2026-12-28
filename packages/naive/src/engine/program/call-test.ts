// Calling one task (docs/master/B15-programs/work-that-runs-alone.md) on the real runner, with a stand-in model and a
// door that writes to disk. Each case is a path of docs/master/B15-programs/models/one-task-call/OneTaskCall.tla: only the
// asked task runs (OnlyTheTask), one record is made however many ask (MadeOnce), a missing input is requested and never
// passed over (NeverSilent), and every call is answered (Answered). Then the acts themselves: create leaves a record
// that is there, and modify refuses one that is not and a change to a field the task does not own.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../core/effect/model.ts";
import { useRouter, type RouterArgs } from "../../core/effect/router-port.ts";
import { Bug } from "../../records/types/bug.record.ts";
import { Opportunity } from "../../records/types/opportunity.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { SupportCase } from "../../records/types/support-case.record.ts";
import { allows, create, modify, isOwnRecord, modifyRaised, own, ownRaised, placeOf, raisedElsewhere, type Act, type OwnRecords } from "./acts.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { call, creatorsOf } from "./call.ts";
import { activity, every, handedTo, has, ofOwn, process, task, type Facts } from "./program.ts";
import { programLayer, runProgram } from "./run.ts";

const case3 = { id: "c3", opened: "2026-12-20T10:00:00Z", channel: "email", kind: "question", summary: "Asks for the team plan", status: "open" };
const lead = (id: string) => ({ id, title: "Team plan", pipeline_stage: "lead", source: "inbound", created: "2026-12-23T00:00:00Z" });

/** A process whose second activity creates an opportunity from a case; its first and third tasks must never run in a call. */
const program = process({ id: "3.5.1", level: 3 }, {
  maxTries: 1,
  activities: {
    "3.5.1.1": activity({ title: "First", entry: has("support/cases"), exit: every("support/cases", "exists", () => null), tasks: {
      "3.5.1.1.N1": task.code.compute({ title: "Mark each case", act: modify(SupportCase, ["note"]), reads: [SupportCase], compute: (f) => (f.records.get("support/cases") ?? []).map((r) => ({ id: r.id, value: { ...r.value, note: "marked" } })) }),
    } }),
    "3.5.1.2": activity({ title: "Second", entry: has("support/cases"), exit: every("sales/opportunities", "exists", () => null), tasks: {
      "3.5.1.2.N1": task.worker.generate({ title: "Write the lead", act: create(Opportunity), reads: [SupportCase], mayRead: [Bug], fills: ["title", "pipeline_stage", "source", "created", "id"], prompt: { id: "lead", text: "LEAD" }, check: every("sales/opportunities", "names a source", (r) => r.value.source ? null : "no source") }),
      "3.5.1.2.N2": task.code.compute({ title: "Never in a call", act: modify(Opportunity, ["note"]), reads: [Opportunity], compute: (f) => (f.records.get("sales/opportunities") ?? []).map((r) => ({ id: r.id, value: { ...r.value, note: "second" } })) }),
    } }),
  },
});

const business = (files: Record<string, unknown>, answers: (n: number) => string = () => JSON.stringify([lead("c3")])) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-call-"));
  const put = (rel: string, v: unknown) => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  for (const [rel, v] of Object.entries({ "venture.json": { id: "acme", name: "Acme" }, ...files })) put(rel, v);
  const writes: RouterArgs[] = [];
  useRouter((a) => Effect.sync(() => { writes.push(a); put(`${a.route}.json`, a.input); return { ok: true }; }));
  let asks = 0;
  const model = ModelFake(() => { const text = answers(asks++); return { text, calls: [], usage: null, model: "fake" }; });
  const rt = ManagedRuntime.make(programLayer(program, dir, { model }, layerMemory));
  return {
    dir, writes, put, asks: () => asks, rt,
    leads: () => existsSync(join(dir, "sales/opportunities")) ? readdirSync(join(dir, "sales/opportunities")) : [],
    read: (rel: string) => JSON.parse(readFileSync(join(dir, rel), "utf8")) as Record<string, unknown>,
    ask: (answer?: Parameters<typeof runProgram>[2]) => rt.runPromise(Effect.result(call([program], dir, { record: Opportunity, about: "c3", by: "6.2.2.6", ...(answer?.answer ? { answer: answer.answer } : {}) }))),
  };
};

test("a call runs the one task that creates the record, and nothing beside it (OnlyTheTask)", async () => {
  const b = business({ "support/cases/c3.json": case3 });
  try {
    const got = await b.ask();
    assert.equal(got._tag, "Success", JSON.stringify(got));
    if (got._tag === "Success") assert.equal(got.success.id, "c3");
    assert.deepEqual(b.writes.map((w) => w.route), ["sales/opportunities/c3"]);
    assert.equal(b.read("support/cases/c3.json").note, undefined);
    assert.equal(b.read("sales/opportunities/c3.json").note, undefined);
  } finally { await b.rt.dispose(); }
});

test("two calls at once for one record make it once, and both get it (MadeOnce)", async () => {
  const b = business({ "support/cases/c3.json": case3 });
  try {
    const both = await Promise.all([b.ask(), b.ask()]);
    assert.ok(both.every((g) => g._tag === "Success"), JSON.stringify(both));
    assert.equal(b.asks(), 1, "the second call waits for the first and asks no model");
    assert.equal(b.writes.length, 1);
  } finally { await b.rt.dispose(); }
});

test("a call and a whole run of the same process make the record once (MadeOnce, otc-noclaim)", async () => {
  const b = business({ "support/cases/c3.json": case3 });
  try {
    const [got, run] = await Promise.all([b.ask(), b.rt.runPromise(runProgram(program, b.dir))]);
    assert.equal(got._tag, "Success", JSON.stringify(got));
    assert.equal(run.outcome, "done", run.why);
    // The whole run then modifies the record, so only the writes that made it are counted.
    assert.equal(b.writes.filter((w) => w.route === "sales/opportunities/c3" && (w.input as { note?: string }).note === undefined).length, 1);
  } finally { await b.rt.dispose(); }
});

test("a missing input is requested and named, and no model is asked (NeverSilent)", async () => {
  const b = business({});
  try {
    const got = await b.ask();
    assert.ok(got._tag === "Failure" && got.failure._tag === "InputMissing", JSON.stringify(got));
    if (got._tag === "Failure" && got.failure._tag === "InputMissing") assert.deepEqual(got.failure.wants, ["wants-support-case"]);
    assert.equal(b.asks(), 0);
    assert.equal(b.read("operations/requests/wants-support-case.json").wants, "support-case");
    b.put("support/cases/c3.json", case3);
    assert.equal((await b.ask())._tag, "Success", "once the input exists the same call is answered (Answered)");
  } finally { await b.rt.dispose(); }
});

test("a draft about something else is refused, and when tries run out a person ends the call", async () => {
  const b = business({ "support/cases/c3.json": case3 }, () => JSON.stringify([lead("c9")]));
  try {
    const got = await b.ask();
    assert.ok(got._tag === "Failure" && got.failure._tag === "WaitsOnPerson", JSON.stringify(got));
    assert.equal(b.leads().length, 0);
    const ended = await b.ask({ answer: { run: got.failure.run!, wait: "end-or-retry/3.5.1.2.N1/1", answer: "end" } });
    assert.ok(ended._tag === "Failure" && ended.failure._tag === "EndedByPerson", JSON.stringify(ended));
  } finally { await b.rt.dispose(); }
});

test("only a task that creates the type is a creator, and none or several is an error by name", async () => {
  assert.deepEqual(creatorsOf([program], Opportunity).map((c) => c.task), ["3.5.1.2.N1"]);
  assert.deepEqual(creatorsOf([program], SupportCase), []);
  const twice = process({ id: "3.5.2", level: 3 }, { activities: { "3.5.2.1": program.activities["3.5.1.2"]! } });
  const fails = async (programs: (typeof program)[], record: typeof Opportunity | typeof SupportCase) => {
    const b = business({});
    try { const r = await b.rt.runPromise(Effect.result(call(programs, b.dir, { record, about: "c3", by: "1.1.1.1" }))); return r._tag === "Failure" ? r.failure._tag : "made"; } finally { await b.rt.dispose(); }
  };
  assert.equal(await fails([program], SupportCase), "NoCreator");
  assert.equal(await fails([program, twice], Opportunity), "SeveralCreators");
});

test("create leaves a record that is there, and modify needs one and keeps to its fields", () => {
  const go = (a: Act, was: Record<string, unknown> | null, next: Record<string, unknown>) => allows(a, was, next).go;
  assert.equal(go(create(SupportCase), null, case3), "write");
  assert.equal(go(create(SupportCase), case3, { ...case3, status: "new" }), "there-already");
  assert.equal(go(modify(SupportCase, ["note"]), null, case3), "refuse");
  assert.equal(go(modify(SupportCase, ["note"]), case3, { ...case3, note: "x" }), "write");
  assert.equal(go(modify(SupportCase, ["note"]), case3, { ...case3, status: "closed" }), "refuse");
});

test("an act on what its own process raised is refused on a record another process raised, or that names nobody", () => {
  const own = modifyRaised(Request, ["about"]);
  assert.equal(raisedElsewhere(own, { from: "9.2.2.4" }, "9.2.2.2.N4"), null);
  assert.match(raisedElsewhere(own, { from: "9.2.21.4" }, "9.2.2.2.N4") ?? "", /only a request its own process raised, and 9\.2\.21\.4 raised this one/);
  assert.match(raisedElsewhere(own, {}, "9.2.2.2.N4") ?? "", /does not say who raised it/);
  assert.equal(raisedElsewhere(modify(Request, ["about"]), { from: "1.1.1" }, "9.2.2.2.N4"), null);
});

test("a task that reads back what its process raised sees no request of another process, nor one that names nobody", () => {
  const mine = ownRaised(Request), at = (from?: string) => ({ id: "wants-x", value: from === undefined ? {} : { from } });
  assert.deepEqual([at("9.2.2.4"), at("9.2.21.4"), at()].map((r) => isOwnRecord(mine, r, "9.2.2.2.N4")), [true, false, false]);
  const t = task.code.compute({ title: "Look", act: create(Request), reads: [], mayRead: [mine], compute: () => [] });
  assert.deepEqual(handedTo("9.2.2.2.N4", t, new Map([[placeOf(Request), [at("9.2.2.4"), at("1.1.1.5")]]])).get(placeOf(Request)), [at("9.2.2.4")]);
});

test("an act that says how its records are named is refused any other, so nothing is written", async () => {
  const b = business({ "support/cases/c3.json": case3, "support/cases/k1.json": { ...case3, id: "k1" } });
  const marks = process({ id: "3.5.3", level: 3 }, { maxTries: 1, activities: { "3.5.3.1": activity({ title: "Mark", entry: has("support/cases"), exit: every("support/cases", "is marked", (r) => r.value.note ? null : "no note"), tasks: {
    "3.5.3.1.N1": task.code.compute({ title: "Mark each case", act: modify(SupportCase, ["note"], { ids: ["c"] }), reads: [SupportCase], compute: (f) => (f.records.get("support/cases") ?? []).map((r) => ({ id: r.id, value: { ...r.value, note: "marked" } })) }),
  } }) } });
  const rt = ManagedRuntime.make(programLayer(marks, b.dir, {}, layerMemory));
  try {
    const t = await rt.runPromise(runProgram(marks, b.dir));
    assert.deepEqual(b.writes.map((w) => w.route), ["support/cases/c3"]);
    assert.match(JSON.stringify(t), /writes only a support-case whose id begins with c, and k1 does not/);
  } finally { await rt.dispose(); await b.rt.dispose(); }
});

test("a guard and a check held to what their own process raised see no request of another process, and say what is lacking of their own", () => {
  const place = placeOf(Request), g = ofOwn("9.2.2", has(place), ownRaised(Request)), c = ofOwn("9.2.2", every(place, "open", (r) => (r.value["state"] === "open" ? null : "closed")), ownRaised(Request));
  const f = (...from: readonly string[]): Facts => ({ today: "2026-12-26", met: new Set(), verdicts: new Map(), records: new Map([[place, from.map((by, i) => ({ id: `r${i}`, value: { from: by, state: by.startsWith("9.2.2.") ? "open" : "done" } }))]]) });
  assert.deepEqual([g.holds(f("9.2.21.4")), g.holds(f("9.2.21.4", "9.2.2.4"))], [false, true]);
  assert.match(g.lacks?.(f("9.2.21.4")) ?? "", /exists/);
  assert.deepEqual([c.check(f("9.2.21.4")).ok, c.check(f("9.2.21.4", "9.2.2.4")).ok], [false, true]);
});
test("a task that reads back only its own is handed no record another process named, and a type it also reads in full stays whole", async () => {
  const seen: Record<string, readonly string[]> = {};
  const looks = (id: string, reads: readonly RecordHandle[], mayRead: readonly (RecordHandle | OwnRecords)[]) => ({ [id]: task.code.compute({ title: "Look", act: create(Opportunity), reads, mayRead, compute: (f) => { seen[id] = (f.records.get("support/cases") ?? []).map((r) => r.id); return []; } }) });
  const b = business({ "support/cases/c3.json": case3, "support/cases/k1.json": { ...case3, id: "k1" } });
  const looker = process({ id: "3.5.4", level: 3 }, { maxTries: 1, activities: { "3.5.4.1": activity({ title: "Look", entry: has("support/cases"), exit: every("support/cases", "is there", () => null), tasks: {
    ...looks("3.5.4.1.N1", [], [own(SupportCase, ["k"])]), ...looks("3.5.4.1.N2", [SupportCase], [own(SupportCase, ["k"])]), ...looks("3.5.4.1.N3", [], [SupportCase]),
  } }) } });
  const rt = ManagedRuntime.make(programLayer(looker, b.dir, {}, layerMemory));
  try {
    await rt.runPromise(runProgram(looker, b.dir));
    assert.deepEqual(seen, { "3.5.4.1.N1": ["k1"], "3.5.4.1.N2": ["c3", "k1"], "3.5.4.1.N3": ["c3", "k1"] });
  } finally { await rt.dispose(); await b.rt.dispose(); }
});

test("a task a model writes with, that reads back only its own, works out what to ask and shows the model from no record another process named", async () => {
  const seen: Record<string, readonly string[]> = {}, prompts: string[] = [];
  const cases = (f: Facts) => (f.records.get("support/cases") ?? []).map((r) => r.id);
  const b = business({ "support/cases/c3.json": { ...case3, summary: "Not for this process" }, "support/cases/k1.json": { ...case3, id: "k1" } });
  const words = (id: string, mayRead: readonly (RecordHandle | OwnRecords)[], each: boolean) => ({ [id]: task.worker.generate({ title: "Word", act: create(Opportunity), reads: [], mayRead, fills: ["value"], prompt: { id, text: id },
    ...(each ? { each: (f: Facts) => { seen[id] = cases(f); return []; } } : {}) }) });
  const looker = process({ id: "3.5.4", level: 3 }, { maxTries: 1, activities: { "3.5.4.1": activity({ title: "Word", entry: has("support/cases"), exit: every("support/cases", "is there", () => null), tasks: {
    ...words("3.5.4.1.N1", [own(SupportCase, ["k"])], true), ...words("3.5.4.1.N2", [SupportCase], true), ...words("3.5.4.1.N3", [own(SupportCase, ["k"])], false),
  } }) } });
  const rt = ManagedRuntime.make(programLayer(looker, b.dir, { model: ModelFake((a) => { prompts.push(JSON.stringify(a)); return { text: "[]", calls: [], usage: null, model: "stand-in" }; }) }, layerMemory));
  try {
    await rt.runPromise(runProgram(looker, b.dir));
    assert.deepEqual(seen, { "3.5.4.1.N1": ["k1"], "3.5.4.1.N2": ["c3", "k1"] });
    assert.ok(prompts.length > 0 && prompts.every((p) => p.includes("k1") && !p.includes("Not for this process")), "the model is shown its own process's records and no other");
  } finally { await rt.dispose(); await b.rt.dispose(); }
});

/** The same opportunity made by a second process, which works on what a person wants pitched. */
const second = process({ id: "3.5.2", level: 3 }, {
  maxTries: 1,
  activities: { "3.5.2.1": activity({ title: "Pitch", entry: has("support/cases"), exit: every("sales/opportunities", "exists", () => null), tasks: {
    "3.5.2.1.N1": task.code.compute({ title: "Pitch it", act: create(Opportunity), reads: [SupportCase], compute: (f) => (f.records.get("support/cases") ?? []).map((r) => ({ id: r.id, value: { ...lead(r.id), title: "Pitched" } })) }),
  } }) },
});

test("when several tasks create the type, a call that names none is told which, and one that carries the person's pick reaches that task alone", async () => {
  const b = business({ "support/cases/c3.json": case3 });
  const rt = ManagedRuntime.make(programLayer(second, b.dir, { model: ModelFake(() => assert.fail("no model writes the picked task")) }, layerMemory));
  const ask = (pick?: string) => rt.runPromise(Effect.result(call([program, second], b.dir, { record: Opportunity, about: "c3", by: "6.2.2.6", ...(pick ? { task: pick } : {}) })));
  try {
    const open = await ask();
    assert.ok(open._tag === "Failure" && open.failure._tag === "SeveralCreators", JSON.stringify(open));
    if (open._tag === "Failure" && open.failure._tag === "SeveralCreators") assert.deepEqual(open.failure.tasks, ["3.5.1.2.N1", "3.5.2.1.N1"]);
    for (const wrong of ["3.5.1.2.N2", "9.9.9.1.N1"]) {
      const got = await ask(wrong);
      assert.ok(got._tag === "Failure" && got.failure._tag === "NotACreator", JSON.stringify(got));
      assert.match(got._tag === "Failure" ? got.failure.message : "", /3\.5\.1\.2\.N1 and 3\.5\.2\.1\.N1/);
    }
    assert.equal(b.leads().length, 0, "nothing was written while no creator was picked");
    const got = await ask("3.5.2.1.N1");
    assert.equal(got._tag, "Success", JSON.stringify(got));
    assert.equal(b.read("sales/opportunities/c3.json").title, "Pitched");
    assert.deepEqual(b.writes.map((w) => w.route), ["sales/opportunities/c3"]);
  } finally { await rt.dispose(); await b.rt.dispose(); }
});
