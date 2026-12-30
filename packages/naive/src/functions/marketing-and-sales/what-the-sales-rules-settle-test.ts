// Tests rules the code of process groups 3.4 and 3.5 settles, on records made here: when an exchange is told, what waits
// beside an answer once that answer fits again, when a quote is owed another review, and which promotions are still to be
// planned.
//
//   node packages/naive/src/functions/marketing-and-sales/what-the-sales-rules-settle-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { placeOf } from "../../engine/program/acts.ts";
import type { Facts } from "../../engine/program/program.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { Campaign } from "../../records/types/campaign.record.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { Interaction } from "../../records/types/interaction.record.ts";
import { Meeting } from "../../records/types/meeting.record.ts";
import { PublishTerms } from "../../records/types/publish-terms.record.ts";
import { Quote } from "../../records/types/quote.record.ts";
import { planned } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.6-conduct-planning-activities-for-major-trade-customers/trade-planning.ts";
import { specification as planning } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.6-conduct-planning-activities-for-major-trade-customers/what-it-writes.ts";
import { newPlanProblem } from "./3.4-develop-sales-strategy/3.4.2-develop-sales-partner-alliance-relationships/3.4.2.7-develop-partner-and-alliance-management-strategies/alliance-renewal.ts";
import { exchanges } from "./3.5-develop-and-manage-sales-plans/an-exchange-a-person-tells.ts";
import { whetherToBid } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.3-review-rfp-rfq-request/whether-to-bid.ts";
import { specification as bidding } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.3-review-rfp-rfq-request/what-it-writes.ts";
import { whetherItPays } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.10-conduct-profitability-analysis/whether-it-pays.ts";
import { specification as paying } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.10-conduct-profitability-analysis/what-it-writes.ts";
import { reviewTheQuote } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.11-manage-internal-reviews/review-the-quote.ts";
import { specification as reviewing } from "./3.5-develop-and-manage-sales-plans/3.5.3-develop-and-manage-sales-proposals-bids-and-quotes/3.5.3.11-manage-internal-reviews/what-it-writes.ts";
import { notAllowed } from "./3.5-develop-and-manage-sales-plans/3.5.5-manage-sales-partners-and-alliances/3.5.5.2-provide-marketing-materials-to-sales-partners-alliances/pieces-a-partner-may-have.ts";
import { specification as sending } from "./3.5-develop-and-manage-sales-plans/3.5.5-manage-sales-partners-and-alliances/3.5.5.2-provide-marketing-materials-to-sales-partners-alliances/what-it-writes.ts";

type Row = { readonly record: RecordHandle; readonly id: string; readonly value: Readonly<Record<string, unknown>> };
const factsOf = (rows: readonly Row[], today = "2026-03-02"): Facts => {
  const records = new Map<string, { id: string; value: Record<string, unknown> }[]>();
  for (const { record, id, value } of rows) records.set(placeOf(record), [...(records.get(placeOf(record)) ?? []), { id, value: { ...value } }]);
  return { records, today } as unknown as Facts;
};
const over = (rows: readonly Row[], type: RecordHandle, set: Readonly<Record<string, unknown>>): readonly Row[] => rows.map((r) => (r.record.id === type.id ? { ...r, value: { ...r.value, ...set } } : r));
const only = (rows: readonly Row[]): Row => { assert.ok(rows[0]); return rows[0]; };
/** One task of an activity, as the runner reads it. */
type Task = { readonly refuse: (_r: { id: string; value: object }, _f: Facts) => string | null; readonly finish: (_r: { id: string; value: object }, _f: Facts) => { readonly value: object }; readonly compute: (_f: Facts) => readonly { readonly id: string }[] };
const taskOf = (activity: { readonly tasks: object }, id: string): Task => (activity.tasks as Readonly<Record<string, Task>>)[id] as Task;

void test("a note a person tells on a later day than it was opened is told, and one nobody told is not", () => {
  const notes = exchanges({ prefix: "contact-", told: (n) => !!n.outcome });
  const note = (outcome?: string): Row => ({ record: Interaction, id: "contact-test-shop-2026-03-01", value: { happened_at: "2026-03-01T09:00:00Z", customer: "test-shop", ...(outcome ? { outcome } : {}) } });
  assert.equal(notes.unfinished(factsOf([]), "test-shop"), "no note is open for test-shop");
  assert.equal(notes.unfinished(factsOf([note()]), "test-shop"), "nobody has told contact-test-shop-2026-03-01 yet");
  assert.equal(notes.unfinished(factsOf([note("They were pleased")]), "test-shop"), null);
});

for (const [name, activity, id, example, answer, other] of [["whether to bid", whetherToBid, "3.5.3.3.N4", bidding.example, "bid", "do-not-bid"], ["whether a quote may go out", whetherItPays, "3.5.3.10.N3", paying.example, "send-as-priced", "withdraw"]] as const) {
  void test(`${name}: what waits beside an answer goes once the answer fits again`, () => {
    const asked = only(example.leaves), candidates = [answer, other].map((c) => ({ id: c, label: c, proposed_by: { kind: "agent", id: "marketing-and-sales-agent" } }));
    const decided = { ...asked.value, status: "decided", answer, candidates }, task = taskOf(activity, id);
    const at = (more: object): Facts => factsOf([...example.business, { ...asked, value: { ...decided, ...more } }]);
    const same = { id: asked.id, value: { id: asked.id, candidates, proposed: { answer } } }, waits = { proposed: { answer: other } };
    assert.equal(task.refuse(same, at({})), "it proposes the answer that stands already");
    assert.equal(task.refuse(same, at(waits)), null);
    assert.deepEqual(task.finish(same, at(waits)).value, decided);
  });
}

void test("a review that was called off is planned again once the quote changed after its day, and not before", () => {
  const review = only(reviewing.example.leaves), plan = taskOf(reviewTheQuote, "3.5.3.11.N1"), { opened_at: _began, closed_at: _ended, minutes: _said, outcome: _found, ...planned } = review.value;
  const at = (updated: string) => factsOf([...over(reviewing.example.business, Quote, { updated }), { ...review, record: Meeting, value: { ...planned, status: "abandoned" } }], "2026-03-06");
  assert.deepEqual(plan.compute(at("2026-03-01")).map((r) => r.id), []);
  assert.deepEqual(plan.compute(at("2026-03-05")).map((r) => r.id), [`${review.id}-2`]);
});

void test("a promotion that is open already is no longer planned with its customers", () => {
  const rows = planning.example.business, opens = String(only(rows.filter((r) => r.record.id === Campaign.id)).value["starts"]), before = `${Number(opens.slice(0, 4)) - 1}${opens.slice(4)}`;
  assert.ok(planned(factsOf(rows, before)).length > 0);
  assert.equal(planned(factsOf(rows, opens)).length, 0);
});

void test("the choice offered with a new plan has to begin with the choice in force", () => {
  const was = { id: "alliance-renewal-test", question: "?", status: "decided", answer: "Keep it as it is", candidates: [] } as unknown as DecisionRecord & { id: string };
  const partner = { id: "test-partner", party: "test-company", status: "active", purpose: "" };
  const offered = (label: string): string | null => newPlanProblem({ ...was, candidates: [{ id: "next", label, why: "The plan changed", proposed_by: { kind: "agent", id: "marketing-and-sales-agent" } }] }, factsOf([]), { partner, on: "2026-06-01", id: was.id, now: was } as unknown as Parameters<typeof newPlanProblem>[2]);
  assert.equal(offered("Keep it as it is, with the new plan"), null);
  assert.match(offered("Do not keep it as it is") ?? "", /does not begin with the one in force/);
});

void test("no piece may go while nobody keeps the private names, and the reason says so", () => {
  const rows = sending.example.business.filter((r) => r.record.id !== PublishTerms.id), note = only(sending.example.leaves);
  assert.equal(notAllowed({ id: note.id, value: { ...note.value } }, factsOf(rows)), "nobody keeps the names that must stay private, so no piece may go");
});
