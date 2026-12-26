// The record types Service Delivery's documents need and no definition holds yet. A specification, NOT AGREED YET:
// the shapes are in new-record-type-shapes.ts, nothing registers them, and they move into record-types.json only after a
// person agrees them. new-record-types-test.ts says what has to be true once they are built.
//
// Each was drafted on December 23 and is checked here against one rule: a record is a fact the business asserts, not a
// document, a section of one, or a figure worked out from other records.

/** One content of the document register (document-contents.json) the type closes, and the fields that hold it. */
export interface Closes { readonly activity: string; readonly item: string; readonly fields: readonly string[] }
export interface NewType {
  readonly id: string;
  /** What the business relies on for years, what happens once, or a list others are sorted by. */
  readonly class: "master" | "transactional" | "reference";
  /** The fact it asserts, and why no record type today holds it. */
  readonly fact: string;
  /** Why that is its class. */
  readonly classed: string;
  /** The activities of this function whose elements will name it as an output. */
  readonly writers: readonly string[];
  readonly closes: readonly Closes[];
  /** What another function asked it to hold, by that function's activity. The contents are in that function's own register. */
  readonly asked_for?: readonly { readonly activity: string; readonly needs: string; readonly fields: readonly string[] }[];
  /** What a shared file needs before it can be registered. */
  readonly shared: readonly string[];
}

const at = (activity: string, item: string, ...fields: string[]): Closes => ({ activity, item, fields });

export const NEW_TYPES: readonly NewType[] = [
  { id: "service-system", class: "master",
    fact: "this service is delivered on these parts, this person answers for each, and it was tried and put live on this day; a service offer says what is needed and never what fills the need",
    classed: "it stays true for as long as the service is sold, and every run points at it",
    writers: ["5.3.1", "5.3.2"],
    closes: [
      at("5.1.2.4", "The suppliers and tools each service cannot be delivered without", "parts[].supplier", "parts[].connection", "parts[].fixed_asset", "parts[].needed_for"),
      at("5.2.2.5", "Which services stop without it", "offer", "parts[]"),
      at("5.3.1", "The outside tools, systems and suppliers it runs on, and who answers for the whole", "parts[].connection", "parts[].supplier", "parts[].needed_for", "owner"),
      at("5.3.1", "The equipment, places and people it needs, with who answers for each", "parts[].fixed_asset", "parts[].lease", "parts[].role", "parts[].owner"),
      at("5.3.1", "How much work it can carry, set beside the demand expected", "capacity.amount", "capacity.unit", "capacity.per"),
      at("5.3.2", "A trial run, with what was tried and whether it passed", "trial.on", "trial.tried", "trial.passed", "trial.evidence"),
    ],
    shared: ["the lifecycle shape `system` in lifecycle-shapes.json, with the five states the view names: planned, starting, live, held, retired"] },
  { id: "service-run", class: "transactional",
    fact: "this visit, session or job was due then, for this customer, and it was done, broken off or missed; an engagement holds work delivered once, and an incident only what went wrong",
    classed: "it happens on one day and is never corrected into another one",
    writers: ["5.3.3", "5.3.4"],
    closes: [
      at("5.1.1.2", "Why each missed target was missed", "shortfall.cause", "shortfall.caused_by", "shortfall.service_level", "shortfall.target"),
      at("5.3.3", "Which customer it was for, and which service they had bought", "customer", "offer", "sales_order"),
      at("5.3.3", "When it was due, and when it started and ended", "due", "due_end", "started_at", "ended_at"),
      at("5.3.3", "Who did the work", "performers[]", "supplier"),
      at("5.3.3", "What was done, against the steps the service calls for", "steps_done[].step", "steps_done[].done"),
      at("5.3.3", "Whether it was done, missed or broken off, and why", "ended_at", "interruptions[].what", "shortfall.what", "shortfall.cause"),
      at("5.3.3", "The customer's word that they received it", "confirmed_by", "confirmed_on"),
      at("5.3.4", "How many visits, sessions or hours of service were delivered as promised", "due", "ended_at", "shortfall"),
      at("5.3.4", "The cause of each miss", "shortfall.cause", "shortfall.caused_by"),
    ],
    shared: ["the lifecycle shape `service-run` in lifecycle-shapes.json: due, interrupted, done, missed"] },
  { id: "customer-requirement", class: "transactional",
    fact: "this customer asked for this, on this day, and agreed to these words; `requirement` holds what the business asks of itself, from its own goals, and names no customer",
    classed: "it is one ask by one customer, agreed on one day and replaced rather than rewritten",
    writers: ["5.4.1.2", "5.4.2.1"],
    closes: [
      at("5.2.1.1", "When each deal should close and the work start", "starts"),
      at("5.2.1.3", "What work they expect to ask for and how much of it", "statement", "delivers.includes[].what", "delivers.includes[].quantity", "delivers.includes[].unit"),
      at("5.2.1.3", "When they want it to start and the date it must be done by", "starts", "due"),
      at("5.2.1.3", "The budget and other limits the work must fit", "budget", "terms[]"),
      at("5.4.1.1", "What the customer is buying, and what is left out", "delivers.leaves_out"),
      at("5.4.1.2", "Each thing the customer needs, one per line", "statement", "engagement"),
      at("5.4.1.2", "How much each need matters", "strength"),
      at("5.4.1.2", "Who asked for each need", "voice", "source.from"),
      at("5.4.1.2", "What will not be done", "delivers.leaves_out"),
      at("5.4.1.2", "The customer's agreement to the list, and its date", "agreed.on", "agreed.by", "agreed.interaction"),
      at("5.4.2.1", "Each thing the client needs", "statement", "engagement"),
      at("5.4.2.1", "Who at the client has each need", "voice"),
      at("5.4.2.1", "Which needs must be met and which the client would only like", "strength"),
      at("5.4.2.1", "What each need costs the client today, or what meeting it is worth", "worth.statement", "worth.amount"),
      at("5.4.2.1", "Where each need was heard", "source.interaction", "source.from", "source.on"),
      at("5.4.2.1", "How we will know each need is met", "met_when"),
    ],
    asked_for: [{ activity: "3.5.3.3", needs: "each requirement of a request for a bid, under the request's own numbering", fields: ["statement", "opportunity", "source.document", "source.number"] }],
    shared: [] },
  { id: "service-solution", class: "transactional",
    fact: "this is what will be made for this customer: these parts, made or bought for this reason, in these steps, answering these needs; the engagement holds what is handed over and never what it is made of",
    classed: "it is one version for one customer, and a new version replaces it",
    writers: ["5.4.2.1", "5.4.2.2", "5.4.2.3", "5.4.2.6", "5.4.2.7"],
    closes: [
      at("5.4.1.2", "The deliverable that meets each need, and the test it has to pass", "meets[].requirement", "meets[].deliverable"),
      at("5.4.1.2", "What is taken for granted, and what changes if it proves wrong", "assumptions[].what", "assumptions[].if_wrong"),
      at("5.4.1.4", "What else has to happen for the result to come", "assumptions[].what", "assumptions[].objective"),
      at("5.4.1.7", "The pieces of work under each deliverable, in order, with dates", "steps[].deliverable", "steps[].after", "steps[].due"),
      at("5.4.2.1", "How the client does this work today, and what is wrong with it", "today"),
      at("5.4.2.2", "The solution in a few sentences", "title", "does[]"),
      at("5.4.2.2", "The parts it is made of and what each does", "parts[].name", "parts[].does", "parts[].joins"),
      at("5.4.2.2", "Which need each deliverable answers", "meets[].requirement", "meets[].deliverable"),
      at("5.4.2.2", "How it works in use, on a normal day and when something fails", "scenarios[].when", "scenarios[].goes"),
      at("5.4.2.2", "What it connects to at the client", "setting[].what", "setting[].passes"),
      at("5.4.2.2", "The limits it must stay within", "setting[].kind", "setting[].what"),
      at("5.4.2.2", "What the design assumes", "assumptions[].what", "assumptions[].sign"),
      at("5.4.2.3", "Each need, and whether the solution meets it", "meets[].requirement", "meets[].met"),
      at("5.4.2.3", "What the judgment rests on, such as a calculation, a prototype or a trial", "rests_on[].kind", "rests_on[].shows"),
      at("5.4.2.3", "Whether it can be made for the agreed price and by the agreed date", "takes.cost", "takes.days"),
      at("5.4.2.3", "Each point to put right, and how it was answered", "shortfalls[].short", "shortfalls[].answer", "shortfalls[].closed_on"),
      at("5.4.2.6", "Each part to be made or bought", "parts[].name", "parts[].kind"),
      at("5.4.2.6", "Whether each part is built or bought", "parts[].got"),
      at("5.4.2.6", "Why it is built or bought", "parts[].why"),
      at("5.4.2.6", "Who builds each built part", "parts[].handoff"),
      at("5.4.2.6", "Who each bought part comes from, and at what price", "parts[].requisition"),
      at("5.4.2.6", "How far each part has got", "parts[].started_on", "parts[].ready_on"),
      at("5.4.2.7", "The steps, in order, with who does each", "steps[].what", "steps[].person", "steps[].after"),
    ],
    asked_for: [
      { activity: "3.5.3.7", needs: "the approach and why it suits, the activities in order with their length, and what the customer receives and approves", fields: ["approach.how", "approach.suits", "steps[].what", "steps[].days", "steps[].after", "hands_over[].what", "hands_over[].approves"] },
      { activity: "3.5.3.8", needs: "each role with its hours by week or month, and what the staffing assumes", fields: ["takes.people[].role", "takes.people[].spread[].starts", "takes.people[].spread[].per", "takes.people[].spread[].hours", "assumptions[].what"] },
      { activity: "3.5.3.12", needs: "who agreed to the people and time a bid promises", fields: ["takes.agreed[].by", "takes.agreed[].on"] },
    ],
    shared: [] },
];

/** Choices only a person makes. Each names what we would do, and nothing here is built on it. */
export const CHOICES: readonly { readonly question: string; readonly options: readonly string[]; readonly recommended: string; readonly why: string }[] = [
  { question: "Should the groups that skills are sorted into be a record type of their own?",
    options: ["No: a skill names the wider skill it is part of", "Yes: a skill-group type, owned by Human Capital beside its skills"],
    recommended: "No: a skill names the wider skill it is part of",
    why: "the agreed view gives the list of skills to Human Capital and has this function ask for one, and only two contents of the register need a group" },
  { question: "Should a customer's needs and the solution be records of their own?",
    options: ["Yes: customer-requirement and service-solution", "No: more fields on the service engagement"],
    recommended: "Yes: customer-requirement and service-solution",
    why: "a need is heard and a solution is worked out while bidding, before any engagement exists, and other records point at one need or one part" },
];

/** Contents one of these types holds only in part. They stay open, with what is still owed. */
export const STILL_OPEN: readonly { readonly activity: string; readonly item: string; readonly owed: string }[] = [
  { activity: "5.2.1.1", item: "The hours of delivery work each deal would bring", owed: "for a standard service the opportunity has to name the service offer, which is Marketing and Sales's record" },
  { activity: "5.2.2.1", item: "The group each skill sits in", owed: "the first choice above" },
];
