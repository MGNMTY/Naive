// An activity that was met reopens when a record it was met by goes back to draft (EE-496; B7,
// docs/master/B7-ownership-and-master-records/record-draft.md, DR-19; B15,
// docs/master/B15-programs/models/activity/Activity.tla). The run says the activity is not met any more for the reason
// every reader of a draft gives, stays open, and meets it again once the record is out of draft: with nothing run or
// written when the record is as it was read, and by its tasks when it is not.
//
//   node packages/naive/src/engine/program/reopen-test.ts
//
// Frozen by build spec draft-reads-as-missing (docs/master/builds/draft-reads-as-missing.json).
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { ModelFake } from "../../core/effect/model.ts";
import { useRouter, type RouterArgs } from "../../core/effect/router-port.ts";
import { Request } from "../../records/types/request.record.ts";
import { activity, asWhen, backInDraft, every, has, inputsRead, met, process, seenBy, task, type Activity, type Check, type Program, type ReadRec } from "./program.ts";
import { programLayer, runProgram, type RunTrace, type WaitAnswer } from "./run.ts";

const GOALS = "strategy/goals", PROBLEM = "strategy/problem", REQUESTS = "operations/requests", SYNTHESES = "validation/research-syntheses";
const goal = (id: string, status: string, statement = "Open a second studio") => ({ id, statement, kind: "venture", status });
const FIRST = "strategy/goals/first.json", SECOND = "strategy/goals/second.json";
const live = { [FIRST]: goal("first", "active"), "strategy/problem.json": { id: "problem" } };
const back = { [FIRST]: goal("first", "proposed") };
const element = { id: "1.1.3", level: 3 };
const asked = { id: "permit", wants: "obligation", from: "1.1.3.1", about: "A kiln permit", basis: ["strategy/goals/first"], status: "requested" };

/** The activity under test: it reads the goals, and asks the model for one request. */
const ask: Activity = activity({
  title: "Ask", entry: has(GOALS), exit: every(REQUESTS, "says what it is about", (r) => r.value.about ? null : "about nothing"),
  tasks: { "1.1.3.1.N1": task.worker.generate({ title: "Ask", reads: [GOALS], writes: REQUESTS, schema: Request.schema, prompt: { id: "ask", text: "ASK." } }) },
});
/** An activity that stops for a person each time it is tried, until the business holds a file at `done`. It reads no goal. */
const stops = (entry = met("1.1.3.1")): Activity => {
  const signed: Check = { says: "a person signed the synthesis", reads: [SYNTHESES], check: (f) => (f.records.get(SYNTHESES) ?? []).some((r) => r.value.signed) ? { ok: true, why: "signed" } : { ok: false, why: "nobody signed" } };
  return activity({ title: "Stop", entry, exit: signed, tasks: {} });
};
const signed = { "validation/research-syntheses/s.json": { id: "s", status: "approved", signed: true } };
const programOf = (activities: Readonly<Record<string, Activity>>): Program => process(element, { maxTries: 1, activities });
const two = programOf({ "1.1.3.1": ask, "1.1.3.2": stops() });

/** One business on disk, a door that writes what it is given, and a model that answers one request and counts its calls. */
const business = (files: Readonly<Record<string, unknown>>) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-reopen-"));
  const put = (all: Readonly<Record<string, unknown>>) => {
    for (const [path, body] of Object.entries(all)) { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), JSON.stringify(body)); }
  };
  put(files);
  const writes: RouterArgs[] = [], prompts: string[] = [];
  useRouter((args) => Effect.sync(() => { writes.push(args); put({ [`${args.route}.json`]: args.input }); return { ok: true }; }));
  const model = ModelFake((a) => { prompts.push(a.messages[0]?.content ?? ""); return { text: JSON.stringify([asked]), calls: [], usage: null, model: "fake" }; });
  /** Asks the program as a new process does: a new runtime over the same journal on disk. */
  const run = async (p: Program, answer?: WaitAnswer): Promise<RunTrace> => {
    const rt = ManagedRuntime.make(programLayer(p, dir, { model }));
    try { return await rt.runPromise(runProgram(p, dir, answer ? { answer } : {})); } finally { await rt.dispose(); }
  };
  return { dir, put, writes, prompts, run, retry: (p: Program, t: RunTrace) => run(p, { wait: t.waitsOn ?? "none", answer: "retry" }), end: () => rmSync(dir, { recursive: true, force: true }) };
};
const states = (t: RunTrace, id: string) => t.lines.filter((l) => l.activity === id && l.state).map((l) => l.state);
const noteOf = (t: RunTrace, id: string, state: string) => t.lines.findLast((l) => l.activity === id && l.state === state)?.note ?? "";

test("the record goes back to draft, and the activity reads as not met, for the draft's reason", async () => {
  const b = business(live);
  try {
    const first = await b.run(two);
    assert.deepEqual(states(first, "1.1.3.1"), ["open", "met"]);
    assert.equal(first.waitsOn, "end-or-retry/1.1.3.2/1");
    b.put(back);
    const read = await b.run(two);
    assert.deepEqual(states(read, "1.1.3.1"), ["open", "met", "waiting"], "asking again, with no answer, already says so");
    assert.equal(noteOf(read, "1.1.3.1", "waiting"), "not met: strategy/goals/first.json is in draft, so it does not count yet, and nothing is still to fill: it counts once it is moved out of draft");
    b.put({ [FIRST]: { id: "first", status: "proposed" } });
    const gone = await b.retry(two, read);
    assert.match(noteOf(gone, "1.1.3.2", "unmet"), /waiting on a person/, "the activity that was open goes on");
    assert.match(gone.lines.find((l) => l.activity === "1.1.3.1" && l.state === "waiting")?.note ?? "", /^not met: .*still to fill: statement, kind$/);
  } finally { b.end(); }
});

test("the record is completed again, and the activity is met again with no model call and no second write", async () => {
  const b = business(live);
  try {
    const first = await b.run(two);
    b.put({ ...back, ...signed });
    const shut = await b.retry(two, first);
    assert.equal(shut.outcome, "waiting");
    assert.equal(shut.waitsOn, "end-or-retry/1.1.3.1/1", "the run stays open and waits on the person who can move the draft");
    assert.match(shut.why, /1\.1\.3\.1 waits on strategy\/goals exists; strategy\/goals\/first\.json is in draft/);
    const still = await b.retry(two, shut);
    assert.equal(still.waitsOn, "end-or-retry/1.1.3.1/2", "still in draft, so it waits again");
    b.put(live);
    const done = await b.retry(two, still);
    assert.equal(done.outcome, "done", done.why);
    assert.match(noteOf(done, "1.1.3.1", "met"), /^met again with nothing run or written/);
    assert.equal(b.writes.length, 1);
    assert.equal(b.prompts.length, 1);
  } finally { b.end(); }
});

test("the record comes back saying something else, so the tasks run again on what it says now", async () => {
  const b = business(live);
  try {
    const first = await b.run(two);
    b.put({ ...back, ...signed });
    const shut = await b.retry(two, first);
    assert.equal(shut.waitsOn, "end-or-retry/1.1.3.1/1");
    b.put({ [FIRST]: goal("first", "active", "Open a third studio") });
    const done = await b.retry(two, shut);
    assert.equal(done.outcome, "done", done.why);
    assert.equal(b.prompts.length, 2);
    assert.match(b.prompts[1] ?? "", /Open a third studio/);
    assert.equal(b.writes.length, 2);
    assert.notDeepEqual(b.writes[1]?.provenance?.derived_from, b.writes[0]?.provenance?.derived_from, "the second write names the version it was worked out from");
  } finally { b.end(); }
});

test("the record changed while the activity ran, so its return as the later version is not the one the tasks read", async () => {
  const late = activity({ ...ask, tasks: { ...ask.tasks, "1.1.3.1.N2": task.code.compute({ title: "Again", reads: [GOALS], writes: REQUESTS, compute: () => [] }) } });
  const p = programOf({ "1.1.3.1": late, "1.1.3.2": stops() });
  const b = business(live);
  const later = { [FIRST]: goal("first", "active", "Open a third studio") };
  useRouter((args) => Effect.sync(() => { b.writes.push(args); b.put({ [`${args.route}.json`]: args.input, ...(b.writes.length === 1 ? later : {}) }); return { ok: true }; }));
  try {
    const first = await b.run(p);
    assert.deepEqual(states(first, "1.1.3.1"), ["open", "met"]);
    b.put({ [FIRST]: goal("first", "proposed", "Open a third studio"), ...signed });
    const shut = await b.retry(p, first);
    assert.equal(shut.waitsOn, "end-or-retry/1.1.3.1/1");
    b.put(later);
    assert.equal((await b.retry(p, shut)).outcome, "done");
    assert.match(b.prompts[1] ?? "", /Open a third studio/, "the request was worked out from the second studio, so it is asked for again");
  } finally { b.end(); }
});

test("the person ends the run instead, and nothing more is done", async () => {
  const b = business(live);
  try {
    const first = await b.run(two);
    b.put({ ...back, ...signed });
    const shut = await b.retry(two, first);
    const ended = await b.run(two, { wait: shut.waitsOn ?? "none", answer: "end" });
    assert.equal(ended.outcome, "ended");
    assert.equal(states(ended, "1.1.3.1").at(-1), "ended");
    assert.equal(b.writes.length, 1);
  } finally { b.end(); }
});

test("two records, one goes back to draft: the activity runs again without it, because one that counts is enough to open", async () => {
  const b = business({ ...live, [SECOND]: goal("second", "active", "Keep the first studio") });
  try {
    const first = await b.run(two);
    b.put({ ...back, ...signed });
    const done = await b.retry(two, first);
    assert.equal(done.outcome, "done", done.why);
    assert.deepEqual(states(done, "1.1.3.1"), ["open", "met", "waiting", "open", "met"]);
    assert.match(b.prompts[1] ?? "", /Keep the first studio/);
    assert.doesNotMatch(b.prompts[1] ?? "", /Open a second studio/);
  } finally { b.end(); }
});

test("a draft the activity never read reopens nothing, and neither does a draft of a type the program writes", async () => {
  const b = business(live);
  try {
    const first = await b.run(two);
    b.put({ [SECOND]: goal("second", "proposed"), ...signed });
    const done = await b.retry(two, first);
    assert.equal(done.outcome, "done", done.why);
    assert.deepEqual(states(done, "1.1.3.1"), ["open", "met"], "the request it wrote is itself in draft, and a new draft goal was never read");
  } finally { b.end(); }
});

test("a later activity that was met on top of the reopened one stays met, and nothing it did is done again", async () => {
  const last = stops();
  const p = programOf({ "1.1.3.1": ask, "1.1.3.2": activity({ ...ask, entry: met("1.1.3.1"), exit: every(REQUESTS, "is there", () => null), tasks: {} }), "1.1.3.3": { ...last, entry: met("1.1.3.2") } });
  const b = business(live);
  try {
    const first = await b.run(p);
    b.put({ ...back, ...signed });
    const shut = await b.retry(p, first);
    assert.equal(shut.waitsOn, "end-or-retry/1.1.3.1/1", shut.why);
    assert.deepEqual(states(shut, "1.1.3.2"), ["open", "met"]);
    b.put(live);
    assert.equal((await b.retry(p, shut)).outcome, "done");
    assert.equal(b.writes.length, 1);
  } finally { b.end(); }
});

test("a finished run stays as it finished, and its next run finds the record missing", async () => {
  const b = business({ ...live, ...signed });
  try {
    assert.equal((await b.run(two)).outcome, "done");
    b.put(back);
    const next = await b.run(two);
    assert.equal(next.outcome, "waiting");
    assert.equal(next.waitsOn, undefined, "a record that was never read in this run is waited on as before");
    assert.match(next.why, /^1\.1\.3\.1 waits on strategy\/goals exists; strategy\/goals\/first\.json is in draft/);
    assert.equal(b.writes.length, 1);
  } finally { b.end(); }
});

test("a rule task and a test of need are asked again when their activity reopens, not answered from the first time", async () => {
  let rules = 0, needs = 0;
  const from = { element: null, from: "strategy/reopen", step: "s1" };
  const ruled = activity({
    ...ask, exit: every(GOALS, "is there", () => null),
    when: [asWhen({ ...from, kind: "test", run: () => Effect.sync(() => { needs++; return { holds: true, why: "needed" }; }) })],
    tasks: { "1.1.3.1.N1": task.code.rule("Rule", { ...from, kind: "body", run: () => Effect.sync(() => { rules++; return { ok: true, why: "it holds" }; }) }) },
  });
  const p = programOf({ "1.1.3.1": ruled, "1.1.3.2": stops() });
  const b = business(live);
  try {
    const first = await b.run(p);
    assert.deepEqual([rules, needs], [1, 1]);
    b.put({ ...back, ...signed });
    const shut = await b.retry(p, first);
    assert.equal(shut.waitsOn, "end-or-retry/1.1.3.1/1");
    assert.deepEqual([rules, needs], [1, 1], "the replay asked neither again");
    b.put({ [FIRST]: goal("first", "active", "Open a third studio") });
    assert.equal((await b.retry(p, shut)).outcome, "done");
    assert.deepEqual([rules, needs], [2, 2]);
  } finally { b.end(); }
});

test("a replay reopens at the read that reopened it, and rewrites nothing journaled", async () => {
  const b = business(live);
  try {
    const first = await b.run(two);
    b.put({ ...back, ...signed });
    const shut = await b.retry(two, first);
    const again = await b.run(two);
    assert.deepEqual(again.lines, shut.lines, "a new process gives the same trace from the journal");
    assert.deepEqual(shut.lines.slice(0, first.lines.length), first.lines, "what the run had done stands as it was");
    assert.equal(b.prompts.length, 1);
  } finally { b.end(); }
});

test("what an activity is met by is each input it read that counted, and never a type the program writes", () => {
  const read: ReadonlyMap<string, readonly ReadRec[]> = new Map([
    [GOALS, [{ id: "first", value: goal("first", "active") }, { id: "second", value: goal("second", "proposed"), draft: "second is in draft" }]],
    [PROBLEM, [{ id: "problem", value: {} }]],
    [REQUESTS, [{ id: "permit", value: asked, draft: "permit is in draft" }]],
  ]);
  const seen = seenBy(two, read);
  assert.deepEqual([...inputsRead(two, ask, seen).keys()], [`${GOALS}/first`]);
  assert.deepEqual(backInDraft(seen, new Map([[`${GOALS}/first`, "v1"]])), []);
  assert.deepEqual(backInDraft(seen, new Map([[`${GOALS}/first`, "v1"], [`${GOALS}/second`, "v1"], [`${REQUESTS}/permit`, "v1"]])), ["second is in draft"]);
});
