// What 3.5.2.1 "Select key customers/accounts" is to write. It is specified and not built: the mark belongs on the customer
// account, which is not in the data model yet, so today the choice is neither asked nor kept anywhere.
import { create } from "../../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { CustomerAccount, CustomerMeasures } from "../../../../shared/owed.ts";
import { E3_5_2_1 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const bakery: SalesOrder = { id: "test-order-1", status: "issued", customer: "test-bakery", issue_date: "2026-04-02", lines: [{ id: "test-line-1", description: "Test workshop, booked for each season", quantity: 4 }] };
const cafe: SalesOrder = { id: "test-order-2", status: "issued", customer: "test-cafe", issue_date: "2026-04-20", lines: [{ id: "test-line-1", description: "Test workbook", quantity: 1 }] };

const agent = { kind: "agent" as const, id: "marketing-and-sales-agent" };
const one = { id: "test-bakery-only", label: "Test Bakery gets the closest care", why: "It has booked for the whole year, and losing it would be felt at once.", proposed_by: agent };
const both = { id: "test-bakery-and-test-cafe", label: "Test Bakery and Test Cafe get the closest care", why: "There are few customers yet, so both can be looked after closely.", proposed_by: agent };
const committed = { claim: "Test Bakery has booked for each season, and Test Cafe has tried one thing", kind: "context" as const, citations: [{ ref: "test-order-1", locator: "lines" }, { ref: "test-order-2", locator: "lines" }] };
const settled = { claim: "Test Bakery and Test Cafe have both had what they ordered and paid for it", kind: "context" as const, citations: [{ ref: "test-order-1", locator: "status" }, { ref: "test-order-2", locator: "status" }] };
const asked: DecisionRecord = { id: "key-customers-test", question: "Which customers get the closest care?", status: "open", candidates: [one, both], reasons: [committed] };

export const specification: Specification = {
  activity: E3_5_2_1,
  says: "Naive drafts which customers should get the closest care, with a one line reason for each option, and keeps it as one open decision that a person answers; what each customer has bought stays worked out from the orders.",
  inputs: [
    input(SalesOrder, ["customer", "status", "issue_date", "lines"], {
      missing: { answer: "stop", says: "Nobody has bought anything yet, so there is nobody to choose. The first accepted order starts it." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "the order does not name its customer", says: "An order nobody is named on speaks for no customer, so whoever took it is asked who it was." },
      changed: { answer: "start-again", says: "New or finished orders can change who matters most, so the options and reasons of an open question are drafted again. A choice a person already made stays, and a new version waits beside it." },
      takenBack: { answer: "stop", says: "A void order counts for nobody, and with no other order there is nobody to choose." },
    }),
  ],
  notYet: [
    { input: CustomerAccount, meanwhile: "The customers are the ones named on the orders." },
    { input: CustomerMeasures, meanwhile: "The options rest on the orders themselves, and no measure is quoted." },
  ],
  writes: [writes(create(DecisionRecord, "id", { ids: ["key-customers"] }), DecisionRecord, {
    id: { by: "code", from: [], says: "It starts with key-customers, so an open question is found again and not asked twice." },
    question: { by: "code", from: [], says: "The same question each time: which customers get the closest care." },
    status: { by: "code", from: [], says: "It starts open, and only a person moves it on." },
    candidates: { by: "worker", from: ["sales-order.customer", "sales-order.lines[].description", "sales-order.issue_date"], says: "Two or three choices, each naming its customers and the reason in one line. Code refuses a customer no order names." },
    reasons: { by: "worker", from: ["sales-order.customer", "sales-order.lines[].quantity", "sales-order.status"], says: "What the orders show about each customer, with the orders it rests on and no worked out total." },
  })],
  stillNeeds: [{ type: "customer-account", says: "The level each customer was given and the reason, its score on each criterion, who looks after it, when the choice is looked at again and what would end it, once a person has answered." }],
  closes: [],
  example: {
    business: [rec(SalesOrder, bakery), rec(SalesOrder, cafe)],
    leaves: [rec(DecisionRecord, asked)],
    missing: [{ input: SalesOrder, set: null }],
    notGoodEnough: [{ input: SalesOrder, set: { customer: undefined } }],
    changed: [{ input: SalesOrder, set: { status: "settled" }, leaves: [rec(DecisionRecord, { ...asked, reasons: [committed, settled] })] }],
    takenBack: [{ input: SalesOrder, set: { status: "void" } }],
  },
};
