// What the frozen cases of 6.2.1.4 do not try: who is picked, over several people and over a year's end, what a contact
// that comes in later changes, a review a person wrote by hand, an answer that cannot be true, and the whole process
// with every question answered.
//   node packages/naive/src/functions/customer-service/6.2-plan-and-manage-customer-service-contacts/6.2.1-plan-and-manage-customer-service-work-force/asks-a-person-test.ts

import assert from "node:assert/strict";
import { test } from "node:test";
import { ContactReview } from "../../../../records/types/contact-review.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { Timesheet } from "../../../../records/types/timesheet.record.ts";
import { onBusiness, type Ran, type TestBusiness } from "../../business-for-tests.ts";
import { metric, question, roles, timesheet } from "../../silent-activities/given.ts";
import type { Value } from "../../silent-activities/shape.ts";
import { on } from "../run-for-tests.ts";
import { contactsToReview, reviewsAskedFor } from "./6.2.1.4-monitor-and-evaluate-quality-of-customer-interactions-with-customer-service-representatives/contacts-to-review.ts";
import { program } from "./program.ts";

const TODAY = "2026-12-01", NOVEMBER = "2026-11-12", CLEAR = "Test: was the answer clear?", KIND = "Test: was it kind?";
const contact = (id: string, by?: string, day = NOVEMBER, more: Value = {}): Value => ({ id, happened_at: `${day}T10:00:00Z`, kind: "call", about: `Test subject of ${id}`, customer: "test-customer", ...(by === undefined ? {} : { by }), ...more });
const some = (n: number, by: string, day?: string): readonly Value[] => Array.from({ length: n }, (_, i) => contact(`${by}-${i + 1}`, by, day));
const policy = (cases_per_month?: number, asks: readonly string[] = [CLEAR, KIND]): Value => ({
  channels: [{ channel: "email" }], targets: [{ first_response_hours: 24 }], refunds: { rule: "Test rule" }, escalate_when: ["safety"],
  quality_checks: { criteria: asks.map((q, i) => ({ id: `q-${i}`, question: q })), ...(cases_per_month === undefined ? {} : { cases_per_month }) },
});
const marks = (...asked: readonly string[]): readonly Value[] => asked.map((q) => ({ question: q, mark: "partly", why: "Test reason" }));
const review = (of: string, more: Value = {}): Value => ({ id: `test-review-${of}`, interaction: of, picked: { how: "request" }, marks: marks(CLEAR), marked_by: [{ kind: "person", id: "test-person" }], reviewed_on: "2026-11-30", ...more });

/** The contacts picked on a day, by id. */
const picked = (day: string, contacts: readonly Value[], p: Value = policy(), reviews: readonly Value[] = []): readonly string[] =>
  contactsToReview(on(day, [[Interaction, contacts], [SupportPolicy, [p]], [ContactReview, reviews]])).map((r) => String(r.value["interaction"])).toSorted();
const of = (ids: readonly string[], who: string): readonly string[] => ids.filter((id) => id.startsWith(`${who}-`));

test("each person has as many contacts picked as the policy says, all of them when they had fewer, and those that name nobody count together", () => {
  const nameless = [contact("nobody-1"), contact("nobody-2"), contact("nobody-3", " ")], got = picked(TODAY, [...some(9, "ada"), ...some(3, "ben"), ...some(1, "cleo"), ...nameless], policy(2));
  assert.deepEqual(["ada", "ben", "cleo", "nobody"].map((who) => of(got, who).length), [2, 2, 1, 2]);
  assert.equal(got.length, 7);
  assert.deepEqual(["ada", "ben"].map((who) => of(picked(TODAY, [...some(9, "ada"), ...some(3, "ben")]), who).length), [1, 1], "a policy with no number has one picked");
});

test("the pick is the same on every day of the month and in any order, and is neither the first nor always in one place", () => {
  const all = some(9, "ada");
  assert.deepEqual(picked("2026-12-31", all.toReversed(), policy(3)), picked(TODAY, all, policy(3)));
  // Over forty people with ten contacts each, every place in the list is picked for somebody, and none for more than ten.
  const places = Array.from({ length: 40 }, (_, i) => picked(TODAY, some(10, `person-${i}`))[0]?.split("-").at(-1)), times = new Map<string | undefined, number>();
  for (const p of places) times.set(p, (times.get(p) ?? 0) + 1);
  assert.equal(times.size, 10);
  assert.ok(Math.max(...times.values()) <= 10, JSON.stringify([...times]));
});

test("in January the contacts of December are picked, up to its last day, and those of no other month or year", () => {
  const all = [contact("last", "ada", "2026-12-31"), contact("first", "ben", "2026-12-01"), contact("new-year", "cleo", "2027-01-01"), contact("before", "dan", "2026-11-30"), contact("year-ago", "eve", "2025-12-15")];
  assert.deepEqual(picked("2027-01-01", all), ["first", "last"]);
  assert.deepEqual(picked("2027-01-31", all), ["first", "last"]);
  assert.deepEqual(picked("2027-02-01", all), ["new-year"]);
});

test("a review counts whoever wrote it and for the person whose contact it was, and a contact that comes in later adds none", () => {
  const all = [...some(4, "ada"), ...some(4, "ben")], first = picked(TODAY, all, policy(2)), [a = "", b = ""] = of(first, "ada");
  assert.deepEqual(picked(TODAY, all, policy(2), [review(a)]), first.filter((id) => id !== a));
  const other = all.map((c) => String(c["id"])).find((id) => id.startsWith("ada-") && !first.includes(id)) ?? "";
  assert.equal(of(picked(TODAY, all, policy(2), [review(other)]), "ada").length, 1, "one that code would not have picked counts too");
  const late = Array.from({ length: 30 }, (_, i) => contact(`ada-late-${i}`, "ada"));
  assert.deepEqual(of(picked(TODAY, [...all, ...late], policy(2), [review(a), review(b)]), "ada"), []);
  assert.deepEqual(of(picked(TODAY, [...all, ...late], policy(3), [review(a), review(b)]), "ada").length, 1, "the policy asks for more now");
  assert.deepEqual(picked(TODAY, some(2, "ada"), policy(5), [review("ada-1"), review("ada-2")]), []);
});

test("while a picked contact is unread the activity is graded lower and says which", () => {
  const facts = (reviews: readonly Value[]) => on(TODAY, [[Interaction, [contact("c-1")]], [SupportPolicy, [policy()]], [ContactReview, reviews]]);
  assert.match(reviewsAskedFor.check(facts([])).lowers ?? "", /c-1/);
  assert.equal(reviewsAskedFor.check(facts([review("c-1")])).lowers, undefined);
});

const start = (b: TestBusiness, ...contacts: readonly Value[]): Promise<Ran> => { b.put(SupportPolicy, policy()); for (const c of contacts) b.put(Interaction, c); return b.run(); };
const PLAN = { id: "test-plan", status: "draft", kind: "demand", scenario: "base", period_start: "2027-01-01", period_end: "2027-01-31", granularity: "month", lines: [{ period: "2027-01", measure: "people", quantity: 2 }] };
/** What the other activities of the process work from. */
const others = (b: TestBusiness): void => {
  b.put(SupportCase, { ...question, id: "test-case", opened: `${NOVEMBER}T09:00:00Z`, handling_minutes: 60 });
  b.put(Timesheet, { ...timesheet, id: "test-hours", entries: [{ id: "e", date: NOVEMBER, hours: 4, pay_code: "regular" }] });
  b.put(TeamPlan, roles); b.put(Metric, metric("support-utilization")); b.put(Forecast, PLAN);
};
const sentBack = (r: Ran): string => JSON.stringify(r.trace.lines.filter((l) => l.note.includes("asked about again")).at(-1)?.note);

test("a yes is sent back in words when it cannot be true, and what the person gave instead of themselves and today is kept", () =>
  onBusiness(program, TODAY, async (b) => {
    const whole = marks(CLEAR, KIND);
    let r = await start(b, contact("c-1", "ada"));
    for (const [fill, why] of [
      [{ marks: marks(CLEAR, KIND, "Test: was it quick?") }, /was it quick\?.*the policy does not ask/], [{ marks: marks(CLEAR, KIND, KIND) }, /more than one for.*was it kind/], [{ marks: marks(CLEAR) }, /none for.*was it kind/],
      [{ marks: whole, reviewed_on: "2026-12-02" }, /reviewed_on says 2026-12-02.*has not come/], [{ marks: whole, reviewed_on: "2026-11-11" }, /reviewed_on says 2026-11-11.*2026-11-12/],
      [{ marks: whole, reviewed_on: "2026-11-20", told: { what: "Test words", on: "2027-01-02" } }, /told says 2027-01-02.*has not come/],
    ] as const) {
      r = await b.say(r, { answer: "confirm", fill });
      assert.match(sentBack(r), why);
      assert.deepEqual(b.records(ContactReview), []);
    }
    const mine = { marks: whole, reviewed_on: "2026-11-20", marked_by: [{ kind: "person", id: "somebody-else" }], told: { what: "Test words", on: "2026-11-21" }, recording: { source: "text" } };
    r = await b.say(r, { answer: "confirm", fill: mine });
    assert.deepEqual(b.records(ContactReview).map((x) => Object.fromEntries(Object.entries(x).filter(([k]) => k !== "venture" && k !== "updated"))), [{ id: "review-c-1", interaction: "c-1", picked: { how: "sample" }, ...mine }]);
  }));

test("a no ends the run with nothing written, and the next run asks about the same contact again", () =>
  onBusiness(program, TODAY, async (b) => {
    others(b);
    const first = await start(b, ...some(6, "ada")), [id = ""] = first.asks.keys(), after = await b.say(first, { answer: "reject" });
    assert.equal(after.trace.outcome, "done", after.trace.why);
    assert.match(JSON.stringify(after.trace), new RegExp(`nobody has read ${id.replace("review-", "")} again yet`));
    assert.deepEqual(b.records(ContactReview), []);
    assert.deepEqual([...(await b.run()).asks.keys()], [id]);
  }));

test("a review somebody writes by hand while the question stands settles it, and is not written over", () =>
  onBusiness(program, TODAY, async (b) => {
    assert.equal((await start(b, contact("c-1", "ada"), contact("c-2", "ben"))).asks.size, 2);
    b.put(ContactReview, review("c-1"));
    const now = await b.run();
    assert.deepEqual([...now.asks.keys()], ["review-c-2"]);
    await b.say(now, { answer: "confirm", fill: { marks: marks(CLEAR, KIND) } });
    assert.deepEqual(b.records(ContactReview).map((r) => r["id"]), ["review-c-2", "test-review-c-1"]);
    assert.equal((await b.run()).asks.size, 0);
  }));

test("a policy that asks something else while the question stands sends the yes back with the new question, and the words are kept", () =>
  onBusiness(program, TODAY, async (b) => {
    const r = await start(b, contact("c-1", "ada"));
    b.put(SupportPolicy, policy(1, [CLEAR, "Test: was it quick?"]));
    const again = await b.say(r, { answer: "confirm", fill: { marks: marks(CLEAR, KIND), teaches: ["Test lesson"] } });
    assert.match(again.asks.get("review-c-1") ?? "", /was it quick\?/);
    assert.deepEqual(b.records(ContactReview), []);
    await b.say(again, { answer: "confirm", fill: { marks: marks(CLEAR, "Test: was it quick?") } });
    assert.deepEqual(b.records(ContactReview)[0]?.["teaches"], ["Test lesson"]);
  }));

test("the whole process forecasts, asks for the schedule, reads the use of time and has the contacts reviewed, with every question answered", () =>
  onBusiness(program, TODAY, async (b) => {
    others(b);
    let r = await start(b, ...some(3, "ada"), contact("ben-1", "ben"));
    assert.deepEqual([b.records(Forecast).length, b.records(Request).some((x) => x["id"] === "wants-shift-schedule--forecast--test-plan"), b.records(MetricReading).length], [2, true, 1], r.trace.why);
    assert.equal(r.asks.size, 2);
    const [one = "", two = ""] = r.asks.keys();
    r = await b.say(r, { answer: "confirm", fill: { marks: marks(CLEAR, KIND) } }, one);
    assert.deepEqual([...r.asks.keys()], [two]);
    r = await b.say(r, { answer: "confirm", fill: { marks: marks(CLEAR, KIND) } }, two);
    assert.deepEqual([r.trace.outcome, b.records(ContactReview).length], ["done", 2], r.trace.why);
    // The plan is over, so its request rests on nothing, and the month has a contact nobody reviewed: two questions, one after the other.
    b.put(Forecast, { ...PLAN, status: "superseded" }); b.put(Interaction, contact("cleo-1", "cleo"));
    r = await b.run();
    assert.deepEqual([...r.asks.keys()], ["wants-shift-schedule--forecast--test-plan"]);
    r = await b.say(r, { answer: "confirm" });
    assert.deepEqual([...r.asks.keys()], ["review-cleo-1"]);
    r = await b.say(r, { answer: "confirm", fill: { marks: marks(CLEAR, KIND) } });
    assert.deepEqual([b.records(Request).find((x) => x["id"] === "wants-shift-schedule--forecast--test-plan")?.["status"], b.records(ContactReview).length], ["withdrawn", 3]);
    const last = await b.run();
    assert.deepEqual([last.asks.size, b.records(ContactReview).length, b.records(MetricReading).length], [0, 3, 1]);
  }));

test("a yes given after the month is over keeps the review, and the next run asks about the new month", () =>
  onBusiness(program, TODAY, async (b) => {
    others(b);
    const r = await start(b, contact("november", "ada"), contact("december", "ada", "2026-12-20"));
    process.env["NAIVE_NOW"] = "2027-01-03T12:00:00Z";
    await b.say(r, { answer: "confirm", fill: { marks: marks(CLEAR, KIND) } });
    assert.deepEqual(b.records(ContactReview).map((x) => [x["id"], x["reviewed_on"]]), [["review-november", "2027-01-03"]]);
    assert.deepEqual([...(await b.run()).asks.keys()], ["review-december"]);
    assert.ok(b.records(Forecast).some((x) => x["id"] === "contacts-2027-01"));
  }));

test("nobody is asked to take back the request for a team plan that is missing, so the contacts are asked about", () =>
  onBusiness(program, TODAY, async (b) => {
    const empty = await b.run();
    assert.equal(empty.asks.size, 0);
    assert.ok(b.records(Request).some((x) => x["id"] === "wants-team-plan"));
    assert.ok(!b.records(Request).some((x) => x["id"] === "wants-interaction"), "nobody is asked to write down a contact that never was");
    assert.deepEqual([...(await start(b, contact("c-1", "ada"))).asks.keys()], ["review-c-1"]);
  }));
