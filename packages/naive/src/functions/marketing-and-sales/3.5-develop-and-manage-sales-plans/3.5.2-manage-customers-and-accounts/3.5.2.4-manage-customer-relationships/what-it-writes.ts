// What 3.5.2.4 "Manage customer relationships" is to write. It is specified and not built: how each customer stands belongs
// on the relationship, which is not in the data model yet, and what passes between the two sides is kept nowhere.
import { create } from "../../../../../engine/program/acts.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { E3_5_2_4 } from "../../../handles.ts";
import { input, rec, writes, type Specification } from "../../../what-an-activity-writes.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

const order: SalesOrder = { id: "test-order-1", status: "settled", customer: "test-bakery", issue_date: "2026-04-02", lines: [{ id: "test-line-1", description: "Test workshop", quantity: 1 }] };
const work: ServiceEngagement = { id: "test-workshop-spring", client: "test-bakery", title: "The spring test workshop", status: "closed", end: "2026-05-20", deliverables: [{ id: "test-day", description: "The workshop day", acceptance: "The owner says it was held as agreed", status: "accepted" }] };
const solved: SupportCase = { id: "test-case-1", opened: "2026-05-04T10:00:00Z", channel: "email", kind: "problem", customer: "test-bakery", summary: "The test workbooks came late", status: "resolved", resolution: "New test workbooks were sent" };
const earlier: Interaction = { id: "contact-test-bakery-2026-05-06", happened_at: "2026-05-06T09:00:00Z", kind: "call", direction: "outbound", about: "The late test workbooks", customer: "test-bakery", by: "test-ana", follow_up: [{ action: "Call again after the workshop", owner: "test-ana", due: "2026-05-27" }] };

const contact = {
  id: "contact-test-bakery-2026-05-27", happened_at: "2026-05-27T09:30:00Z", kind: "call" as const, direction: "outbound" as const, about: "How the spring test workshop went", customer: "test-bakery", by: "test-ana",
  objective: "Hear whether the workshop did what they hoped and whether the new test workbooks came", outcome: "They were pleased and asked for an autumn day", follow_up: [{ action: "Send two autumn days to choose from", owner: "test-ana", due: "2026-06-03" }],
};
const kept: Interaction = { ...contact, in_reply_to: "contact-test-bakery-2026-05-06" };
const noWork: Interaction = { ...kept, about: "How things are going", objective: "Hear whether the new test workbooks came" };
const noCase: Interaction = { ...kept, objective: "Hear whether the workshop did what they hoped" };
const noEarlier: Interaction = contact;

export const specification: Specification = {
  activity: E3_5_2_4,
  says: "Each time a person is in touch with a customer to look after the relationship, one dated interaction keeps why, what was said and what was promised, and points at the earlier promise it carries out; sales calls, order questions and support cases stay where they are kept already.",
  inputs: [
    input(SalesOrder, ["customer", "status", "lines"], {
      missing: { answer: "stop", says: "Someone who has bought nothing is not a customer yet, and a sales call covers them. The first accepted order starts it." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, when: "the order does not name its customer", says: "Nobody can be contacted about an order with no name on it, so whoever took it is asked who placed it." },
      changed: { answer: "go-on", says: "A contact that took place stays as it was written. A new order can be the reason for the next one." },
      takenBack: { answer: "stop", says: "With its only order void, there is no customer to keep up with." },
    }),
    input(ServiceEngagement, ["client", "title", "status", "end"], {
      missing: { answer: "go-on", says: "A customer who buys only goods still gets a call, about something else." },
      notGoodEnough: { answer: "go-on", when: "the work has no end day", says: "The contact is made without naming the end of the work." },
      changed: { answer: "go-on", says: "A contact that took place stays as it was written, and the work moves on its own record." },
      takenBack: { answer: "go-on", says: "Cancelled work is not given as the reason for a call." },
    }),
    input(SupportCase, ["customer", "summary", "status", "resolution"], {
      missing: { answer: "go-on", says: "No case means no problem was reported, so the contact is about the rest." },
      notGoodEnough: { answer: "go-on", when: "the case does not name its customer", says: "It cannot be tied to this customer, so it is not mentioned." },
      changed: { answer: "go-on", says: "A contact that took place stays as it was written, and the case moves on its own record." },
      takenBack: { answer: "go-on", says: "A case that is gone is not mentioned." },
    }),
    input(Interaction, ["customer", "happened_at", "follow_up"], {
      missing: { answer: "go-on", says: "With no earlier contact there is no promise to carry out, and this is the first one kept." },
      notGoodEnough: { answer: "go-on", when: "the earlier contact promised nothing", says: "The new contact stands by itself and points at no promise." },
      changed: { answer: "go-on", says: "What was said before is not rewritten, and neither is this contact." },
      takenBack: { answer: "go-on", says: "The new contact points at no promise when the earlier one is gone." },
    }),
  ],
  notYet: [{ input: Relationship, meanwhile: "The customer is the one named on the order, and nothing says yet how the relationship stands." }],
  writes: [writes(create(Interaction, "id", { ids: ["contact-"] }), Interaction, {
    id: { by: "code", from: ["sales-order.customer"], says: "It starts with contact, then the customer and the day, so one contact is kept once." },
    happened_at: { by: "code", from: [], says: "The day and time it took place. Nothing is written before that." },
    kind: { by: "worker", from: [], says: "Whether it was a call, a visit, an email or another exchange." },
    direction: { by: "worker", from: [], says: "Whether we got in touch or they did." },
    about: { by: "worker", from: ["service-engagement.title", "sales-order.lines[].description"], says: "What it was about, in one line." },
    customer: { by: "code", from: ["sales-order.customer"], says: "The customer it was with." },
    by: { by: "worker", from: [], says: "Who on our side made or took the contact, as they report it." },
    objective: { by: "worker", from: ["service-engagement.status", "support-case.summary", "support-case.status"], says: "Why we get in touch, drafted before the contact is made." },
    outcome: { by: "worker", from: [], says: "What was said, from the notes of whoever spoke with them and in the customer's own words where there are any." },
    follow_up: { by: "worker", from: [], says: "What was promised, each with who does it and by when. Code refuses a promise with no day." },
    in_reply_to: { by: "code", from: ["interaction.follow_up[].action", "interaction.follow_up[].due"], says: "The earlier contact whose promise this one carries out. A promise that no later contact points at is still open." },
  })],
  stillNeeds: [
    { type: "relationship", says: "How each customer stands, since when, and each move of it, which only a person makes." },
    { type: "customer-account", says: "Who on our side holds the relationship, whom to reach on which subject, how each likes to be reached, and how often they are to be seen." },
  ],
  closes: ["A dated line for every contact, with what was said", "What was promised in a contact and whether it was done"],
  example: {
    business: [rec(SalesOrder, order), rec(ServiceEngagement, work), rec(SupportCase, solved), rec(Interaction, earlier)],
    leaves: [rec(Interaction, kept)],
    missing: [
      { input: SalesOrder, set: null },
      { input: ServiceEngagement, set: null, leaves: [rec(Interaction, noWork)] },
      { input: SupportCase, set: null, leaves: [rec(Interaction, noCase)] },
      { input: Interaction, set: null, leaves: [rec(Interaction, noEarlier)] },
    ],
    notGoodEnough: [
      { input: SalesOrder, set: { customer: undefined } },
      { input: Interaction, set: { follow_up: undefined }, leaves: [rec(Interaction, noEarlier)] },
    ],
    changed: [{ input: SupportCase, set: { status: "closed" }, leaves: [rec(Interaction, kept)] }],
    takenBack: [
      { input: SalesOrder, set: { status: "void" } },
      { input: ServiceEngagement, set: { status: "cancelled" }, leaves: [rec(Interaction, noWork)] },
    ],
  },
};
