// What 3.2.7.4 "Monitor customer loyalty program benefits to the enterprise and the customer" is to write. It is specified
// and not built: the element still works the figures out and writes nothing, so nobody is asked what to change.
import { create } from "../../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { LoyaltyProgram } from "../../../../../records/types/loyalty-program.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { SurveyResponse } from "../../../../../records/types/survey-response.record.ts";
import { CustomerAccount, CustomerMeasures } from "../../../../shared/owed.ts";
import { E3_2_7_4 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const club: LoyaltyProgram = { id: "test-club", name: "Test bread club", status: "active", purpose: "Regulars buy a loaf twice a week", earns: "One stamp for each loaf", redeems: "Ten stamps for a free loaf", cost_per_redemption: { value: 3, currency: "USD" } };
const order: SalesOrder = { id: "test-order-1", status: "settled", customer: "test-customer", issue_date: "2026-05-02", lines: [{ id: "loaf", description: "Test bread", quantity: 1 }] };
const money: MoneySummary = { source: "records", as_of: "2026-05-31T00:00:00Z", cash: { amount: 500000, currency: "USD" }, monthly_net: { amount: 20000, currency: "USD" } };
const answer: SurveyResponse = { id: "test-answer-1", survey: "test-club-survey", customer: "test-customer", answered_at: "2026-05-20T10:00:00Z", answers: [{ question: "worth-it", text: "Ten loaves is too long to wait" }] };
const by = { kind: "agent" as const, id: "marketing-and-sales" };
const sooner = { id: "free-loaf-sooner", label: "Give a free loaf after six stamps", why: "A member says ten loaves is too long to wait", proposed_by: by, evidence: ["test-answer-1"] };
const leave = { id: "leave-as-it-is", label: "Leave the program as it is", why: "Each free loaf costs 3 USD, and giving more of them has to earn that back", proposed_by: by, evidence: ["test-club"] };
const remind = { id: "remind-members", label: "Remind members of the stamps they hold", why: "It costs little and may bring members back sooner", proposed_by: by, evidence: ["test-order-1"] };
const seldom = { claim: "A regular bought one loaf in May, and the program is there to bring them in twice a week", kind: "for" as const, citations: [{ ref: "test-order-1", locator: "issue_date" }, { ref: "test-club", locator: "purpose" }] };
const room = { claim: "The business takes in more than it spends each month, so it can pay for more free loaves", kind: "for" as const, citations: [{ ref: "money-summary", locator: "monthly_net" }] };
const tight = { claim: "The business spends more than it takes in each month, so more free loaves are hard to pay for", kind: "against" as const, citations: [{ ref: "money-summary", locator: "monthly_net" }] };
const change: DecisionRecord = { id: "loyalty-change-test-club", question: "Test bread club brings members in less than it was meant to. What should change?", decides: { record: "loyalty-program" }, status: "open", candidates: [sooner, leave], reasons: [seldom, room] };

export const specification: Specification = {
  activity: E3_2_7_4,
  says: "When a loyalty program does less for the business or its members than it was meant to, Naive opens a decision that asks what to change, with leaving it alone among the choices, and a person answers it; what the program costs and brings is worked out each time and stored nowhere.",
  inputs: [
    input(LoyaltyProgram, ["name", "purpose", "earns", "redeems", "cost_per_redemption", "status"], {
      missing: { answer: "stop", says: "With no program there is nothing to follow." },
      notGoodEnough: { answer: "ask-its-maker", days: 14, when: "it does not say what the program is meant to change", says: "Nobody can tell whether it falls short of an aim it does not have, so whoever designed it is asked." },
      changed: { answer: "start-again", says: "The program is judged by its new rules or aim, and an open question is drawn up again. One a person has answered stays, and a new one waits beside it." },
      takenBack: { answer: "stop", says: "A program that has ended is not changed any more." },
    }),
    input(SalesOrder, ["customer", "issue_date", "status"], {
      missing: { answer: "wait", days: 30, says: "What members buy is what shows whether the program works, so it waits for the first orders and says so after 30 days." },
      notGoodEnough: { answer: "wait", days: 30, when: "the orders do not say which customer placed them", says: "Nobody can tell whether the same person came back, so it waits for orders that name the customer." },
      changed: { answer: "start-again", says: "The counts are worked out again and an open question is brought up to date. One a person has answered stays." },
      takenBack: { answer: "wait", days: 30, says: "A void order is not counted. When none is left it waits as if none had come." },
    }),
    input(MoneySummary, ["monthly_net"], {
      missing: { answer: "go-on", says: "What members do is still true, so the question is asked without the reason on whether the business can pay for more." },
      notGoodEnough: { answer: "go-on", when: "it does not say what is left each month", says: "It is treated as missing." },
      changed: { answer: "start-again", says: "Whether the business can pay for more is one of the reasons, so an open question is drawn up again. One a person has answered stays, and a new one waits beside it." },
      takenBack: { answer: "go-on", says: "It is treated as missing." },
    }),
    input(SurveyResponse, ["customer", "answers"], {
      missing: { answer: "go-on", says: "The orders show the shortfall by themselves. No change is put in members' mouths, and a cheaper one is offered in its place." },
      notGoodEnough: { answer: "go-on", when: "it does not say which customer answered", says: "It may not be from a member, so it is left out." },
      changed: { answer: "start-again", says: "The choices drawn from it are written again in an open question. One a person has answered stays." },
      takenBack: { answer: "go-on", says: "A customer who takes an answer back is not quoted, so it is left out." },
    }),
  ],
  notYet: [
    { input: CustomerAccount, meanwhile: "Nobody can read who is a member, so it looks at the customers who buy again and says in the reasons that they may not all be members." },
    { input: CustomerMeasures, meanwhile: "It counts orders by customer itself, which is what the measures are worked out from." },
  ],
  writes: [writes(create(DecisionRecord, "id", { ids: ["loyalty-change-"] }), DecisionRecord, {
    question: { by: "code", from: ["loyalty-program.name"], says: "One question for each program that falls short, with its name in it." },
    decides: { by: "code", from: [], says: "The loyalty program. Activity 3.2.7.5 carries the chosen change out and names this decision on it." },
    status: { by: "code", from: [], says: "Open. Only a person answers it." },
    candidates: { by: "worker", from: ["survey-response.answers[].text", "loyalty-program.redeems", "loyalty-program.cost_per_redemption.value", "sales-order.issue_date"], says: "Each change worth weighing, and leaving the program as it is, each with why and the record it rests on." },
    reasons: { by: "worker", from: ["loyalty-program.purpose", "sales-order.customer", "sales-order.issue_date", "money-summary.monthly_net.amount"], says: "Code counts the orders. A worker says what the counts mean for the business and for members, each reason naming its record." },
  })],
  stillNeeds: [{ type: "customer-account", says: "Who joined, when, through which channel and who has left, and the credit each member still holds. Without it the program is judged on all customers who buy again." }],
  closes: ["The changes proposed and the reasons"],
  example: {
    business: [rec(LoyaltyProgram, club), rec(SalesOrder, order), rec(MoneySummary, money), rec(SurveyResponse, answer)],
    leaves: [rec(DecisionRecord, change)],
    missing: [
      { input: LoyaltyProgram, set: null },
      { input: SalesOrder, set: null },
      { input: MoneySummary, set: null, leaves: [rec(DecisionRecord, { ...change, reasons: [seldom] })] },
      { input: SurveyResponse, set: null, leaves: [rec(DecisionRecord, { ...change, candidates: [remind, leave] })] },
    ],
    notGoodEnough: [
      { input: LoyaltyProgram, set: { purpose: undefined } },
      { input: SurveyResponse, set: { customer: undefined }, leaves: [rec(DecisionRecord, { ...change, candidates: [remind, leave] })] },
    ],
    changed: [{ input: MoneySummary, set: { monthly_net: { amount: -20000, currency: "USD" } }, leaves: [rec(DecisionRecord, { ...change, reasons: [seldom, tight] })] }],
    takenBack: [
      { input: LoyaltyProgram, set: { status: "completed" } },
      { input: SalesOrder, set: { status: "void" } },
    ],
  },
};
