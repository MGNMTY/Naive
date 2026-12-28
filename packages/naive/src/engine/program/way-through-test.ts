// Every question about something a run lacks can be answered, and nobody is asked for what they need not give (docs/master/
// B8-inputs-import-fail-request/what-a-run-lacks.md, RL-19 to RL-22). Marketing and Sales played its 42 activities by
// command: one had no way through its question, one good answer was sent back for a record the process writes itself, and
// two asked for records the work goes on without. The runner, the door, the folder, the questions and what reads a person's
// words are the real ones. The process is made up for the test, asks no model, and the test plays the person.
//   node packages/naive/src/engine/program/way-through-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { ManagedRuntime } from "effect";
import type { RecordHandle } from "../../records/record-type.ts";
import { Goal } from "../../records/types/goal.record.ts";
import { PreRegistration } from "../../records/types/pre-registration.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { Requirement } from "../../records/types/requirement.record.ts";
import { create, placeOf } from "./acts.ts";
import { recordFrom, stateOf } from "./lacks.ts";
import { activity, both, every, process as program, task, unasked, type Facts, type Guard, type Program } from "./program.ts";
import { fillOf, openQuestions, type Asked, type Change } from "./questions.ts";
import { onlyIdOf } from "./records.ts";
import { programLayer, runProgram, type RunTrace } from "./run.ts";

// The router is reached by path, as held-test.ts reaches it, so engine does not import router.
const SRC = new URL("../../", import.meta.url).pathname;
await import(join(SRC, "router/router.ts"));

type Value = Readonly<Record<string, unknown>>;
const REQUIREMENTS = placeOf(Requirement), GOALS = placeOf(Goal), REQUESTS = placeOf(Request), PLANS = placeOf(PreRegistration);
const values = (f: Facts, place: string): readonly Value[] => (f.records.get(place) ?? []).map((r) => r.value);
const guard = (says: string, reads: readonly string[], holds: Guard["holds"]): Guard => ({ says, reads, holds });

const registered = guard("a test plan is registered", [PLANS], (f) => values(f, PLANS).some((p) => p["status"] === "registered"));
const tested = guard("a registered test plan has results", [PLANS], (f) => values(f, PLANS).some((p) => p["status"] === "registered" && Array.isArray(p["results"]) && p["results"].length > 0));
const binds = guard("a requirement binds the assets function", [REQUIREMENTS], (f) => values(f, REQUIREMENTS).some((r) => Array.isArray(r["constrains"]) && r["constrains"].includes("assets")));
const active = guard("a goal is active", [GOALS], (f) => values(f, GOALS).some((g) => g["status"] === "active"));

const asksFor = (id: string, entry: Guard) => activity({ title: `Ask for ${id}`, entry, exit: every(REQUESTS, "is there", () => null), tasks: {
  [`${id}.N1`]: task.code.compute({ title: "Write the request", act: create(Request), reads: [Requirement], compute: () => [{ id: `ask-${id.replaceAll(".", "-")}`, value: { id: `ask-${id.replaceAll(".", "-")}`, wants: "boxes", about: "TEST ONLY", from: id, status: "requested" } }] }),
} });
/** The first process Naive ships, by its number, so its questions are read as a founder's are, with entries made up for the test. */
const waitingOn = (entry: Guard, more: Program["activities"] = {}): Program => program({ id: "1.1.1", level: 3 }, { maxTries: 1, activities: { "1.1.1.1": asksFor("1.1.1.1", entry), ...more } });

type Confirm = Extract<Asked, { kind: "confirm" }>;
const business = (p: Program) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-way-through-"));
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  put("venture.json", { id: "magnanimity", name: "Magnanimity", parent: null, phase: "discovery", owner: "self", status: "active", departments: ["strategy"], layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  put("people/people.json", { venture: "magnanimity", mode: "solo", people: [{ id: "test-person", name: "Test Person", role: "founder" }], updated: "2026-12-27" });
  const inside = async <A>(f: (_rt: ReturnType<typeof runtime>) => Promise<A>): Promise<A> => { const rt = runtime(); try { return await f(rt); } finally { await rt.dispose(); } };
  const runtime = () => ManagedRuntime.make(programLayer(p, dir, {}));
  const run = (opts: Parameters<typeof runProgram>[2] = {}): Promise<RunTrace> => inside((rt) => rt.runPromise(runProgram(p, dir, opts)));
  const asked = (place: string): Promise<Confirm> => inside(async (rt) => {
    const all = await rt.runPromise(openQuestions(dir)), q = all.map((x) => x.asks).find((a): a is Confirm => a.kind === "confirm" && a.record.id === place);
    assert.ok(q, `no question about ${place}, only about ${all.map((x) => (x.asks.kind === "confirm" ? x.asks.record.id : x.asks.kind)).join(", ")}`);
    return q;
  });
  /** What the person types after yes, read as the command reads it, or why it can't stand. */
  const types = async (place: string, changes: readonly Change[]) => fillOf(await asked(place), changes);
  const answers = async (t: RunTrace, place: string, changes: readonly Change[]): Promise<RunTrace> => {
    const got = await types(place, changes);
    if ("why" in got) return assert.fail(got.why);
    return run({ answer: { run: t.run!, wait: String(t.waitsOn), answer: "confirm", by: "Test Person", records: { [place]: { answer: "confirm", fill: got.fill } } } });
  };
  const kept = (place: string): readonly Value[] => (existsSync(join(dir, place)) ? readdirSync(join(dir, place)).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(join(dir, place, f), "utf8")) as Value) : []);
  return { put, run, asked, types, answers, kept };
};
const notes = (t: RunTrace): string => `${t.why}\n${t.lines.map((l) => `${l.activity} ${l.note}`).join("\n")}`;
const placesAsked = (t: RunTrace): readonly string[] => { const q = t.lines.findLast((l) => l.wait === t.waitsOn)?.question; return q?.kind === "lacks" ? q.records.map((r) => r.place).toSorted() : []; };

const THESIS: Change = ["thesis", JSON.stringify({ statement: "TEST ONLY", falsified_if: "TEST ONLY" })];
/** What a plan needs once it is registered, as its schema says. */
const REST: readonly Change[] = [
  ["assumptions", JSON.stringify([{ id: "a-1", statement: "TEST ONLY", criticality: "high", uncertainty: "high" }])],
  ["method", JSON.stringify({ who: "TEST ONLY", recruitment: "TEST ONLY", asked_or_observed: "TEST ONLY" })],
  ["measures", JSON.stringify([{ id: "m-1", statement: "TEST ONLY", threshold: { operator: ">=", value: 1 }, judged_by: "2026-12-31" }])],
  ["exclusions", JSON.stringify([{ statement: "TEST ONLY" }])],
  ["on_pass", JSON.stringify({ action: "persevere", what: "TEST ONLY" })], ["on_fail", JSON.stringify({ action: "stop", what: "TEST ONLY" })],
  ["registered_at", "2026-12-27T00:00:00Z"], ["registered_by", "test-person"],
];
const RESULTS: Change = ["results", JSON.stringify([{ measure: "m-1", observed: 3, verdict: "pass", at: "2026-12-27T00:00:00Z" }])];

test("a state that needs more of the record names that too, and what is typed is taken in any order", async () => {
  const b = business(waitingOn(registered)), t = await b.run(), q = await b.asked(PLANS);
  assert.match(q.text, /Its status has to be registered\. For that it also needs assumptions, method, measures, exclusions, on_pass, on_fail, registered_at and registered_by\./);
  for (const [field] of REST) assert.ok(q.fill.includes(field), field);
  const done = await b.answers(t, PLANS, [["status", "registered"], THESIS, ...REST]);
  assert.equal(done.outcome, "done", notes(done));
});

test("one that is left out is said, and nothing is written", async () => {
  const b = business(waitingOn(registered));
  await b.run();
  const got = await b.types(PLANS, [["status", "registered"], THESIS, ...REST.slice(1)]);
  assert.match("why" in got ? got.why : "", /'assumptions' is a required property/);
});

test("words the door refuses can be taken back, and the work goes on to ask for them when it can take them", async () => {
  const b = business(waitingOn(tested)), all: readonly Change[] = [["status", "registered"], THESIS, ...REST], back = await b.answers(await b.run(), PLANS, [...all, RESULTS]);
  assert.deepEqual([back.outcome, b.kept(PLANS).length], ["waiting", 0], notes(back));
  const q = await b.asked(PLANS);
  assert.match(q.record.back ?? "", /a result is written after it is registered/);
  assert.ok(q.record.gave?.includes("results"), "what they gave is theirs to take back");
  const next = await b.answers(back, PLANS, [["results", ""]]);
  assert.equal(b.kept(PLANS)[0]?.["status"], "registered", notes(next));
  const done = await b.answers(next, PLANS, [RESULTS]);
  assert.equal(done.outcome, "done", notes(done));
});

test("a field the record may have is taken though the question doesn't name it, and one it can't have is refused", async () => {
  const b = business(waitingOn(binds)), t = await b.run();
  const strange = await b.types(REQUIREMENTS, [["colour", "red"]]);
  assert.match("why" in strange ? strange.why : "", /colour is not asked for here/);
  await b.answers(t, REQUIREMENTS, [["statement", "TEST ONLY"], ["derives_from", "goal-1"], ["constrains", "assets"], ["framework", "TEST ONLY"]]);
  assert.equal(b.kept(REQUIREMENTS)[0]?.["framework"], "TEST ONLY");
});

test("an answer is not sent back for a record this process still writes itself", async () => {
  const own = guard("a requirement binds the assets function, and the first request is there", [REQUIREMENTS, REQUESTS], (f) => { const there = values(f, REQUESTS).length > 0; return values(f, REQUIREMENTS).some((r) => Array.isArray(r["constrains"]) && r["constrains"].includes("assets") && there); });
  const b = business(waitingOn(active, { "1.1.1.2": asksFor("1.1.1.2", own) }));
  await b.answers(await b.run(), REQUIREMENTS, [["statement", "TEST ONLY"], ["derives_from", "goal-1"], ["constrains", "assets"]]);
  assert.equal(b.kept(REQUIREMENTS).length, 1);
});

test("a type the work only wants to hear of is not asked for, and it still wakes the work", async () => {
  const b = business(waitingOn(unasked(both(binds, guard("a goal may be there", [GOALS], () => true)), Goal))), t = await b.run();
  assert.deepEqual(placesAsked(t), [REQUIREMENTS], notes(t));
  const only = await business(waitingOn(unasked(active, Goal))).run();
  assert.deepEqual([only.waitsOn, placesAsked(only), only.waitsFor], [undefined, [], [GOALS]], notes(only));
});

test("a second record of one type is written beside the first, never over it", async () => {
  const two = guard("two requirements bind a function", [REQUIREMENTS], (f) => values(f, REQUIREMENTS).filter((r) => Array.isArray(r["constrains"]) && r["constrains"].length > 0).length > 1);
  const b = business(waitingOn(two)), say = (statement: string): readonly Change[] => [["statement", statement], ["derives_from", "goal-1"], ["constrains", "assets"]];
  const first = await b.answers(await b.run(), REQUIREMENTS, say("TEST the first"));
  assert.match((await b.asked(REQUIREMENTS)).text, /Another requirement is needed beside what is there/);
  const done = await b.answers(first, REQUIREMENTS, say("TEST the second"));
  assert.equal(done.outcome, "done", notes(done));
  assert.deepEqual(b.kept(REQUIREMENTS).map((r) => r["statement"]).toSorted(), ["TEST the first", "TEST the second"]);
});

test("the question put again lists every field its answer was sent back for", async () => {
  // It looks at the owner only once a first record is right, and wants a name no stand-in can guess.
  const mine = guard("a requirement that binds the assets function belongs to the person who runs it", [REQUIREMENTS], (f) => values(f, REQUIREMENTS).some((r) => Array.isArray(r["constrains"]) && r["constrains"].includes("assets") && r["owner"] === "test-person"));
  const b = business(waitingOn(both(guard("a requirement is there", [REQUIREMENTS], (f) => values(f, REQUIREMENTS).length > 0), mine))), t = await b.run();
  const back = await b.answers(t, REQUIREMENTS, [["statement", "TEST ONLY"], ["derives_from", "goal-1"], ["constrains", "assets"]]), q = await b.asked(REQUIREMENTS);
  assert.match(q.record.back ?? "", /looks at owner/, notes(back));
  assert.ok(q.fill.includes("owner"));
  assert.equal(new Set(q.fill).size, q.fill.length, "no field is listed twice");
  const done = await b.answers(back, REQUIREMENTS, [["owner", "test-person"]]);
  assert.equal(done.outcome, "done", notes(done));
});

test("a part that nobody was shown is asked for in the same run, after an answer they stood by", async () => {
  const late = guard("a requirement binds the assets function and is weighed", [REQUIREMENTS], (f) => values(f, REQUIREMENTS).some((r) => Array.isArray(r["constrains"]) && r["constrains"].includes("assets") && r["weight"] !== undefined));
  const b = business(waitingOn(late)), words: readonly Change[] = [["statement", "TEST ONLY"], ["derives_from", "goal-1"], ["constrains", "finance"]];
  let t = await b.answers(await b.run(), REQUIREMENTS, words);
  t = await b.answers(t, REQUIREMENTS, []);
  assert.equal(b.kept(REQUIREMENTS).length, 1, notes(t));
  assert.ok(t.waitsOn === undefined || !(await b.asked(REQUIREMENTS)).fill.includes("constrains"), "what they stood by is not asked again");
});

test("a part of a field that is there is asked for on that record, not on another one", async () => {
  const cleared = guard("a requirement is verified by a named check", [REQUIREMENTS], (f) => values(f, REQUIREMENTS).some((r) => { const v = r["verified_by"] as Value | undefined; return v !== undefined && typeof v["ref"] === "string" && v["ref"] !== ""; }));
  const b = business(waitingOn(cleared));
  b.put(`${REQUIREMENTS}/r-1.json`, { id: "r-1", statement: "TEST ONLY", derives_from: ["goal-1"], verified_by: { kind: "check" } });
  const t = await b.run(), q = await b.asked(REQUIREMENTS);
  assert.match(q.text, /TEST ONLY.*is there, and does not say yet/);
  assert.deepEqual(q.fill, ["verified_by"]);
  const done = await b.answers(t, REQUIREMENTS, [["verified_by.ref", "check-1"]]);
  assert.equal(done.outcome, "done", notes(done));
  assert.deepEqual(b.kept(REQUIREMENTS)[0]?.["verified_by"], { kind: "check", ref: "check-1" });
});

test("a field that has to name another record is asked for, with the id that would do", async () => {
  const tied = guard("a requirement belongs to a goal that is there", [REQUIREMENTS, GOALS], (f) => values(f, REQUIREMENTS).some((r) => values(f, GOALS).some((g) => g["id"] === r["framework"])));
  const b = business(waitingOn(tied));
  b.put(`${REQUIREMENTS}/r-1.json`, { id: "r-1", statement: "TEST ONLY", derives_from: ["goal-1"] });
  b.put(`${GOALS}/goal-7.json`, { id: "goal-7", statement: "TEST ONLY", kind: "product" });
  const t = await b.run(), q = await b.asked(REQUIREMENTS);
  assert.match(q.text, /Its framework has to be goal-7\./);
  const done = await b.answers(t, REQUIREMENTS, [["framework", "goal-7"]]);
  assert.equal(done.outcome, "done", notes(done));
});

test("the second record of any type a person may state has an id of its own", async () => {
  const dir = join(SRC, "records/types"), modules = await Promise.all(readdirSync(dir).filter((f) => f.endsWith(".record.ts")).map((f) => import(join(dir, f)) as Promise<Record<string, unknown>>));
  const handles = modules.flatMap((m) => Object.values(m)).filter((h): h is RecordHandle => typeof h === "object" && h !== null && typeof (h as { readonly id?: unknown }).id === "string");
  const placed = (h: RecordHandle): readonly string[] => { try { return [placeOf(h)]; } catch { return []; } };
  const places = [...new Set(handles.flatMap(placed))].filter((at) => onlyIdOf(at) === null);
  assert.ok(places.length > 150, `only ${places.length} types were looked at`);
  for (const at of places) {
    const ask = stateOf(at), first = recordFrom(ask, {}, null).id;
    assert.notEqual(recordFrom(ask, {}, null, [first]).id, first, at);
  }
});

test("two that have one name have an id each, and a name that ends in a number keeps it", () => {
  const ask = { type: "customer", schema: null, value: {} };
  assert.equal(recordFrom(ask, { name: "Test Bakery" }, null, ["test-bakery"]).id, "test-bakery-2");
  assert.equal(recordFrom(ask, { name: "Studio 54" }, null, ["studio-54"]).id, "studio-54-2");
  assert.equal(recordFrom(ask, {}, null, ["customer-1", "customer-2"]).id, "customer-3");
  assert.equal(recordFrom(ask, {}, "customers", ["customers"]).id, "customers", "a type that has one record keeps its one id");
});

test("a type one rule needs is asked for, though a rule beside it only wants to hear of it", async () => {
  const t = await business(waitingOn(both(unasked(guard("a goal may be there", [GOALS], () => true), Goal), active))).run();
  assert.deepEqual(placesAsked(t), [GOALS], notes(t));
  const none = await business(waitingOn(both(unasked(active, Goal), binds))).run();
  assert.deepEqual(placesAsked(none), [REQUIREMENTS], notes(none));
});
