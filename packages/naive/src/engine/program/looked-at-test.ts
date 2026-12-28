// A question about a missing record names what the waiting work checks in it (docs/master/B8-inputs-import-fail-request/
// what-a-run-lacks.md, RL-15). The case is the one Assets met playing 10.1.1: a founder stated a requirement, nothing asked
// which function it binds, and the work stayed held without a word. The runner, the door, the folder and the command that
// shows a question are the real ones. The process is made up for the test, asks no model, and the test plays the person.
//   node packages/naive/src/engine/program/looked-at-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { ManagedRuntime } from "effect";
import { Goal } from "../../records/types/goal.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { Requirement } from "../../records/types/requirement.record.ts";
import { create, placeOf } from "./acts.ts";
import { activity, both, every, has, process as program, task, type Facts, type Guard, type Program } from "./program.ts";
import { programLayer, runProgram, type RunTrace } from "./run.ts";

// The router is reached by path, as held-test.ts reaches it, so engine does not import router.
const SRC = new URL("../../", import.meta.url).pathname;
await import(join(SRC, "router/router.ts"));

type Value = Readonly<Record<string, unknown>>;
const REQUIREMENTS = placeOf(Requirement), GOALS = placeOf(Goal), REQUESTS = placeOf(Request);
const values = (f: Facts, place: string): readonly Value[] => (f.records.get(place) ?? []).map((r) => r.value);
const guard = (says: string, reads: readonly string[], holds: Guard["holds"]): Guard => ({ says, reads, holds });

const BINDS = "a requirement that binds the assets function is on record";
const binds = guard(BINDS, [REQUIREMENTS], (f) => values(f, REQUIREMENTS).some((r) => r["status"] !== "deleted" && Array.isArray(r["constrains"]) && r["constrains"].includes("assets")));
const active = guard("a goal is active", [GOALS], (f) => values(f, GOALS).some((g) => g["status"] === "active"));
/** The first process Naive ships, by its number, so the command shows its questions, with an entry made up for the test. */
const waitingOn = (entry: Guard): Program => program({ id: "1.1.1", level: 3 }, { maxTries: 1, activities: {
  "1.1.1.1": activity({ title: "Ask for boxes", entry, exit: every(REQUESTS, "is there", () => null), tasks: {
    "1.1.1.1.N1": task.code.compute({ title: "Write the request", act: create(Request), reads: [Requirement], compute: () => [{ id: "ask-1", value: { id: "ask-1", wants: "boxes", about: "TEST ONLY", from: "1.1.1.1", status: "requested" } }] }),
  } }),
} });

const business = (entry: Guard) => {
  const p = waitingOn(entry), dir = mkdtempSync(join(tmpdir(), "naive-looked-at-"));
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  put("venture.json", { id: "magnanimity", name: "Magnanimity", parent: null, phase: "discovery", owner: "self", status: "active", departments: ["strategy"], layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  put("people/people.json", { venture: "magnanimity", mode: "solo", people: [{ id: "test-person", name: "Test Person", role: "founder" }], updated: "2026-12-26" });
  const run = async (opts: Parameters<typeof runProgram>[2] = {}): Promise<RunTrace> => {
    const rt = ManagedRuntime.make(programLayer(p, dir, {}));
    try { return await rt.runPromise(runProgram(p, dir, opts)); } finally { await rt.dispose(); }
  };
  const says = (t: RunTrace, place: string, fill: Value) => run({ answer: { run: t.run!, wait: String(t.waitsOn), answer: "confirm", by: "Test Person", records: { [place]: { answer: "confirm", fill } } } });
  /** What the founder reads when they type `naive process`. */
  const shown = (): string => { const r = spawnSync(process.execPath, [join(SRC, "interfaces/cli/naive.ts"), "process", "--venture", dir], { encoding: "utf8" }); return r.stdout + r.stderr; };
  const kept = (part: string): readonly Value[] => readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => f.includes(part) && f.endsWith(".json") && !f.includes("requests/")).map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")) as Value);
  return { dir, put, run, says, shown, kept };
};
const notes = (t: RunTrace): string => t.lines.map((l) => `${l.activity} ${l.note}`).join("\n");
const TEN = { statement: "TEST requirement: a room that seats ten", derives_from: ["goal-1"] };

test("the question names the field the waiting work checks and what it has to say, and the answer sets the work going", async () => {
  const b = business(binds), asked = await b.run();
  assert.equal(asked.outcome, "waiting", notes(asked));
  const text = b.shown();
  assert.match(text, /constrains[^\n]*: Function ids from venture\.json functions/, text);
  assert.match(text, /goes on once a requirement that binds the assets function is on record/);
  assert.match(text, /yes \w+ .*--set constrains="\.\.\."/);
  assert.doesNotMatch(text, /^ +status/m, "a field that is right when it is left out is not asked about");
  const done = await b.says(asked, REQUIREMENTS, { ...TEN, constrains: ["assets"] });
  assert.equal(done.outcome, "done", notes(done));
});

test("an answer that would leave the work waiting is sent back once with the reason, and nothing is written before", async () => {
  const b = business(binds), back = await b.says(await b.run(), REQUIREMENTS, TEN);
  assert.equal(back.outcome, "waiting", notes(back));
  assert.deepEqual(b.kept("requirement"), []);
  assert.match(b.shown(), /The last answer was not taken: [^\n]*still wait[^\n]*constrains/);
  const wrong = await b.says(back, REQUIREMENTS, { constrains: ["finance"] });
  assert.equal(wrong.outcome, "waiting");
  assert.deepEqual(b.kept("requirement"), [], "words that are there and do not fit are sent back too");
  const done = await b.says(wrong, REQUIREMENTS, { constrains: ["assets"] });
  assert.equal(done.outcome, "done", notes(done));
  assert.equal(b.kept("requirement")[0]?.["statement"], TEN.statement, "what they gave before is kept");
});

test("a person who says the same again is taken at their word, so nobody is asked for ever", async () => {
  const b = business(binds), back = await b.says(await b.run(), REQUIREMENTS, TEN), again = await b.says(back, REQUIREMENTS, {});
  assert.equal(b.kept("requirement").length, 1, notes(again));
  assert.match(again.why, new RegExp(BINDS));
});

test("a state the first answer never set is asked for, with the state it has to be", async () => {
  const b = business(active);
  await b.run();
  const text = b.shown();
  assert.match(text, /^ +status/m, text);
  assert.match(text, /status has to be active/);
});

test("work that waits on a second record too says nothing against a good first one", async () => {
  const b = business(both(binds, active)), first = await b.says(await b.run(), REQUIREMENTS, { ...TEN, constrains: ["assets"] });
  assert.equal(b.kept("requirement").length, 1, notes(first));
  assert.equal(first.outcome, "waiting");
});

test("work that only needs the record to be there is asked about as before", async () => {
  const b = business(has(REQUIREMENTS)), asked = await b.run(), text = b.shown();
  assert.doesNotMatch(text, /goes on once|constrains/);
  const done = await b.says(asked, REQUIREMENTS, TEN);
  assert.equal(done.outcome, "done", notes(done));
  assert.ok(existsSync(b.dir));
});
