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
const worth = (amount: number): Opportunity["value"] => ({ amount, currency: "USD", cadence: "one-time" });
const won: Opportunity = { id: "test-cafe", title: "Tables for the test cafe", pipeline_stage: "won", source: "inbound", created: "2026-04-02T09:00:00Z", value: worth(4000) };
const open: Opportunity = { id: "test-shop", title: "Tables for the test shop", pipeline_stage: "proposal", source: "referral", created: "2026-05-20T09:00:00Z", value: worth(5000) };
const unpriced: Opportunity = { id: "test-bakery", title: "Tables for the test bakery", pipeline_stage: "lead", source: "inbound", created: "2026-05-28T09:00:00Z" };

const GOAL = "goal/test-first-year", PRODUCT = "product/test-table", SALES = ["opportunity/test-cafe", "opportunity/test-shop", "opportunity/test-bakery"];
const asks = (about: string, basis: string[]): Request => ({ id: "wants-goal-sales-2026", wants: "goal", about, from: "3.4.4", basis, raised: "2026-06-01", status: "requested" });
const needs = (target: string, by = " by selling Test table"): string => `A sales goal: win what the goal test-first-year still needs to reach its target of USD ${target} by 2026-12-31, measured by the value of won opportunities,${by || " whatever is sold"}.`;
const SHORT = "What is won and what is open on the opportunities named beside it do not reach that together, so new ones have to be found. The opportunity test-bakery has no value recorded and is not counted.";
const NONE = "No opportunity is won or open on record, so all of it has to be found.";
const asked = asks(`${needs("12,000")} ${SHORT}`, [GOAL, PRODUCT, ...SALES]);
const noProduct = asks(`${needs("12,000", "")} ${SHORT}`, [GOAL, ...SALES]), nothingSold = asks(`${needs("12,000")} ${NONE}`, [GOAL, PRODUCT]);

const agent = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const VALUE = "Value won: the value of every won opportunity, added up each month in the currency it was sold in.";
const SHARE = "Share won: won opportunities out of all that closed, counted each quarter, in percent. The business acts when it is lower than in the quarter before.";
const half = (owner: string): string => `${VALUE} The business acts when less than half of the target of the goal test-first-year is won three months before its date. ${owner} answers for it.`;
/** The open decision, with the first measure in full and the files the choices rest on. */
const measures = (value: string, evidence: string[]): DecisionRecord => ({
  id: "sales-measures", question: "Which measures show how sales are doing, and at what reading does the business act?", status: "open", decides: { record: "metric" },
  candidates: [
    { id: "value-won", label: value, why: "It needs only a value on each opportunity, and one figure is quick to read.", proposed_by: agent, evidence },
    { id: "value-and-share-won", label: `${value} ${SHARE}`, why: "The second measure tells too few buyers apart from an offer that buyers turn down.", proposed_by: agent, evidence },
  ],
  provenance: { drafted_by: agent },
});
const FILE = ["strategy/goals/test-first-year.json"], QUARTER = `${VALUE} The business acts when a quarter passes with nothing won.`;
const decision = measures(half("test-founder"), FILE);
const noGoal = [
  rec(Request, asks("A goal for selling Test table, with a number and a date. No business goal on record says what sales have to bring, so no number is proposed here.", [PRODUCT, ...SALES])),
  rec(DecisionRecord, measures(`${QUARTER} Who answers for it is still to be named.`, [])),
];

export const specification: Specification = {
  activity: E3_4_4,
  says: "Establishing sales goals and measures asks Strategy, in a request, for a sales goal that brings what the business goal still needs, and says whether the sales in hand would reach it; it also opens one decision on how sales are measured. A person settles the decision, and Strategy keeps the goals.",
  inputs: [
    input(Goal, ["id", "status", "due", "measures", "owner"], {
      missing: { answer: "go-on", says: "Sales then have nothing to aim at, and Strategy is who can say it, so the request asks for a goal and proposes no number. The measures can be chosen all the same." },
      notGoodEnough: { answer: "go-on", when: "the goal has no measure with a target in money, or no date", says: "Nothing says what sales have to bring, so the request asks for the number and the date and proposes neither." },
      changed: { answer: "start-again", says: "A new target, date or owner changes what is asked for or who answers for a measure. A request nobody has answered and a decision still open are brought up to date. One a person has settled stays, and the new wording waits beside it." },
      takenBack: { answer: "go-on", says: "A dropped goal is not served any more, so the request asks for one as if there were none." },
    }),
    input(Opportunity, ["id", "pipeline_stage", "value"], {
      missing: { answer: "go-on", says: "A business sets its first sales goal before its first opportunity, so the request says that all of it has to be found." },
      notGoodEnough: { answer: "go-on", when: "the opportunity has no value", says: "It is named and not counted, and the request says that its worth is not recorded. The others still count." },
      changed: { answer: "start-again", says: "The request changes only when what is won and open comes to reach the target, or no longer does, or when an opportunity comes or goes. One a person has answered stays, and a new one waits beside it." },
      takenBack: { answer: "go-on", says: "A lost opportunity brings nothing, so it is left out of the request." },
    }),
    input(Product, ["id", "name", "status"], {
      missing: { answer: "go-on", says: "The goal is for sales as a whole, and a business may sell a service, so the request names no product." },
      notGoodEnough: { answer: "go-on", when: "the product is still an idea", says: "It cannot be sold yet, so the request does not name it." },
      changed: { answer: "start-again", says: "A new name is put in a request nobody has answered. One a person has answered stays as they read it, and a name alone raises no new one." },
      takenBack: { answer: "go-on", says: "A retired product is not sold any more, so the request does not name it." },
    }),
  ],
  notYet: [{ input: SalesForecast, meanwhile: "Whether the sales in hand would reach the target is worked out from the value of the won and the open opportunities, each open one counted in full." }],
  writes: [
    writes(create(Request, "id", { ids: ["wants-goal-sales-"] }), Request, {
      id: { by: "code", from: [], says: "It starts with wants-goal-sales, then the year in which it is raised, so there is one for each year." },
      wants: { by: "code", from: [], says: "Always a goal, which Strategy owns." },
      about: { by: "worker", from: ["goal.id", "goal.due", "goal.measures[].target", "goal.measures[].unit", "opportunity.id", "opportunity.pipeline_stage", "opportunity.value.amount", "product.name"], says: "The business goal to serve, its target and its date, and whether what is won and open would reach it. Code works that out and the worker words it. The size of the gap is not written, because it moves with every sale and is read from the opportunities named beside it." },
      from: { by: "code", from: [], says: "This process, 3.4.4." },
      basis: { by: "code", from: ["goal.id", "product.id", "opportunity.id", "opportunity.pipeline_stage"], says: "The goal, the products that can be sold and each opportunity that is not lost." },
      raised: { by: "code", from: [], says: "The day it is first raised." },
      status: { by: "code", from: [], says: "It starts as requested. Only a person approves, rejects or withdraws it." },
    }, { fields: ["about", "basis"], until: "a person has answered the request", after: { beside: "The same id with the day the new one is raised at the end. Only a new target, a new date or a gap that opens or closes raises one." } }),
    writes(create(DecisionRecord, "id", { ids: ["sales-measures"] }), DecisionRecord, {
      id: { by: "code", from: [], says: "Always sales-measures, so the business has one decision on its sales measures and not several." },
      question: { by: "code", from: [], says: "Always the same question." },
      status: { by: "code", from: [], says: "It starts open. Only a person settles it." },
      decides: { by: "code", from: [], says: "It settles which metrics are kept for sales." },
      candidates: { by: "worker", from: ["goal.id", "goal.owner"], says: "Two or more sets of measures to choose from. Each says how the measure is worked out, its unit, how often it is read, the reading at which the business acts and who answers for it, which is whoever owns the goal. The reading is set against the goal's own target, so no figure is copied." },
      provenance: { by: "code", from: [], says: "Says that an agent drafted the wording." },
    }, { fields: ["candidates"], until: "a person has decided", after: { field: "proposed", says: "The measure chosen stays in use, and the same choice in its new wording waits for a person." } }),
  ],
  closes: [
    "Each sales goal with its target number, its date and the business goal it serves",
    "How progress on each goal is measured, in what unit and how often",
  ],
  example: {
    now: "2026-06-01T09:00:00Z",
    business: [rec(Goal, goal), rec(Product, product), rec(Opportunity, won), rec(Opportunity, open), rec(Opportunity, unpriced)],
    leaves: [rec(Request, asked), rec(DecisionRecord, decision)],
    missing: [
      { input: Goal, set: null, leaves: noGoal },
      { input: Opportunity, set: null, leaves: [rec(Request, nothingSold), rec(DecisionRecord, decision)] },
      { input: Product, set: null, leaves: [rec(Request, noProduct), rec(DecisionRecord, decision)] },
    ],
    notGoodEnough: [
      { input: Goal, set: { measures: undefined }, leaves: [
        rec(Request, asks("A number and a date for selling Test table. The goal test-first-year has no target in money, so nothing says what sales have to bring, and no number is proposed here.", [GOAL, PRODUCT, ...SALES])),
        rec(DecisionRecord, measures(`${QUARTER} test-founder answers for it.`, FILE)),
      ] },
      { input: Opportunity, set: { value: undefined }, leaves: [rec(Request, asks(`${needs("12,000")} No opportunity named beside it has a value recorded, so nothing says how much of it they would bring.`, [GOAL, PRODUCT, ...SALES])), rec(DecisionRecord, decision)] },
      { input: Product, set: { status: "idea" }, leaves: [rec(Request, noProduct), rec(DecisionRecord, decision)] },
    ],
    changed: [
      { input: Goal, set: { measures: orders(14000), owner: "test-seller" }, leaves: [rec(Request, asks(`${needs("14,000")} ${SHORT}`, [GOAL, PRODUCT, ...SALES])), rec(DecisionRecord, measures(half("test-seller"), FILE))] },
      { input: Opportunity, set: { value: worth(9000) }, leaves: [rec(Request, asks(`${needs("12,000")} What is won and what is open on the opportunities named beside it would reach that together, if every open one is won.`, [GOAL, PRODUCT, ...SALES])), rec(DecisionRecord, decision)] },
      { input: Product, set: { name: "Test bench" }, leaves: [rec(Request, asks(`${needs("12,000", " by selling Test bench")} ${SHORT}`, [GOAL, PRODUCT, ...SALES])), rec(DecisionRecord, decision)] },
    ],
    takenBack: [
      { input: Goal, set: { status: "dropped" }, leaves: noGoal },
      { input: Opportunity, set: { pipeline_stage: "lost" }, leaves: [rec(Request, nothingSold), rec(DecisionRecord, decision)] },
      { input: Product, set: { status: "retired" }, leaves: [rec(Request, noProduct), rec(DecisionRecord, decision)] },
    ],
    answered: [
      { record: Request, set: { status: "approved" }, then: { input: Goal, set: { measures: orders(14000) }, leaves: [rec(Request, { ...asks(`${needs("14,000")} ${SHORT}`, [GOAL, PRODUCT, ...SALES]), id: "wants-goal-sales-2026-2026-06-01" })] } },
      { record: DecisionRecord, set: { status: "decided", answer: half("test-founder") }, then: { input: Goal, set: { owner: "test-seller" }, leaves: [rec(DecisionRecord, { ...decision, status: "decided", answer: half("test-founder"), proposed: { answer: half("test-seller"), drafted_by: agent } })] } },
    ],
  },
};
