// The record types customer service was missing, as Torian agreed them on 2026-12-26: a record is a fact the business
// asserts, never a document, a part of one or a figure worked out from others. Each `entry` is in the catalog
// (../record-types.json) as it stands, and acceptance-test.ts holds the schemas and the register to this file.
// returned-item is the one several functions read; it is built as the shared types' specification says it.

import type { CatalogEntry, SchemaFragment } from "../../../records/record-catalog.ts";

/** One content of the document register a type closes. The activity either writes the type, or the content is on what another wrote. */
export type Closes = { readonly activity: string; readonly item: string; readonly by: "writes" | "reads"; readonly fields: readonly string[] };
export type Drafted = {
  readonly entry: CatalogEntry;
  /** The fact the business asserts with one of these. */
  readonly asserts: string;
  readonly closes: readonly Closes[];
  /** What the December draft held that this one does not, and why. */
  readonly left_out: Readonly<Record<string, string>>;
};

const text = (description: string): SchemaFragment => ({ type: "string", minLength: 1, description });
const id = (description: string): SchemaFragment => ({ type: "string", pattern: "^[a-z0-9-]+$", description });
const day = (description: string): SchemaFragment => ({ type: "string", format: "date", description });
const one = (description: string, ...values: readonly string[]): SchemaFragment => ({ enum: values, description });
const list = (description: string, items: SchemaFragment = { type: "string", minLength: 1 }): SchemaFragment => ({ type: "array", items, description });
const group = (description: string, required: readonly string[], properties: Record<string, SchemaFragment>): SchemaFragment =>
  ({ type: "object", required, additionalProperties: false, properties, description });
const count = (description: string, minimum = 0): SchemaFragment => ({ type: "integer", minimum, description });
/** A field that says what a person did: the router holds a record in which an agent fills it (EE-683). */
const personAct = (field: SchemaFragment): SchemaFragment => ({ ...field, "x-person-act": true });
const currency: SchemaFragment = { type: "string", pattern: "^[A-Z]{3}$", description: "ISO 4217 code" };
const sum = (description: string): SchemaFragment => group(description, ["amount", "currency"], { amount: { type: "number", minimum: 0, description: "The sum" }, currency });

const writes = (activity: string, item: string, ...fields: readonly string[]): Closes => ({ activity, item, by: "writes", fields });
const reads = (activity: string, item: string, ...fields: readonly string[]): Closes => ({ activity, item, by: "reads", fields });

export const drafted: readonly Drafted[] = [
  {
    asserts: "This customer has this unit.",
    entry: {
      id: "product-registration", title: "Product registration", folder: "support/product-registrations", data: "master", source_role: "of-record", lifecycle: "register",
      description: "One unit a customer told the business they have: which product, its serial or batch number, when and where they got it, and how to reach them if it must be recalled.",
      standard: "ISO 10393:2013 consumer product recall (tracing owners), coverage unproven", required: ["product", "customer", "registered_on"],
      properties: {
        product: text("The product"), customer: text("The customer who has it"), serial: text("The unit's serial number"), batch: text("The batch or lot it came from"),
        bought_on: day("The day they got it"), bought_from: text("The shop or person it came from, when that was not the business"), order: text("The sales order, when the business sold it to them"),
        proof: list("The proof of purchase given, as file names or record ids"), registered_on: day("The day it was registered"), registered_by: one("How it was registered", "card", "web", "email", "phone", "in-person"),
        reach: group("What this customer said yes to when registering. A safety notice needs no yes", ["safety"], { safety: one("How to reach them about safety", "email", "phone", "post"), marketing: { type: "boolean", description: "They also agreed to hear about offers" } }),
        passed_to: text("The customer who has it now, when it changed hands"),
      },
      refs: [{ field: "product", to: "product" }, { field: "customer", to: "customer" }, { field: "order", to: "sales-order" }, { field: "passed_to", to: "customer" }],
      need_now: { discovery: 0, validation: 0, beachhead: 0.3, scale: 0.6, platform: 0.7 }, why: "A business that does not know who has its product cannot warn them when it is unsafe",
    },
    closes: [
      writes("6.3.1", "Which unit this person holds", "serial", "batch"),
      writes("6.3.1", "The day it was registered and how: card, web page or email", "registered_on", "registered_by"),
      reads("6.3.2.1", "Which product and which unit of it", "product", "serial"),
      reads("6.3.2.1", "When it was bought, with the proof of purchase", "bought_on", "proof"),
    ],
    left_out: { covered_until: "It is worked out from the warranty's terms and the day the customer got the unit, so it is computed on every read." },
  },
  {
    asserts: "We looked at this contact again, and this is how it met each question.",
    entry: {
      id: "contact-review", title: "Contact review", folder: "support/contact-reviews", data: "transactional", source_role: "of-record", lifecycle: "document",
      description: "One exchange with a customer that was listened to or read again: how it was picked, the mark for each question asked of it and why, what the worker was told and answered, and what it teaches.",
      standard: "ISO 18295-1:2017 customer contact centres (quality monitoring), coverage unproven", required: ["interaction", "picked", "marks", "marked_by", "reviewed_on"],
      properties: {
        interaction: text("The exchange that was reviewed"),
        picked: group("How it was chosen, so the reviews are not only the bad ones", ["how"], { how: one("By chance, for a reason, or because someone asked", "sample", "reason", "request"), why: text("The reason, or who asked") }),
        recording: group("What it was reviewed from, and that both sides knew and agreed", ["source"], { source: one("A recording, the written exchange, or a person listening in", "recording", "text", "live"), customer_agreed: { type: "boolean", description: "The customer was told and agreed" }, employee_knew: { type: "boolean", description: "The worker was told" } }),
        marks: { ...list("One mark per question asked of the exchange", group("One question and its mark", ["question", "mark", "why"], { question: text("The question, as support-policy.quality_checks words it"), mark: one("Whether the exchange met it", "met", "partly", "not-met", "does-not-apply"), why: text("What in the exchange shows it") })), minItems: 1 },
        marked_by: { ...list("Who or what gave the marks", group("One of them", ["kind", "id"], { kind: one("A person or the judge", "person", "judge"), id: text("The person's id or the judge's site") })), minItems: 1 },
        reviewed_on: day("The day it was reviewed"), worker: text("The worker whose exchange it was"),
        told: group("What the worker was told", ["what", "on"], { what: text("What they were told"), on: day("The day"), by: personAct(text("The person who told them")), answer: text("What they answered") }),
        teaches: list("What it teaches: a gap in training, a knowledge article or a policy to mend"),
        supersedes: text("The review of the same exchange that this one corrects and replaces"),
      },
      refs: [{ field: "interaction", to: "interaction" }, { field: "worker", to: "worker" }, { field: "supersedes", to: "contact-review" }],
      need_now: { discovery: 0, validation: 0, beachhead: 0.2, scale: 0.6, platform: 0.7 }, why: "Without reading some exchanges again, the business learns how it treats customers only from those who complain",
    },
    closes: [writes("6.2.1.4", "Who reviewed it and when", "marked_by", "reviewed_on"), writes("6.2.1.4", "The answer to each criterion, with a comment on what it rests on", "marks[].mark", "marks[].why")],
    left_out: {},
  },
  {
    asserts: "This claim is covered, or is not, under this term, and this was done about it.",
    entry: {
      id: "warranty-claim", title: "Warranty claim", folder: "support/warranty-claims", data: "transactional", source_role: "of-record", lifecycle: "case",
      description: "One claim a customer makes under a warranty, beside the support case it came in as: which part failed and when, the proof, whether a warranty covers it and under which term, who is responsible, what was approved, and what was done.",
      standard: "15 U.S.C. 2301 and following (Magnuson-Moss Warranty Act), coverage unproven", required: ["case"],
      properties: {
        case: text("The support case it came in as, which holds the customer, the product, the order, what they said, the cause and the close"), registration: text("The unit, when it was registered"),
        failed_on: day("The day the fault was found"), failed_part: group("The part that failed", ["name"], { name: text("What it is"), number: text("Its part number") }),
        proof: group("The proof asked for and sent", [], { asked: list("What was asked for"), sent: list("What came, as file names or record ids") }),
        asks_for: one("What the customer asks for", "repair", "replacement", "refund", "credit"),
        cover: group("Whether a warranty covers it. This is a finding, and the decision is a person's", ["covered", "why"], { covered: one("The finding", "yes", "no", "unsure"), term: text("The term it rests on, in its own words"), why: text("The reason") }),
        investigation: group("Who looks into it and what they found", [], { by: text("Who looks into it"), due: day("By when"), found: text("What the examination found"), shown_by: list("What shows it, as record ids or file names") }),
        responsible: group("Who answers for the fault", ["who", "why"], { who: one("The one who does", "business", "supplier", "carrier", "customer"), supplier: text("Which supplier, when it is one"), why: text("The reason") }),
        approved_up_to: sum("The most the work may cost, approved before it starts"), decision: text("The decision that approved or rejected it"),
        remedy: group("What the customer is given", ["what"], { what: one("The remedy", "repair", "replacement", "refund", "credit"), meanwhile: text("What they are owed until it is done, such as a loan unit") }),
        done: group("What was done in the end", ["what", "on"], { what: one("What was done", "repaired", "replaced", "refunded", "credited", "refused"), on: day("The day") }),
        cost: sum("What the parts and labour cost. Money paid to the customer is on the payment"), payment: text("The payment that settled it, when money was paid"),
        checked: group("The check of the claim against its records before it closes", ["on", "by"], { on: day("The day"), by: personAct(text("Who checked, and follows up what does not match")), differs: text("What does not match, and why") }),
      },
      refs: [{ field: "case", to: "support-case" }, { field: "registration", to: "product-registration" }, { field: "responsible.supplier", to: "supplier" }, { field: "decision", to: "decision-record" }, { field: "payment", to: "payment" }],
      need_now: { discovery: 0, validation: 0, beachhead: 0.2, scale: 0.6, platform: 0.6 }, why: "A customer whose product failed must get the answer the warranty promised, for the reason it gives",
    },
    closes: [
      writes("6.3.2.1", "What went wrong and when it was found", "failed_on"), writes("6.3.2.1", "What the claimant asks for", "asks_for"), writes("6.3.2.1", "The photos and papers sent with the claim", "proof.sent"),
      writes("6.3.2.2", "Whether the part and the fault are covered or excluded, and the term that says so", "failed_part.name", "cover.covered", "cover.term"),
      writes("6.3.2.2", "Whether the fault appeared inside the term", "failed_on", "cover.covered", "cover.why"),
      writes("6.3.2.3", "The claim being answered and the item and fault under investigation", "case", "failed_part.name"), writes("6.3.2.3", "What the examination found", "investigation.found", "investigation.shown_by"),
      writes("6.3.2.4", "The part that failed and who supplied it", "failed_part.name", "responsible.supplier"), writes("6.3.2.4", "Who is responsible: the business, the supplier or the customer", "responsible.who"),
      writes("6.3.2.5", "The unit, the part and the fault the work is for", "registration", "failed_part.name", "investigation.found"), writes("6.3.2.5", "The amount approved before the work starts", "approved_up_to"),
      reads("6.3.2.6", "The warranty term or exclusion applied to those facts", "cover.term"), reads("6.3.2.6", "The remedy granted", "remedy.what"),
      reads("6.3.2.7", "For a denial, the basis in writing: the term applied and the finding that brings the claim under it", "cover.term", "investigation.found"), reads("6.3.2.8", "Which claim it settles", "payment"),
      writes("6.3.2.9", "The claim number, the cover claimed under and the date of the loss", "case", "cover.term", "failed_on"), writes("6.3.2.9", "The final decision, with the date it was accepted or denied", "decision"),
      writes("6.3.2.10", "What does not match and who is following it up, with the date it was checked", "checked.differs", "checked.by", "checked.on"),
      reads("6.3.3.1", "The date it failed and the date it was put right", "failed_on", "done.on"), reads("6.5.4.1", "Satisfaction of customers whose claim was paid against those refused", "cover.covered", "done.what"),
      reads("6.5.4.2", "Claims approved, refused and still waiting", "decision", "cover.covered"), reads("6.5.4.2", "Why claims were refused, and how much each reason accounts for", "cover.why"),
      reads("6.5.4.4", "What it costs to run, claims and handling together, against what it brings in", "cost"),
    ],
    left_out: {
      "customer, product, order, received, said, problem, urgency, closed": "The support case holds each of these facts, so the claim names its case and does not say them again.",
      "investigation.cause": "The support case holds the root cause.",
      "investigation.correct, investigation.complete, investigation.missing": "What to correct is a corrective action. Whether the finding is complete is worked out from the fields that are filled.",
      "proof.missing": "It is what was asked for and has not come, so it is computed.",
      "code": "The codes are records of their own, warranty-claim-code, which Products owns. A claim names none.",
      "cover.policy": "It points into the warranty policy, which Products drafted and which is not on main. It comes back with it.",
      "pays.recovery": "The supplier recovery claim names the warranty claims it rests on, so the link is kept once.",
      "closed.opens_again_if": "The case lifecycle already lets a resolved claim be opened again.",
      "done.amount": "Money paid to the customer is on the payment. The cost of parts and labour is `cost`.",
    },
  },
  {
    asserts: "We claim this from this supplier, and this is what they answered.",
    entry: {
      id: "supplier-recovery-claim", title: "Supplier recovery claim", folder: "support/supplier-recovery-claims", data: "transactional", source_role: "of-record", lifecycle: "commitment",
      description: "One claim the business makes on a supplier for goods at fault: what was wrong and what proves it, the contract term it rests on, each cost claimed, what the supplier answered, what both agreed in writing and what came back.",
      standard: "established commercial usage: supplier warranty recovery", required: ["supplier", "fault", "asks_for"],
      properties: {
        supplier: text("The supplier"), supplier_reference: text("The supplier's own number for the claim"), purchase_order: text("The order the goods came on"), recall: text("The recall it belongs to, when it is one"),
        goods: list("The goods at fault", group("One kind of goods", ["what", "count"], { what: text("The part or product"), part_number: text("Its part number"), count: count("How many", 1), ids: list("Serial or batch numbers") })),
        fault: text("What was wrong"), proof: list("What proves it: warranty claims, test results, photos, as record ids or file names"),
        term: group("What the claim rests on", ["says"], { contract: text("The contract"), says: text("The term, in its own words") }),
        costs: list("Each cost claimed. Their sum is the sum claimed", group("One cost", ["what", "sum"], { what: one("What the money went on", "labour", "parts", "freight", "notice", "other"), quantity: { type: "number", minimum: 0, description: "How many hours or parts" }, rate: { type: "number", minimum: 0, description: "The price of one, in the same currency" }, sum: sum("What it came to"), shown_by: text("The one warranty claim, customer or bill it traces to") })),
        asks_for: one("What the business wants", "money", "credit", "new-parts", "repair"), sent_on: day("The day it was sent"), answer_due: day("The day an answer is due"), owner: text("The person or role who follows it up"),
        answers: list("What the supplier said and offered", group("One answer", ["on", "said"], { on: day("The day"), said: text("Their answer"), offers: text("What they offered") })),
        returns: group("Which goods go back and who pays", ["what", "paid_by"], { what: text("The goods"), paid_by: one("Who pays for it", "business", "supplier"), how: text("How they go back") }),
        agreed: group("What both agreed in writing", ["what", "on"], { what: text("The agreement"), on: day("The day"), document: text("The document that holds it") }),
        recovered: list("What came back, each time", group("One time", ["on", "sum"], { on: day("The day"), sum: sum("How much, in money or credit") })), decision: text("The decision to claim"),
      },
      refs: [{ field: "supplier", to: "supplier" }, { field: "purchase_order", to: "purchase-order" }, { field: "recall", to: "recall" }, { field: "term.contract", to: "contract" }, { field: "decision", to: "decision-record" }],
      need_now: { discovery: 0, validation: 0, beachhead: 0.2, scale: 0.6, platform: 0.6 }, why: "A fault a supplier caused should not be paid for by the business",
    },
    closes: [
      writes("6.3.3.1", "The one failed part claimed for, by part number and serial number", "goods[].part_number", "goods[].ids"), writes("6.3.3.1", "The supplier the cost is claimed from", "supplier"),
      writes("6.3.3.1", "The claim's references: the supplier's claim number and the order the part was bought on", "supplier_reference", "purchase_order"),
      writes("6.3.3.1", "The amount claimed, split into labour hours at a rate, parts at a price and freight", "costs[].what", "costs[].quantity", "costs[].rate", "costs[].sum"),
      writes("6.3.3.2", "The recalled product and the supplier's part that caused the fault", "recall", "goods[].what"), writes("6.3.3.2", "The cost record behind each reimbursement, traceable to one customer or site", "costs[].shown_by"),
      writes("6.3.3.2", "How the recalled units go back to the supplier", "returns.how", "returns.paid_by"), reads("6.5.4.2", "What claims cost and how much was recovered from suppliers", "recovered[].sum"),
    ],
    left_out: { amount: "It is the sum of the costs, so it is computed on every read." },
  },
  {
    asserts: "This holder has this many of the units, was told on these days, and this was done with them.",
    entry: {
      id: "recall-holder", title: "Recall holder", folder: "support/recall-holders", data: "transactional", source_role: "of-record", lifecycle: "case",
      description: "One holder of units under a recall, such as a buyer, a shop or a wholesaler: how many they have, each time they were told, what they answered, what was done with their units and how that was checked.",
      standard: "21 CFR part 7 (recall effectiveness checks); ISO 10393:2013 consumer product recall, coverage unproven", required: ["recall", "holder", "units"],
      properties: {
        recall: text("The recall"),
        holder: group("Who has the units", ["kind"], { kind: one("What they are", "buyer", "shop", "wholesaler", "carrier", "other"), customer: text("Their customer record, when they are one"), organization: text("Their name, when they are an organization and no customer. A person is never named here") }),
        units: group("Which units and how many", ["count"], { count: count("How many they have"), ids: list("Serial or batch numbers") }),
        told: list("Each time they were told", group("One time", ["on", "by"], { on: day("The day"), by: one("The way", "email", "phone", "post", "visit", "notice"), reached: { type: "boolean", description: "It was seen to arrive" } })),
        answer: group("What they answered", ["what", "on"], { what: one("Their answer", "will-return", "will-destroy", "has-sold-on", "has-none", "refuses", "other"), on: day("The day"), words: text("In their words") }),
        done: list("What was done with their units", group("One time", ["what", "count", "on"], { what: one("What was done", "returned", "destroyed", "repaired", "replaced", "refunded"), count: count("How many units", 1), on: day("The day"), shown_by: text("What proves it") })),
        checked: list("Each check that the notice worked", group("One check", ["how", "by", "on", "verdict"], { how: text("How it was checked, such as a call, a visit or a photo"), by: personAct(text("Who checked")), on: day("The day"), units_left: count("How many units they still had"), verdict: one("What the check found", "effective", "ineffective", "out-of-business") })),
        tell_again_on: day("The day they are to be told again"),
      },
      refs: [{ field: "recall", to: "recall" }, { field: "holder.customer", to: "customer" }],
      code_events: ["start", "resolve"],
      need_now: { discovery: 0, validation: 0, beachhead: 0.1, scale: 0.5, platform: 0.6 }, why: "A recall is finished only when every holder has been reached and their units are accounted for",
    },
    closes: [
      reads("6.4.1", "What is done about units still in the chain: how far the recall reaches, when sales stopped and how many units sit at each level", "holder.kind", "units.count"),
      reads("6.4.4", "Units affected and corrected so far, with the maker, distributors, retailers and consumers apart", "holder.kind", "units.count", "done[].count"), reads("6.4.4", "How many consumers were notified by each channel, and how many answered", "told[].by", "answer.what"),
      writes("6.4.5", "Which holder was asked, by whom, how and on what day", "holder.kind", "checked[].by", "checked[].how", "checked[].on"), writes("6.4.5", "Whether the recall notice reached the holder", "told[].reached"),
      writes("6.4.5", "Whether the holder followed the instructions, and how many units they still have", "done[].what", "checked[].units_left"), writes("6.4.5", "The verdict: effective, ineffective or out of business", "checked[].verdict"),
      reads("6.4.6", "Every unit accounted for: made, recovered at each level and never found", "holder.kind", "units.count", "done[].count"), reads("6.4.6", "What was done with the recovered units, with proof", "done[].what", "done[].count", "done[].shown_by"),
      reads("6.4.6", "Proof that everyone was told: each notice, its channel and its date", "told[].by", "told[].on"),
    ],
    left_out: { "holder.name": "A person who holds a unit is their customer record, so only an organization is named here.", "told.delivery": "It pointed to a message no record type on main holds." },
  },
  {
    asserts: "This unit came back, was found in this condition and ended up here.",
    entry: {
      id: "returned-item", title: "Returned item", folder: "support/returned-items", data: "transactional", source_role: "of-record", lifecycle: "case", code_events: ["start", "resolve"],
      description: "One unit that came back, from the day it arrived to where it ended up: which product, its serial number and lot, each look at it and what condition it was in. How many arrived is counted from these records.",
      standard: "ISO 9001:2015 clause 8.7 (goods that fall short are marked, kept apart and decided on); schema.org OfferItemCondition; coverage unproven", required: ["item"],
      properties: {
        item: id("The product"), return: id("The return it came back under"), serial: text("The unit's serial number"), lot: id("The lot it came from"), received_on: day("The day it arrived"),
        checks: list("Each look at the unit", group("One look", ["on", "condition"], { on: day("The day"), by: personAct(id("Who looked")), how: text("How it was looked at"), condition: one("The condition it was in", "as-new", "used", "repairable", "beyond-repair") })),
        ended: group("Where the unit ended up", ["where", "on"], { where: one("The place it went", "stock", "customer", "supplier", "used-for-parts", "recycled", "scrapped"), on: day("The day") }),
      },
      refs: [{ field: "item", to: "inventory-item" }, { field: "return", to: "return-authorisation" }, { field: "lot", to: "lot" }, { field: "checks[].by", to: "people" }],
      need_now: { discovery: 0, validation: 0, beachhead: 0.3, scale: 0.5, platform: 0.6 }, why: "Goods that come back must be kept from good stock, judged and sent somewhere before one is lost, sold as new by mistake or hurts someone",
    },
    closes: [
      writes("6.2.4.1", "Each product going back with its quantity and its lot or serial number", "item", "lot", "serial"),
      writes("6.2.4.2", "How many units actually arrived against how many were authorized", "return", "received_on"), writes("6.2.4.2", "What was finally done with the units, and when", "ended.where", "ended.on"),
      writes("6.3.2.3", "How the item was examined, by whom and when", "checks[].how", "checks[].by", "checks[].on"),
      reads("6.3.4.1", "The unit the customer hands over, its condition and how to handle it", "serial", "checks[].condition"),
    ],
    left_out: { quantity: "One record is one unit, so how many came back is counted." },
  },
];

/** The draft that becomes no type, because a type on main already holds its facts: each field of the draft, and where it is kept. */
export const reused = {
  draft: "help-article", type: "knowledge-article",
  fields: { title: "title", issue: "issue", environment: "environment", cause: "cause", resolution: "resolution", audience: "audience", product: "product", owner: "owner", review_due: "review_due", captured_from: "cases" },
  missing: { sent_back_because: "Why a person said no to an article. Capabilities specifies it on content-review, one dated reading of one article, because an article can be refused more than once." },
} as const;
