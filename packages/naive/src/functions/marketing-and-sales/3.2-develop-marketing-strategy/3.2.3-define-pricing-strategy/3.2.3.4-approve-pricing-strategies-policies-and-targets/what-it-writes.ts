// What 3.2.3.4 "Approve pricing strategies/policies and targets" is to write. It is specified and not built: the element
// names a pricing decision that has no module, so today nobody is asked whether the rules and the prices may start.
import { create } from "../../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";
import { PricingAnalysis } from "../../../../shared/owed.ts";
import { E3_2_3_4 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const rules: DecisionRecord = { id: "pricing-rules", question: "Which rules must every price and every discount follow?", status: "decided", answer: "Every price covers its full cost", decided_by: "Test founder", decided_at: "2026-05-10T09:00:00Z" };
const target: DecisionRecord = { id: "price-target-test-bread", question: "What price should Test bread aim for?", status: "decided", answer: "6 USD a loaf", decided_by: "Test founder", decided_at: "2026-05-11T09:00:00Z" };
const now: PriceList = { id: "test-list", name: "Test list", status: "approved", currency: "USD", lines: [{ id: "test-loaf", name: "Test bread", product: "test-bread", price: { value: 5, currency: "USD" } }] };
const promise: ValueProposition = { statement: "Fresh bread that a small test cafe can afford every day" };
const aim: Goal = { id: "test-margin", statement: "Earn enough on bread to pay a second test baker", kind: "function", status: "active" };
const by = { kind: "agent" as const, id: "marketing-and-sales" };
const start = { id: "start-the-new-prices", label: "Put the chosen rules and target prices in force", why: "They were chosen under one set of rules, and the loaf at 6 USD keeps to them", proposed_by: by, evidence: ["pricing-rules", "price-target-test-bread"] };
const leave = { id: "leave-prices-as-they-are", label: "Leave prices as they are, with the loaf at 5 USD", why: "Buyers know this price, and nothing has to be explained to them", proposed_by: by, evidence: ["test-list"] };
const noList = { ...leave, label: "Wait, and sell with no price list for now", why: "Each sale can still be priced by itself", evidence: ["price-target-test-bread"] };
const fits = { claim: "A higher price pulls against the promise that a small cafe can afford it every day", kind: "against" as const, citations: [{ ref: "value-proposition", locator: "statement" }] };
const serves = { claim: "A higher price serves the goal of paying a second test baker", kind: "for" as const, citations: [{ ref: "test-margin", locator: "statement" }] };
const paper: DecisionRecord = { id: "pricing-approval", question: "Do the chosen pricing rules and target prices fit together, and may they start?", decides: { record: "price-list" }, status: "open", candidates: [start, leave], reasons: [fits, serves] };

export const specification: Specification = {
  activity: E3_2_3_4,
  says: "Once the pricing rules and the target prices are chosen, Naive opens one decision that asks whether they fit together and may start, with leaving prices as they are among the choices, and the founder answers it.",
  inputs: [
    input(DecisionRecord, ["id", "question", "status", "answer"], {
      missing: { answer: "wait", days: 14, says: "There is nothing to approve until rules or a target price are chosen, so it waits for the first and says so after 14 days." },
      notGoodEnough: { answer: "wait", days: 14, when: "the rules or a target price are still an open question", says: "Approving a set with a gap in it would settle something nobody chose, so it waits for the answer and reminds the person after 14 days." },
      changed: { answer: "start-again", says: "When a rule or a target is chosen anew, an open approval is drawn up again. One the founder has given stands for what it named, and a new question waits beside it." },
      takenBack: { answer: "stop", says: "A withdrawn choice is not put up for approval." },
    }),
    input(PriceList, ["lines", "status"], {
      missing: { answer: "go-on", says: "A new business has no price list yet, so the other choice is to sell without one for now." },
      notGoodEnough: { answer: "go-on", when: "the list is only a draft", says: "A draft is not what buyers pay now, so it is treated as missing." },
      changed: { answer: "start-again", says: "The prices of today are one of the choices, so an open question is drawn up again. An approval the founder has given stands." },
      takenBack: { answer: "go-on", says: "It is treated as missing." },
    }),
    input(ValueProposition, ["statement"], {
      missing: { answer: "go-on", says: "The prices can be approved without it. The reasons then do not say how they fit the promise." },
      notGoodEnough: { answer: "go-on", when: "it says nothing that bears on price", says: "No reason is drawn from it." },
      changed: { answer: "start-again", says: "The reasons of an open question are written again. An approval the founder has given stands." },
      takenBack: { answer: "go-on", says: "It is treated as missing." },
    }),
    input(Goal, ["statement", "status"], {
      missing: { answer: "go-on", says: "The prices can be approved without it. The reasons then do not say which goal they serve." },
      notGoodEnough: { answer: "go-on", when: "the goal has nothing to do with what the business earns or whom it reaches", says: "No reason is drawn from it." },
      changed: { answer: "start-again", says: "The reasons of an open question are written again. An approval the founder has given stands." },
      takenBack: { answer: "go-on", says: "A dropped goal is no reason for a price, so it is left out." },
    }),
  ],
  notYet: [{ input: PricingAnalysis, meanwhile: "It reads the choices already made, each of which names the prices and costs it rests on." }],
  writes: [writes(create(DecisionRecord, "id", { ids: ["pricing-approval"] }), DecisionRecord, {
    question: { by: "code", from: [], says: "Always the same question. It is about the rules and the targets as one set, and asks none of them again." },
    decides: { by: "code", from: [], says: "The price list, which holds the prices once they start." },
    status: { by: "code", from: [], says: "Open. Only the founder answers it, and may add a condition or a first day." },
    candidates: { by: "worker", from: ["decision-record.answer", "price-list.lines[].price.value"], says: "Starting the new prices, leaving them as they are, and a step between the two when there is one, each with why. Code checks that every price named is one that was chosen or is in force." },
    reasons: { by: "worker", from: ["value-proposition.statement", "goal.statement"], says: "Where the set fits the promise and the goals and where it pulls against them, each naming its record." },
  })],
  closes: [
    "What the approver is asked to approve",
    "Whether the way the prices were set is sound, and fits the goals and the value proposition",
    "The options weighed, leaving prices as they are included",
  ],
  example: {
    business: [rec(DecisionRecord, rules), rec(DecisionRecord, target), rec(PriceList, now), rec(ValueProposition, promise), rec(Goal, aim)],
    leaves: [rec(DecisionRecord, paper)],
    missing: [
      { input: DecisionRecord, set: null },
      { input: PriceList, set: null, leaves: [rec(DecisionRecord, { ...paper, candidates: [start, noList] })] },
      { input: ValueProposition, set: null, leaves: [rec(DecisionRecord, { ...paper, reasons: [serves] })] },
      { input: Goal, set: null, leaves: [rec(DecisionRecord, { ...paper, reasons: [fits] })] },
    ],
    notGoodEnough: [{ input: DecisionRecord, set: { status: "open", answer: undefined, decided_by: undefined, decided_at: undefined } }],
    changed: [{ input: PriceList, set: { lines: [{ id: "test-loaf", name: "Test bread", product: "test-bread", price: { value: 4, currency: "USD" } }] }, leaves: [rec(DecisionRecord, { ...paper, candidates: [start, { ...leave, label: "Leave prices as they are, with the loaf at 4 USD" }] })] }],
    takenBack: [
      { input: DecisionRecord, set: { status: "withdrawn" } },
      { input: Goal, set: { status: "dropped" }, leaves: [rec(DecisionRecord, { ...paper, reasons: [fits] })] },
    ],
  },
};
