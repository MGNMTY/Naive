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
const money: MoneySummary = { source: "records", as_of: "2026-03-20", cash: { amount: 9000, currency: "USD" }, runway_months: 9 };
const why = { claim: "The money is asked for to win the first ten test customers.", kind: "for" as const, citations: [{ ref: "marketing-plan/test-spring", locator: "objectives" }] };
const cash = { claim: "The money comes out of the cash the test business lives on.", kind: "against" as const, citations: [{ ref: "money-summary", locator: "runway_months" }] };
const spend: DecisionRecord = {
  id: "marketing-spend-test-spring", question: "Should the business spend what the marketing plan test-spring asks for, spend less, or put the money elsewhere?", class: "spend-money", status: "open",
  options: ["Spend what the plan asks for", "Spend less", "Put the money elsewhere"], reasons: [why, cash],
  outcomes: [{ id: "o1", projected: "Win the first ten test customers", measure: "test customers with a first order", by: "2026-06-30" }],
};
const sooner = { ...plan, objectives: [{ id: "o1", statement: "Win the first five test customers", measure: "test customers with a first order", target: 5, by: "2026-05-31" }] };
const again: DecisionRecord = { ...spend, reasons: [{ ...why, claim: "The money is asked for to win the first five test customers." }, cash], outcomes: [{ id: "o1", projected: "Win the first five test customers", measure: "test customers with a first order", by: "2026-05-31" }] };

export const specification: Specification = {
  activity: E3_3_2_4,
  says: "Working out what marketing should return puts one question to a person, whether to spend the money, spend less or put it elsewhere, and keeps it as a decision; the return itself is worked out each time it is read and stored nowhere.",
  inputs: [
    input(MarketingPlan, ["id", "status", "objectives", "budget_request"], {
      missing: { answer: "wait", days: 14, says: "With no plan there is no spending to judge, so it waits for one and asks for it after 14 days." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "the plan does not say how much money it asks for", says: "Nobody can say yes to a sum that is not named, so whoever writes the plan is asked for it." },
      changed: { answer: "start-again", says: "While the question is open it is brought up to date with the plan. Once a person has answered it, the answer stays and a new question waits beside it." },
      takenBack: { answer: "stop", says: "A retired plan asks for no money, so there is nothing to decide." },
    }),
    input(MoneySummary, ["cash", "runway_months", "as_of"], {
      missing: { answer: "go-on", says: "The question and its options are the same without it. The reason about cash is left out, so the person sees that it was not looked at." },
      notGoodEnough: { answer: "go-on", when: "the summary is more than a month old", says: "The question still stands, and the reason about cash names the day the summary was made." },
      changed: { answer: "start-again", says: "A change in cash can turn the reason against spending, so the reasons are looked at again while the question is open." },
      takenBack: { answer: "go-on", says: "The question is put without a reason about cash, as when there is no summary." },
    }),
  ],
  notYet: [{ input: MarketingCosts, meanwhile: "The cost is the sum the marketing plan asks for, until marketing costs can be worked out from the channels and campaigns." }],
  writes: [writes(create(DecisionRecord, "id", { ids: ["marketing-spend"] }), DecisionRecord, {
    question: { by: "code", from: ["marketing-plan.id"], says: "One question for each plan that asks for money, in fixed words that name the plan." },
    class: { by: "code", from: [], says: "Always spend-money, the class the view holds this work to, so it reaches a person who may spend." },
    status: { by: "code", from: [], says: "It opens as open. Only a person settles it." },
    options: { by: "code", from: [], says: "The same three every time: spend it, spend less, or put it elsewhere." },
    reasons: { by: "worker", from: ["marketing-plan.objectives[].statement", "money-summary.cash", "money-summary.runway_months"], says: "What speaks for and against, each naming the record it rests on. The return is pointed to and never typed in." },
    outcomes: { by: "code", from: ["marketing-plan.objectives[].id", "marketing-plan.objectives[].statement", "marketing-plan.objectives[].measure", "marketing-plan.objectives[].by"], says: "What the money is meant to achieve, copied from the plan's objectives, so the forecast can be checked later." },
  })],
  closes: ["Whether to spend, spend less or put the money elsewhere"],
  example: {
    business: [rec(MarketingPlan, plan), rec(MoneySummary, money)],
    leaves: [rec(DecisionRecord, spend)],
    missing: [
      { input: MarketingPlan, set: null },
      { input: MoneySummary, set: null, leaves: [rec(DecisionRecord, { ...spend, reasons: [why] })] },
    ],
    notGoodEnough: [{ input: MarketingPlan, set: { budget_request: undefined } }],
    changed: [{ input: MarketingPlan, set: { objectives: sooner.objectives }, leaves: [rec(DecisionRecord, again)] }],
    takenBack: [{ input: MarketingPlan, set: { status: "retired" } }],
  },
};
