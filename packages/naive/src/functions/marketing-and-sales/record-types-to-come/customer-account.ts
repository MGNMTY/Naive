// Customer account: what the business keeps in order to look after one customer, beside the relationship that says who it is.
// The whole business owns it, because Customer Service writes its contact points too.
import { E3_2_7_2, E3_2_7_4, E3_3_5_5, E3_4_2_4, E3_4_2_6, E3_4_2_11, E3_4_2_12, E3_5_2_1, E3_5_2_2, E3_5_2_3, E3_5_2_4, E3_5_2_5, E3_5_3_6, E3_5_4_2 } from "../handles.ts";
import { AGREED, type TypeToCome } from "./shape.ts";

const id = (description: string) => ({ type: "string", description, pattern: "^[a-z0-9-]+$" });
const text = (description: string) => ({ type: "string", description, minLength: 1 });
const day = (description: string) => ({ type: "string", description, format: "date" });
const money = (description: string) => ({
  type: "object", description, required: ["value", "currency"], additionalProperties: false,
  properties: { value: { type: "number", minimum: 0 }, currency: { type: "string", pattern: "^[A-Z]{3}$" } },
});
/** The three plans a customer can have, each drawn up by one activity. A customer can have none, one or all of them. */
const PLAN = (description: string) => ({ enum: ["long-term", "period", "key-account"], description: `${description}. long-term: the strategy of several years with a reseller. period: the sales plan of one period. key-account: the plan for keeping and growing a key customer` });

export const type: TypeToCome = {
  agreed: AGREED,
  addedSince: [
    "The whole business owns it, by the rule of EE-675 for a record written across functions.",
    "Customer service's product registration (6.3.1) writes it too.",
  ],
  owner: null,
  entry: {
    id: "customer-account",
    title: "Customer account",
    description: "What the business keeps in order to look after one customer: how closely it is looked after, whom to deal with there, where its contact details are kept, the goals and actions planned with it and its loyalty memberships. Who the customer is, who holds the relationship and where it stands are on the relationship it names. While a customer merge that nobody has taken back names an account as joined, that account keeps its state and is not worked: its planned contacts, reviews, goals, actions and memberships are looked after on the account that stays, so the customer is visited once. Customer Service writes its contact points too, when a customer registers a product (6.3.1), and nothing else on it. Billing terms and the credit limit are Finance's.",
    folder: "customers/customer-accounts",
    data: "master",
    lifecycle: "register",
    standard: "APQC PCF 8.0 3.4.2, 3.5.2 and 3.5.4.2 (key accounts, customer plans and account details); schema.org ProgramMembership (program, membershipNumber); DAMA-DMBOK2 (one agreed record for each customer)",
    source_role: "of-record",
    required: ["relationship"],
    properties: {
      relationship: id("The relationship id of this customer, which says who it is, who holds it on our side and where it stands"),
      care: {
        type: "object", required: ["level", "reason"], additionalProperties: false,
        description: "How much care the business chose to give this customer; left out while nobody has chosen",
        properties: {
          level: { enum: ["key", "standard"], description: "key: one of the few customers given the closest care. standard: looked at and given the same care as others" },
          reason: text("Why the customer was put at this level, in one line, with no personal details"),
          sponsor: id("Who in the leadership stands behind a key customer, by people record id"),
          review_on: day("The day the choice is looked at again"),
          ends_if: text("What would make the business stop giving this care, such as two years without an order"),
        },
      },
      planning: {
        type: "object", required: ["depth", "reason"], additionalProperties: false,
        description: "How deeply the business plans together with a customer that resells or buys in volume",
        properties: {
          depth: { enum: ["basics", "shared-plan", "joint-investment"], description: "basics: orders and terms only. shared-plan: both sides agree goals and actions. joint-investment: both sides also put in money or people" },
          reason: text("Why this depth suits the customer"),
        },
      },
      customer_business: {
        type: "object", required: ["does"], additionalProperties: false,
        description: "What the business has learned about how a business customer works and what matters to it",
        properties: {
          does: text("What the customer's business does and whom it serves, in one or two sentences"),
          earns_by: text("How the customer makes its money"),
          goals: { type: "array", description: "What the customer itself wants to reach with its business, which its purchases serve. What is planned together with it is in the goals of the account", items: text("One goal of the customer's own, in its own terms") },
          issues: { type: "array", description: "The issues that matter most to the customer, the most important first", items: text("One issue, in the customer's terms") },
        },
      },
      joint_view: {
        type: "array", description: "Where the two businesses stand together, one entry for each point and each side that sees it",
        items: {
          type: "object", required: ["kind", "seen_by", "point"], additionalProperties: false,
          properties: {
            kind: { enum: ["strength", "weakness", "opening", "threat"], description: "What sort of point it is for the two working together" },
            seen_by: { enum: ["us", "them"], description: "Which side sees it so" },
            point: text("The point, in one sentence"),
          },
        },
      },
      category_roles: {
        type: "array", description: "The part each product category plays for a customer that resells",
        items: {
          type: "object", required: ["category", "role"], additionalProperties: false,
          properties: {
            category: text("The product category, in the customer's own words"),
            role: text("What the category does for the customer, such as drawing visits or earning margin"),
          },
        },
      },
      contacts: {
        type: "array", description: "The people to deal with at the customer. A person is named by party id, never by contact details",
        items: {
          type: "object", required: ["party"], additionalProperties: false,
          properties: {
            party: id("The person, by party id; a private customer who speaks for themselves is named here too"),
            about: { type: "array", description: "The subjects this person is the one to speak to or tell about", items: text("One subject, such as deliveries, invoices or the shared promotion plan, with no personal details") },
            buying_role: { enum: ["initiator", "user", "influencer", "decider", "buyer", "gatekeeper", "affected"], description: "The part they play when the customer decides what to buy, across every sale and not only one" },
            known_by: { type: "array", description: "Who on our side knows them", items: id("One of our people, by people record id") },
            reach: {
              type: "object", required: ["ways"], additionalProperties: false,
              description: "How this person asked to be reached; what they agreed to receive is a consent and not kept here",
              properties: {
                ways: { type: "array", minItems: 1, description: "The ways they like, the best first", items: { enum: ["email", "phone-call", "text-message", "messaging-app", "post", "in-person"], description: "One way of reaching them" } },
                when: text("The days and hours that suit them, with the time zone and no other personal details"),
                language: { type: "string", description: "The language they want, as a code such as en or es", pattern: "^[a-z]{2,3}(-[A-Za-z0-9]+)*$" },
              },
            },
          },
        },
      },
      contact_points: {
        type: "array", description: "Where each address, phone number and email of the customer is kept. The detail itself stays in the outside system. Customer Service may write these too, when a customer registers a product",
        items: {
          type: "object", required: ["kind", "system", "reference"], additionalProperties: false,
          properties: {
            kind: { enum: ["post-address", "delivery-place", "phone", "email", "messaging-app"], description: "What sort of detail it is" },
            system: id("The connection id of the outside system that holds the detail"),
            reference: text("That system's own id for the detail or for the customer, never the detail itself"),
            person: id("Whose detail it is, by party id, when it belongs to one person"),
            uses: { type: "array", description: "What the detail is used for", items: { enum: ["billing", "delivery", "questions"], description: "One use" } },
          },
        },
      },
      contact_rhythm: {
        type: "array", description: "The visits and calls planned with this customer; each one that took place is an interaction. It is emptied when the relationship ends",
        items: {
          type: "object", required: ["kind", "every_days", "by"], additionalProperties: false,
          properties: {
            kind: { enum: ["visit", "call", "meeting", "message"], description: "What sort of contact is planned" },
            every_days: { type: "integer", minimum: 1, description: "How many days there are from one to the next" },
            by: id("Who makes the contact, by people record id"),
          },
        },
      },
      goals: {
        type: "array", description: "What is to be sold, won or kept with this customer. Left out while nobody has planned for it. Each activity that plans changes only the goals of its own plan",
        items: {
          type: "object", required: ["id", "plan", "statement", "measure", "by"], additionalProperties: false,
          properties: {
            id: id("A short name for the goal, unique in this account"),
            plan: PLAN("Which plan the goal belongs to"),
            statement: text("The goal, in one sentence"),
            measure: text("What is counted to see whether it is reached"),
            target: { type: "number", description: "The figure to reach, when what is counted is not money" },
            target_amount: money("The figure to reach, when what is counted is money"),
            by: day("The day by which it is to be reached"),
            metric: id("The metric id that reads the measure, when there is one"),
            good_for_customer: text("What the customer gains when the goal is reached"),
            strategy: text("The way chosen to reach the goal"),
          },
        },
      },
      not_doing: { type: "array", description: "What was considered for this customer over the coming years and will not be done", items: text("One thing that will not be done, with the reason") },
      actions: {
        type: "array", description: "The actions agreed for the customer as a whole, with or without a goal behind them; the actions of one sale stay on its opportunity",
        items: {
          type: "object", required: ["id", "from", "what", "side", "due"], additionalProperties: false,
          properties: {
            id: id("A short name for the action, unique in this account"),
            from: { enum: ["joint-session", "period", "key-account", "review"], description: "Where the action was agreed. joint-session: with the customer, planning together. period: in the plan for the sales of one period. key-account: in the plan for a key customer. review: when the plans were gone through" },
            what: text("What is to be done, with no personal details"),
            side: { enum: ["us", "them"], description: "Which side does it" },
            owner: id("Who does it on our side, by people record id"),
            contact: id("Who does it on the customer's side, by party id"),
            due: day("The day it is due"),
            done_on: day("The day it was done; left out while it is open"),
            result: text("What became of it, with no personal details"),
          },
        },
      },
      changes: {
        type: "array", description: "What was changed in a plan after a person agreed it, the oldest first. Left out while there is no plan",
        items: {
          type: "object", required: ["on", "plan", "what", "why"], additionalProperties: false,
          properties: {
            on: day("The day the change holds from"),
            plan: PLAN("Which plan was changed"),
            what: text("What is different now"),
            why: text("What called for the change"),
          },
        },
      },
      next_review: day("The day the goals and actions for this customer are next gone through"),
      memberships: {
        type: "array", description: "The loyalty programs the customer belongs or belonged to; the credit earned and used is on the loyalty entries",
        items: {
          type: "object", required: ["program", "joined_on"], additionalProperties: false,
          properties: {
            program: id("The loyalty program id"),
            number: text("The member number that is theirs alone, given when they buy; left out when the program gives none, such as a stamp card"),
            joined_on: day("The day they joined"),
            joined_through: id("The channel id through which they joined"),
            joined_at: text("Where in that channel they signed up, such as the till, the order page or a named event"),
            left_on: day("The day they left the program; left out while they belong to it"),
          },
        },
      },
    },
    refs: [
      { field: "care.sponsor", to: "people" },
      { field: "contacts[].party", to: "party" },
      { field: "contacts[].known_by[]", to: "people" },
      { field: "contact_points[].system", to: "connection" },
      { field: "contact_points[].person", to: "party" },
      { field: "contact_rhythm[].by", to: "people" },
      { field: "goals[].metric", to: "metric" },
      { field: "actions[].owner", to: "people" },
      { field: "actions[].contact", to: "party" },
      { field: "memberships[].program", to: "loyalty-program" },
      { field: "memberships[].joined_through", to: "channel" },
    ],
    still_open: { active: ["contacts", "contact_points", "contact_rhythm", "actions", "memberships"] },
    need_now: { discovery: 0, validation: 0.2, beachhead: 0.6, scale: 0.8, platform: 0.9 },
    why: "Once the same customers come back, the business has to know how closely to look after each, whom to speak to there and what was agreed, whoever answers them that day",
  },
  aFactBecause: "The business itself chose how closely to look after this customer, agreed goals and actions with it, enrolled it in a program and was told whom to speak to and how. None of that can be worked out from orders or exchanges, and the printed account plan is drawn from it.",
  nearest: [
    { type: "customer", differs: "customer holds only a name, a summary and a party, in a schema shared with two other types. It is still in use beside this type, and taking it away is a later step. Each customer then keeps its id here, its name and party are read from the relationship, and its summary is not carried over, because it is loose text. The twelve types with a reference to customer then point here, in the same field: interaction, opportunity, quote and sales-order, which are ours, and invoice, return-authorisation, service-engagement (client), service-level, shipment, support-case, survey-response and timesheet (entries[].customer), which other functions own and must agree to." },
    { type: "account", differs: "account says that a party is a client, a member or a partner and whether that is active. The relationship is to say that. account has no plan, no people, no care level and no membership, and the contract page keeps it for a login account." },
    { type: "partner", differs: "partner is an organization the business works with and may pay a fee to. It holds no goals, no memberships and no place for contact details, and a private customer is no partner." },
    { type: "opportunity", differs: "opportunity holds the people, the strategy and the actions of one sale and ends with it. This holds what lasts from one sale to the next." },
    { type: "marketing-plan", differs: "marketing-plan sets objectives for a period, a product, a segment or a channel, and cannot name one customer." },
  ],
  writers: [
    {
      activity: E3_2_7_2, fills: ["memberships"], reads: ["loyalty-program", "customer-account", "relationship", "channel"],
      missing: { answer: "stop", says: "Nobody can join a program that is not in force, and a member needs an account to be kept on." },
      notGoodEnough: { answer: "ask-its-maker", days: 5, says: "When the joining rule does not settle whether this customer may join, activity 3.2.7.1 wrote the rule and has to say." },
      changed: { answer: "go-on", says: "A member who joined under the older rules keeps the day and the number. What becomes of them is on the program's own change." },
      takenBack: { answer: "stop", says: "A program that has ended takes no new members, and those already in it stay on record." },
    },
    {
      activity: E3_3_5_5, fills: ["goals", "changes"], reads: ["customer-account", "metric-reading", "marketing-plan"],
      missing: { answer: "stop", says: "A goal is changed because a figure calls for it. With no figure, or with no goal set yet, there is nothing to change, and this activity never sets a first goal." },
      notGoodEnough: { answer: "wait", days: 14, says: "A figure that rests on too few customers may turn at the next reading, and a goal agreed with a customer is not moved for that." },
      changed: { answer: "start-again", says: "A newer reading may call for another change. The new proposal waits beside the goals a person agreed, whichever plan they belong to." },
      takenBack: { answer: "stop", says: "When the figure is withdrawn the change has lost its reason, so the agreed plan stands." },
    },
    {
      activity: E3_4_2_4, fills: ["planning", "joint_view", "category_roles", "goals", "not_doing"], reads: ["customer-account", "segment", "channel", "product", "goal"],
      missing: { answer: "go-on", says: "With no segment written yet, the strategy can rest on what the customer itself said, and the point is marked as seen by them." },
      notGoodEnough: { answer: "ask-its-maker", days: 10, says: "Goals of several years are set on what buyers in the customer's shops want, so the makers of the segment confirm a doubtful one first." },
      changed: { answer: "start-again", says: "The strategy is drafted again and waits beside the one a person agreed, since the customer may have been told of it. Only the goals of the long-term plan are drafted, and those of the other plans stay as they are." },
      takenBack: { answer: "stop", says: "When the channel is given up there is nothing to plan with this customer through it." },
    },
    {
      activity: E3_4_2_6, fills: ["actions"], reads: ["customer-account", "relationship", "campaign", "meeting"],
      missing: { answer: "wait", days: 14, says: "An action is only agreed once both sides have met or written, so it waits for that and is not made up by one side." },
      notGoodEnough: { answer: "ask-its-maker", days: 3, says: "An action without a side or a day cannot be held to, so whoever kept the notes is asked while they still remember." },
      changed: { answer: "go-on", says: "What was agreed that day stays. A later session adds its own actions and closes those of earlier sessions, and leaves the actions of the plans alone." },
      takenBack: { answer: "ask-its-maker", days: 3, says: "When a campaign is called off, both sides have to say whether the actions for it still stand." },
    },
    {
      activity: E3_4_2_11, fills: ["contacts[].party", "contacts[].buying_role", "contacts[].known_by", "goals", "actions"], reads: ["customer-account", "relationship", "product", "sales-order", "opportunity", "budget"],
      missing: { answer: "go-on", says: "A customer who has not ordered yet can still have goals. They start from nothing and say so." },
      notGoodEnough: { answer: "use-another", says: "When orders cover less than a year, the open opportunities show what the customer means to buy." },
      changed: { answer: "start-again", says: "The goals of the period plan are drafted again and wait beside the agreed ones until a person takes them. The goals of the other two plans are read and never changed here." },
      takenBack: { answer: "stop", says: "When the relationship is ended there is nobody to plan sales with." },
    },
    {
      activity: E3_4_2_12, fills: ["contacts[].party", "contacts[].about"], reads: ["customer-account", "campaign"],
      missing: { answer: "stop", says: "With no event or plan to announce, nobody at the customer has to be told anything." },
      notGoodEnough: { answer: "ask-its-maker", days: 3, says: "When it is not clear whom the plan touches at the customer, the person here who knows them is asked before anything goes out." },
      changed: { answer: "start-again", says: "Another date or another part of the plan may concern other people, so the list of those to tell is gone through again." },
      takenBack: { answer: "go-on", says: "Whom to speak to on a subject stays true when one event is called off." },
    },
    {
      activity: E3_5_2_1, fills: ["care"], reads: ["customer-account", "sales-order", "metric-reading", "policy"],
      missing: { answer: "wait", days: 30, says: "Customers are weighed on what they bought. Until there are orders, nobody is singled out." },
      notGoodEnough: { answer: "ask-its-maker", days: 5, says: "Close care costs time and money, so a doubtful figure is checked by whoever worked it out before a person chooses." },
      changed: { answer: "go-on", says: "A key customer does not lose its place over one figure. The choice is looked at again on its review day." },
      takenBack: { answer: "start-again", says: "When orders are voided the reason may no longer hold, so a new proposal waits beside the choice a person made." },
    },
    {
      activity: E3_5_2_2, fills: ["customer_business", "contacts[].party", "contacts[].buying_role", "goals", "actions"], reads: ["customer-account", "relationship", "opportunity", "support-case", "interaction"],
      missing: { answer: "go-on", says: "A plan can be drafted from the orders and the cases alone. What the customer has not told us is left out and shows as missing." },
      notGoodEnough: { answer: "ask-its-maker", days: 5, says: "What matters most to the customer is not guessed. The person who spoke with them is asked." },
      changed: { answer: "start-again", says: "New goals for the key account plan wait beside the ones a person agreed, because people here and there already work by them. The long-term and the period goals are not touched." },
      takenBack: { answer: "stop", says: "When the customer is no longer a key customer, no key account plan is drafted and the last one stays as it was." },
    },
    {
      activity: E3_5_2_3, fills: ["actions", "changes", "next_review"], reads: ["customer-account", "sales-order", "metric-reading", "service-engagement", "interaction"],
      missing: { answer: "wait", days: 14, says: "A review without the customer's side says little, so it waits for the session to take place. With no plan yet, the session still leaves its actions and the next day, and no change is written." },
      notGoodEnough: { answer: "go-on", says: "A review is held on the day it is due with the figures there are, and a missing one becomes an action." },
      changed: { answer: "go-on", says: "The review keeps what it settled that day. It alone marks any action done, wherever that action was agreed, and it words anew only its own." },
      takenBack: { answer: "ask-its-maker", days: 5, says: "When an exchange the review rests on is withdrawn, the person who held it says whether the change it led to still stands." },
    },
    {
      activity: E3_5_2_4, fills: ["contacts[].party", "contacts[].about", "contacts[].reach", "contact_rhythm"], reads: ["customer-account", "relationship", "interaction"],
      missing: { answer: "go-on", says: "With no past exchange the rhythm of a new customer is set by the level of care alone." },
      notGoodEnough: { answer: "ask-its-maker", days: 3, says: "A wish to be reached another way is respected, so an unclear note is checked with whoever took it." },
      changed: { answer: "start-again", says: "What a person last asked for counts, so the way and the rhythm are set again from it." },
      takenBack: { answer: "start-again", says: "When the relationship is ended, contact_rhythm is emptied, so no planned visit or call is left behind. What took place stays on the interactions." },
    },
    // It fills only the relationship when it opens an account or points it at another one. It writes the other fields only
    // when it carries out or undoes a customer merge a person agreed.
    {
      activity: E3_5_2_5, fills: ["relationship", "care", "planning", "customer_business", "joint_view", "category_roles", "contacts", "contact_points", "contact_rhythm", "goals", "not_doing", "actions", "changes", "next_review", "memberships"], reads: ["customer-account", "relationship", "customer-merge", "sales-order", "party"],
      missing: { answer: "stop", says: "An account is opened for a customer the business knows. With no relationship there is nobody to open it for." },
      notGoodEnough: { answer: "ask-its-maker", days: 5, says: "When the relationship may be one we have an account for already, whoever opened it is asked before a second account is made." },
      changed: { answer: "start-again", says: "When the relationship is replaced by another for the same customer, the account is pointed at the new one, and a person agrees it. When a person agreed a merge, the values it says were believed and the open goals and actions, the planned contacts and the memberships of each joined account are written on the account that stays. When a merge is taken back they are put back. Outside a merge it writes none of them." },
      takenBack: { answer: "go-on", says: "When the relationship is ended the account stays, because old orders and entries still name it. A person retires it." },
    },
    {
      activity: E3_5_3_6, fills: ["customer_business.does", "customer_business.goals"], reads: ["customer-account", "relationship", "opportunity", "interaction"],
      missing: { answer: "wait", days: 3, says: "A first buyer may have no account yet, so it waits for activity 3.5.2.5 to open one. The offer goes on meanwhile from what the buyer said." },
      notGoodEnough: { answer: "ask-its-maker", days: 3, says: "An offer built on a guess about what the customer is after misses it, so whoever spoke with the buyer is asked." },
      changed: { answer: "start-again", says: "When a later talk shows other goals, the new words wait beside the ones a person agreed, and the next offer rests on them." },
      takenBack: { answer: "go-on", says: "What the customer's business does stays true when one sale is given up." },
    },
    {
      activity: E3_5_4_2, fills: ["relationship", "contacts[].party", "contacts[].about", "contact_points"], reads: ["customer-account", "relationship", "sales-order", "connection", "interaction"],
      missing: { answer: "ask-its-maker", days: 2, says: "An order cannot be sent to nobody, so whoever took it asks the customer whom to deal with and where." },
      notGoodEnough: { answer: "ask-its-maker", days: 2, says: "When a message or a delivery comes back, the customer is asked for the right detail before the next one goes out." },
      changed: { answer: "start-again", says: "The pointer is set again to where the newer detail is kept. The outside system keeps the old one." },
      takenBack: { answer: "start-again", says: "A person who has left the customer, or asked to be taken off, is taken off here and their details are pointed at no more." },
    },
  ],
  closes: [
    { activity: E3_2_7_2, item: "Each member's registration: member number, date joined and where they signed up", fields: ["memberships[].number", "memberships[].joined_on", "memberships[].joined_through", "memberships[].joined_at"] },
    { activity: E3_2_7_4, item: "Who joined, through which channel, and who has left", fields: ["memberships[].joined_on", "memberships[].joined_through", "memberships[].left_on"] },
    { activity: E3_4_2_4, item: "How deeply this customer is planned with, from the basics to joint investment, and why", fields: ["planning.depth", "planning.reason"] },
    { activity: E3_4_2_4, item: "Where the two businesses stand together: strengths, weaknesses, openings and threats seen from both sides", fields: ["joint_view[].kind", "joint_view[].seen_by", "joint_view[].point"] },
    { activity: E3_4_2_4, item: "The role each product category plays for the customer, such as drawing visits or earning margin", fields: ["category_roles[].category", "category_roles[].role"] },
    { activity: E3_4_2_4, item: "The long-term objectives for the customer, each with a measure, a target and a date", fields: ["goals[].statement", "goals[].measure", "goals[].target", "goals[].target_amount", "goals[].by"] },
    { activity: E3_4_2_4, item: "The strategies chosen to reach them, and what will not be done", fields: ["goals[].strategy", "not_doing"] },
    { activity: E3_4_2_6, item: "Each action agreed, which side holds it, when it is due and whether it is done", fields: ["actions[].what", "actions[].side", "actions[].due", "actions[].done_on"] },
    { activity: E3_4_2_11, item: "The people at the customer who decide and influence, and who on our side knows each", fields: ["contacts[].party", "contacts[].buying_role", "contacts[].known_by"] },
    { activity: E3_4_2_11, item: "The sales objectives for this customer, near and long term, each with a number and a date", fields: ["goals[].statement", "goals[].target", "goals[].target_amount", "goals[].by"] },
    { activity: E3_4_2_11, item: "The strategy for reaching each objective", fields: ["goals[].strategy"] },
    { activity: E3_4_2_11, item: "The actions this period, each with an owner and a due date", fields: ["actions[].what", "actions[].owner", "actions[].contact", "actions[].due"] },
    { activity: E3_4_2_12, item: "Who has to be told at each customer", fields: ["contacts[].party", "contacts[].about"] },
    { activity: E3_5_2_1, item: "The tier the account was put in and the one-line reason", fields: ["care.level", "care.reason"] },
    { activity: E3_5_2_1, item: "Who sponsors the account, when the choice is next reviewed and what would end it", fields: ["care.sponsor", "care.review_on", "care.ends_if"] },
    { activity: E3_5_2_2, item: "What the customer's business is, how it makes money and the issues that matter most to it, in order", fields: ["customer_business.does", "customer_business.earns_by", "customer_business.issues"] },
    { activity: E3_5_2_2, item: "The people at the customer who matter to the plan and the part each plays in a decision", fields: ["contacts[].party", "contacts[].buying_role"] },
    { activity: E3_5_2_2, item: "The goals for the account, short and long, and why each is good for the customer", fields: ["goals[].statement", "goals[].by", "goals[].good_for_customer"] },
    { activity: E3_5_2_2, item: "What is done next for the account as a whole, by whom and by when", fields: ["actions[].what", "actions[].owner", "actions[].contact", "actions[].due"] },
    { activity: E3_5_2_3, item: "The actions agreed, each with an owner, a due date and what became of it", fields: ["actions[].what", "actions[].owner", "actions[].contact", "actions[].due", "actions[].done_on", "actions[].result"] },
    { activity: E3_5_2_3, item: "What the review changed in the plan and when the next one is due", fields: ["changes[].on", "changes[].what", "changes[].why", "next_review"] },
    { activity: E3_5_2_4, item: "Whom to contact at the customer on which subject, and how each likes to be reached", fields: ["contacts[].party", "contacts[].about", "contacts[].reach.ways", "contacts[].reach.when", "contacts[].reach.language"] },
    { activity: E3_5_2_4, item: "The visits and calls planned with each customer, how often and by whom", fields: ["contact_rhythm[].kind", "contact_rhythm[].every_days", "contact_rhythm[].by"] },
    { activity: E3_5_3_6, item: "What the customer's business does and whom it serves", fields: ["customer_business.does"] },
    { activity: E3_5_3_6, item: "The goals of the customer's own that the purchase serves", fields: ["customer_business.goals"] },
    { activity: E3_5_4_2, item: "Where the addresses, phone numbers and emails are kept", fields: ["contact_points[].kind", "contact_points[].system", "contact_points[].reference", "contact_points[].person", "contact_points[].uses"] },
    { activity: E3_5_4_2, item: "The people to deal with there and what each is for", fields: ["contacts[].party", "contacts[].about"] },
  ],
  waitingRefs: [{ field: "relationship", to: "relationship" }],
  dropped: [
    { what: "owner and plan.owner", why: "The relationship names who holds the customer on our side, as section 8 of the contract page says. A second name could disagree with it." },
    { what: "key.level possible", why: "A customer nobody has chosen yet is one with no care level. A proposal waits as a draft for a person." },
    { what: "key.decision", why: "The level, the reason and the review day are the decision. A second record would say the same." },
    { what: "contact_wishes for the whole customer", why: "Each person is reached in their own way, so the wish sits with the person under contacts." },
    { what: "contact_points id, checked_on, works and replaces", why: "The outside system holds the detail and its history, and the pointer is simply set to the newer one." },
    { what: "service_wishes", why: "Only Supply Chain and Customer Service would write them, and no content of ours asks for them." },
    { what: "memberships unspent and after_leaving", why: "What is unspent is the sum of the loyalty entries, and what lapsed on leaving is an entry of its own." },
    { what: "memberships consent", why: "The drafted consent type names the person and the loyalty program itself, so the link is there already." },
    { what: "goals quantity, unit and if_behind", why: "measure and target say the first two, as on the marketing plan. What is done when a figure lags is on the metric." },
    { what: "plan price_list, service_level, campaigns, contents and category", why: "A service level and a campaign name their customers themselves, a quote names its prices and an interaction the pieces shown. The part of a category is now category_roles." },
    { what: "plan as one block, with its first and last day", why: "Three activities each draw up a plan of their own, and actions are agreed where there is no plan. Each goal says its day and its plan, and each action where it was agreed." },
    { what: "plan.means and plan.money", why: "No content asks for stock, space or people. The money set aside for a customer is a line of Finance's budget, whose source can name this account." },
    { what: "segment", why: "A segment's definition places a buyer with no judgment, and a customer can fit several, so the groups it is in are worked out from the definitions." },
    { what: "plan.changed_by_role and plan.changes told and told_how", why: "Who may change a plan is on the decision rights, and telling people is an interaction or a message." },
    { what: "held_facts", why: "Which facts are kept about customers, what they mean, where and for how long is the same for every customer and sits on the business's data model." },
    { what: "problems and checked_on", why: "What a quality check found is a metric reading, and the day a record was last confirmed is in the freshness log." },
    { what: "merged_into", why: "The customer merge says which accounts were joined and which one stays, and whether an account is worked now is read from it." },
    { what: "closing", why: "The relationship says when it ended, and the drafted data erasure says what was destroyed." },
  ],
  examples: [
    { id: "test-account-one", status: "proposed", relationship: "test-relationship-one", actions: [{ id: "test-action-first", from: "joint-session", what: "Test action: send samples", side: "us", due: "2031-02-01" }] },
    {
      id: "test-account-two", status: "active", updated: "2031-05-06", relationship: "test-relationship-two", 
      care: { level: "key", reason: "Test reason: the largest buyer in the test region", sponsor: "test-person-lead", review_on: "2032-01-15", ends_if: "Test rule: a year without an order" },
      planning: { depth: "shared-plan", reason: "Test reason: both sides promote together" },
      customer_business: { does: "Test shops that sell household goods to families in the test region", earns_by: "Test margin on what is sold in the shops", goals: ["Test goal of theirs: open two more shops"], issues: ["Test issue: empty shelves", "Test issue: fewer visits"] },
      joint_view: [
        { kind: "strength", seen_by: "us", point: "Test point: orders are steady" },
        { kind: "threat", seen_by: "them", point: "Test point: deliveries come late before holidays" },
      ],
      category_roles: [{ category: "Test soaps", role: "Draws visits" }],
      contacts: [{ party: "test-party-buyer", about: ["orders", "the shared promotion plan"], buying_role: "decider", known_by: ["test-person-seller"], reach: { ways: ["email", "phone-call"], when: "Test mornings, America/Chicago", language: "en" } }],
      contact_points: [{ kind: "email", system: "test-connection-mail", reference: "test-contact-17", person: "test-party-buyer", uses: ["questions"] }],
      contact_rhythm: [{ kind: "visit", every_days: 30, by: "test-person-seller" }],
      goals: [
        { id: "test-goal-range", plan: "long-term", statement: "Test goal: be in every test shop", measure: "Test shops that sell us", target: 12, by: "2033-12-31", strategy: "Test strategy: start with the largest test shops" },
        { id: "test-goal-sales", plan: "period", statement: "Test goal: sell more in the shops that have us", measure: "Orders in the year", target_amount: { value: 12000, currency: "USD" }, by: "2031-12-31", good_for_customer: "Test gain: fewer empty shelves", strategy: "Test strategy: one delivery a week" },
      ],
      not_doing: ["Test choice: no exclusive range, because it ties up stock"],
      actions: [
        { id: "test-action-shelf-plan", from: "period", what: "Test action: send the shelf plan", side: "us", owner: "test-person-seller", due: "2031-02-01", done_on: "2031-01-28", result: "Test result: used in all test shops" },
        { id: "test-action-dates", from: "joint-session", what: "Test action: name the dates of the test promotion", side: "them", contact: "test-party-buyer", due: "2031-06-01" },
      ],
      changes: [{ on: "2031-04-01", plan: "period", what: "Test change: two deliveries a week", why: "Test reason: shelves ran empty in March" }],
      next_review: "2031-07-01",
      memberships: [{ program: "test-program", number: "TEST-0002", joined_on: "2031-02-10", joined_through: "test-channel-shop", joined_at: "Test till" }],
    },
  ],
};
