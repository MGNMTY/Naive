// What 3.3.2.4 "Determine projected ROI for marketing investment" is to write. It is specified and not built: the element
// still names only the return, which is worked out, so nobody is ever asked whether the money should be spent.
import { create } from "../../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { MarketingPlan } from "../../../../../records/types/marketing-plan.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { MarketingCosts } from "../../../../shared/owed.ts";
import { E3_3_2_4 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const plan: MarketingPlan = { id: "test-spring", period: "2026-Q2", status: "in-review", objectives: [{ id: "o1", statement: "Win the first ten test customers", measure: "test customers with a first order", target: 10, by: "2026-06-30" }], budget_request: { value: 600, currency: "USD" } };
// A money summary counts in cents. A reason names whole money, as a person reads it.
const money: MoneySummary = { source: "records", as_of: "2026-02-20", cash: { amount: 900000, currency: "USD" }, runway_months: 9 };
const why = { claim: "The money is asked for to win the first ten test customers.", kind: "for" as const, citations: [{ ref: "marketing-plan/test-spring", locator: "objectives" }] };
const cash = { claim: "The money comes out of the 9000 USD the test business holds, which lasts past the day the objective is due.", kind: "against" as const, citations: [{ ref: "money-summary", locator: "runway_months" }] };
const unseen = { claim: "No money summary is on record, so what the business can afford was not looked at.", kind: "context" as const };
const spend: DecisionRecord = {
  id: "marketing-spend-test-spring", question: "Should the business spend the 600 USD the marketing plan test-spring asks for, spend less, or put the money elsewhere?", class: "spend-money", status: "open",
  options: ["Spend what the plan asks for", "Spend less", "Put the money elsewhere"], reasons: [why, cash],
  outcomes: [{ id: "o1", projected: "Win the first ten test customers", measure: "test customers with a first order", by: "2026-06-30" }],
};
const dearer = { value: 900, currency: "USD" };
const sooner: MarketingPlan["objectives"] = [{ id: "o1", statement: "Win the first five test customers", measure: "test customers with a first order", target: 5, by: "2026-05-31" }];
const decided = { status: "decided" as const, answer: "Spend what the plan asks for", decided_by: "Test Founder", decided_at: "2026-03-03T09:00:00Z" };

export const specification: Specification = {
  activity: E3_3_2_4,
  says: "Working out what marketing should return puts one question to a person, whether to spend the money, spend less or put it elsewhere, and keeps it as a decision; the return itself is worked out each time it is read and stored nowhere.",
  inputs: [
    input(MarketingPlan, ["id", "status", "objectives", "budget_request"], {
      missing: { answer: "wait", days: 14, says: "With no plan there is no spending to judge, so it waits for one and asks for it after 14 days." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "the plan does not say how much money it asks for", says: "Nobody can say yes to a sum that is not named, so whoever writes the plan is asked for it." },
      changed: { answer: "start-again", says: "While the question is open it is brought up to date with the plan. Once a person has answered it, the answer stays and a new wording waits beside it." },
      takenBack: { answer: "stop", says: "A retired plan asks for no money, so there is nothing to decide." },
    }),
    input(MoneySummary, ["cash", "runway_months", "as_of"], {
      missing: { answer: "go-on", says: "The question and its options are the same without it. A reason says that what the business can afford was not looked at, so the person knows." },
      notGoodEnough: { answer: "go-on", when: "the summary is more than a month old", says: "The question still stands, and the reason about cash names the day the summary was made and claims nothing about today." },
      changed: { answer: "start-again", says: "A change in cash can turn the reason against spending, so the reasons are looked at again while the question is open." },
      takenBack: { answer: "go-on", says: "A summary that was found wrong and removed is treated as none: the question is put, and a reason says that cash was not looked at." },
    }),
  ],
  notYet: [{ input: MarketingCosts, meanwhile: "The cost is the sum the marketing plan asks for, until marketing costs can be worked out from the channels and campaigns." }],
  writes: [writes(create(DecisionRecord, "id", { ids: ["marketing-spend"] }), DecisionRecord, {
    id: { by: "code", from: ["marketing-plan.id"], says: "One for each plan. The next period has a plan of its own, so its question has an id of its own." },
    question: { by: "code", from: ["marketing-plan.id", "marketing-plan.budget_request.value", "marketing-plan.budget_request.currency"], says: "Fixed words that name the plan and the sum it asks for, so a yes is always a yes to that sum." },
    class: { by: "code", from: [], says: "Always spend-money, the class the view holds this work to, so it reaches a person who may spend." },
    status: { by: "code", from: [], says: "It opens as open. Only a person settles it." },
    options: { by: "code", from: [], says: "The same three every time: spend it, spend less, or put it elsewhere." },
    reasons: { by: "worker", from: ["marketing-plan.objectives[].statement", "money-summary.cash", "money-summary.runway_months", "money-summary.as_of"], says: "What speaks for and against, each naming the record it rests on. A sum of cash is shown in whole money, though the summary counts in cents. The return is pointed to and never typed in." },
    outcomes: { by: "code", from: ["marketing-plan.objectives[].id", "marketing-plan.objectives[].statement", "marketing-plan.objectives[].measure", "marketing-plan.objectives[].by"], says: "What the money is meant to achieve, copied from the plan's objectives, so the forecast can be checked later." },
  }, { fields: ["question", "reasons", "outcomes"], until: "a person has answered the question", after: { field: "proposed", says: "The answer stands for the sum it was given for. When the plan then asks for another sum, a new answer waits for a person to approve, and it goes no further than what was agreed." } })],
  closes: ["Whether to spend, spend less or put the money elsewhere"],
  example: {
    business: [rec(MarketingPlan, plan), rec(MoneySummary, money)],
    leaves: [rec(DecisionRecord, spend)],
    missing: [
      { input: MarketingPlan, set: null },
      { input: MoneySummary, set: null, leaves: [rec(DecisionRecord, { ...spend, reasons: [why, unseen] })] },
    ],
    notGoodEnough: [
      { input: MarketingPlan, set: { budget_request: undefined } },
      { input: MoneySummary, set: { as_of: "2026-01-15" }, leaves: [rec(DecisionRecord, { ...spend, reasons: [why, { claim: "The last money summary is from 2026-01-15, so what the business can afford today is not known.", kind: "context", citations: [{ ref: "money-summary", locator: "as_of" }] }] })] },
    ],
    changed: [
      { input: MarketingPlan, set: { objectives: sooner }, leaves: [rec(DecisionRecord, { ...spend, reasons: [{ ...why, claim: "The money is asked for to win the first five test customers." }, cash], outcomes: [{ id: "o1", projected: "Win the first five test customers", measure: "test customers with a first order", by: "2026-05-31" }] })] },
      { input: MarketingPlan, set: { budget_request: dearer }, leaves: [rec(DecisionRecord, { ...spend, question: "Should the business spend the 900 USD the marketing plan test-spring asks for, spend less, or put the money elsewhere?" })] },
      { input: MoneySummary, set: { cash: { amount: 200000, currency: "USD" }, runway_months: 2 }, leaves: [rec(DecisionRecord, { ...spend, reasons: [why, { ...cash, claim: "The 2000 USD the test business holds runs out before the day the objective is due." }] })] },
    ],
    takenBack: [
      { input: MarketingPlan, set: { status: "retired" } },
      { input: MoneySummary, set: null, leaves: [rec(DecisionRecord, { ...spend, reasons: [why, unseen] })] },
    ],
    answered: [{ record: DecisionRecord, set: decided, then: { input: MarketingPlan, set: { budget_request: dearer }, now: "2026-03-09T09:00:00Z", leaves: [
      rec(DecisionRecord, { ...spend, ...decided, proposed: { answer: "Keep to the 600 USD that was agreed", options: ["Keep to the 600 USD that was agreed", "Spend the 900 USD the plan now asks for"], drafted_by: { kind: "agent", id: "marketing-and-sales-agent" } } }),
    ] } }],
  },
};
