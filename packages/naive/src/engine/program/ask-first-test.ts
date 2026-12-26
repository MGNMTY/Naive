// A new record that lacks what only a person can say (./ask-first.ts, docs/master/B15-programs/asking-before-a-record-exists.md),
// on the real runner, the real door and a folder. The model is a stand-in, and the person is played by the test.
// Agreed in EE-582.
//   node packages/naive/src/engine/program/ask-first-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { ModelFake } from "../../core/effect/model.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { Project } from "../../records/types/project.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { create, modify, placeOf } from "./acts.ts";
import { leaving } from "./ask-first.ts";
import { call } from "./call.ts";
import { activity, every, has, process as program, task, type Program, type Task } from "./program.ts";
import { programLayer, runProgram, type RunTrace, type Said } from "./run.ts";

// The router is reached by path, as held-test.ts reaches it, so engine does not import router.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

const PROJECTS = placeOf(Project), SUPPLIERS = placeOf(Supplier), DECISIONS = placeOf(DecisionRecord), UP = "13.2.3.1", ASK = "Who answers for this project?";
/** What code can say of the project. Its purpose follows from the supplier, so a changed supplier changes it. */
const known = (f: { readonly records: ReadonlyMap<string, readonly { readonly value: Readonly<Record<string, unknown>> }[]> }) =>
  ({ id: "boxes", name: "TEST boxes", purpose: `TEST ONLY: change over to ${String(f.records.get(SUPPLIERS)?.[0]?.value["name"])}` });
const setUp = (more: Record<string, unknown> = {}) => task.code.compute({ title: "Set the project up", act: create(Project), reads: [Supplier], compute: (f) => [{ id: "boxes", value: { ...known(f), ...more } }] });
const who = (fill: readonly string[]) => task.person({ title: "Say who answers for it", act: create(Project), reads: [Supplier], asks: { id: "sponsor", text: ASK }, fill, confirm: {} });
const of = (tasks: readonly Task[]): Program => program({ id: "13.2.3", level: 3 }, {
  maxTries: 1,
  activities: { [UP]: activity({ title: "Set up a project", entry: has(SUPPLIERS), exit: every(PROJECTS, "has a sponsor", (r) => (r.value["sponsor"] ? null : "has none")), tasks: Object.fromEntries(tasks.map((t, n) => [`${UP}.N${n + 1}`, t])) }) },
});
const sponsorLeft = of([leaving(setUp(), ["sponsor"]), who(["sponsor"])]);

const business = (p: Program, text = "") => {
  const dir = mkdtempSync(join(tmpdir(), "naive-ask-first-")), asked = { model: 0 };
  const put = (rel: string, v: unknown) => { const at = ventureFile(dir, rel); mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, JSON.stringify(v)); };
  put("venture.json", { id: "acme", name: "Acme", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, finance: true } });
  put(`${SUPPLIERS}/sup-1.json`, { id: "sup-1", name: "Boxes Ltd", status: "approved" });
  const model = ModelFake(() => { asked.model++; return { text, calls: [], usage: null, model: "stand-in" }; });
  // Each call is a program of its own that starts and ends, so what a run keeps has to outlive it.
  const once = async (answer?: Said & { readonly run: string; readonly wait: string; readonly by: string }): Promise<RunTrace> => {
    const rt = ManagedRuntime.make(programLayer(p, dir, { model }));
    try { return await rt.runPromise(runProgram(p, dir, answer ? { answer } : {})); } finally { await rt.dispose(); }
  };
  const called = async (answer?: Said & { readonly run: string; readonly wait: string; readonly by: string }) => {
    const rt = ManagedRuntime.make(programLayer(p, dir, { model }));
    try { return await rt.runPromise(Effect.result(call([p], dir, { record: Project, about: "boxes", by: "13.2.4.1", ...(answer ? { answer } : {}) }))); } finally { await rt.dispose(); }
  };
  const tries = async (t: RunTrace): Promise<RunTrace> => {
    const rt = ManagedRuntime.make(programLayer(p, dir, { model }));
    try { return await rt.runPromise(runProgram(p, dir, { answer: { run: t.run!, wait: String(t.waitsOn), answer: "retry" } })); } finally { await rt.dispose(); }
  };
  return {
    put, asked, run: () => once(), call: called, tries,
    says: (t: RunTrace, said: Said, by = "ana") => once({ ...said, run: t.run!, wait: String(t.waitsOn), by }),
    project: (): Record<string, unknown> | null => { const at = ventureFile(dir, `${PROJECTS}/boxes.json`); return existsSync(at) ? JSON.parse(readFileSync(at, "utf8")) : null; },
    held: () => { const at = ventureFile(dir, "_drafts"); return existsSync(at) ? readdirSync(at) : []; },
  };
};
/** The question a run stands at, or a failure that says what it did instead. */
const question = (t: RunTrace) => {
  const q = t.lines.findLast((l) => l.wait === t.waitsOn)?.question;
  assert.ok(q?.kind === "confirm", `nobody was asked. The run is ${t.outcome}: ${t.lines.filter((l) => /refused|to confirm|through the door/.test(l.note)).map((l) => l.note.replaceAll("\n", " ")).join("; ")}`);
  return q;
};
const yes = (fill?: Record<string, unknown>): Said => ({ answer: "confirm", ...(fill ? { fill } : {}) });

test("what works today: a decision holds the person's words first, and code makes the record from it", async () => {
  const b = business(of([
    task.code.compute({ title: "Open the question", act: create(DecisionRecord), reads: [], compute: () => [{ id: "who-boxes", value: { id: "who-boxes", question: ASK, status: "open" } }] }),
    task.person({ title: "Answer it", act: modify(DecisionRecord, ["answer", "status", "decided_by", "decided_at"]), reads: [DecisionRecord], asks: { id: "sponsor", text: ASK }, fill: ["answer"], confirm: (_r, f, by) => ({ status: "decided", decided_by: by, decided_at: f.today }) }),
    task.code.compute({ title: "Set the project up", act: create(Project), reads: [Supplier, DecisionRecord], compute: (f) => (f.records.get(DECISIONS) ?? []).filter((d) => d.value["status"] === "decided").map((d) => ({ id: "boxes", value: { ...known(f), sponsor: d.value["answer"] } })) }),
  ]));
  const first = await b.run();
  assert.equal(b.project(), null);
  const after = await b.says(first, yes({ answer: "ana" }));
  assert.deepEqual([after.outcome, b.project()?.["sponsor"]], ["done", "ana"]);
});

test("a person is asked for what is left, sees what is worked out, and nothing is written until they answer (AF-1, AF-2)", async () => {
  const b = business(sponsorLeft), t = await b.run(), q = question(t);
  assert.deepEqual([q.text, q.fill, q.type], [ASK, ["sponsor"], Project.id]);
  assert.deepEqual(q.records.map((r) => r.value), [{ id: "boxes", name: "TEST boxes", purpose: "TEST ONLY: change over to Boxes Ltd" }]);
  assert.deepEqual([b.project(), b.held()], [null, []]);
});

test("their yes writes the whole record once, as them (AF-3)", async () => {
  const b = business(sponsorLeft), t = await b.run(); question(t);
  const after = await b.says(t, yes({ sponsor: "ana" }));
  assert.equal(after.outcome, "done");
  assert.deepEqual(b.project(), { id: "boxes", name: "TEST boxes", purpose: "TEST ONLY: change over to Boxes Ltd", sponsor: "ana" });
  assert.equal(after.lines.filter((l) => l.op === "write" && l.node === `${PROJECTS}/boxes`).length, 1);
});

test("a yes that still leaves a field out is asked again, and what they gave is kept (AF-3)", async () => {
  const b = business(of([leaving(task.code.compute({ title: "Name it", act: create(Project), reads: [], compute: () => [{ id: "boxes", value: { id: "boxes", name: "TEST boxes" } }] }), ["purpose", "sponsor"]), who(["purpose", "sponsor"])]));
  const t = await b.run(); question(t);
  const again = await b.says(t, yes({ sponsor: "ana" })), q = question(again);
  assert.equal(b.project(), null);
  assert.equal(q.records[0]?.value["sponsor"], "ana"); assert.match(String(q.records[0]?.back), /purpose/);
  await b.says(again, yes({ purpose: "TEST ONLY" }));
  assert.deepEqual(b.project(), { id: "boxes", name: "TEST boxes", purpose: "TEST ONLY", sponsor: "ana" });
});

test("a no leaves no record, also of one that lacked nothing (AF-4)", async () => {
  for (const p of [sponsorLeft, of([leaving(setUp({ sponsor: "ana" }), []), who([])])]) {
    const b = business(p), t = await b.run(); question(t);
    assert.equal(b.project(), null, "it was live before anybody said yes to it");
    await b.says(t, { answer: "reject" });
    assert.deepEqual([b.project(), b.held()], [null, []]);
  }
});

test("no task of the run takes it for a record while it waits (AF-1)", async () => {
  let seen = -1;
  const look = task.code.compute({ title: "Look", act: modify(Project, ["manager"]), reads: [Project], compute: (f) => { seen = (f.records.get(PROJECTS) ?? []).length; return []; } });
  const b = business(of([leaving(setUp(), ["sponsor"]), look, who(["sponsor"])]));
  question(await b.run());
  assert.equal(seen, 0);
});

test("what it rests on changes while the question stands: it is worked out again and asked again, and their words are kept (AF-5)", async () => {
  const b = business(sponsorLeft), t = await b.run(); question(t);
  b.put(`${SUPPLIERS}/sup-1.json`, { id: "sup-1", name: "Crates Ltd", status: "approved" });
  const again = await b.says(t, yes({ sponsor: "ana" })), q = question(again);
  assert.equal(b.project(), null, "a yes to the old words wrote the record");
  assert.equal(q.records[0]?.value["purpose"], "TEST ONLY: change over to Crates Ltd"); assert.equal(q.records[0]?.value["sponsor"], "ana");
  await b.says(again, yes());
  assert.deepEqual([b.project()?.["purpose"], b.project()?.["sponsor"]], ["TEST ONLY: change over to Crates Ltd", "ana"]);
});

test("somebody made the record while the question stood: a yes writes nothing over it and says so (AF-6)", async () => {
  const b = business(sponsorLeft), t = await b.run(); question(t);
  const theirs = { id: "boxes", name: "TEST theirs", purpose: "TEST ONLY", sponsor: "ben" };
  b.put(`${PROJECTS}/boxes.json`, theirs);
  const after = await b.says(t, yes({ sponsor: "ana" }));
  assert.deepEqual(b.project(), theirs);
  assert.ok(after.lines.some((l) => /boxes is there already/.test(l.note)), "nobody was told that their words were not used");
});

test("the model writes its part once, may not say what is left to a person, and is not asked again by a later program (AF-7, AF-8)", async () => {
  const words = JSON.stringify([{ id: "boxes", name: "TEST boxes", purpose: "TEST ONLY in the model's words", sponsor: "a made up person" }]);
  const b = business(of([leaving(task.worker.generate({ title: "Write the project", act: create(Project), reads: [Supplier], fills: ["id", "name", "purpose"], prompt: { id: "write", text: "Write it." } }), ["sponsor"]), who(["sponsor"])]), words);
  const t = await b.run(), q = question(t);
  assert.equal(q.records[0]?.value["sponsor"], undefined);
  assert.equal((await b.run()).waitsOn, t.waitsOn);
  await b.says(t, yes({ sponsor: "ana" }));
  assert.deepEqual([b.project()?.["purpose"], b.project()?.["sponsor"], b.asked.model], ["TEST ONLY in the model's words", "ana", 1]);
});

test("the same words are not put to a person again right after their no: they are asked whether to try again (question 3)", async () => {
  const twice = { ...sponsorLeft, maxTries: 3 }, b = business(twice), t = await b.run(); question(t);
  const after = await b.says(t, { answer: "reject", why: "not this year" });
  assert.match(String(after.waitsOn), /^end-or-retry\//);
  assert.deepEqual([b.project(), b.held()], [null, []]);
  question(await b.tries(after));
});

test("a call for the record asks the person for what is left, and the caller gets the whole record", async () => {
  const b = business(sponsorLeft);
  const asked = await b.call();
  assert.equal(asked._tag, "Failure");
  assert.ok(asked._tag === "Failure" && asked.failure._tag === "WaitsOnPerson" && asked.failure.wait?.startsWith("confirm/"), JSON.stringify(asked));
  const got = await b.call({ ...yes({ sponsor: "ana" }), run: asked.failure.run!, wait: asked.failure.wait!, by: "ana" });
  assert.ok(got._tag === "Success", JSON.stringify(got));
  assert.equal(got.success.value["sponsor"], "ana");
});
