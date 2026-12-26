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
/** An order with no promised day: nobody can say it is late, so it is on no agenda. */
const undated: SalesOrder = { id: "test-order-8", status: "issued", customer: "test-corner-shop", issue_date: "2026-03-10", lines: [{ id: "test-line-1", description: "Test jam, small jar", product: "test-jam", quantity: 12 }] };

const promotion = { id: "test-spring", title: "How much test-jam the Test spring shelf needs, and by when", owner: "test-founder", status: "pending" as const };
const order = { id: "test-order-7", title: "When the test-jam ordered on 2026-03-02 and promised by 2026-03-16 will arrive", owner: "test-founder", status: "pending" as const };
const goal = (who: string, opens: string): string => `Agree with ${who} what each side does before the Test spring shelf opens on ${opens}`;
const session: Meeting = {
  id: "trade-planning-trade-test-spring-test-corner-shop", title: "Planning with Test corner shop: Test spring shelf", goal: goal("Test corner shop", "2026-04-20"),
  outcome_expected: ["Each agenda item has a result"],
  called_by: "test-founder", attendees: [{ id: "test-founder", kind: "person" }], status: "planned", scheduled_for: "2026-04-07T09:00:00Z", agenda: [promotion, order],
};
const nothingLate: Meeting = { ...session, agenda: [promotion] };
/** What a person leaves on the meeting once it was held. */
const held = {
  status: "closed", opened_at: "2026-04-07T09:00:00Z", closed_at: "2026-04-07T10:00:00Z",
  agenda: [{ ...promotion, status: "done", result: "The shop takes 48 jars by 2026-04-17" }, { ...order, status: "done", result: "The order comes on 2026-04-09" }],
  outcome: { reached: "yes", summary: "Both items have a result" },
};

export const specification: Specification = {
  activity: E3_4_2_6,
  says: "Planning with a major reseller calls one meeting before each promotion it takes part in. Naive drafts the goal and the agenda, with who answers for each item, and a person gives the day agreed with the reseller; all of it is kept on that meeting.",
  inputs: [
    input(Campaign, ["id", "name", "status", "starts", "owner", "products", "trade_terms"], {
      missing: { answer: "stop", says: "A business that runs no trade program has no major reseller to plan with, and may never have one. The first program starts it." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "no trade program that names a customer has both a first day and an owner", says: "The meeting must come before that day and somebody has to call it, so whoever plans the program is asked. When only some programs lack these, they are left out and the others go on." },
      changed: { answer: "start-again", says: "A new first day is put in the goal of a meeting that has not been opened. The day agreed with the customer stands, unless the promotion now opens before it: then the person is asked for another one. A meeting that was held is never changed." },
      takenBack: { answer: "stop", says: "A cancelled promotion needs no planning meeting." },
    }),
    input(Customer, ["name"], {
      missing: { answer: "ask-its-maker", days: 7, says: "The trade program names a customer the business has no record of, so whoever wrote the program is asked who it is before a meeting is called." },
      notGoodEnough: { answer: "go-on", when: "the customer has no name on its record", says: "The meeting carries the customer's id in place of the name." },
      changed: { answer: "go-on", says: "A new name does not change what has to be planned, so a meeting already called keeps the name it was called by." },
      takenBack: { answer: "ask-its-maker", days: 7, says: "A customer record that was withdrawn looks the same as one that was never there, and the program still names the customer, so whoever wrote the program is asked." },
    }),
    input(SalesOrder, ["customer", "status", "issue_date", "lines", "delivery"], {
      missing: { answer: "go-on", says: "The promotion still has to be planned. The agenda has no late order on it." },
      notGoodEnough: { answer: "go-on", when: "the order has no promised day", says: "Nobody can say it is late, so it is not put on the agenda. Late orders beside it still are." },
      changed: { answer: "start-again", says: "Until the meeting is opened, an order that arrives comes off the agenda and one that runs late goes on. The agenda of a meeting that was held stands." },
      takenBack: { answer: "go-on", says: "A void order is no longer waited for, so it is not on the agenda." },
    }),
  ],
  notYet: [
    { input: CustomerAccount, meanwhile: "The major customers are the ones a trade program names under who it is open to. Their name is read from the customer record, a read the design narrows to the relationship and the customer account once those types exist." },
    { input: owed("relationship", "record-type", "the function views name it; its schema is not built"), meanwhile: "The customer record is read for who the customer is. Nothing says how the relationship stands, so the agenda does not say it either." },
  ],
  writes: [writes(create(Meeting, "id", { ids: ["trade-planning-"] }), Meeting, {
    id: { by: "code", from: ["campaign.id", "campaign.trade_terms.open_to.customers"], says: "It starts with trade-planning, then the promotion and the customer, so each promotion gets its own meeting." },
    title: { by: "code", from: ["customer.name", "campaign.name"], says: "The customer and the promotion." },
    goal: { by: "worker", from: ["customer.name", "campaign.name", "campaign.starts"], says: "What the two sides have to agree, and before which day, in one sentence." },
    outcome_expected: { by: "code", from: [], says: "Always the same: each agenda item has a result." },
    called_by: { by: "code", from: ["campaign.owner"], says: "Whoever answers for the promotion." },
    attendees: { by: "code", from: ["campaign.owner"], says: "The one of us who is invited: whoever answers for the promotion. A meeting has no place for the customer's people." },
    status: { by: "code", from: [], says: "Planned. A person opens it when it is held." },
    scheduled_for: { by: "person", from: ["campaign.starts"], says: "The day and time agreed with the customer, which only the person who agreed it knows. Until they say it, the meeting has no day. Code refuses one after the promotion opens." },
    agenda: { by: "worker", from: ["campaign.name", "campaign.products", "campaign.owner", "sales-order.issue_date", "sales-order.lines[].product", "sales-order.delivery.promised_by"], says: "What the promotion needs, and each order of this customer whose promised day has passed with no delivery. Code finds the late orders, and refuses an agenda that leaves one out or gives an item to anybody but the promotion's owner." },
  }, {
    fields: ["goal", "agenda", "scheduled_for"], until: "a person has opened the meeting",
    after: { nothing: "What was agreed at a meeting that was held stands as it was said. An order that runs late after it goes on the agenda for the next promotion, which has a meeting of its own." },
  })],
  stillNeeds: [{ type: "customer-account", says: "Each action agreed, which side holds it, when it is due and when it was done, carried from one meeting to the next." }],
  closes: ["The agenda, with who answers for each item", "The date of the next session"],
  example: {
    now: "2026-03-20T09:00:00Z",
    business: [rec(Campaign, spring), rec(Customer, shop), rec(SalesOrder, late), rec(SalesOrder, undated)],
    leaves: [rec(Meeting, session)],
    missing: [
      { input: Campaign, set: null },
      { input: Customer, set: null },
      { input: SalesOrder, set: null, leaves: [rec(Meeting, nothingLate)] },
    ],
    notGoodEnough: [
      { input: Campaign, set: { starts: undefined } },
      { input: Customer, set: { name: undefined }, leaves: [rec(Meeting, { ...session, title: "Planning with test-corner-shop: Test spring shelf", goal: goal("test-corner-shop", "2026-04-20") })] },
      { input: SalesOrder, set: { delivery: undefined }, leaves: [rec(Meeting, nothingLate)] },
    ],
    changed: [
      { input: Campaign, set: { starts: "2026-04-27" }, leaves: [rec(Meeting, { ...session, goal: goal("Test corner shop", "2026-04-27") })] },
      { input: Campaign, set: { starts: "2026-04-06" }, leaves: [rec(Meeting, { ...session, goal: goal("Test corner shop", "2026-04-06"), scheduled_for: "2026-03-30T09:00:00Z" })] },
      { input: Customer, set: { name: "Test corner shop and bakery" }, leaves: [rec(Meeting, session)] },
      { input: SalesOrder, set: { delivery: { promised_by: "2026-03-16", delivered_on: "2026-03-20" } }, leaves: [rec(Meeting, nothingLate)] },
    ],
    takenBack: [
      { input: Campaign, set: { status: "cancelled" } },
      { input: Customer, set: null },
      { input: SalesOrder, set: { status: "void" }, leaves: [rec(Meeting, nothingLate)] },
    ],
    answered: [{ record: Meeting, set: held, then: { input: SalesOrder, set: { delivery: { promised_by: "2026-03-16", delivered_on: "2026-04-09" } }, now: "2026-04-10T09:00:00Z", leaves: [] } }],
  },
};
