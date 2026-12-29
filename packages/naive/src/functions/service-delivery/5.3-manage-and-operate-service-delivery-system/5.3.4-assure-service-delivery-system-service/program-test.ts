// What the three activities of Assure service delivery system service leave in a business, run for real: N1 asks for the
// remedy a customer is owed, N2 asks for the customer to be told, and N3 has a person say why a service run fell short.
//   node "packages/naive/src/functions/service-delivery/5.3-manage-and-operate-service-delivery-system/5.3.4-assure-service-delivery-system-service/program-test.ts"
//
// The specification has one row for this process and holds a program to an activity of the same number, which this one has
// not: APQC names no activity here, so they are N1 to N3. So each of the row's two requests is held to the row below.
// Every record is practice text. It stands for no business and no person.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Facts } from "../../../../engine/program/program.ts";
import { fileOf, problemsOf, type Case, type Leaf, type Rec, type Records } from "../../run-an-activity-for-tests.ts";
import { ROWS } from "../../what-silent-activities-write.ts";
import { business, no, on, TODAY, yes, type Business } from "../5.3.3-operate-service-delivery-system/answering-for-tests.ts";
import { VOIDED } from "../5.3.3-operate-service-delivery-system/what-a-run-says.ts";
import { performanceIn, windowBefore } from "./performance.ts";
import { program } from "./program.ts";

const LATE = { id: "report", description: "The report", acceptance: "It is read", status: "delivered", due: "2026-11-10", delivered_on: "2026-11-12" };
const IN_TIME = { ...LATE, id: "list", description: "The list", delivered_on: "2026-11-10" }, OPEN = { id: "talk", description: "The talk", acceptance: "It is held", status: "planned", due: "2026-11-10" };
const JOB = { id: "practice-job", title: "Practice job", client: "practice-customer", offer: "practice-review", status: "active", deliverables: [LATE, IN_TIME, OPEN] };
const PROMISE = { id: "practice-promise", name: "Practice promise", kind: "customer", offer: "practice-review", status: "approved", remedy: "Claimed within 30 days",
  targets: [{ id: "on-time", measures: "Reports on the day promised", target: "Every report", window: "month", remedy: { kind: "credit", value: 10, unit: "percent of the fee" } }, { id: "calls", measures: "Calls answered", target: "Every call", window: "month" }] };
const { remedy: _claim, ...UNCLAIMED } = PROMISE, BARE = { ...UNCLAIMED, targets: PROMISE.targets.map(({ remedy: _r, ...t }) => t) };
const job = (more: Rec, late: Rec = {}): Rec => ({ ...JOB, deliverables: [{ ...LATE, ...late }, IN_TIME, OPEN], ...more });

const request = (wants: string, subject: string, basis: readonly string[], ...about: readonly string[]): Leaf => ({ record: "request", value: { id: `wants-${wants}--${subject}`, wants, from: "5.3.4", basis, raised: TODAY, status: "requested" }, says: { about } });
const REMEDY = request("invoice", "service-engagement--practice-job--report", ["service-engagement/practice-job", "service-level/practice-promise"], "Practice job", "10 percent of the fee", "Reports on the day promised", "Claimed within 30 days");
const TELL = request("interaction", "service-engagement--practice-job--report", ["service-engagement/practice-job"], "Practice job", "The report", "2026-11-10", "2026-11-12");
/** Requests other processes raised. They have to stay as they stand. */
const ELSEWHERE = [{ id: "wants-invoice--service-engagement--practice-job", wants: "invoice", about: "The final amount", from: "5.4.3.2", basis: ["service-engagement/practice-job"], raised: "2026-11-20", status: "requested" },
  { id: "wants-interaction-practice-news", wants: "interaction", about: "Practice news", from: "3.3.4", basis: [], raised: "2026-11-20", status: "requested" }];

/** Holds one of the row's requests to the row: every input tried missing, not good enough, changed and taken back. */
const row = ROWS.find((r) => r.activity === "5.3.4")!;
const holds = (at: string, reads: readonly string[], c: Case): void => {
  test(`${at}: the case tries every input the agreed row names that this request rests on`, () => {
    assert.ok("inputs" in row);
    const has = (ts: readonly { readonly record: string }[], record: string) => ts.some((t) => t.record === record);
    const untried = row.inputs.filter((i) => reads.includes(i.record)).flatMap((i) => [...(c.given[i.record]?.length ? [] : ["given"]), ...(has(c.notGoodEnough, i.record) ? [] : ["not good enough"]), ...(has(c.changed, i.record) ? [] : ["changed"]), ...(has(c.takenBack, i.record) ? [] : ["taken back"]), ...(i.required || has(c.without, i.record) ? [] : ["missing"])].map((x) => `${i.record} ${x}`));
    assert.deepEqual(untried, []);
  });
  test(`${at}: does what was agreed for a late deliverable`, async () => assert.deepEqual(await problemsOf(program, at, c, []), []));
};
const GIVEN: Records = { "service-engagement": [JOB], "service-level": [PROMISE], request: ELSEWHERE };

holds("5.3.4.N1", ["service-engagement", "service-level"], {
  given: { ...GIVEN, "service-level": [PROMISE, { ...PROMISE, id: "other-offer", offer: "practice-visit" }, { ...PROMISE, id: "inside", kind: "internal" }, { ...PROMISE, id: "their-promise", kind: "supplier" }, { ...PROMISE, id: "another-customer", customer: "second-customer" }, { ...PROMISE, id: "over", effective_to: "2026-10-31" }, { ...PROMISE, id: "to-come", effective_from: "2026-11-11" }] },
  leaves: [REMEDY],
  without: [{ record: "service-level", put: null, leaves: [] }],
  notGoodEnough: [
    { record: "service-engagement", put: [job({}, { due: null })], leaves: [], said: "service-engagement/practice-job, deliverable report, has no due day" },
    { record: "service-engagement", put: [{ ...JOB, deliverables: [{ ...OPEN, id: "report", status: "delivered" }] }], leaves: [], said: "deliverable report, is delivered and does not say on which day" },
    { record: "service-level", put: [{ ...PROMISE, status: "in-review" }], leaves: [] },
    { record: "service-level", put: [BARE], leaves: [] },
  ],
  changed: [
    { record: "service-engagement", put: [job({ title: "Renamed job" })], leaves: [{ ...REMEDY, says: { about: ["Renamed job", "10 percent of the fee"] } }] },
    { record: "service-engagement", put: [{ ...JOB, id: "second-job" }], leaves: [REMEDY, request("invoice", "service-engagement--second-job--report", ["service-engagement/second-job", "service-level/practice-promise"], "Practice job")] },
    { record: "service-level", put: [{ ...UNCLAIMED, targets: [{ ...PROMISE.targets[0]!, remedy: { kind: "repeat" } }] }], leaves: [{ ...REMEDY, says: { about: ["done again"] }, never: { about: ["Claimed", "percent"] } }] },
    { record: "service-level", put: [{ ...PROMISE, exclusions: ["A page nobody can open"] }], leaves: [{ ...REMEDY, says: { about: ["A page nobody can open"] } }] },
    // A promise made to this customer stands in place of the one made to everybody.
    { record: "service-level", put: [{ ...PROMISE, id: "own-promise", customer: "practice-customer", remedy: "Paid at once" }], leaves: [request("invoice", "service-engagement--practice-job--report", ["service-engagement/practice-job", "service-level/own-promise"], "Paid at once")] },
  ],
  takenBack: [
    { record: "service-engagement", put: [job({}, { delivered_on: "2026-11-10" })], leaves: [REMEDY] },
    { record: "service-level", put: [{ ...PROMISE, status: "retired" }], leaves: [REMEDY] },
    { record: "service-level", put: null, leaves: [REMEDY] },
  ],
});

holds("5.3.4.N2", ["service-engagement"], {
  // The customer is told, remedy or not.
  given: { "service-engagement": [JOB], request: ELSEWHERE },
  leaves: [TELL],
  without: [],
  notGoodEnough: [{ record: "service-engagement", put: [job({}, { due: null })], leaves: [], said: "service-engagement/practice-job, deliverable report, has no due day" }],
  changed: [
    { record: "service-engagement", put: [job({}, { delivered_on: "2026-11-14" })], leaves: [{ ...TELL, says: { about: ["The report", "2026-11-14"] } }] },
    { record: "service-engagement", put: [job({}, { status: "accepted" })], leaves: [TELL] },
    { record: "service-level", put: [PROMISE], leaves: [TELL] },
  ],
  takenBack: [{ record: "service-engagement", put: [job({}, { delivered_on: "2026-11-09" })], leaves: [TELL] }],
});

const SHORT = { what: "No visit", caused_by: "business", cause: "The cleaner was ill" };
const RUN = { id: "practice-visit-1", status: "missed", offer: "practice-review", system: "practice-desk", customer: "practice-customer", due: "2026-11-12T09:00:00Z", shortfall: SHORT };
const { shortfall: _shortfall, ...UNSAID } = RUN;
const RUN_REMEDY = request("invoice", "service-run--practice-visit-1", ["service-run/practice-visit-1", "service-level/practice-promise"], "practice-customer", "practice-review", "2026-11-12T09:00:00Z", "10 percent of the fee");
const RUN_TELL = request("interaction", "service-run--practice-visit-1", ["service-run/practice-visit-1"], "practice-customer", "practice-review", "2026-11-12T09:00:00Z");
const RUNS: Records = { "service-run": [RUN, { ...RUN, id: "done-1", status: "done", shortfall: undefined }, { ...RUN, id: "stopped-1", status: "interrupted" }, { ...RUN, id: "due-1", status: "due", shortfall: undefined }], "service-level": [PROMISE], request: ELSEWHERE };
const ran = (more: Rec): Rec => ({ ...RUN, shortfall: { ...SHORT, ...more } });

test("5.3.4.N1 asks for the remedy of a missed run by the same rules, once its cause is known and is not the customer's", async () => assert.deepEqual(await problemsOf(program, "5.3.4.N1", {
  given: RUNS, leaves: [RUN_REMEDY], without: [{ record: "service-level", put: null, leaves: [] }],
  notGoodEnough: [
    { record: "service-run", put: [UNSAID], leaves: [], said: "service-run/practice-visit-1 was missed and nobody has said why" },
    // A customer who was not there is owed nothing, and neither is anybody when the order was voided.
    { record: "service-run", put: [ran({ caused_by: "customer" })], leaves: [] },
    { record: "service-run", put: [ran({ what: VOIDED, caused_by: "other" })], leaves: [] },
    { record: "service-level", put: [{ ...PROMISE, status: "draft" }], leaves: [] },
    // The person named another promise than the one in force for everybody.
    { record: "service-run", put: [ran({ service_level: "no-such-promise" })], leaves: [] },
  ],
  changed: [
    { record: "service-run", put: [ran({ caused_by: "supplier" })], leaves: [RUN_REMEDY] },
    { record: "service-run", put: [ran({ service_level: "practice-promise", target: "calls" })], leaves: [{ ...RUN_REMEDY, says: { about: ["Claimed within 30 days"] }, never: { about: ["10 percent"] } }] },
    { record: "service-run", put: [{ ...RUN, id: "practice-visit-2" }], leaves: [RUN_REMEDY, request("invoice", "service-run--practice-visit-2", ["service-run/practice-visit-2", "service-level/practice-promise"], "10 percent")] },
  ],
  takenBack: [{ record: "service-run", put: [ran({ caused_by: "customer" })], leaves: [RUN_REMEDY] }],
}, []), []));

test("5.3.4.N2 asks for the customer of a missed run to be told, whoever caused it, and not when the order was voided", async () => assert.deepEqual(await problemsOf(program, "5.3.4.N2", {
  // An engagement that is on time, so the process still begins when the run is gone.
  given: { ...RUNS, "service-engagement": [job({}, { delivered_on: "2026-11-10" })] }, leaves: [RUN_TELL], without: [{ record: "service-level", put: null, leaves: [RUN_TELL] }],
  notGoodEnough: [{ record: "service-run", put: [UNSAID], leaves: [RUN_TELL] }, { record: "service-run", put: [ran({ caused_by: "customer" })], leaves: [RUN_TELL] }, { record: "service-run", put: [ran({ what: VOIDED, caused_by: "other" })], leaves: [] }],
  changed: [{ record: "service-run", put: [{ ...RUN, due: "2026-11-13T09:00:00Z" }], leaves: [{ ...RUN_TELL, says: { about: ["2026-11-13T09:00:00Z"] } }] }],
  takenBack: [{ record: "service-run", put: null, leaves: [RUN_TELL] }],
}, []), []));

test("5.3.4.N1 and N2 begin nothing with neither an engagement nor a run, and a person is asked for the engagement", async () => {
  for (const at of ["5.3.4.N1", "5.3.4.N2"]) await on(business(program, at, { "service-level": [PROMISE] }), async (b) => {
    await b.run();
    const q = b.asks().question;
    assert.deepEqual(q?.kind === "lacks" ? q.records.map((r) => r.place) : q, ["service-delivery/engagements"]);
    assert.deepEqual(b.touched().filter((f) => f !== fileOf("request", "wants-service-engagement")), []);
  });
});

const ID = RUN.id, cause = (run: Rec = UNSAID, records: Records = { "service-level": [PROMISE] }): Business => business(program, "5.3.4.N3", { ...records, "service-run": [run] });
test("5.3.4.N3 a person says why a run fell short, it is written on the run and the remedy it leaves is asked for", async () => on(cause(), async (b) => {
  await b.run();
  assert.match(b.asks().note, /practice-review for practice-customer, due at 2026-11-12T09:00:00Z, was missed/);
  assert.deepEqual(b.touched(), [], "nobody answered");
  const t = await b.say(ID, yes({ shortfall: SHORT }));
  assert.equal(t.outcome, "done", t.why);
  assert.deepEqual(b.of("service-run", ID), RUN);
  assert.deepEqual(b.touched(), [fileOf("request", "wants-invoice--service-run--practice-visit-1"), fileOf("service-run", ID)].toSorted());
  const left = b.all();
  assert.equal((await b.run()).outcome, "done", "it is asked once");
  assert.deepEqual(b.all(), left);
}));

test("5.3.4.N3 asks about a run stopped part way too, and asks for no remedy while it can still be finished", async () => on(cause({ ...UNSAID, status: "interrupted", interruptions: [{ at: "2026-11-12T09:30:00Z", what: "The water was off" }] }), async (b) => {
  await b.run();
  assert.match(b.asks().note, /was stopped part way: The water was off/);
  assert.equal((await b.say(ID, yes({ shortfall: { ...SHORT, caused_by: "supplier" } }))).outcome, "done");
  assert.deepEqual(b.touched(), [fileOf("service-run", ID)]);
  assert.equal(b.of("service-run", ID)?.["status"], "interrupted");
}));

test("5.3.4.N3 asks for no remedy when the customer was the cause", async () => on(cause(), async (b) => {
  await b.run();
  assert.equal((await b.say(ID, yes({ shortfall: { ...SHORT, caused_by: "customer" } }))).outcome, "done");
  assert.deepEqual(b.touched(), [fileOf("service-run", ID)]);
}));

test("5.3.4.N3 sends back a cause that says nothing or names no promise", async () => on(cause(), async (b) => {
  await b.run();
  await b.say(ID, yes());
  assert.match(b.asks().note, /was sent back: .*what the customer did not get/);
  await b.say(ID, yes({ shortfall: { ...SHORT, service_level: "no-promise" } }));
  assert.match(b.asks().note, /was sent back: .*no service level no-promise/);
  await b.say(ID, yes({ shortfall: { ...SHORT, caused_by: "nobody" } }));
  assert.match(b.asks().note, /was sent back: .*caused_by/);
  assert.deepEqual(b.touched(), []);
}));

test("5.3.4.N3 writes nothing when a person cannot say why, and is not called finished", async () => on(cause(), async (b) => {
  await b.run();
  const t = await b.say(ID, no());
  assert.equal(t.outcome, "waiting");
  assert.match(b.asks().note, /service-run\/practice-visit-1 fell short and nobody has said why/);
  assert.deepEqual(b.touched(), []);
}));

test("5.3.4.N3 asks about no run that has its cause, was done or is only due, and never writes over a cause", async () => {
  for (const run of [RUN, { ...UNSAID, status: "done" }, { ...UNSAID, status: "due" }]) await on(cause(run, {}), async (b) => { const t = await b.run(); assert.equal(t.outcome, "done", t.why); assert.deepEqual(b.touched(), []); });
  await on(cause(), async (b) => {
    await b.run();
    b.put("service-run", ran({ cause: "Somebody else wrote it" }));
    await b.say(ID, yes({ shortfall: SHORT }));
    assert.deepEqual(b.of("service-run", ID), ran({ cause: "Somebody else wrote it" }));
  });
});

test("5.3.4 as a whole: nothing that is known waits for the answer about one run", async () => on(business(program, null, { ...GIVEN, "service-run": [UNSAID] }), async (b) => {
  await b.run();
  const made = (...ids: string[]) => ids.map((id) => fileOf("request", id));
  const KNOWN = made("wants-interaction--service-engagement--practice-job--report", "wants-interaction--service-run--practice-visit-1", "wants-invoice--service-engagement--practice-job--report");
  assert.deepEqual(b.touched(), KNOWN.toSorted());
  assert.equal(b.asks().task, "5.3.4.N3.N1");
  assert.equal((await b.say(ID, yes({ shortfall: SHORT }))).outcome, "done");
  assert.deepEqual(b.touched(), [...KNOWN, ...made("wants-invoice--service-run--practice-visit-1"), fileOf("service-run", ID)].toSorted());
  assert.match(b.said(), /service-level\/practice-promise, the month 2026-11-01 to 2026-11-30: 0 of 1 runs done, 1 missed; 1 of 3 deliverables on time, 1 late, 1 not delivered/);
  const left = b.all();
  assert.equal((await b.run()).outcome, "done");
  assert.deepEqual(b.all(), left, "how it did is worked out and never stored");
}));

const facts = (records: Records): Facts => ({ today: "2026-12-02", met: new Set(), verdicts: new Map(), records: new Map([["service-delivery/service-runs", "service-run"], ["business/service-levels", "service-level"], ["service-delivery/engagements", "service-engagement"]].map(([place, type]) => [place!, (records[type!] ?? []).map((value) => ({ id: String(value["id"]), value }))])) });
test("how a service did is counted over the last window that closed", () => {
  assert.deepEqual((["day", "week", "month", "quarter", "year"] as const).map((w) => windowBefore(w, "2026-12-02")), [["2026-12-01", "2026-12-01"], ["2026-11-23", "2026-11-29"], ["2026-11-01", "2026-11-30"], ["2026-07-01", "2026-09-30"], ["2025-01-01", "2025-12-31"]]);
  assert.deepEqual([windowBefore("week", "2026-11-30"), windowBefore("week", "2026-11-29"), windowBefore("month", "2027-01-01"), windowBefore("quarter", "2027-01-01")], [["2026-11-23", "2026-11-29"], ["2026-11-16", "2026-11-22"], ["2026-12-01", "2026-12-31"], ["2026-10-01", "2026-12-31"]]);
  const run = (id: string, more: Rec): Rec => ({ ...UNSAID, id, ...more });
  const runs = [
    run("in-time", { status: "done", started_at: "2026-11-12T09:00:00Z" }), run("late", { status: "done", started_at: "2026-11-12T09:01:00Z" }), run("no-start", { status: "done" }), run("missed", { status: "missed" }), run("stopped", { status: "interrupted" }), run("unsaid", { status: "due" }),
    run("voided", { status: "missed", shortfall: { what: VOIDED, caused_by: "other" } }), run("before", { status: "done", due: "2026-10-31T09:00:00Z" }), run("after", { status: "done", due: "2026-12-01T09:00:00Z" }), run("other", { status: "done", offer: "practice-visit" }),
    run("own", { status: "missed", customer: "second-customer" }),
  ];
  const own = { ...BARE, id: "own-promise", customer: "second-customer" }, { window: _window, ...unread } = BARE.targets[0]!;
  assert.deepEqual(performanceIn(facts({ "service-run": runs, "service-level": [BARE, own, { ...BARE, id: "old", status: "superseded" }] })), [
    "service-level/practice-promise, the month 2026-11-01 to 2026-11-30: 3 of 6 runs done, 1 of them on time, 1 missed, 1 stopped part way, 1 nobody has spoken for",
    "service-level/own-promise, the month 2026-11-01 to 2026-11-30: 0 of 1 runs done, 1 missed",
  ]);
  assert.deepEqual(performanceIn(facts({ "service-run": runs, "service-level": [{ ...BARE, offer: "practice-talk" }] })), ["service-level/practice-promise, the month 2026-11-01 to 2026-11-30: nothing was due"]);
  assert.deepEqual(performanceIn(facts({ "service-run": [runs[7]!, runs[8]!], "service-level": [{ ...BARE, targets: [unread] }] })), ["service-level/practice-promise, up to 2026-12-01: 2 of 2 runs done, 0 of them on time"]);
});
