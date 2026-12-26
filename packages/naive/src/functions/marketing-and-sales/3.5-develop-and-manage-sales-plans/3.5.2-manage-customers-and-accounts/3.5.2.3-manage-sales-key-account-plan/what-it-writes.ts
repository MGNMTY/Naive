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
const work: ServiceEngagement = { id: "test-workshops", client: "test-bakery", title: "Test workshops for Test Bakery", status: "active", deliverables: [{ id: "test-spring", description: "The spring test workshop", acceptance: "The owner says it was held as agreed", due: "2026-05-20", status: "planned" }] };
const problem: SupportCase = { id: "test-case-1", opened: "2026-05-04T10:00:00Z", channel: "email", kind: "problem", customer: "test-bakery", summary: "The test workbooks came late", status: "open" };
const next: Opportunity = { id: "test-second-shop", title: "Test workshop for the second shop", account: "test-bakery", customer: "test-bakery", pipeline_stage: "lead", source: "inbound", created: "2026-05-01T09:00:00Z" };

const aboutWork = "Agree the day of the spring test workshop", aboutCase = "settle the late test workbooks", aboutNext = "hear what the second shop needs";
const review: Interaction = {
  id: "account-review-test-bakery-2026-05-12", happened_at: "2026-05-12T14:00:00Z", kind: "meeting", direction: "outbound", about: "Account review with Test Bakery", customer: "test-bakery", by: "test-ana",
  objective: `${aboutWork}, ${aboutCase} and ${aboutNext}`,
  attendees: [{ side: "ours", person: "test-ben", role: "runs the workshops" }, { side: "theirs", party: "test-owner", role: "shop owner" }],
  observations: [{ kind: "other", text: "They open a second shop in the autumn" }],
  outcome: "The spring day stands, and they want the test workbooks a week before it",
  follow_up: [{ action: "Send the test workbooks", owner: "test-ben", due: "2026-05-13" }],
};

export const specification: Specification = {
  activity: E3_5_2_3,
  says: "Each review held with a customer about how things stand is kept as one dated interaction: who came from each side, what we wanted from it, what has changed for them, what was said and what was promised; how far the plan has got stays worked out from the orders, the work and the cases.",
  inputs: [
    input(SalesOrder, ["customer", "status", "lines"], {
      missing: { answer: "stop", says: "Someone who has bought nothing has no account to review. The first accepted order starts it." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "the order does not name its customer", says: "A review has to be with somebody, so whoever took the order is asked who placed it." },
      changed: { answer: "go-on", says: "A review that was held stays as it was written. The change is taken up in the next one." },
      takenBack: { answer: "stop", says: "With its only order void, the customer has no account to review." },
    }),
    input(ServiceEngagement, ["client", "title", "status", "deliverables"], {
      missing: { answer: "go-on", says: "A customer who buys only goods has no work under way, and the review covers the rest." },
      notGoodEnough: { answer: "go-on", when: "a piece of work has no day it is due", says: "The missing day is one more thing to settle in the review." },
      changed: { answer: "go-on", says: "A review that was held stays as it was written. Where the work stands is always read from the work itself." },
      takenBack: { answer: "go-on", says: "Cancelled work is left out of what we want from the review, unless the customer raises it." },
    }),
    input(SupportCase, ["customer", "summary", "status"], {
      missing: { answer: "go-on", says: "No case means no problem was reported, and the review covers the rest." },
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
  notYet: [{ input: CustomerAccount, meanwhile: "There is no plan to read, so the review is held on the orders, the work, the cases and the open sales of the customer." }],
  writes: [writes(create(Interaction, "id", { ids: ["account-review-"] }), Interaction, {
    id: { by: "code", from: ["sales-order.customer"], says: "It starts with account-review, then the customer and the day, so one review is kept once." },
    happened_at: { by: "code", from: [], says: "The day and time the review was held. Nothing is written before that." },
    kind: { by: "worker", from: [], says: "Whether it was a meeting, a call or a visit." },
    direction: { by: "code", from: [], says: "Outbound, because the business asks for the review." },
    about: { by: "code", from: ["sales-order.customer"], says: "One line that says it was an account review and with whom." },
    customer: { by: "code", from: ["sales-order.customer"], says: "The customer the review was held with." },
    by: { by: "worker", from: [], says: "Who held it, as they report it." },
    objective: { by: "worker", from: ["service-engagement.deliverables[].description", "service-engagement.deliverables[].status", "support-case.summary", "support-case.status", "opportunity.title"], says: "What we want from the review, drafted before it is held from the work under way, the problems still open and the sales in view." },
    attendees: { by: "worker", from: [], says: "Who came from each side, by reference and with no contact details." },
    observations: { by: "worker", from: [], says: "What has changed for the customer, one point each, from the notes of whoever held the review." },
    outcome: { by: "worker", from: [], says: "What was said and agreed, from the same notes and in the customer's own words where there are any." },
    follow_up: { by: "worker", from: [], says: "What we promised, each with who does it and by when. Code refuses a promise with no day." },
  })],
  stillNeeds: [{ type: "customer-account", says: "The actions of both sides kept from one review to the next with what became of each, what the review changed in the plan, and the day of the next review." }],
  closes: ["Which account was reviewed, when, and who came from each side", "What has changed at the customer since the last review"],
  example: {
    business: [rec(SalesOrder, order), rec(ServiceEngagement, work), rec(SupportCase, problem), rec(Opportunity, next)],
    leaves: [rec(Interaction, review)],
    missing: [
      { input: SalesOrder, set: null },
      { input: ServiceEngagement, set: null, leaves: [rec(Interaction, { ...review, objective: `Settle the late test workbooks and ${aboutNext}` })] },
      { input: SupportCase, set: null, leaves: [rec(Interaction, { ...review, objective: `${aboutWork} and ${aboutNext}` })] },
      { input: Opportunity, set: null, leaves: [rec(Interaction, { ...review, objective: `${aboutWork} and ${aboutCase}` })] },
    ],
    notGoodEnough: [
      { input: SalesOrder, set: { customer: undefined } },
      { input: SupportCase, set: { customer: undefined }, leaves: [rec(Interaction, { ...review, objective: `${aboutWork} and ${aboutNext}` })] },
    ],
    changed: [{ input: SupportCase, set: { status: "resolved", resolved: "2026-05-14T09:00:00Z" }, leaves: [rec(Interaction, review)] }],
    takenBack: [
      { input: SalesOrder, set: { status: "void" } },
      { input: Opportunity, set: { pipeline_stage: "lost" }, leaves: [rec(Interaction, { ...review, objective: `${aboutWork} and ${aboutCase}` })] },
    ],
  },
};
