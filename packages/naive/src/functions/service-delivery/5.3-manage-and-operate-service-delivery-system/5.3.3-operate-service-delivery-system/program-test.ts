// What the two activities of Operate service delivery system leave in a business, run for real: N1 plans the service runs
// a sales order bought, and N2 records what happened to each one.
//   node "packages/naive/src/functions/service-delivery/5.3-manage-and-operate-service-delivery-system/5.3.3-operate-service-delivery-system/program-test.ts"
//
// Every record is practice text. It stands for no business and no person.
import assert from "node:assert/strict";
import { test } from "node:test";
import { subjectProblems } from "../../../../checks/check-programs.ts";
import { fileOf, problemsOf, type Leaf, type Rec, type Records } from "../../run-an-activity-for-tests.ts";
import { business, no, on, TODAY, yes, type Business } from "./answering-for-tests.ts";
import { program } from "./program.ts";

const OFFER = { id: "practice-visit", name: "Practice visit", outcome: "The room is clean", includes: ["One visit"], price_model: "fixed", product: "practice-product", status: "offered" };
const SYSTEM = { id: "practice-desk", name: "Practice desk", offer: "practice-visit", status: "live", parts: [{ id: "cleaner", kind: "role", role: "cleaner", needed_for: ["One visit"] }], capacity: { amount: 8, unit: "visits", per: "week" } };
const LINE = { id: "visits", description: "A visit to the practice room", product: "practice-product", quantity: 2, unit: "visits" };
const ORDER = { id: "practice-order", status: "issued", customer: "practice-customer", issue_date: "2026-11-20", lines: [LINE], delivery: { promised_by: "2026-12-20", place: "The practice room" } };
const lined = (more: Rec): Rec => ({ ...ORDER, lines: [{ ...LINE, ...more }] });
const without = (r: Rec, field: string): Rec => Object.fromEntries(Object.entries(r).filter(([k]) => k !== field));
const GIVEN: Records = { "service-offer": [OFFER], "service-system": [SYSTEM], "sales-order": [ORDER] };
const but = (type: string, ...records: readonly Rec[]): Records => ({ ...GIVEN, [type]: records });

const KEY = "practice-order--visits", Q1 = `service-runs-${KEY}--1`;
/** The question when some of a line's runs start. */
const when = (id: string, ...question: readonly string[]): Leaf => ({ record: "decision-record", value: { id, class: "set-priorities", status: "open" },
  says: { question: ["Practice visit", "practice-order", "time zone", ...question], options: ["start", "none of it is delivered as a run"], reasons: ["sales-order/practice-order", "service-system/practice-desk"] } });
const WHEN = when(Q1, "2 visits", "practice-customer", "promised by 2026-12-20");
const planned = (n: number, due: string, key = KEY): Rec => ({ id: `${key}--${n}`, status: "due", offer: "practice-visit", system: "practice-desk", customer: "practice-customer", sales_order: "practice-order", due, place: "The practice room" });

test("5.3.3.N1 asks when each run a line bought starts, and does with each input what was agreed", async () => {
  const NONE: readonly Leaf[] = [];
  assert.deepEqual(await problemsOf(program, "5.3.3.N1", {
    given: { ...GIVEN,
      "service-offer": [OFFER, { ...OFFER, id: "draft-visit", status: "draft" }],
      // A live system that another live one took over from is not the one to run on.
      "service-system": [{ ...SYSTEM, replaces: "old-desk" }, { ...SYSTEM, id: "old-desk" }, { ...SYSTEM, id: "next-desk", status: "planned" }],
      "sales-order": [ORDER, { ...ORDER, id: "draft-order", status: "draft" }, { ...ORDER, id: "goods-order", lines: [{ ...LINE, product: "practice-goods" }] }] },
    leaves: [WHEN],
    without: [],
    notGoodEnough: [
      // What the order does not say is said in the run, and nothing is made up.
      { record: "sales-order", put: [without(ORDER, "customer")], leaves: NONE, said: "sales-order/practice-order names no customer" },
      { record: "sales-order", put: [{ ...ORDER, lines: [without(LINE, "product")] }], leaves: NONE, said: "names no product" },
      { record: "sales-order", put: [lined({ unit: "months" })], leaves: [when(Q1, "2 months", "how many runs")] },
      { record: "sales-order", put: [lined({ quantity: 1.5 })], leaves: [when(Q1, "1.5 visits", "how many runs")] },
      { record: "sales-order", put: [lined({ quantity: 0 })], leaves: NONE },
      { record: "sales-order", put: [without(ORDER, "delivery")], leaves: [{ ...when(Q1, "2 visits"), never: { question: ["promised", "wanted"] } }] },
      { record: "sales-order", put: [{ ...ORDER, engagement: "practice-job" }], leaves: NONE, said: "service-engagement/practice-job" },
      { record: "service-system", put: [{ ...SYSTEM, status: "held" }, { ...SYSTEM, id: "old-desk", status: "retired" }], leaves: NONE, said: "service-offer/practice-visit has no live system" },
      { record: "service-system", put: [SYSTEM], leaves: NONE, said: "has more than one live system" },
      { record: "service-offer", put: [{ ...OFFER, id: "second-visit" }], leaves: NONE, said: "more than one offer" },
    ],
    changed: [
      { record: "sales-order", put: [lined({ quantity: 3 })], leaves: [when(Q1, "3 visits")] },
      { record: "sales-order", put: [{ ...ORDER, delivery: { requested_by: "2026-12-11" } }], leaves: [when(Q1, "wanted by 2026-12-11")] },
      { record: "service-offer", put: [{ ...OFFER, name: "Practice visit, renamed" }], leaves: [when(Q1, "Practice visit, renamed")] },
      { record: "service-system", put: [without(SYSTEM, "capacity"), { ...SYSTEM, id: "old-desk", status: "retired" }], leaves: [when(Q1, "how many runs")] },
      { record: "sales-order", put: [{ ...ORDER, id: "second-order" }], leaves: [WHEN, { ...WHEN, value: { ...WHEN.value, id: "service-runs-second-order--visits--1" }, says: { question: ["second-order"], options: [], reasons: ["sales-order/second-order"] } }] },
    ],
    // What is taken back is tried below, because nobody is asked in this activity.
    takenBack: [],
  }, []), []);
});

test("5.3.3.N1 begins nothing without an order, an offer or a system, and a person is asked for the one that is missing, less a system, which 5.3.1 plans", async () => {
  for (const [type, place] of [["sales-order", "sales/orders"], ["service-offer", "service-delivery/offers"], ["service-system", "service-delivery/service-systems"]] as const) await on(business(program, "5.3.3.N1", without(GIVEN as Rec, type) as Records), async (b) => {
    const t = await b.run(), q = b.asks().question;
    assert.equal(t.outcome, "waiting");
    assert.deepEqual(q?.kind === "lacks" ? q.records.map((r) => r.place) : [], type === "service-system" ? [] : [place]);
    // The engine's own request for it is the only thing that may be written.
    assert.deepEqual(b.touched().filter((f) => f !== fileOf("request", `wants-${type}`)), []);
  });
});

const decide = (b: Business, id: string, answer: string): void => b.put("decision-record", { ...b.of("decision-record", id)!, status: "decided", answer });
const plan = (records: Records = GIVEN): Business => business(program, "5.3.3.N1", records);
const files = (type: string, ...ids: readonly string[]): readonly string[] => ids.map((id) => fileOf(type, id));

test("5.3.3.N1 makes one run for each start a person gives, and a second look writes nothing", async () => on(plan(), async (b) => {
  await b.run();
  decide(b, Q1, "2026-12-08T09:00:00Z, 2026-12-15T09:00+01:00");
  const t = await b.run();
  assert.equal(t.outcome, "done", t.why);
  assert.deepEqual([b.of("service-run", `${KEY}--1`), b.of("service-run", `${KEY}--2`)], [planned(1, "2026-12-08T09:00:00Z"), planned(2, "2026-12-15T09:00+01:00")]);
  const left = b.all();
  await b.run();
  assert.deepEqual(b.all(), left);
  assert.deepEqual(b.touched(), [...files("decision-record", Q1), ...files("service-run", `${KEY}--1`, `${KEY}--2`)].toSorted());
}));

test("5.3.3.N1 asks again only for the runs that still have no start, and for one the order bought since", async () => on(plan(), async (b) => {
  await b.run();
  decide(b, Q1, "2026-12-08T09:00:00Z");
  await b.run();
  const Q2 = `service-runs-${KEY}--2`;
  assert.deepEqual(b.touched(), [...files("decision-record", Q1, Q2), ...files("service-run", `${KEY}--1`)].toSorted());
  assert.match(String(b.of("decision-record", Q2)?.["question"]), /1 of the 2 visits/);
  decide(b, Q2, "2026-12-15T09:00:00Z");
  await b.run();
  assert.deepEqual(b.of("service-run", `${KEY}--2`), planned(2, "2026-12-15T09:00:00Z"));
  b.put("sales-order", lined({ quantity: 3 }));
  await b.run();
  assert.equal(b.of("decision-record", `service-runs-${KEY}--3`)?.["status"], "open");
  // Fewer than were planned takes no run away: nothing in the lifecycle does.
  b.put("sales-order", lined({ quantity: 1 }));
  await b.run();
  assert.match(b.said(), new RegExp(`service-run/${KEY}--2 is more than sales-order/practice-order buys now`));
  assert.deepEqual(b.of("service-run", `${KEY}--2`), planned(2, "2026-12-15T09:00:00Z"));
}));

test("5.3.3.N1 takes the number of runs from the person when the order counts something else", async () => on(plan(but("sales-order", lined({ quantity: 2, unit: "months" }))), async (b) => {
  await b.run();
  decide(b, Q1, "2026-12-08T09:00:00Z\n2026-12-15T09:00:00Z and 2026-12-22T09:00:00Z");
  await b.run();
  assert.deepEqual(b.touched(), [...files("decision-record", Q1), ...files("service-run", `${KEY}--1`, `${KEY}--2`, `${KEY}--3`)].toSorted());
}));

for (const [what, answer] of [["names a day and no time", "2026-12-08 and 2026-12-15"], ["names no time zone", "2026-12-08T09:00:00, 2026-12-15T09:00:00"], ["is in words", "every Tuesday"], ["gives a day that does not exist", "2026-13-08T09:00:00Z"],
  ["gives more starts than were bought", "2026-12-08T09:00:00Z, 2026-12-15T09:00:00Z, 2026-12-22T09:00:00Z"], ["is empty", ""]] as const) {
  test(`5.3.3.N1 makes no run from an answer that ${what}, says so and leaves the answer`, async () => on(plan(), async (b) => {
    await b.run();
    decide(b, Q1, answer);
    const answered = b.of("decision-record", Q1);
    await b.run();
    assert.deepEqual(b.touched(), files("decision-record", Q1));
    assert.deepEqual(b.of("decision-record", Q1), answered);
    assert.match(b.said(), new RegExp(`decision-record/${Q1} gives no start that can be read`));
  }));
}

test("5.3.3.N1 makes nothing when a person says no, or puts the question off", async () => {
  for (const [set, says] of [[{ status: "decided", answer: "none of it is delivered as a run" }, "none of it is delivered as a run"], [{ status: "withdrawn", withdrawn_by: "practice-person" }, "withdrawn by a person"], [{ status: "deferred" }, "raised"]] as const) await on(plan(), async (b) => {
    await b.run();
    b.put("decision-record", { ...b.of("decision-record", Q1)!, ...set });
    const answered = b.of("decision-record", Q1);
    await b.run();
    assert.deepEqual(b.touched(), files("decision-record", Q1), set.status);
    assert.deepEqual(b.of("decision-record", Q1), answered, set.status);
    assert.ok(b.said().includes(says), b.said());
  });
});

test("5.3.3.N1 asks nobody to withdraw a question: it says on it that nothing needs it, and asks anew when something does", async () => on(plan(), async (b) => {
  await b.run();
  const asked = b.of("decision-record", Q1);
  b.put("sales-order", { ...ORDER, status: "void" });
  assert.equal((await b.run()).outcome, "done");
  const idle = b.of("decision-record", Q1)!;
  assert.match(String(idle["question"]), /^Nothing needs this answer any more/);
  assert.deepEqual({ ...idle, question: "" }, { ...asked, question: "" });
  await b.run();
  assert.deepEqual(b.of("decision-record", Q1), idle);
  // The order stands again before anybody withdrew it, so the question is the one it was.
  b.put("sales-order", ORDER);
  await b.run();
  assert.deepEqual(b.of("decision-record", Q1), asked);
  b.put("sales-order", { ...ORDER, status: "void" });
  await b.run();
  b.put("decision-record", { ...b.of("decision-record", Q1)!, status: "withdrawn" });
  b.put("sales-order", ORDER);
  await b.run();
  assert.equal(b.of("decision-record", Q1)?.["status"], "withdrawn");
  assert.deepEqual(b.of("decision-record", `${Q1}--again-1`), { ...asked, id: `${Q1}--again-1` });
}));

test("5.3.3.N1 leaves a planned run as it is when its order, its system or the answer it came from changes, and says so", async () => on(plan(), async (b) => {
  await b.run();
  decide(b, Q1, "2026-12-08T09:00:00Z, 2026-12-15T09:00:00Z");
  await b.run();
  const made = b.of("service-run", `${KEY}--1`);
  decide(b, Q1, "2026-12-09T09:00:00Z, 2026-12-15T09:00:00Z");
  await b.run();
  assert.deepEqual(b.of("service-run", `${KEY}--1`), made);
  assert.match(b.said(), new RegExp(`service-run/${KEY}--1 is due at 2026-12-08T09:00:00Z and decision-record/${Q1} now says 2026-12-09T09:00:00Z`));
  // One a person moved is due when they moved it to, so nothing is said of it.
  b.put("service-run", { ...made!, due: "2026-12-10T09:00:00Z", moved: [{ from: "2026-12-08T09:00:00Z", on: TODAY, asked_by: "customer" }] });
  await b.run();
  assert.doesNotMatch(b.said(), /now says/);
  b.put("service-system", { ...SYSTEM, status: "held" });
  await b.run();
  assert.match(b.said(), new RegExp(`service-run/${KEY}--2 is still due and service-system/practice-desk is not live`));
  assert.equal(b.of("service-run", `${KEY}--2`)?.["status"], "due");
}));

const RUN = planned(1, "2026-11-30T09:00:00Z"), ID = String(RUN["id"]);
const DONE = { performers: ["practice-person"], started_at: "2026-11-30T09:05:00Z", ended_at: "2026-11-30T10:00:00Z", evidence: "The room was seen clean" };
const SHORT = { what: "No visit", caused_by: "business", cause: "The cleaner was ill" }, STOPPED = [{ at: "2026-11-30T09:30:00Z", what: "The water was off" }];
const about = (run: Rec = RUN, records: Records = GIVEN): Business => business(program, "5.3.3.N2", { ...records, "service-run": [run, planned(2, "2026-11-30T09:00:00Z")] }, ID);
/** Only this service run was written, and it says this. */
const leaves = (b: Business, run: Rec): void => { assert.deepEqual(b.of("service-run", ID), run); assert.deepEqual(b.touched(), files("service-run", ID)); };

test("5.3.3.N2 a person says a run was done, and it is asked about no more", async () => on(about(), async (b) => {
  await b.run();
  assert.match(b.asks().note, /Practice visit for practice-customer, due at 2026-11-30T09:00:00Z/);
  const t = await b.say(ID, yes(DONE));
  assert.equal(t.outcome, "done", t.why);
  leaves(b, { ...RUN, ...DONE, status: "done" });
}));

test("5.3.3.N2 a done that lacks who did it or when, or that cannot be, is sent back and what was given is kept", async () => on(about(), async (b) => {
  await b.run();
  await b.say(ID, yes({ started_at: DONE.started_at }));
  assert.match(b.asks().note, /was sent back: .*who did it/);
  await b.say(ID, yes({ performers: DONE.performers }));
  assert.match(b.asks().note, /was sent back: it still has no ended_at/);
  await b.say(ID, yes({ performers: [] }));
  assert.match(b.asks().note, /was sent back: .*who did it/);
  await b.say(ID, yes({ performers: DONE.performers, ended_at: "2026-11-30T08:00:00Z" }));
  assert.match(b.asks().note, /was sent back: .*ended before it started/);
  await b.say(ID, yes({ performers: DONE.performers, started_at: "2026-12-02T09:00:00Z", ended_at: "2026-12-02T10:00:00Z" }));
  assert.match(b.asks().note, /was sent back: .*has not come yet/);
  assert.deepEqual(b.touched(), []);
  // Somebody outside may have done it, and then the supplier stands for the performer.
  await b.say(ID, yes({ performers: null, supplier: "practice-supplier", started_at: DONE.started_at, ended_at: DONE.ended_at }));
  leaves(b, { ...RUN, status: "done", supplier: "practice-supplier", started_at: DONE.started_at, ended_at: DONE.ended_at });
}));

test("5.3.3.N2 a person says a run was missed, and why is on it", async () => on(about(), async (b) => {
  await b.run();
  assert.equal(b.asks().task, "5.3.3.N2.N2");
  await b.say(ID, no());
  assert.equal(b.asks().task, "5.3.3.N2.N3");
  await b.say(ID, yes());
  assert.match(b.asks().note, /was sent back: .*what the customer did not get/);
  await b.say(ID, yes({ shortfall: { ...SHORT, what: " " } }));
  assert.match(b.asks().note, /was sent back: .*what the customer did not get/);
  const t = await b.say(ID, yes({ shortfall: SHORT }));
  assert.equal(t.outcome, "done", t.why);
  leaves(b, { ...RUN, status: "missed", shortfall: SHORT });
}));

test("5.3.3.N2 a person says a run was stopped part way, and on a later day that it was finished or given up", async () => {
  for (const later of ["done", "missed", "still stopped"] as const) await on(about(), async (b) => {
    await b.run();
    await b.say(ID, no()); await b.say(ID, no());
    assert.equal(b.asks().task, "5.3.3.N2.N4");
    await b.say(ID, yes({ interruptions: [] }));
    assert.match(b.asks().note, /was sent back: .*what stopped it/);
    const t = await b.say(ID, yes({ interruptions: STOPPED }));
    assert.equal(t.outcome, "done", t.why);
    const stopped = { ...RUN, status: "interrupted", interruptions: STOPPED };
    leaves(b, stopped);
    b.at("2026-12-02");
    await b.run();
    assert.match(b.asks().note, /It was stopped: The water was off/);
    if (later === "done") await b.say(ID, yes(DONE)); else { await b.say(ID, no()); await b.say(ID, later === "missed" ? yes({ shortfall: SHORT }) : no()); }
    assert.equal(b.asks().task, null, "nothing more is asked that day");
    leaves(b, later === "done" ? { ...stopped, ...DONE, status: "done" } : later === "missed" ? { ...stopped, status: "missed", shortfall: SHORT } : stopped);
  });
});

test("5.3.3.N2 does not ask whether a run was stopped when it is on record as stopped, even with no stop written on it", async () => on(about({ ...RUN, status: "interrupted" }), async (b) => {
  await b.run();
  await b.say(ID, no());
  const t = await b.say(ID, no());
  assert.equal(b.asks().task, null, b.asks().note);
  assert.equal(t.outcome, "done", t.why);
  assert.deepEqual(b.touched(), []);
}));

test("5.3.3.N2 writes nothing while nobody can say what happened, and the run is not called finished", async () => on(about(), async (b) => {
  await b.run();
  assert.deepEqual(b.touched(), [], "nobody answered");
  await b.say(ID, no()); await b.say(ID, no());
  const t = await b.say(ID, no());
  assert.equal(t.outcome, "waiting");
  assert.match(b.asks().note, /nobody has said what happened to it/);
  assert.equal(b.asks().question?.kind, "retry");
  assert.deepEqual(b.touched(), []);
}));

test("5.3.3.N2 asks about no run before its day is over, on the clock a run of a program keeps", async () => {
  for (const [due, more, asked] of [["2026-12-01T08:00:00Z", {}, false], ["2026-12-05T09:00:00Z", {}, false], ["2026-11-30T23:30:00-06:00", {}, false], ["2026-12-01T01:00:00+06:00", {}, true], ["2026-11-30T09:00:00Z", { due_end: "2026-12-03T09:00:00Z" }, false]] as const) await on(about({ ...RUN, due, ...more }), async (b) => {
    const t = await b.run();
    assert.equal(b.asks().task === null, !asked, `${due}: ${t.why}`);
    if (!asked) { assert.equal(t.outcome, "done", t.why); assert.deepEqual(b.touched(), []); }
  });
});

test("5.3.3.N2 holds what a person says to the service level they name", async () => on(about(RUN, { ...GIVEN, "service-level": [{ id: "practice-promise", name: "Practice promise", offer: "practice-visit", status: "approved", targets: [{ id: "on-time", measures: "Visits on the day", target: "Every visit" }] }] }), async (b) => {
  await b.run();
  await b.say(ID, no());
  await b.say(ID, yes({ shortfall: { ...SHORT, service_level: "no-promise" } }));
  assert.match(b.asks().note, /was sent back: .*no service level no-promise/);
  await b.say(ID, yes({ shortfall: { ...SHORT, service_level: "practice-promise", target: "no-target" } }));
  assert.match(b.asks().note, /was sent back: .*has no target no-target/);
  await b.say(ID, yes({ shortfall: { ...SHORT, service_level: "practice-promise", target: "on-time" } }));
  leaves(b, { ...RUN, status: "missed", shortfall: { ...SHORT, service_level: "practice-promise", target: "on-time" } });
}));

const VOID = but("sales-order", { ...ORDER, status: "void" }), AHEAD = planned(1, "2026-12-08T09:00:00Z");
test("5.3.3.N2 a run whose order was voided is put to a person at once: a yes closes it, a no keeps it and is not asked again", async () => {
  await on(about(AHEAD, VOID), async (b) => {
    await b.run();
    assert.match(b.asks().note, /practice-order was voided/);
    assert.equal((await b.say(ID, yes())).outcome, "done");
    leaves(b, { ...AHEAD, status: "missed", shortfall: { what: "The sales order was voided before this was delivered", caused_by: "other" } });
  });
  await on(about({ ...AHEAD, note: "Ring twice" }, VOID), async (b) => {
    await b.run();
    assert.equal((await b.say(ID, no("They still want it"))).outcome, "done");
    leaves(b, { ...AHEAD, note: "Ring twice. Still to be delivered though its sales order was voided: They still want it" });
    assert.equal((await b.run()).outcome, "done", "a no is not asked again");
    b.at("2026-12-09");
    await b.run();
    assert.equal(b.asks().task, "5.3.3.N2.N2", "and it is asked about like any other once its day is over");
  });
  // An order that is only disputed, or that nobody can find, changes nothing for a run that is due.
  for (const records of [but("sales-order", { ...ORDER, status: "disputed" }), without(GIVEN as Rec, "sales-order") as Records]) await on(about(AHEAD, records), async (b) => { assert.equal((await b.run()).outcome, "done"); assert.deepEqual(b.touched(), []); });
});

test("5.3.3.N2 a run that changed or was recorded elsewhere while the question stood is not written over", async () => {
  await on(about(), async (b) => {
    await b.run();
    b.put("service-run", { ...RUN, note: "Ring twice" });
    await b.say(ID, yes(DONE));
    assert.match(b.asks().note, /was sent back: the record changed after it was asked about/);
    assert.deepEqual(b.of("service-run", ID), { ...RUN, note: "Ring twice" });
  });
  await on(about(), async (b) => {
    await b.run();
    b.put("service-run", { ...RUN, status: "missed", shortfall: SHORT });
    await b.run();
    assert.equal(b.asks().task, null);
    assert.deepEqual(b.of("service-run", ID), { ...RUN, status: "missed", shortfall: SHORT });
  });
});

test("5.3.3 as a whole: a sold line becomes runs, each is settled on its own day, and one nobody answers for holds up no other", async () => on(business(program, null, GIVEN), async (b) => {
  await b.run();
  decide(b, Q1, "2026-12-01T10:00:00Z, 2026-12-01T14:00:00Z");
  assert.equal((await b.run()).outcome, "done");
  b.at("2026-12-02");
  await b.runFor(`${KEY}--1`);
  assert.equal(b.asks().task, "5.3.3.N2.N2");
  await b.runFor(`${KEY}--2`);
  assert.equal((await b.say(`${KEY}--2`, yes({ performers: ["practice-person"], started_at: "2026-12-01T14:00:00Z", ended_at: "2026-12-01T15:00:00Z" }))).outcome, "done");
  assert.deepEqual([b.of("service-run", `${KEY}--1`)?.["status"], b.of("service-run", `${KEY}--2`)?.["status"]], ["due", "done"]);
}));

test("5.3.3 runs once for each service run, so one nobody answers for holds up no other", () => {
  assert.equal(program.subject?.id, "service-run");
  assert.deepEqual(subjectProblems(program, (place) => place.startsWith("service-delivery/service-runs") ? "service-run" : place.startsWith("decisions") ? "decision-record" : null), []);
});
