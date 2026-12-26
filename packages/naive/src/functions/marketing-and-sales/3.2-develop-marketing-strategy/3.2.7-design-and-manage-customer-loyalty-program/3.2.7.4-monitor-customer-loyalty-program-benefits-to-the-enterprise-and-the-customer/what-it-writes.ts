// What 3.2.7.4 "Monitor customer loyalty program benefits to the enterprise and the customer" is to write. It is specified
// and not built: the element still works the figures out and writes nothing, so nobody is asked what to change.
import { create } from "../../../../../engine/program/acts.ts";
import { owed } from "../../../../../records/record-type.ts";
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
const unnamed: SalesOrder = { id: "test-order-2", status: "settled", issue_date: "2026-05-06", lines: [{ id: "loaf", description: "Test bread", quantity: 2 }] };
const money: MoneySummary = { source: "records", as_of: "2026-05-31T00:00:00Z", cash: { amount: 500000, currency: "USD" }, monthly_net: { amount: 20000, currency: "USD" } };
const answer: SurveyResponse = { id: "test-answer-1", survey: "test-club-survey", customer: "test-customer", answered_at: "2026-05-20T10:00:00Z", answers: [{ question: "worth-it", text: "Ten loaves is too long to wait" }] };
const by = { kind: "agent" as const, id: "marketing-and-sales" };
const sooner = { id: "free-loaf-sooner", label: "Give a free loaf after six stamps", why: "A customer says: Ten loaves is too long to wait", proposed_by: by, evidence: ["test-answer-1"] };
const leave = { id: "leave-as-it-is", label: "Leave the program as it is", why: "Each free loaf costs 3 USD, and giving more of them has to earn that back", proposed_by: by, evidence: ["test-club"] };
const remind = { id: "remind-members", label: "Remind members of what ten stamps give them", why: "No customer has said what would bring them in more often, and a reminder gives no more loaves away", proposed_by: by, evidence: ["test-club"] };
const seldom = (purpose = club.purpose, day = "2 May") => ({ claim: `Test customer placed one order in May, on ${day}, and the program is there for this: ${purpose}. Who is a member cannot be read yet`, kind: "for" as const, citations: [{ ref: "test-order-1", locator: "issue_date" }, { ref: "test-club", locator: "purpose" }] });
const room = { claim: "The business takes in more than it spends each month, so it can pay for more free loaves", kind: "for" as const, citations: [{ ref: "money-summary", locator: "monthly_net" }] };
const tight = { claim: "The business spends more than it takes in each month, so more free loaves are hard to pay for", kind: "against" as const, citations: [{ ref: "money-summary", locator: "monthly_net" }] };
const change: DecisionRecord = { id: "loyalty-change-test-club-2026-05", question: "Customers buy less often than Test bread club is meant to make them. What should change?", decides: { record: "loyalty-program" }, status: "open", candidates: [sooner, leave], reasons: [seldom(), room] };
const poor: DecisionRecord = { ...change, reasons: [seldom()] };
const unasked: DecisionRecord = { ...change, candidates: [remind, leave] };
const less = { monthly_net: { amount: -20000, currency: "USD" } };
const decided = { status: "decided" as const, answer: "free-loaf-sooner", decided_by: "Test founder", decided_at: "2026-06-05T09:00:00Z" };

export const specification: Specification = {
  activity: E3_2_7_4,
  says: "When a loyalty program does less for the business or its members than it was meant to, Naive opens a decision that asks what to change, with leaving it alone among the choices, and a person answers it; what the program costs and brings is worked out each time and stored nowhere.",
  inputs: [
    input(LoyaltyProgram, ["id", "name", "purpose", "redeems", "cost_per_redemption", "status"], {
      missing: { answer: "stop", says: "Many businesses never have a loyalty program, and then there is nothing to follow." },
      notGoodEnough: { answer: "ask-its-maker", days: 14, when: "it does not say what the program is meant to change", says: "Nobody can tell whether it falls short of an aim it does not have, so whoever designed it is asked." },
      changed: { answer: "start-again", says: "The program is judged by its new rules or aim, and an open question is drawn up again. An answer stands, and the new wording waits on the same record for a person." },
      takenBack: { answer: "stop", says: "A program that has ended is not changed any more." },
    }),
    input(SalesOrder, ["customer", "issue_date", "status"], {
      missing: { answer: "wait", days: 30, says: "What customers buy is what shows whether the program works, so it waits for the first orders and says so after 30 days." },
      notGoodEnough: { answer: "wait", days: 30, when: "the order does not say which customer placed it", says: "Nobody can tell whether the same person came back, so such an order is left out and the others are counted. Only when no order names a customer does it wait for one that does." },
      changed: { answer: "start-again", says: "The orders are counted again and an open question is brought up to date. An answer stands, and the new wording waits on the same record for a person. A later month is a new occasion with a question of its own." },
      takenBack: { answer: "wait", days: 30, says: "A void order is not counted. When none is left it waits as if none had come." },
    }),
    input(MoneySummary, ["monthly_net"], {
      missing: { answer: "go-on", says: "What customers do is still true, so the question is asked without the reason on whether the business can pay for more." },
      notGoodEnough: { answer: "go-on", when: "it does not say what is left each month", says: "It is treated as missing." },
      changed: { answer: "start-again", says: "Whether the business can pay for more is one of the reasons, so an open question is drawn up again. An answer stands, and the new wording waits on the same record for a person." },
      takenBack: { answer: "go-on", says: "It is treated as missing." },
    }),
    input(SurveyResponse, ["customer", "answers"], {
      missing: { answer: "go-on", says: "The orders show the shortfall by themselves. No change is put in a customer's mouth, and a reminder is offered in its place." },
      notGoodEnough: { answer: "go-on", when: "it does not say which customer answered", says: "It may be from somebody who buys nothing, so it is left out." },
      changed: { answer: "start-again", says: "The choices drawn from it are written again in an open question. An answer stands, and the new wording waits on the same record for a person." },
      takenBack: { answer: "go-on", says: "A customer who takes an answer back is not quoted, so it is left out." },
    }),
  ],
  notYet: [
    { input: CustomerAccount, meanwhile: "Nobody can read who is a member, so it looks at every customer an order names and says so in the reasons." },
    { input: owed("loyalty-entry", "record-type", "a type to come, one for each time credit is earned, used, lapsed or put right"), meanwhile: "The credit members hold is the sum of these entries. It cannot be worked out yet, so nothing is said of it. This activity will read them and write none." },
    { input: CustomerMeasures, meanwhile: "It counts orders by customer itself, which is what the measures are worked out from." },
  ],
  writes: [writes(create(DecisionRecord, "id", { ids: ["loyalty-change-"] }), DecisionRecord, {
    id: { by: "code", from: ["loyalty-program.id", "sales-order.issue_date"], says: "loyalty-change, the program's id and the month of the latest order counted. A program whose question is still open gets no second one: the open one is brought up to date." },
    question: { by: "code", from: ["loyalty-program.name"], says: "One question for each program that falls short, with its name in it." },
    decides: { by: "code", from: [], says: "The loyalty program. Activity 3.2.7.5 carries the chosen change out and names this decision on it." },
    status: { by: "code", from: [], says: "Open. Only a person answers it." },
    candidates: { by: "worker", from: ["survey-response.answers[].text", "loyalty-program.redeems", "loyalty-program.cost_per_redemption.value"], says: "Each change worth weighing, and leaving the program as it is, each with why and the record it rests on." },
    reasons: { by: "worker", from: ["loyalty-program.purpose", "sales-order.customer", "sales-order.issue_date", "money-summary.monthly_net.amount"], says: "Code counts the orders that name a customer. A worker says what the counts mean for the business and for those who buy, each reason naming its record." },
  }, {
    fields: ["question", "candidates", "reasons"], until: "a person has answered it",
    after: { field: "proposed", says: "The answer stays in force, and what would now be proposed waits beside it on the same record until a person takes it up or not, named by the id of its option. When that option is new it is added to the candidates, and the ones there are not touched." },
  })],
  closes: ["The changes proposed and the reasons"],
  example: {
    now: "2026-06-01T09:00:00Z",
    business: [rec(LoyaltyProgram, club), rec(SalesOrder, order), rec(SalesOrder, unnamed), rec(MoneySummary, money), rec(SurveyResponse, answer)],
    leaves: [rec(DecisionRecord, change)],
    missing: [
      { input: LoyaltyProgram, set: null },
      { input: SalesOrder, set: null },
      { input: MoneySummary, set: null, leaves: [rec(DecisionRecord, poor)] },
      { input: SurveyResponse, set: null, leaves: [rec(DecisionRecord, unasked)] },
    ],
    notGoodEnough: [
      { input: LoyaltyProgram, set: { purpose: undefined } },
      { input: SalesOrder, set: { customer: undefined } },
      { input: MoneySummary, set: { monthly_net: undefined }, leaves: [rec(DecisionRecord, poor)] },
      { input: SurveyResponse, set: { customer: undefined }, leaves: [rec(DecisionRecord, unasked)] },
    ],
    changed: [
      { input: LoyaltyProgram, set: { purpose: "Regulars buy a loaf once a week" }, leaves: [rec(DecisionRecord, { ...change, reasons: [seldom("Regulars buy a loaf once a week"), room] })] },
      { input: SalesOrder, set: { issue_date: "2026-05-09" }, leaves: [rec(DecisionRecord, { ...change, reasons: [seldom(club.purpose, "9 May"), room] })] },
      { input: MoneySummary, set: less, leaves: [rec(DecisionRecord, { ...change, reasons: [seldom(), tight] })] },
      { input: SurveyResponse, set: { answers: [{ question: "worth-it", text: "I forget to bring the card" }] }, leaves: [rec(DecisionRecord, { ...change, candidates: [{ ...sooner, id: "stamps-without-a-card", label: "Keep the stamps at the till, so nobody needs a card", why: "A customer says: I forget to bring the card" }, leave] })] },
    ],
    takenBack: [
      { input: LoyaltyProgram, set: { status: "completed" } },
      { input: SalesOrder, set: { status: "void" } },
      { input: MoneySummary, set: null, leaves: [rec(DecisionRecord, poor)] },
      { input: SurveyResponse, set: null, leaves: [rec(DecisionRecord, unasked)] },
    ],
    answered: [{
      record: DecisionRecord, set: decided,
      then: { input: MoneySummary, set: less, now: "2026-06-20T09:00:00Z", leaves: [rec(DecisionRecord, { ...change, ...decided, proposed: { answer: leave.id, drafted_by: by } })] },
    }],
  },
};
