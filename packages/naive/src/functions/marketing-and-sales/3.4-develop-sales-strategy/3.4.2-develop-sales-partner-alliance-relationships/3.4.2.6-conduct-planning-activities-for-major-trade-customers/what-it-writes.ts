// What 3.4.2.6 "Conduct planning activities for major trade customers" is to write. It is specified and not built: the
// element names the customer account, a type that does not exist yet, so no planning meeting is ever called.
import { create } from "../../../../../engine/program/acts.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { Customer } from "../../../../../records/types/customer.record.ts";
import { Meeting } from "../../../../../records/types/meeting.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { CustomerAccount } from "../../../../shared/owed.ts";
import { E3_4_2_6 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const spring: Campaign = { id: "trade-test-spring", name: "Test spring shelf", kind: "trade-program", status: "proposed", starts: "2026-04-20", ends: "2026-05-17", owner: "test-founder", products: ["test-jam"], trade_terms: { open_to: { customers: ["test-corner-shop"] } } };
const shop: Customer = { id: "test-corner-shop", name: "Test corner shop", party: "test-corner-shop" };
const late: SalesOrder = { id: "test-order-7", status: "issued", customer: "test-corner-shop", issue_date: "2026-03-02", lines: [{ id: "test-line-1", description: "Test jam, small jar", product: "test-jam", quantity: 24, amount: { value: 72, currency: "EUR" } }], delivery: { promised_by: "2026-03-16" } };

const promotion = { id: "test-spring", title: "Stock, material and shelf space for the Test spring shelf", owner: "test-founder", status: "pending" as const };
const order = { id: "test-order-7", title: "When the late test order of 2 March will arrive", owner: "test-founder", status: "pending" as const };
const session: Meeting = {
  id: "trade-planning-test-spring-test-corner-shop", title: "Planning with Test corner shop: Test spring shelf", goal: "Agree with Test corner shop what each side does before the Test spring shelf opens",
  outcome_expected: ["Each agenda item has a result"],
  called_by: "test-founder", attendees: [{ id: "test-founder", kind: "person" }], status: "planned", scheduled_for: "2026-04-06T09:00:00Z", agenda: [promotion, order],
};

export const specification: Specification = {
  activity: E3_4_2_6,
  says: "Planning with a major reseller calls one meeting before each promotion it takes part in, and keeps the day and the agenda on that meeting, with who answers for each item.",
  inputs: [
    input(Campaign, ["id", "name", "status", "starts", "owner", "products", "trade_terms"], {
      missing: { answer: "wait", days: 14, says: "Only a trade program says which customers are planned with, so it waits for one and asks after 14 days." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "the trade program has no first day or no owner", says: "The meeting must come before that day and somebody has to call it, so whoever plans the program is asked." },
      changed: { answer: "start-again", says: "A new first day moves a meeting that has not been held. The customer may already know the day, so the agreed meeting stands and the new version waits beside it for a person. A meeting that was held is never changed." },
      takenBack: { answer: "stop", says: "A cancelled promotion needs no planning meeting." },
    }),
    input(Customer, ["name"], {
      missing: { answer: "ask-its-maker", days: 7, says: "The trade program names a customer the business has no record of, so whoever wrote the program is asked who it is before a meeting is called." },
      notGoodEnough: { answer: "go-on", when: "the customer has no name on its record", says: "The meeting carries the customer's id until somebody fills in the name." },
      changed: { answer: "go-on", says: "A new name does not change what has to be planned." },
      takenBack: { answer: "stop", says: "Nobody plans with a customer whose record was withdrawn." },
    }),
    input(SalesOrder, ["customer", "status", "issue_date", "lines", "delivery"], {
      missing: { answer: "go-on", says: "The promotion still has to be planned. The agenda has no late order on it." },
      notGoodEnough: { answer: "go-on", when: "the order has no promised day", says: "Nobody can say it is late, so it is not put on the agenda." },
      changed: { answer: "start-again", says: "An order that arrives comes off the agenda, and one that runs late goes on. An agenda a person agreed stands until they accept the new version beside it." },
      takenBack: { answer: "go-on", says: "A void order is no longer waited for, so it is not on the agenda." },
    }),
  ],
  notYet: [
    { input: CustomerAccount, meanwhile: "The major customers are the ones a trade program names under who it is open to." },
    { input: owed("relationship", "record-type", "the function views name it; its schema is not built"), meanwhile: "Nothing says how the relationship stands, so the agenda does not say it either." },
  ],
  writes: [writes(create(Meeting, "id", { ids: ["trade-planning-"] }), Meeting, {
    id: { by: "code", from: ["campaign.id", "campaign.trade_terms.open_to.customers"], says: "One meeting for each promotion and customer." },
    title: { by: "code", from: ["customer.name", "campaign.name"], says: "The customer and the promotion." },
    goal: { by: "worker", from: ["customer.name", "campaign.name"], says: "What the two sides have to agree, in one sentence." },
    outcome_expected: { by: "code", from: [], says: "Each agenda item has a result, so the next meeting starts from it." },
    called_by: { by: "code", from: ["campaign.owner"], says: "Whoever answers for the promotion." },
    attendees: { by: "code", from: ["campaign.owner"], says: "Our own side only, because a meeting has no place for the customer's people." },
    status: { by: "code", from: [], says: "Planned. It opens when it is held." },
    scheduled_for: { by: "code", from: ["campaign.starts"], says: "Fourteen days before the promotion opens. A person moves it to a day the customer can make." },
    agenda: { by: "worker", from: ["campaign.name", "campaign.products", "campaign.owner", "sales-order.customer", "sales-order.issue_date", "sales-order.lines[].product", "sales-order.delivery.promised_by", "sales-order.delivery.delivered_on"], says: "What the promotion needs from each side, and each order of this customer that is late. Code finds the late orders and gives each item one owner." },
  })],
  stillNeeds: [{ type: "customer-account", says: "Each action agreed, which side holds it, when it is due and when it was done, carried from one meeting to the next." }],
  closes: ["The agenda, with who answers for each item", "The date of the next session"],
  example: {
    business: [rec(Campaign, spring), rec(Customer, shop), rec(SalesOrder, late)],
    leaves: [rec(Meeting, session)],
    missing: [
      { input: Campaign, set: null },
      { input: Customer, set: null },
      { input: SalesOrder, set: null, leaves: [rec(Meeting, { ...session, agenda: [promotion] })] },
    ],
    notGoodEnough: [
      { input: Campaign, set: { starts: undefined } },
      { input: SalesOrder, set: { delivery: undefined }, leaves: [rec(Meeting, { ...session, agenda: [promotion] })] },
    ],
    changed: [
      { input: Campaign, set: { starts: "2026-04-27" }, leaves: [rec(Meeting, { ...session, scheduled_for: "2026-04-13T09:00:00Z" })] },
      { input: SalesOrder, set: { delivery: { promised_by: "2026-03-16", delivered_on: "2026-03-20" } }, leaves: [rec(Meeting, { ...session, agenda: [promotion] })] },
    ],
    takenBack: [
      { input: Campaign, set: { status: "cancelled" } },
      { input: SalesOrder, set: { status: "void" }, leaves: [rec(Meeting, { ...session, agenda: [promotion] })] },
    ],
  },
};
