// A question about something missing goes to the right record: another one where the one that is there is about something
// else, nobody where a record is right as it stands, and a field only once the record can take it (docs/master/
// B8-inputs-import-fail-request/what-a-run-lacks.md, RL-24 to RL-27 and RL-29, EE-651). Risk and Compliance, IT, and
// Marketing and Sales met these cases. The runner, the door, the folder, the questions and what reads a person's words are
// the real ones. The processes are made up for the test, ask no model, and the test plays the person.
//   node packages/naive/src/engine/program/asks-the-right-one-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { ManagedRuntime } from "effect";
import { Goal } from "../../records/types/goal.record.ts";
import { Policy } from "../../records/types/policy.record.ts";
import { PreRegistration } from "../../records/types/pre-registration.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { Requirement } from "../../records/types/requirement.record.ts";
import { create, modify, placeOf } from "./acts.ts";
import { activity, both, every, process as program, task, type Facts, type Guard, type Program } from "./program.ts";
import { fillOf, type Asked } from "./questions.ts";
import { programLayer, runProgram, type RunTrace } from "./run.ts";

// The router is reached by path, as held-test.ts reaches it, so engine does not import router.
const SRC = new URL("../../", import.meta.url).pathname;
await import(join(SRC, "router/router.ts"));

type Value = Readonly<Record<string, unknown>>;
const REQUIREMENTS = placeOf(Requirement), GOALS = placeOf(Goal), REQUESTS = placeOf(Request), POLICIES = placeOf(Policy), PLANS = placeOf(PreRegistration);
const values = (f: Facts, place: string): readonly Value[] => (f.records.get(place) ?? []).map((r) => r.value);
const guard = (says: string, reads: readonly string[], holds: Guard["holds"]): Guard => ({ says, reads, holds });

const binds = guard("a requirement binds the assets function", [REQUIREMENTS], (f) => values(f, REQUIREMENTS).some((r) => Array.isArray(r["constrains"]) && r["constrains"].includes("assets")));
const active = guard("a goal is active", [GOALS], (f) => values(f, GOALS).some((g) => g["status"] === "active"));

const asksFor = (entry: Guard) => activity({ title: "Ask for boxes", entry, exit: every(REQUESTS, "is there", () => null), tasks: {
  "1.1.1.1.N1": task.code.compute({ title: "Write the request", act: create(Request), reads: [Requirement], compute: () => [{ id: "ask-1", value: { id: "ask-1", wants: "boxes", about: "TEST ONLY", from: "1.1.1.1", status: "requested" } }] }),
} });

/** The first process Naive ships, by its number, so the command shows its questions, with an entry made up for the test. */
const waitingOn = (entry: Guard, more: Program["activities"] = {}): Program => program({ id: "1.1.1", level: 3 }, { maxTries: 1, activities: { "1.1.1.1": asksFor(entry), ...more } });

const business = (p: Program) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-asks-the-right-one-"));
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

/** A rule that waits for something to happen: once a requirement is there, none of them lacks a part. */
const happens = { ...binds, rests: (f: Facts) => values(f, REQUIREMENTS).length > 0 } satisfies Guard;
for (const [how, entry] of [["alone", happens], ["beside another rule", both(happens, active)]] as const) {
  test(`work that waits for something to happen asks nobody to change a record that is right as it stands, ${how}`, async () => {
    const b = business(waitingOn(entry));
    b.has("r-1");
    const t = await b.run();
    assert.ok(asked(t).every((r) => r.place !== REQUIREMENTS), notes(t));
    if (entry === happens) assert.match(notes(t), /a requirement binds the assets function/, "it still says what it waits for");
    else assert.deepEqual(asked(t).map((r) => r.place), [GOALS], "only the goal nobody has stated is asked for");
  });
}
test("and while no such record is there, a person is asked for one", async () => {
  const b = business(waitingOn(happens)), t = await b.run();
  assert.deepEqual([t.outcome, asked(t).map((r) => r.place)], ["waiting", [REQUIREMENTS]], notes(t));
});

/** Work that is stopped by a part a stand-in fills in with a name that is nobody's: the plan names no goal, or one there is. */
const linked = guard("a requirement has an owner, and what it binds is a goal on record", [REQUIREMENTS, GOALS], (f) => values(f, REQUIREMENTS).filter((r) => r["owner"])
  .some((r) => { const binds = r["constrains"] as readonly string[] | undefined; return values(f, GOALS).some((g) => !binds || binds.includes(String(g["id"]))); }));
const there = guard("a requirement is there", [REQUIREMENTS], (f) => values(f, REQUIREMENTS).length > 0);
test("a record two activities wait for is asked for with the part one of them stops at, also when the other needs no part of it", async () => {
  const b = business(waitingOn(linked, { "1.1.1.2": activity({ title: "Count the boxes", entry: there, exit: every(REQUESTS, "is there", () => null), tasks: {
    "1.1.1.2.N1": task.code.compute({ title: "Ask for a count", act: create(Request), reads: [Requirement], compute: () => [{ id: "ask-2", value: { id: "ask-2", wants: "a count", about: "TEST ONLY", from: "1.1.1.2", status: "requested" } }] }),
  } }) }));
  b.put(`${GOALS}/goal-1.json`, { id: "goal-1", statement: "TEST goal", kind: "venture", status: "active" });
  const t = await b.run();
  assert.ok(fields(t).includes("owner"), `${fields(t).join()}\n${notes(t)}`);
  assert.match(b.shown(), /owner/);
});

/** A record type with a word for what each record is about, and a business that holds one about something else (Risk and Compliance, 11.1.1.4). */
const onRisk = guard("an approved policy on risk", [POLICIES], (f) => values(f, POLICIES).some((r) => r["topic"] === "risk" && r["status"] === "approved"));
const policy = (id: string, more: Value): Value => ({ id, title: `TEST policy ${id}`, topic: "labour", purpose: "TEST", scope: "TEST", owner: "test-person", rules: [{ id: "r1", text: "TEST" }], effective_from: "2026-12-01", review_date: "2027-12-01", status: "approved", ...more });

test("work that needs a record about something else asks for another one, and not to make this one say so (RL-29)", async () => {
  const b = business(waitingOn(onRisk));
  b.put(`${POLICIES}/leave.json`, policy("leave", {}));
  const t = await b.run();
  assert.deepEqual([asked(t).length, asked(t)[0]?.there ?? null], [1, null], notes(t));
  assert.ok(["topic", "title"].every((f) => fields(t).includes(f)), `${fields(t).join()}\n${notes(t)}`);
});

test("and where one is about the right thing and only stands in the wrong state, that one is asked about (RL-29)", async () => {
  const b = business(waitingOn(onRisk));
  b.put(`${POLICIES}/leave.json`, policy("leave", {}));
  b.put(`${POLICIES}/risk.json`, policy("risk", { topic: "risk", status: "in-review" }));
  const t = await b.run();
  assert.deepEqual([asked(t).map((r) => r.there), fields(t)], [["risk"], ["status"]], notes(t));
});

const noneOnRisk = guard("no policy is on labour", [POLICIES], (f) => values(f, POLICIES).length > 0 && values(f, POLICIES).every((r) => r["topic"] !== "labour"));
test("only where one more would not do is a person asked to say what a record is about again (RL-29)", async () => {
  const b = business(waitingOn(noneOnRisk));
  b.put(`${POLICIES}/leave.json`, policy("leave", {}));
  const t = await b.run();
  assert.deepEqual([asked(t).map((r) => r.there), fields(t)], [["leave"], ["topic"]], notes(t));
});

test("an answer for a record that is there is sent back too, when its words are not what the work looks for", async () => {
  const b = business(waitingOn(guard("a requirement has an owner by id", [REQUIREMENTS], (f) => values(f, REQUIREMENTS).some((r) => typeof r["owner"] === "string" && /^[a-z0-9-]+$/.test(r["owner"])))));
  b.has("r-1");
  const t = await b.run();
  assert.deepEqual(fields(t), ["owner"], notes(t));
  const after = await b.says(t, { owner: "Test Person" });
  assert.equal(after.outcome, "waiting", notes(after));
  assert.match(b.shown(), /would still wait until a requirement has an owner by id/);
});

/** Every requirement in force has an owner, and one of them is there. A deleted one does not count. */
const allOwned = guard("a requirement in force has a part nobody is asked for", [REQUIREMENTS], (f) => {
  const inForce = values(f, REQUIREMENTS).filter((r) => r["status"] !== "deleted");
  return inForce.length > 0 && inForce.every((r) => !String(r["statement"]).startsWith("TEST requirement r-"));
});

test("nobody is asked to put a record out of force, or to add one beside it, so that work can go on", async () => {
  const b = business(waitingOn(allOwned));
  b.has("r-1");
  const t = await b.run();
  assert.deepEqual(asked(t).filter((r) => r.place === REQUIREMENTS).flatMap((r) => (r.checks ?? []).map((c) => c.field)), [], notes(t));
});

test("an answer is not sent back over a part that a step of this process still fills in", async () => {
  const b = business(waitingOn(guard("a requirement is there", [REQUIREMENTS], (f) => values(f, REQUIREMENTS).length > 0), {
    "1.1.1.2": activity({ title: "Say what it binds", entry: guard("a goal is under way", [GOALS], (f) => values(f, GOALS).length > 0), exit: every(REQUIREMENTS, "is there", () => null), tasks: {
      "1.1.1.2.N1": task.code.compute({ title: "Bind it", act: modify(Requirement, ["constrains"]), reads: [Requirement], compute: () => [] }),
    } }),
    "1.1.1.3": activity({ title: "Use what it binds", entry: binds, exit: every(REQUIREMENTS, "is there", () => null), tasks: {
      "1.1.1.3.N1": task.code.compute({ title: "Ask for more", act: create(Request), reads: [Requirement], compute: () => [{ id: "ask-3", value: { id: "ask-3", wants: "more", about: "TEST ONLY", from: "1.1.1.3", status: "requested" } }] }),
    } }),
  }));
  const t = await b.run(), after = await b.says(t, { statement: "TEST requirement", derives_from: ["goal-1"] });
  assert.equal(b.count(), 1, notes(after));
  assert.doesNotMatch(notes(after), /would still wait/);
});

/** What a test plan needs once it is registered, as its schema says. */
const PLAN: Value = {
  status: "registered", thesis: { statement: "TEST ONLY", falsified_if: "TEST ONLY" }, assumptions: [{ id: "a-1", statement: "TEST ONLY", criticality: "high", uncertainty: "high" }],
  method: { who: "TEST ONLY", recruitment: "TEST ONLY", asked_or_observed: "TEST ONLY" }, measures: [{ id: "m-1", statement: "TEST ONLY", threshold: { operator: ">=", value: 1 }, judged_by: "2026-12-31" }],
  exclusions: [{ statement: "TEST ONLY" }], on_pass: { action: "persevere", what: "TEST ONLY" }, on_fail: { action: "stop", what: "TEST ONLY" }, registered_at: "2026-12-27T00:00:00Z", registered_by: "test-person",
};
test("results come after a test is registered, so it is registered first and its results are asked for then", async () => {
  // A rule that looks at the results alone, as Marketing and Sales' 3.3.7.2 does.
  const b = business(waitingOn(guard("a test has results", [PLANS], (f) => values(f, PLANS).some((p) => p["status"] !== "withdrawn" && Array.isArray(p["results"]) && p["results"].length > 0))));
  const t = await b.run(), text = b.shown();
  assert.match(text, /Its status has to be registered\. For that it also needs assumptions/);
  assert.ok(!fields(t).includes("results"), "a new one can't carry results");
  const next = await b.says(t, PLAN, PLANS);
  assert.deepEqual(fields(next), ["results"], notes(next));
  const done = await b.says(next, { results: [{ measure: "m-1", observed: 3, verdict: "pass", at: "2026-12-27T00:00:00Z" }] }, PLANS);
  assert.equal(done.outcome, "done", notes(done));
});

test("a field taken back is empty before anything else typed of it goes in, so nothing of the old one stays", () => {
  const q: Extract<Asked, { kind: "confirm" }> = { kind: "confirm", text: "", type: "case", schema: null, why: false, fill: ["hands"], record: { id: "r", value: { hands: { party: "Rosa", since: "2026-01-05" } }, gave: ["hands"] } };
  for (const typed of [[["hands", ""], ["hands.party", "Ben"]], [["hands.party", "Ben"], ["hands", ""]]] as const) assert.deepEqual(fillOf(q, typed), { fill: { hands: { party: "Ben" } } });
  assert.deepEqual(fillOf(q, [["hands", ""], ["hands", "Ben"]]), { fill: { hands: "Ben" } });
});

test("a number out of bounds is refused for its bounds, and not for being words", () => {
  const q: Extract<Asked, { kind: "confirm" }> = { kind: "confirm", text: "", type: "fixed-asset", schema: "fixed-asset.schema.json", why: false, fill: ["cost"], record: { id: "r", value: {} } };
  const bad = fillOf(q, [["cost", "-5"]]);
  assert.match("why" in bad ? bad.why : "", /^cost cannot be -5: .*-5 is less than the minimum of 0/, JSON.stringify(bad));
});
