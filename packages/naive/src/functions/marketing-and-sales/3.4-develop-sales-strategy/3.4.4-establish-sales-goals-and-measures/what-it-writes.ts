// What 3.4.4 "Establish sales goals and measures" is to write. It is specified and not built: the element names a request
// for sales goals and a decision on the sales measures, and its program has no work in it, so neither is ever written.
import { create } from "../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SalesForecast } from "../../../shared/owed.ts";
import { E3_4_4 } from "../../handles.ts";
import { input, rec, writes, type Specification } from "../../what-an-activity-writes.ts";

const orders = (target: number) => [{ id: "test-orders", statement: "The value of test orders won", target, unit: "USD" }];
const goal: Goal = { id: "test-first-year", statement: "Win the first test orders", kind: "venture", status: "active", due: "2026-12-31", measures: orders(12000), owner: "test-founder" };
const product: Product = { id: "test-table", name: "Test table", description: "A table made for the test", status: "live" };
const won: Opportunity = { id: "test-cafe", title: "Tables for the test cafe", pipeline_stage: "won", source: "inbound", created: "2026-04-02", value: { amount: 4000, currency: "USD", cadence: "one-time" }, owner: "test-founder" };
const open: Opportunity = { id: "test-shop", title: "Tables for the test shop", pipeline_stage: "proposal", source: "referral", created: "2026-05-20", value: { amount: 5000, currency: "USD", cadence: "one-time" }, expected_close: "2026-09-30", owner: "test-founder" };

const goalRef = "goal/test-first-year", productRef = "product/test-table", oppRefs = ["opportunity/test-cafe", "opportunity/test-shop"];
const goalFile = "strategy/goals/test-first-year.json", oppFiles = ["sales/opportunities/test-cafe.json", "sales/opportunities/test-shop.json"];
const asks = (about: string, basis: string[]): Request => ({ id: "sales-goals-test-2026", wants: "goal", about, from: "3.4.4", basis, status: "requested" });
/** The open decision, with the reading at which the business acts, why each set is offered and the files it rests on. */
const measures = (act: string, why: string, evidence: string[]): DecisionRecord => {
  const value = `Value won: the value of every won opportunity, added up each month, in USD. ${act} test-founder answers for it.`;
  return {
    id: "sales-measures-test-2026", question: "Which measures show how sales are doing, and at what reading does the business act?", status: "open", decides: { record: "metric" },
    candidates: [
      { id: "value-won", label: value, why, proposed_by: { kind: "agent", id: "marketing-and-sales-agent" }, evidence },
      { id: "value-and-share-won", label: `${value} Share won: won opportunities out of all that closed, counted each quarter, in percent. Act when it is under 25. test-founder answers for it.`, why: "The second measure tells too few buyers apart from an offer that buyers turn down.", proposed_by: { kind: "agent", id: "marketing-and-sales-agent" }, evidence },
    ],
  };
};
const HALF = "Act when it is under USD 6,000 at the end of September, which is half of the goal.", QUARTER = "Act when a quarter passes with nothing won.";
const COUNTS = "One measure is enough while there are few opportunities, and each one already holds its value.";
const request = asks("A sales goal that serves the goal test-first-year: win USD 8,000 more by 2026-12-31, measured by the value of won opportunities, from USD 4,000 won so far. One open opportunity for the Test table is worth USD 5,000.", [goalRef, productRef, ...oppRefs]);
const decision = measures(HALF, COUNTS, [goalFile, ...oppFiles]);
const noGoal = [
  rec(Request, asks("A sales goal, which serves no business goal yet because none stands: win USD 5,000 more by 2026-09-30, measured by the value of won opportunities, from USD 4,000 won so far. That is the one open opportunity for the Test table.", [productRef, ...oppRefs])),
  rec(DecisionRecord, measures(QUARTER, COUNTS, oppFiles)),
];

export const specification: Specification = {
  activity: E3_4_4,
  says: "Establishing sales goals and measures asks Strategy, in a request, for the sales goals the pipeline can support, each with its number, its date and where sales stand today, and opens one decision on how sales are measured; a person settles the decision, and Strategy keeps the goals.",
  inputs: [
    input(Goal, ["id", "statement", "status", "due", "measures", "owner"], {
      missing: { answer: "go-on", says: "The request goes to whoever keeps the goals, so it asks for a sales goal sized by the pipeline and says that no business goal stands behind it yet." },
      notGoodEnough: { answer: "go-on", when: "the goal has no measure with a target, or no date", says: "Nothing can be counted back from it, so the sales goal is sized by the pipeline, and the request says the business goal has no number or date." },
      changed: { answer: "start-again", says: "A new target or date changes what sales has to bring. A request nobody has answered and a decision still open are brought up to date. One a person has settled stays, and a new version waits beside it." },
      takenBack: { answer: "go-on", says: "A dropped goal is not served any more, so the sales goal is sized by the pipeline as if there were none." },
    }),
    input(Opportunity, ["id", "pipeline_stage", "value", "expected_close", "owner"], {
      missing: { answer: "go-on", says: "A business sets its first sales goal before its first opportunity, so where sales stand today is nothing won." },
      notGoodEnough: { answer: "go-on", when: "the opportunity has no value", says: "It is counted and not added up, and the request says its worth is not recorded." },
      changed: { answer: "start-again", says: "What is won or open moves where sales stand, so a request nobody has answered is brought up to date. One a person has answered stays, and a new version waits beside it." },
      takenBack: { answer: "go-on", says: "A lost opportunity adds nothing to what is open or won, and still counts in the share won." },
    }),
    input(Product, ["id", "name", "status"], {
      missing: { answer: "go-on", says: "The goal is for sales as a whole, and a business may sell a service, so the request names no product." },
      notGoodEnough: { answer: "go-on", when: "the product is still an idea", says: "It cannot be sold in the period, so the request does not name it." },
      changed: { answer: "start-again", says: "A new name is put in a request nobody has answered. One a person has answered stays as they read it." },
      takenBack: { answer: "go-on", says: "A retired product is not sold any more, so the request does not name it." },
    }),
  ],
  notYet: [{ input: SalesForecast, meanwhile: "What sales can bring is read from the open opportunities, by their value and the day each is expected to close." }],
  writes: [
    writes(create(Request, "id", { ids: ["sales-goals"] }), Request, {
      wants: { by: "code", from: [], says: "Always a goal, which Strategy owns." },
      about: { by: "worker", from: ["goal.id", "goal.due", "goal.measures[].target", "goal.measures[].unit", "opportunity.pipeline_stage", "opportunity.value.amount", "opportunity.expected_close", "product.name"], says: "The sales goal asked for: its number, its date, how it is measured, where sales stand today and the business goal it serves. Code works out every figure, and the worker words the goal around them." },
      from: { by: "code", from: [], says: "This process, 3.4.4." },
      basis: { by: "code", from: ["goal.id", "product.id", "opportunity.id"], says: "The goal, the products and the opportunities it was raised from." },
      status: { by: "code", from: [], says: "It starts as requested. Only a person approves, rejects or withdraws it." },
    }),
    writes(create(DecisionRecord, "id", { ids: ["sales-measures"] }), DecisionRecord, {
      question: { by: "code", from: [], says: "Always the same question, so the business has one decision on its sales measures and not several." },
      status: { by: "code", from: [], says: "It starts open. Only a person settles it." },
      decides: { by: "code", from: [], says: "It settles which metrics are kept for sales." },
      candidates: { by: "worker", from: ["goal.id", "goal.due", "goal.measures[].target", "goal.owner", "opportunity.id", "opportunity.value.amount", "opportunity.pipeline_stage", "opportunity.owner"], says: "Two or more sets of measures to choose from. Each says how the measure is worked out, its unit, how often it is read, the reading at which the business acts and who answers for it. Code refuses a set with a measure the records cannot count." },
    }),
  ],
  closes: [
    "Each sales goal with its target number, its date and the business goal it serves",
    "How progress on each goal is measured, in what unit and how often",
  ],
  example: {
    business: [rec(Goal, goal), rec(Product, product), rec(Opportunity, won), rec(Opportunity, open)],
    leaves: [rec(Request, request), rec(DecisionRecord, decision)],
    missing: [
      { input: Goal, set: null, leaves: noGoal },
      { input: Opportunity, set: null, leaves: [
        rec(Request, asks("A sales goal that serves the goal test-first-year: win USD 12,000 by 2026-12-31 with the Test table, measured by the value of won opportunities. Nothing is won so far.", [goalRef, productRef])),
        rec(DecisionRecord, measures(HALF, "One measure is enough until the first opportunities come in.", [goalFile])),
      ] },
      { input: Product, set: null, leaves: [
        rec(Request, asks("A sales goal that serves the goal test-first-year: win USD 8,000 more by 2026-12-31, measured by the value of won opportunities, from USD 4,000 won so far. One open opportunity is worth USD 5,000.", [goalRef, ...oppRefs])),
        rec(DecisionRecord, decision),
      ] },
    ],
    notGoodEnough: [{ input: Opportunity, set: { value: undefined }, leaves: [
      rec(Request, asks("A sales goal that serves the goal test-first-year: win USD 12,000 by 2026-12-31 with the Test table, measured by the value of won opportunities. One opportunity is won and one is open, and the worth of neither is recorded.", [goalRef, productRef, ...oppRefs])),
      rec(DecisionRecord, measures(HALF, "One measure is enough while there are few opportunities. Each one needs its value recorded first.", [goalFile, ...oppFiles])),
    ] }],
    changed: [{ input: Goal, set: { measures: orders(14000) }, leaves: [
      rec(Request, asks("A sales goal that serves the goal test-first-year: win USD 10,000 more by 2026-12-31, measured by the value of won opportunities, from USD 4,000 won so far. One open opportunity for the Test table is worth USD 5,000.", [goalRef, productRef, ...oppRefs])),
      rec(DecisionRecord, measures("Act when it is under USD 7,000 at the end of September, which is half of the goal.", COUNTS, [goalFile, ...oppFiles])),
    ] }],
    takenBack: [{ input: Goal, set: { status: "dropped" }, leaves: noGoal }],
  },
};
