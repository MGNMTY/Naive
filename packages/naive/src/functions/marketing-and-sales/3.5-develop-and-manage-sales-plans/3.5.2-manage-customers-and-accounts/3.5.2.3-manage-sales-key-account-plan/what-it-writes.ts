// What 3.5.2.3 "Manage sales/key account plan" is to write. It is specified and not built: the plan belongs on the customer
// account, which is not in the data model yet, and the review held with the customer is kept nowhere.
import { create } from "../../../../../engine/program/acts.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { CustomerAccount } from "../../../../shared/owed.ts";
import { E3_5_2_3 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const order: SalesOrder = { id: "test-order-1", status: "issued", customer: "test-bakery", issue_date: "2026-04-02", lines: [{ id: "test-line-1", description: "Test workshop", quantity: 4 }] };
const shopSale: SalesOrder = { id: "test-shop-sale-1", status: "issued", issue_date: "2026-04-03", lines: [{ id: "test-line-1", description: "Test pencil", quantity: 1 }] };
const spring = { id: "test-spring", description: "The spring test workshop", acceptance: "The owner says it was held as agreed", status: "planned" as const };
const work: ServiceEngagement = { id: "test-workshops", client: "test-bakery", title: "Test workshops for Test Bakery", status: "active", deliverables: [{ ...spring, due: "2026-05-20" }] };
const problem: SupportCase = { id: "test-case-1", opened: "2026-05-04T10:00:00Z", channel: "email", kind: "problem", customer: "test-bakery", summary: "The test workbooks came late", status: "open" };
const next: Opportunity = { id: "test-second-shop", title: "Test workshop for the second shop", account: "test-bakery", customer: "test-bakery", pipeline_stage: "lead", source: "inbound", created: "2026-05-01T09:00:00Z" };

const aboutWork = "Confirm the spring test workshop on 2026-05-20", aboutCase = "settle the late test workbooks", aboutNext = "hear what the second shop needs";
const review: Interaction = {
  id: "account-review-test-bakery-2026-05-12", happened_at: "2026-05-12T14:00:00Z", kind: "meeting", direction: "outbound", about: "Account review with test-bakery", customer: "test-bakery", by: "test-ana",
  objective: `${aboutWork}, ${aboutCase} and ${aboutNext}`,
  attendees: [{ side: "ours", person: "test-ben", role: "runs the workshops" }, { side: "theirs", party: "test-owner", role: "shop owner" }],
  observations: [{ kind: "other", text: "They open a second shop in the autumn" }],
  outcome: "The spring day stands, and they want the test workbooks a week before it",
  follow_up: [{ action: "Send the test workbooks", owner: "test-ben", due: "2026-05-13" }],
};
const wanting = (objective: string) => [rec(Interaction, { ...review, objective })];
const noWork = wanting(`Settle the late test workbooks and ${aboutNext}`), noCase = wanting(`${aboutWork} and ${aboutNext}`), noSale = wanting(`${aboutWork} and ${aboutCase}`);
const noDay = wanting(`Agree a day for the spring test workshop, ${aboutCase} and ${aboutNext}`), stands = [rec(Interaction, review)];

export const specification: Specification = {
  activity: E3_5_2_3,
  says: "Each review held with a customer about how things stand is kept as one dated interaction: Naive drafts what we want from it, and the person who held it says who came, what has changed for the customer, what was said and what was promised; how far the plan has got stays worked out from the orders, the work and the cases.",
  inputs: [
    input(SalesOrder, ["customer", "status", "lines"], {
      missing: { answer: "stop", says: "Someone who has bought nothing has no account to review. The first accepted order starts it." },
      notGoodEnough: { answer: "stop", when: "no order names its customer", says: "A review has to be with somebody. An order with no customer, as most shop sales are, is left out, and the customers named on the others are reviewed." },
      changed: { answer: "go-on", says: "A review that was held stays as it was written. The change is taken up in the next one." },
      takenBack: { answer: "stop", says: "With its only order void, the customer has no account to review." },
    }),
    input(ServiceEngagement, ["client", "status", "deliverables"], {
      missing: { answer: "go-on", says: "A customer who buys only goods has no work under way, and the review covers the rest." },
      notGoodEnough: { answer: "go-on", when: "a piece of work has no day it is due", says: "The missing day is one more thing to settle in the review." },
      changed: { answer: "go-on", says: "A review that was held stays as it was written. Where the work stands is always read from the work itself." },
      takenBack: { answer: "go-on", says: "Cancelled work is left out of what we want from the review." },
    }),
    input(SupportCase, ["customer", "summary", "status"], {
      missing: { answer: "go-on", says: "No case means no problem is on record, and the review covers the rest." },
      notGoodEnough: { answer: "go-on", when: "the case does not name its customer", says: "It cannot be tied to this customer, so it is not brought up." },
      changed: { answer: "go-on", says: "A review that was held stays as it was written, also when a problem it spoke of is solved later." },
      takenBack: { answer: "go-on", says: "A closed case is not brought up again." },
    }),
    input(Opportunity, ["customer", "title", "pipeline_stage"], {
      missing: { answer: "go-on", says: "A review is worth holding with no new sale in view." },
      notGoodEnough: { answer: "go-on", when: "the sale does not name the customer", says: "It cannot be tied to this customer, so it is not brought up." },
      changed: { answer: "go-on", says: "A review that was held stays as it was written, and the sale moves on its own record." },
      takenBack: { answer: "go-on", says: "A lost sale is not brought up again." },
    }),
  ],
  notYet: [{ input: CustomerAccount, meanwhile: "Nothing says yet who is a key customer or what was planned with them, so the review is held on the orders, the work, the cases and the open sales of the customer." }],
  writes: [writes(create(Interaction, "id", { ids: ["account-review-"] }), Interaction, {
    id: { by: "code", from: ["sales-order.customer"], says: "It starts with account-review, then the customer and the day, so one review is kept once and the next one has its own." },
    happened_at: { by: "code", from: [], says: "The time the note is opened for the review. Whoever held it puts another time there if it was held at another. A note with no outcome counts as no review held." },
    kind: { by: "code", from: [], says: "A meeting. Whoever held it changes that if it was a call or a visit." },
    direction: { by: "code", from: [], says: "Outbound, because the business asks for the review." },
    about: { by: "code", from: ["sales-order.customer"], says: "One line that says it was an account review and with whom." },
    customer: { by: "code", from: ["sales-order.customer"], says: "The customer the review was held with." },
    by: { by: "person", from: [], says: "Who held it. The person who tells about the review says so." },
    objective: { by: "worker", from: ["service-engagement.deliverables[].description", "service-engagement.deliverables[].due", "support-case.summary", "opportunity.title"], says: "What we want from the review, drafted from the work under way, the problems still open and the sales in view." },
    attendees: { by: "person", from: [], says: "Who else came from each side, by reference and with no contact details." },
    observations: { by: "person", from: [], says: "What has changed for the customer, one point each, as whoever held the review heard it." },
    outcome: { by: "person", from: [], says: "What was said and agreed, in the customer's own words where there are any." },
    follow_up: { by: "person", from: [], says: "What we promised, each with who does it and by when. Code refuses a promise with no day." },
  })],
  stillNeeds: [{ type: "customer-account", says: "The actions of both sides kept from one review to the next with what became of each, what the review changed in the plan, and the day of the next review." }],
  closes: ["Which account was reviewed, when, and who came from each side", "What has changed at the customer since the last review"],
  example: {
    now: "2026-05-12T14:00:00Z",
    business: [rec(SalesOrder, order), rec(SalesOrder, shopSale), rec(ServiceEngagement, work), rec(SupportCase, problem), rec(Opportunity, next)],
    leaves: stands,
    missing: [
      { input: SalesOrder, set: null },
      { input: ServiceEngagement, set: null, leaves: noWork },
      { input: SupportCase, set: null, leaves: noCase },
      { input: Opportunity, set: null, leaves: noSale },
    ],
    notGoodEnough: [
      { input: SalesOrder, set: { customer: undefined } },
      { input: ServiceEngagement, set: { deliverables: [spring] }, leaves: noDay },
      { input: SupportCase, set: { customer: undefined }, leaves: noCase },
      { input: Opportunity, set: { customer: undefined }, leaves: noSale },
    ],
    changed: [
      { input: SalesOrder, set: { status: "settled" }, leaves: stands },
      { input: ServiceEngagement, set: { deliverables: [{ ...spring, due: "2026-05-27" }] }, leaves: stands },
      { input: SupportCase, set: { status: "resolved" }, leaves: stands },
      { input: Opportunity, set: { pipeline_stage: "qualified" }, leaves: stands },
    ],
    takenBack: [
      { input: SalesOrder, set: { status: "void" } },
      { input: ServiceEngagement, set: { status: "cancelled" }, leaves: noWork },
      { input: SupportCase, set: { status: "closed" }, leaves: noCase },
      { input: Opportunity, set: { pipeline_stage: "lost" }, leaves: noSale },
    ],
  },
};
