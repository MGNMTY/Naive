// A record that only a person may let through, written by an activity that asks nobody (./run.ts, docs/master/B15-programs/
// run-lifecycle.md 8.13), on the real runner, the real door and a folder. The model is a stand-in, and the person is played
// by the test.
//   node packages/naive/src/engine/program/gated-writes-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { ModelFake } from "../../core/effect/model.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { Project } from "../../records/types/project.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { modify, create, placeOf } from "./acts.ts";
import { activity, every, process as program, task, type Program, type Task } from "./program.ts";
import { programLayer, runProgram, type RunTrace, type Said } from "./run.ts";

// The router is reached by path, as held-test.ts reaches it, so engine does not import router.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

const PROJECTS = placeOf(Project), REQUESTS = placeOf(Request), UP = "13.2.3.1", OLD = { id: "boxes", name: "TEST boxes", purpose: "TEST ONLY", sponsor: "ana" };
const always = { says: "always", reads: [], holds: () => true };
/** One activity whose tasks change a project a person made by hand, which the door holds for a yes. Nothing in it asks a person. */
const of = (tasks: readonly Task[], good = (v: Readonly<Record<string, unknown>>): boolean => v["manager"] !== undefined): Program => program({ id: "13.2.3", level: 3 }, { activities: {
  [UP]: activity({ title: "Say who runs it", entry: always, exit: every(PROJECTS, "has somebody who runs it", (r) => (good(r.value) ? null : "has nobody")), tasks: Object.fromEntries(tasks.map((t, n) => [`${UP}.N${n + 1}`, t])) }),
  "13.2.3.2": activity({ title: "Ask for a shelf", entry: { says: "somebody runs it", reads: [PROJECTS], needs: [UP], holds: () => true }, exit: every(REQUESTS, "is there", () => null), tasks: {
    "13.2.3.2.N1": task.code.compute({ title: "Ask for it", act: create(Request), reads: [Project], compute: (f) => [{ id: "shelf", value: { id: "shelf", wants: "shelf", about: `TEST ONLY for ${String(f.records.get(PROJECTS)?.[0]?.value["manager"])}`, from: "13.2.3.2", status: "requested" } }] }),
  } }),
} });
const byCode = task.code.compute({ title: "Name them", act: modify(Project, ["manager"]), reads: [Project], compute: (f) => (f.records.get(PROJECTS) ?? []).filter((r) => r.value["manager"] === undefined).map((r) => ({ id: r.id, value: { ...r.value, manager: "ben" } })) });
const byModel = task.worker.generate({ title: "Name them", act: modify(Project, ["manager"]), reads: [Project], fills: ["id", "manager"], prompt: { id: "13.2.3.1/who", text: "Who runs it?" } });

const business = (p: Program, managers: readonly string[] = []) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-gated-")), asked: string[] = [];
  const put = (rel: string, v: unknown) => { const at = ventureFile(dir, rel); mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, JSON.stringify(v)); };
  put("venture.json", { id: "acme", name: "Acme", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, finance: true } });
  put(`${PROJECTS}/boxes.json`, OLD);
  const model = ModelFake((a) => { asked.push(JSON.stringify(a)); return { text: JSON.stringify([{ id: "boxes", manager: managers[asked.length - 1] ?? "nobody left" }]), calls: [], usage: null, model: "stand-in" }; });
  // Each call is a program of its own that starts and ends, so what a run keeps has to outlive it.
  const once = async (answer?: Said & { readonly run: string; readonly wait: string; readonly by: string }): Promise<RunTrace> => {
    const rt = ManagedRuntime.make(programLayer(p, dir, { model }));
    try { return await rt.runPromise(runProgram(p, dir, answer ? { answer } : {})); } finally { await rt.dispose(); }
  };
  const read = (rel: string): Record<string, unknown> | null => { const at = ventureFile(dir, rel); return existsSync(at) ? JSON.parse(readFileSync(at, "utf8")) : null; };
  return {
    asked, run: () => once(), says: (t: RunTrace, said: Said) => once({ ...said, run: t.run!, wait: String(t.waitsOn), by: "ana" }),
    project: () => read(`${PROJECTS}/boxes.json`), shelf: () => read(`${REQUESTS}/shelf.json`),
    held: () => { const at = ventureFile(dir, "_drafts"); return existsSync(at) ? readdirSync(at).filter((x) => x.endsWith(".draft")) : []; },
  };
};
/** The question a run stands at, or a failure that says what it did instead. */
const question = (t: RunTrace) => {
  const q = t.lines.findLast((l) => l.wait === t.waitsOn)?.question;
  assert.ok(q?.kind === "confirm", `nobody was asked for a yes. The run is ${t.outcome} at ${String(t.waitsOn)}: ${t.lines.map((l) => l.note.replaceAll("\n", " ")).join("; ")}`);
  return q;
};

test("the person is asked once for their yes, and the activity goes on after it", async () => {
  const b = business(of([byCode])), t = await b.run(), q = question(t);
  assert.deepEqual([q.records.map((r) => r.value["manager"]), b.project(), b.held().length], [["ben"], OLD, 1]);
  assert.equal(t.lines.filter((l) => /try 2/.test(l.note)).length, 0, "it tried again before it asked");
  const done = await b.says(t, { answer: "confirm" });
  assert.equal(done.outcome, "done", done.lines.map((l) => l.note).join("\n"));
  assert.deepEqual([b.project()?.["manager"], b.held(), b.shelf()?.["about"]], ["ben", [], "TEST ONLY for ben"]);
  assert.equal(done.lines.filter((l) => l.wait !== undefined).length, 1, "one question in the whole run");
});

test("a no says why, the work is done again with that reason, and the person is asked about the new words", async () => {
  const b = business(of([byModel]), ["ben", "cas"]), t = await b.run();
  assert.equal(question(t).records[0]!.value["manager"], "ben");
  const bare = await b.says(t, { answer: "reject" });
  assert.match(String(question(bare).records[0]!.back), /reason/, "a no with no reason is asked about again");
  const next = await b.says(bare, { answer: "reject", why: "Ben left last week" });
  assert.equal(question(next).records[0]!.value["manager"], "cas");
  assert.match(b.asked[1]!, /Ben left last week/, "the model was told why");
  assert.equal((await b.says(next, { answer: "confirm" })).outcome, "done");
  assert.deepEqual([b.project()?.["manager"], b.asked.length], ["cas", 2]);
});

test("words a person said no to are not asked about again: work that gives the same again ends at try again", async () => {
  const b = business(of([byCode])), t = await b.says(await b.run(), { answer: "reject", why: "not Ben" });
  assert.match(String(t.waitsOn), /^end-or-retry\//);
  assert.deepEqual([b.project(), b.held()], [OLD, []]);
});

test("work that would not be right with a yes either is tried again first, and nobody is asked for a yes to it", async () => {
  const b = business(of([byModel], (v) => v["manager"] === "cas"), ["ben", "cas"]), t = await b.run();
  assert.equal(question(t).records[0]!.value["manager"], "cas");
  assert.equal(b.asked.length, 2);
});
