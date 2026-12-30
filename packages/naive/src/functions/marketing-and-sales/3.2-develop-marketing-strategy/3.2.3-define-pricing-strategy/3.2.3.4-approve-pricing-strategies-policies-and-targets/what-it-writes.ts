// What 3.2.3.4 "Approve pricing strategies/policies and targets" writes. A person is asked whether the rules and the
// prices may start.
//
// It opens no second question. It finishes the one decision `pricing-strategy`: 3.2.3.2 made it, put off, with the sets of
// rules, 3.2.3.3 added the targets, and this one adds `options` and `reasons` and moves `status` to open. The test record
// is the one 3.2.3.3 leaves.
import { modify } from "../../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";
import { PricingAnalysis } from "../../../../shared/owed.ts";
import { E3_2_3_4 } from "../../../handles.ts";
import { TEST_NOW, input, rec, writes, type Rec, type Specification } from "../../../what-an-activity-writes.ts";
import { writtenFor } from "../3.2.3.2-establish-guidelines-for-applying-pricing-and-discounting-of-products-services/what-it-writes.ts";
import { specification as targets } from "../3.2.3.3-establish-pricing-targets/what-it-writes.ts";

const line = (value: number): PriceList["lines"][number] => ({ id: "test-loaf", name: "Test bread", product: "test-bread", price: { value, currency: "USD" }, unit: "loaf" });
const today: PriceList = { id: "test-list", name: "Test list", status: "approved", currency: "USD", lines: [line(4)] };
const tested: ValidationPricing = { venture: "test-business", product: "test-bread", model: "one-time", buyer: "The owner of a test cafe", points: [{ name: "Loaf", amount: 5, cost: 3, currency: "USD" }], evidence: [] };
const promise: ValueProposition = { statement: "Fresh bread that a small test cafe can afford every day" };
const aim: Goal = { id: "test-margin", statement: "Earn enough on bread to pay a second test baker", kind: "function", status: "active" };

type Reason = { readonly claim: string; readonly kind: "for" | "against" | "context"; readonly citations: { readonly ref: string; readonly locator: string; readonly note?: string }[] };
const reason = (kind: Reason["kind"], claim: string, ref: string, locator: string): Reason => ({ claim, kind, citations: [{ ref, locator }] });
const target = (now = 4, to = 5): Reason => reason("context", `Test bread sells for ${now} USD a loaf today, and beyond a first order both sets of rules aim for ${to} USD`, "test-list", "lines");
const noList = reason("context", "No price list is in force, so there is no price of today to compare with", "pricing-strategy", "outcomes");
const covers = (to = 5): Reason => reason("for", `A loaf costs 3 USD to make, so ${to} USD covers it`, "validation-pricing", "points");
const atALoss = reason("against", "A loaf costs 6 USD to make, so 5 USD does not cover it", "validation-pricing", "points");
const noCost = reason("against", "No cost is on record, so nobody can tell whether the target prices cover it", "pricing-strategy", "outcomes");
const pulls = reason("against", `A dearer loaf pulls against the promise: "${promise.statement}"`, "value-proposition", "statement");
const FINEST = "The finest test bread in town, whatever it costs to bake", MANY = "Sell bread to twice as many test cafes";
const serves = reason("for", `A dearer loaf serves the goal: "${aim.statement}"`, "test-margin", "statement");
const STAY = "Leave prices as they are", WITHOUT = "Set no pricing strategy for now";
/** The decision as 3.2.3.3 left it, now finished, with whatever else has changed since. */
const left = (reasons: readonly Reason[], stay = STAY, since: Readonly<Record<string, unknown>> = {}, drawn = TEST_NOW): readonly Rec[] =>
  targets.example.leaves.map((r) => ({ ...r, value: { ...r.value, status: "open", options: [stay], reasons: reasons.map((x, n) => n ? x : { ...x, citations: [...x.citations, writtenFor(drawn)] }), ...since } }));
const all = [target(), covers(), pulls, serves];
/** 3.2.3.2 drew the rules up again and put the question off, and 3.2.3.3 gave them new targets. */
const AGAIN = "2026-03-09T09:00:00Z";
const dearer = { status: "deferred", candidates: targets.example.leaves.flatMap((r) => (r.value as DecisionRecord).candidates ?? []).map((c) => ({ ...c, created: AGAIN })), outcomes: targets.example.leaves.flatMap((r) => (r.value as DecisionRecord).outcomes ?? []).map((o) => ({ ...o, projected: o.projected.replaceAll("5 USD", "6 USD") })) };
const answered = { status: "decided", answer: "cover-the-cost" };

export const specification: Specification = {
  activity: E3_2_3_4,
  says: "Once the rules and the target prices are on the one decision about the pricing strategy, Naive adds leaving prices as they are as a choice, says what speaks for and against the change, and opens the decision for the founder, who answers it once.",
  inputs: [
    input(DecisionRecord, ["id", "status", "answer", "candidates", "outcomes", "reasons"], {
      missing: { answer: "wait", days: 14, says: "There is nothing to approve until 3.2.3.2 has drawn up rules, so it waits for them and says so after 14 days." },
      notGoodEnough: { answer: "wait", days: 14, when: "it holds no rules, or 3.2.3.3 has not added the targets for them yet", says: "Opening it half done would ask for a yes to prices nobody can see. One line that says a price cannot be named yet is enough, so no single product holds it up." },
      changed: { answer: "start-again", says: "New rules or targets need their case written again, and the decision is opened once more if 3.2.3.2 had put it off, which shows because its rules carry a later time than the one its first reason names. When the two times are the same a person put it off, and it stays as it is until they take it up. Once the founder has answered, nothing on it is changed." },
      takenBack: { answer: "stop", says: "A question a person withdrew is not opened again." },
    }),
    input(PriceList, ["lines", "status"], {
      missing: { answer: "go-on", says: "A new business has no price list yet, so the other choice is to set no strategy for now." },
      notGoodEnough: { answer: "go-on", when: "the list is only a draft", says: "A draft is not what buyers pay now, so it is treated as missing." },
      changed: { answer: "start-again", says: "What buyers pay today is set beside the targets, so an unanswered decision gets the new price. One the founder has answered stays." },
      takenBack: { answer: "go-on", says: "It is treated as missing." },
    }),
    input(ValidationPricing, ["points"], {
      missing: { answer: "go-on", says: "The founder may still choose, and is told that nobody can check the targets against a cost." },
      notGoodEnough: { answer: "go-on", when: "no price point has a cost", says: "It is treated as missing." },
      changed: { answer: "start-again", says: "A new cost can turn a sound target into a loss, so an unanswered decision says so at once. One the founder has answered stays." },
      takenBack: { answer: "go-on", says: "It is treated as missing." },
    }),
    input(ValueProposition, ["statement"], {
      missing: { answer: "go-on", says: "The prices can be approved without it. The reasons then do not say how they fit the promise." },
      notGoodEnough: { answer: "go-on", when: "it says nothing that bears on price", says: "No reason is drawn from it." },
      changed: { answer: "start-again", says: "The reasons of an unanswered decision are written again. One the founder has answered stays." },
      takenBack: { answer: "go-on", says: "It is treated as missing." },
    }),
    input(Goal, ["statement", "status"], {
      missing: { answer: "go-on", says: "The prices can be approved without it. The reasons then do not say which goal they serve." },
      notGoodEnough: { answer: "go-on", when: "the goal has nothing to do with what the business earns or whom it reaches", says: "No reason is drawn from it." },
      changed: { answer: "start-again", says: "The reasons of an unanswered decision are written again. One the founder has answered stays." },
      takenBack: { answer: "go-on", says: "A dropped goal is no reason for a price, so it is left out." },
    }),
  ],
  notYet: [{ input: PricingAnalysis, meanwhile: "It reads the targets, the prices of today and the costs itself, which is what the analysis is worked out from." }],
  writes: [writes(modify(DecisionRecord, ["options", "reasons", "status"], { ids: ["pricing-strategy"] }), DecisionRecord, {
    status: { by: "code", from: [], says: "Open, once every set of rules has its targets, in the same write as the reasons. 3.2.3.2 made it deferred, and from here on this activity owns it. One a person put off is not opened. Only the founder answers, for the rules and the targets together, and may add a condition." },
    options: { by: "code", from: ["price-list.status"], says: "The choice beside the sets of rules: leave prices as they are, or set no strategy for now when no price list is in force. So there are always two choices or more." },
    reasons: { by: "worker", from: ["decision-record.outcomes[].projected", "decision-record.candidates[].created", "price-list.lines[].price.value", "validation-pricing.points[].cost", "value-proposition.statement", "goal.statement"], says: "How the targets stand beside today's prices and what a unit costs, and where they fit the promise and the goals or pull against them, each naming its record. The first one also names the time the rules it was written for were drawn up, which code checks. A promise or a goal is quoted, so that code can see when a reason is out of date. Code refuses a price or a cost that no record holds." },
  })],
  closes: [
    "What the approver is asked to approve",
    "Whether the way the prices were set is sound, and fits the goals and the value proposition",
    "The options weighed, leaving prices as they are included",
  ],
  example: {
    business: [...targets.example.leaves, rec(PriceList, today), rec(ValidationPricing, tested), rec(ValueProposition, promise), rec(Goal, aim)],
    leaves: left(all),
    missing: [
      { input: DecisionRecord, set: null },
      { input: PriceList, set: null, leaves: left([noList, covers(), pulls, serves], WITHOUT) },
      { input: ValidationPricing, set: null, leaves: left([target(), noCost, pulls, serves]) },
      { input: ValueProposition, set: null, leaves: left([target(), covers(), serves]) },
      { input: Goal, set: null, leaves: left([target(), covers(), pulls]) },
    ],
    notGoodEnough: [
      { input: DecisionRecord, set: { outcomes: undefined } },
      // A target shared by all the sets does not make up for one that is missing under a set.
      { input: DecisionRecord, set: { outcomes: targets.example.leaves.flatMap((r) => (r.value as DecisionRecord).outcomes ?? []).filter((o) => o.id !== "win-first-orders-test-bread") } },
      { input: PriceList, set: { status: "draft" }, leaves: left([noList, covers(), pulls, serves], WITHOUT) },
      { input: ValidationPricing, set: { points: [{ name: "Loaf", amount: 5, currency: "USD" }] }, leaves: left([target(), noCost, pulls, serves]) },
      { input: ValueProposition, set: { statement: "Fresh bread every morning" }, leaves: left([target(), covers(), serves]) },
      { input: Goal, set: { statement: "Open the test shop on Sundays" }, leaves: left([target(), covers(), pulls]) },
    ],
    changed: [
      { input: DecisionRecord, set: dearer, leaves: left([target(4, 6), covers(6), pulls, serves], STAY, { ...dearer, status: "open" }, AGAIN) },
      { input: DecisionRecord, set: { status: "deferred" }, leaves: left(all, STAY, { status: "deferred" }) },
      { input: DecisionRecord, set: { ...dearer, ...answered }, leaves: left(all, STAY, { ...dearer, ...answered }) },
      { input: PriceList, set: { lines: [line(3)] }, leaves: left([target(3), covers(), pulls, serves]) },
      { input: ValidationPricing, set: { points: [{ name: "Loaf", amount: 5, cost: 6, currency: "USD" }] }, leaves: left([target(), atALoss, pulls, serves]) },
      { input: ValueProposition, set: { statement: FINEST }, leaves: left([target(), covers(), reason("for", `A dearer loaf fits the promise: "${FINEST}"`, "value-proposition", "statement"), serves]) },
      { input: Goal, set: { statement: MANY }, leaves: left([target(), covers(), pulls, reason("against", `A dearer loaf makes this goal harder: "${MANY}"`, "test-margin", "statement")]) },
    ],
    takenBack: [
      { input: DecisionRecord, set: { status: "withdrawn" } },
      { input: PriceList, set: { status: "retired" }, leaves: left([noList, covers(), pulls, serves], WITHOUT) },
      { input: ValidationPricing, set: null, leaves: left([target(), noCost, pulls, serves]) },
      { input: ValueProposition, set: null, leaves: left([target(), covers(), serves]) },
      { input: Goal, set: { status: "dropped" }, leaves: left([target(), covers(), pulls]) },
    ],
  },
};
