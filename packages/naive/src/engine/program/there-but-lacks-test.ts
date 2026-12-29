// A record that is there but lacks what the waiting work checks is asked about too, for just that part (docs/master/
// B8-inputs-import-fail-request/what-a-run-lacks.md, RL-16 to RL-18, EE-651). Marketing and Sales
// played all of its work on an empty business: after the first answer 30 of 35 activities stood still at such a record, and
// nobody was asked. The runner, the door, the folder and the command that shows a question are the real ones. The process is
// made up for the test, asks no model, and the test plays the person.
//   node packages/naive/src/engine/program/there-but-lacks-test.ts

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
import { create, modify, placeOf } from "./acts.ts";
import { activity, both, every, process as program, task, type Facts, type Guard, type Program } from "./program.ts";
import { programLayer, runProgram, type RunTrace } from "./run.ts";

// The router is reached by path, as held-test.ts reaches it, so engine does not import router.
const SRC = new URL("../../", import.meta.url).pathname;
await import(join(SRC, "router/router.ts"));

type Value = Readonly<Record<string, unknown>>;
const REQUIREMENTS = placeOf(Requirement), GOALS = placeOf(Goal), REQUESTS = placeOf(Request);
const values = (f: Facts, place: string): readonly Value[] => (f.records.get(place) ?? []).map((r) => r.value);
const guard = (says: string, reads: readonly string[], holds: Guard["holds"]): Guard => ({ says, reads, holds });

const binds = guard("a requirement binds the assets function", [REQUIREMENTS], (f) => values(f, REQUIREMENTS).some((r) => Array.isArray(r["constrains"]) && r["constrains"].includes("assets")));
const owned = guard("a requirement has an owner, and says by which phase it must hold", [REQUIREMENTS], (f) => values(f, REQUIREMENTS).some((r) => Boolean(r["owner"]) && r["must_hold_by"] === "validation"));
/** The same rule, over a copy of each record, as most functions write theirs. */
const copied = guard("a requirement has an owner, and says by which phase it must hold", [REQUIREMENTS], (f) => values(f, REQUIREMENTS).map((r) => ({ ...r })).some((r) => Boolean((r as Value)["owner"]) && (r as Value)["must_hold_by"] === "validation"));
const two = guard("two requirements have an owner", [REQUIREMENTS], (f) => values(f, REQUIREMENTS).filter((r) => r["owner"]).length > 1);
const active = guard("a goal is active", [GOALS], (f) => values(f, GOALS).some((g) => g["status"] === "active"));

const asksFor = (entry: Guard) => activity({ title: "Ask for boxes", entry, exit: every(REQUESTS, "is there", () => null), tasks: {
  "1.1.1.1.N1": task.code.compute({ title: "Write the request", act: create(Request), reads: [Requirement], compute: () => [{ id: "ask-1", value: { id: "ask-1", wants: "boxes", about: "TEST ONLY", from: "1.1.1.1", status: "requested" } }] }),
} });
/** The first process Naive ships, by its number, so the command shows its questions, with an entry made up for the test. */
const waitingOn = (entry: Guard, more: Program["activities"] = {}): Program => program({ id: "1.1.1", level: 3 }, { maxTries: 1, activities: { "1.1.1.1": asksFor(entry), ...more } });

const business = (p: Program) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-there-but-lacks-"));
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  put("venture.json", { id: "magnanimity", name: "Magnanimity", parent: null, phase: "discovery", owner: "self", status: "active", departments: ["strategy"], layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  put("people/people.json", { venture: "magnanimity", mode: "solo", people: [{ id: "test-person", name: "Test Person", role: "founder" }], updated: "2026-12-26" });
  const has = (id: string, v: Value = {}): void => put(`${REQUIREMENTS}/${id}.json`, { id, statement: `TEST requirement ${id}`, derives_from: ["goal-1"], ...v });
  const run = async (opts: Parameters<typeof runProgram>[2] = {}): Promise<RunTrace> => {
    const rt = ManagedRuntime.make(programLayer(p, dir, {}));
    try { return await rt.runPromise(runProgram(p, dir, opts)); } finally { await rt.dispose(); }
  };
  const says = (t: RunTrace, fill: Value, place = REQUIREMENTS) => run({ answer: { run: t.run!, wait: String(t.waitsOn), answer: "confirm", by: "Test Person", records: { [place]: { answer: "confirm", fill } } } });
  /** What the founder reads when they type `naive process`. */
  const shown = (): string => { const r = spawnSync(process.execPath, [join(SRC, "interfaces/cli/naive.ts"), "process", "--venture", dir], { encoding: "utf8" }); return r.stdout + r.stderr; };
  const get = (id: string): Value => JSON.parse(readFileSync(join(dir, REQUIREMENTS, `${id}.json`), "utf8")) as Value;
  const count = (): number => (existsSync(join(dir, REQUIREMENTS)) ? readdirSync(join(dir, REQUIREMENTS)).filter((f) => f.endsWith(".json")).length : 0);
  return { dir, put, has, run, says, shown, get, count };
};
const notes = (t: RunTrace): string => `${t.why}\n${t.lines.map((l) => `${l.activity} ${l.note}`).join("\n")}`;
/** The records the open question about something missing names. */
const asked = (t: RunTrace) => { const q = t.lines.findLast((l) => l.wait === t.waitsOn)?.question; return q?.kind === "lacks" ? q.records : []; };
const fields = (t: RunTrace): readonly string[] => asked(t).flatMap((r) => [...r.fill, ...(r.checks ?? []).map((c) => c.field)]).toSorted();

test("a record that is there but lacks a field is asked about: which one, and just that part", async () => {
  const b = business(waitingOn(binds));
  b.has("r-1");
  const t = await b.run();
  assert.deepEqual([t.outcome, asked(t).length, fields(t)], ["waiting", 1, ["constrains"]], notes(t));
  const text = b.shown();
  assert.match(text, /TEST requirement r-1/);
  assert.match(text, /constrains/);
  assert.match(text, /goes on once a requirement binds the assets function/);
  assert.doesNotMatch(text, /not written down yet/);
  const done = await b.says(t, { constrains: ["assets"] });
  assert.equal(done.outcome, "done", notes(done));
  assert.deepEqual([b.get("r-1")["statement"], b.get("r-1")["constrains"], b.count()], ["TEST requirement r-1", ["assets"], 1], "the rest of the record stays, and no second one is made");
});

for (const [how, entry] of [["reads each field", owned], ["copies the record first", copied]] as const) {
  test(`every part the work stops at is named in one question, when the rule ${how}`, async () => {
    const there = business(waitingOn(entry));
    there.has("r-1");
    const t = await there.run();
    assert.deepEqual(fields(t), ["must_hold_by", "owner"], notes(t));
    assert.match(there.shown(), /must_hold_by has to be validation/);
    const done = await there.says(t, { owner: "test-person", must_hold_by: "validation" });
    assert.equal(done.outcome, "done", notes(done));
  });
  test(`the same for a record nobody has stated yet, when the rule ${how} (RL-15)`, async () => {
    const b = business(waitingOn(entry)), t = await b.run();
    assert.ok(["must_hold_by", "owner", "statement"].every((f) => fields(t).includes(f)), `${fields(t).join()}\n${notes(t)}`);
    const done = await b.says(t, { statement: "TEST a room", derives_from: ["goal-1"], owner: "test-person", must_hold_by: "validation" });
    assert.equal(done.outcome, "done", notes(done));
  });
}

test("a part that is filled in and holds the work back is shown with what it says now, and changed only by the answer", async () => {
  const b = business(waitingOn(owned));
  b.has("r-1", { owner: "test-person", must_hold_by: "scale" });
  const t = await b.run();
  assert.deepEqual(fields(t), ["must_hold_by"], notes(t));
  assert.match(b.shown(), /must_hold_by[^\n]*now[^\n]*scale/);
  assert.equal(b.get("r-1")["must_hold_by"], "scale");
  const done = await b.says(t, { must_hold_by: "validation" });
  assert.equal(done.outcome, "done", notes(done));
});

test("of several records the one that lacks the least is asked about", async () => {
  const b = business(waitingOn(owned));
  b.has("r-1");
  b.has("r-2", { owner: "test-person" });
  const t = await b.run();
  assert.deepEqual([asked(t).length, fields(t)], [1, ["must_hold_by"]], notes(t));
  const done = await b.says(t, { must_hold_by: "validation" });
  assert.deepEqual([done.outcome, b.get("r-2")["must_hold_by"], b.get("r-1")["must_hold_by"]], ["done", "validation", undefined], notes(done));
});

test("work that needs a second record of one type asks for that one too", async () => {
  const b = business(waitingOn(two));
  b.has("r-1", { owner: "test-person" });
  const t = await b.run();
  assert.ok(["owner", "statement"].every((f) => fields(t).includes(f)), `${fields(t).join()}\n${notes(t)}`);
  assert.match(b.shown(), /[Aa]nother requirement/);
  const done = await b.says(t, { statement: "TEST a second room", derives_from: ["goal-1"], owner: "test-person" });
  assert.deepEqual([done.outcome, b.count()], ["done", 2], notes(done));
});

test("work that needs a part on two records asks for the first and then for the second, and sends no good answer back", async () => {
  const b = business(waitingOn(two));
  b.has("r-1");
  b.has("r-2");
  const t = await b.run(), next = await b.says(t, { owner: "test-person" });
  assert.deepEqual([asked(t).length, fields(t), fields(next), asked(next)[0]?.back], [1, ["owner"], ["owner"], undefined], notes(next));
  assert.notEqual(asked(t)[0]?.there, asked(next)[0]?.there);
  const done = await b.says(next, { owner: "test-person" });
  assert.deepEqual([done.outcome, b.get("r-1")["owner"], b.get("r-2")["owner"]], ["done", "test-person", "test-person"], notes(done));
});

test("what a step of this process still fills in is not asked of a person", async () => {
  const b = business(waitingOn(both(binds, owned), { "1.1.1.2": activity({ title: "Say what it binds", entry: active, exit: every(REQUIREMENTS, "is there", () => null), tasks: {
    "1.1.1.2.N1": task.code.compute({ title: "Bind it", act: modify(Requirement, ["constrains"]), reads: [Requirement], compute: () => [] }),
  } }) }));
  b.has("r-1");
  const t = await b.run();
  assert.ok(!asked(t).some((r) => r.place === REQUIREMENTS && (r.checks ?? []).some((c) => c.field === "constrains")), notes(t));
});

test("a change to that record which waits for a person's yes already is not asked about beside it", async () => {
  const b = business(waitingOn(binds));
  b.has("r-1");
  b.put(`_drafts/${REQUIREMENTS.replaceAll("/", "__")}__r-1.json.draft`, { ...b.get("r-1"), constrains: ["assets"] });
  const t = await b.run();
  assert.deepEqual(asked(t), [], notes(t));
});

test("an answer that would leave the work waiting is sent back once, and the same words again are taken and not asked for again", async () => {
  const b = business(waitingOn(binds));
  b.has("r-1");
  const back = await b.says(await b.run(), { constrains: ["finance"] });
  assert.match(asked(back)[0]?.back ?? "", /still wait/, notes(back));
  assert.equal(b.get("r-1")["constrains"], undefined);
  const taken = await b.says(back, { constrains: ["finance"] });
  assert.deepEqual([b.get("r-1")["constrains"], asked(taken)], [["finance"], []], notes(taken));
});
