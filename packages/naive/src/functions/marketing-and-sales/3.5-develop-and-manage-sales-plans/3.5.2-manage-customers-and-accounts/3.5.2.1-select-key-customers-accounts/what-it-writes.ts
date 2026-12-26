// What 3.5.2.1 "Select key customers/accounts" is to write. It is specified and not built: the mark belongs on the customer
// account, which is not in the data model yet, so today the choice is neither asked nor kept anywhere.
import { create } from "../../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { CustomerAccount, CustomerMeasures } from "../../../../shared/owed.ts";
import { E3_5_2_1 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const seasons = { id: "test-line-1", description: "Test workshop, booked for each season", quantity: 4 };
const bakery: SalesOrder = { id: "test-order-1", status: "issued", customer: "test-bakery", issue_date: "2026-02-02", lines: [seasons] };
const cafe: SalesOrder = { id: "test-order-2", status: "issued", customer: "test-cafe", issue_date: "2026-02-20", lines: [{ id: "test-line-1", description: "Test workbook", quantity: 1 }] };
const shopSale: SalesOrder = { id: "test-shop-sale-1", status: "settled", issue_date: "2026-02-21", lines: [{ id: "test-line-1", description: "Test pencil", quantity: 1 }] };

const agent = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const one = { id: "test-bakery-only", label: "Test Bakery gets the closest care", why: "It has booked for each season, so losing it would be felt at once.", proposed_by: agent };
const both = { id: "test-bakery-and-test-cafe", label: "Test Bakery and Test Cafe get the closest care", why: "Test Cafe has only tried one thing, and close care may bring it back.", proposed_by: agent };
const bothSeasons = { ...both, why: "Both have booked for each season, so losing either would be felt." };
const orders = [{ ref: "test-order-1", locator: "lines" }, { ref: "test-order-2", locator: "lines" }];
const committed = { claim: "Test Bakery has booked for each season, and Test Cafe has ordered one workbook", kind: "context" as const, citations: orders };
const committedBoth = { claim: "Test Bakery and Test Cafe have both booked for each season", kind: "context" as const, citations: orders };
const asked: DecisionRecord = { id: "key-customers-2026", question: "Which customers get the closest care this year?", status: "open", candidates: [one, both], reasons: [committed] };
const decided = { status: "decided" as const, answer: "test-bakery-only", decided_by: "Test Founder", decided_at: "2026-03-02T09:00:00Z" };

export const specification: Specification = {
  activity: E3_5_2_1,
  says: "Once a year Naive drafts which customers should get the closest care, with a one line reason for each option, and keeps it as one open decision that a person answers; what each customer has bought stays worked out from the orders.",
  inputs: [
    input(SalesOrder, ["customer", "status", "lines"], {
      missing: { answer: "stop", says: "Nobody has bought anything yet, so there is nobody to choose. The first orders start it." },
      notGoodEnough: { answer: "stop", when: "no order names its customer, or all that do name the same one", says: "There is no choice to make between customers nobody wrote down, or with only one. An order with no customer, as most shop sales are, is left out, and the others are used." },
      changed: { answer: "start-again", says: "New or changed orders can change who matters most, so the options and reasons of an open question are drafted again. A choice a person already made stays, and a new proposal waits beside it." },
      takenBack: { answer: "stop", says: "A void order counts for nobody, and with no other order there is nobody to choose." },
    }),
  ],
  notYet: [
    { input: CustomerAccount, meanwhile: "The customers are the ones named on the orders." },
    { input: CustomerMeasures, meanwhile: "The options rest on the orders themselves, and no measure is quoted." },
  ],
  writes: [writes(create(DecisionRecord, "id", { ids: ["key-customers"] }), DecisionRecord, {
    id: { by: "code", from: [], says: "It starts with key-customers, then the year, so it is asked once a year and an open question is found again." },
    question: { by: "code", from: [], says: "The same question each time: which customers get the closest care this year." },
    status: { by: "code", from: [], says: "It starts open, and only a person moves it on." },
    candidates: { by: "worker", from: ["sales-order.customer", "sales-order.lines[].description"], says: "Two or three choices, each naming its customers and the reason in one line. Code refuses a customer no order names." },
    reasons: { by: "worker", from: ["sales-order.customer", "sales-order.lines[].description"], says: "What the orders show about each customer, with the orders it rests on and no worked out total." },
  }, { fields: ["candidates", "reasons"], until: "a person has answered it", after: { field: "proposed", says: "An answer a person gave stays as it is. The id of the option that fits now waits here until a person takes it or leaves it. An option that is new is first added to the candidates, and none is taken off." } })],
  stillNeeds: [
    { type: "customer-account", says: "Once a person has answered: the level of care each customer was given and the reason, who in the leadership stands behind it, the day the choice is looked at again and what would end it." },
    { type: "ranking", says: "The score of each customer on each criterion, with what it rests on. Capabilities owns that type, so this activity would ask for it and read it." },
  ],
  closes: [],
  example: {
    business: [rec(SalesOrder, bakery), rec(SalesOrder, cafe), rec(SalesOrder, shopSale)],
    leaves: [rec(DecisionRecord, asked)],
    missing: [{ input: SalesOrder, set: null }],
    notGoodEnough: [{ input: SalesOrder, set: { customer: undefined } }, { input: SalesOrder, set: { customer: "test-bakery" } }],
    changed: [{ input: SalesOrder, set: { lines: [seasons] }, leaves: [rec(DecisionRecord, { ...asked, candidates: [one, bothSeasons], reasons: [committedBoth] })] }],
    takenBack: [{ input: SalesOrder, set: { status: "void" } }],
    answered: [{ record: DecisionRecord, set: decided, then: { input: SalesOrder, set: { lines: [seasons] }, leaves: [rec(DecisionRecord, { ...asked, ...decided, proposed: { answer: "test-bakery-and-test-cafe", drafted_by: agent } })] } }],
  },
};
