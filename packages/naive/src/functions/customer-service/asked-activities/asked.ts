// What each activity asks a person, and what their yes writes. These activities keep facts only a person can know, such
// as when a part failed or what an examination found. Code works out what the records already say, a person is asked for
// the rest, and nothing is made up while they have not answered (Torian, 2026-12-26). Which activity fills which field is
// in ../drafted-types/drafted.ts. Each worked example is data, and play-for-tests.ts plays it on the real runner.

import type { RecordHandle } from "../../../records/record-type.ts";
import { ContactReview } from "../../../records/types/contact-review.record.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { ProductRegistration } from "../../../records/types/product-registration.record.ts";
import { ReturnAuthorisation } from "../../../records/types/return-authorisation.record.ts";
import { ReturnedItem } from "../../../records/types/returned-item.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { SupplierRecoveryClaim } from "../../../records/types/supplier-recovery-claim.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { WarrantyClaim } from "../../../records/types/warranty-claim.record.ts";
import { TODAY, type Value } from "../silent-activities/shape.ts";

export type Given = readonly (readonly [RecordHandle, Value])[];
/** An answer a person gives that cannot stand, and a word of the reason they get back. */
export type SentBack = { readonly when: string; readonly fill: Value; readonly why: string };
/** An input that is missing or not good enough, so nobody is asked. `as` is what differs in it, and null takes it away. */
export type Quiet = { readonly when: string; readonly record: RecordHandle; readonly as: Value | null };
export type Asked = {
  readonly activity: string;
  /** What the example is about, where one activity asks two things. */
  readonly about?: string;
  /** The type the yes writes, and the id of the record in the example. */
  readonly writes: RecordHandle;
  readonly id: string;
  /** The records of the example. Every value is a test value. An id that says `one` names a second example when it says `two`. */
  readonly given: Given;
  /** What code has written before anyone answers, without the id. Null when the record cannot exist without the person. */
  readonly stands: Value | null;
  /** Words the question shows, so the person knows what they are asked about. */
  readonly shows: readonly string[];
  readonly answer: Value;
  /** The whole record after the yes, without the id. */
  readonly becomes: Value;
  /** The whole record after a yes with nothing filled in, where such a yes says something by itself. */
  readonly plain?: Value;
  /** What the same yes writes on another record, whole and without its id. */
  readonly also?: { readonly writes: RecordHandle; readonly id: string; readonly becomes: Value };
  /** Words of the one other question the activity then puts about the same record. Left out, nobody is asked about it again. */
  readonly next?: string;
  readonly sent_back: readonly SentBack[];
  readonly quiet: readonly Quiet[];
};
/** What code settles alone, where nothing is left to ask. */
export type Settled = { readonly activity: string; readonly says: string; readonly writes: RecordHandle; readonly id: string; readonly given: Given; readonly becomes: Value };

const PERSON = "test-person";
const CASE: Value = {
  id: "case-one", opened: "2026-11-20T09:00:00Z", channel: "email", kind: "problem", customer: "customer-one", product: "test-product", order: "sale-one",
  summary: "Test summary", reason: "warranty", root_cause: "Test cause", status: "open",
};
const SALE: Value = { id: "sale-one", customer: "customer-one", issue_date: "2026-05-01", status: "settled", lines: [{ id: "line", description: "Test line", product: "test-product", quantity: 2 }] };
const UNIT: Value = { id: "unit-one", status: "active", product: "test-product", customer: "customer-one", serial: "TEST-SERIAL", registered_on: "2026-05-02" };
const SUPPLIER: Value = { id: "supplier-one", name: "Test supplier", supplies: ["Test part"], status: "approved" };
const decided = (id: string, answer: string, options: readonly string[]): Value => ({
  id, question: "Test question?", options, status: "decided", answer, decided_at: "2026-11-25T09:00:00Z", reasons: [{ claim: "Test reason", kind: "context", citations: [{ ref: "support/cases/case-one.json" }] }],
});
const approved = decided("warranty-claim-case-one", "approve", ["approve", "reject"]), rejected = decided("warranty-claim-case-one", "reject", ["approve", "reject"]);

/** A warranty claim as each activity of 6.3.2 finds it: every step adds its own part and leaves the rest. It stays open until the last check, because the door holds what code adds to one a person started. */
const came = { case: "case-one", registration: "unit-one" };
const received = { ...came, status: "open", failed_on: "2026-11-18", asks_for: "repair", failed_part: { name: "Test part", number: "P-1" }, proof: { sent: ["test-photo.jpg"] } };
const covered = { ...received, cover: { covered: "yes", term: "Test term", why: "Test reason" } };
const examined = { ...covered, investigation: { by: PERSON, found: "Test finding", shown_by: ["test-report.pdf"] } };
const placed = { ...examined, responsible: { who: "supplier", supplier: "supplier-one", why: "Test reason" } };
const allowed = { ...placed, approved_up_to: { amount: 40, currency: "USD" }, remedy: { what: "repair" } };
const finished = { ...allowed, decision: "warranty-claim-case-one", done: { what: "repaired", on: "2026-11-30" }, cost: { amount: 35, currency: "USD" } };
const claim = (value: Value): readonly [RecordHandle, Value] => [WarrantyClaim, { id: "claim-case-one", ...value }];
const claimId = { writes: WarrantyClaim, id: "claim-case-one" } as const;
const over = (record: RecordHandle, when: string, as: Value | null): Quiet => ({ record, when, as });
const closed = over(WarrantyClaim, "the claim is over", { status: "withdrawn" });

const RETURN = { status: "submitted", customer: "customer-one", case: "case-one", order: "sale-one", reason: "Test summary", lines: [{ item: "test-product", quantity: 2 }] };
const backCase: Value = { ...CASE, reason: "return" };
const authorised = { ...RETURN, status: "approved", resolution: "refund", amount: { value: 20, currency: "USD" }, valid_until: "2026-12-31" };
const item = { item: "test-product", return: "return-case-one" };
const oneUnit = { ...authorised, lines: [{ item: "test-product", quantity: 1 }] };

const POLICY: Value = {
  channels: [{ channel: "email" }], targets: [{ channel: "email", first_response_hours: 24 }], refunds: { rule: "Test rule" }, escalate_when: ["safety"],
  quality_checks: { criteria: [{ id: "answered", question: "Was the question answered?" }, { id: "polite", question: "Was it polite?" }], cases_per_month: 1 },
};
const CONTACT: Value = { id: "contact-one", happened_at: "2026-11-12T10:00:00Z", kind: "email", direction: "inbound", about: "Test subject", customer: "customer-one", by: "worker-one" };
const mark = (question: string): Value => ({ question, mark: "met", why: "Test reason" });
const marks = [mark("Was the question answered?"), mark("Was it polite?")];

const recovery = {
  supplier: "supplier-one", fault: "Test cause", goods: [{ what: "Test part", part_number: "P-1", count: 1, ids: ["TEST-SERIAL"] }], proof: ["claim-case-one"], decision: "recover-case-one",
};
const costs = [
  { what: "labour", quantity: 2, rate: 10, sum: { amount: 20, currency: "USD" }, shown_by: "test-worksheet.pdf" },
  { what: "parts", quantity: 1, rate: 15, sum: { amount: 15, currency: "USD" }, shown_by: "test-receipt.pdf" },
];
const claimed = { ...recovery, asks_for: "money", supplier_reference: "TEST-REF", purchase_order: "test-purchase", costs };
const chosen = decided("recover-case-one", "supplier-one", ["supplier-one", "no claim"]);

export const asked: readonly Asked[] = [
  {
    // A customer registers a unit by writing in, so it arrives as a support case with the reason registration.
    activity: "6.3.1", writes: ProductRegistration, id: "registration-case-one",
    given: [[SupportCase, { ...CASE, kind: "request", reason: "registration" }], [SalesOrder, SALE]],
    stands: { status: "proposed", product: "test-product", customer: "customer-one", order: "sale-one", bought_on: "2026-05-01", registered_on: "2026-11-20", registered_by: "email" },
    shows: ["customer-one", "test-product"],
    answer: { serial: "TEST-SERIAL", batch: "TEST-BATCH", proof: ["test-receipt.pdf"], reach: { safety: "email", marketing: false } },
    becomes: {
      status: "active", product: "test-product", customer: "customer-one", order: "sale-one", bought_on: "2026-05-01", registered_on: "2026-11-20", registered_by: "email",
      serial: "TEST-SERIAL", batch: "TEST-BATCH", proof: ["test-receipt.pdf"], reach: { safety: "email", marketing: false },
    },
    sent_back: [{ when: "it names neither a serial number nor a batch", fill: { proof: ["test-receipt.pdf"] }, why: "serial" }],
    quiet: [over(SupportCase, "the case is about something else", { reason: "billing" }), over(SupportCase, "the case names no product", { product: null }), over(SupportCase, "the case names no customer", { customer: null }), over(SupportCase, "no case says so", null)],
  },
  {
    activity: "6.2.1.4", writes: ContactReview, id: "review-contact-one",
    given: [[Interaction, CONTACT], [SupportPolicy, POLICY]],
    // A review is somebody's reading of a contact, so there is none until they have read it.
    stands: null,
    shows: ["Test subject", "Was the question answered?", "Was it polite?"],
    answer: { marks, teaches: ["Test lesson"] },
    becomes: { interaction: "contact-one", picked: { how: "sample" }, marks, teaches: ["Test lesson"], marked_by: [{ kind: "person", id: PERSON }], reviewed_on: TODAY },
    sent_back: [{ when: "a question of the policy has no mark", fill: { marks: [mark("Was it polite?")] }, why: "Was the question answered?" }, { when: "it has no marks", fill: { teaches: ["Test lesson"] }, why: "marks" }],
    quiet: [
      over(SupportPolicy, "the policy names no questions", { quality_checks: null }), over(SupportPolicy, "there is no policy", null), over(Interaction, "nobody was in touch", null),
      over(Interaction, "the contact was before last month", { happened_at: "2026-10-12T10:00:00Z" }), over(Interaction, "it was no exchange with a customer", { customer: null }),
    ],
  },
  {
    activity: "6.2.4.1", writes: ReturnAuthorisation, id: "return-case-one",
    given: [[SupportCase, backCase], [SalesOrder, SALE]],
    // A return may cost money, so the door lets code write no more than a draft of it, and the yes puts it forward and approves it.
    stands: { ...RETURN, status: "draft" },
    shows: ["customer-one", "Test summary", "2", "test-product"],
    answer: { resolution: "refund", amount: { value: 20, currency: "USD" }, valid_until: "2026-12-31" },
    becomes: authorised,
    sent_back: [{ when: "it does not say what the customer gets", fill: { valid_until: "2026-12-31" }, why: "resolution" }],
    quiet: [over(SupportCase, "the case is about something else", { reason: "billing" }), over(SupportCase, "the case names no order", { order: null }), over(SupportCase, "no case says so", null), over(SalesOrder, "the order is not there", null)],
  },
  {
    activity: "6.2.4.2", about: "the unit arrives", writes: ReturnedItem, id: "return-case-one-test-product-1",
    given: [[SupportCase, backCase], [ReturnAuthorisation, { id: "return-case-one", ...oneUnit }], [ReturnedItem, { id: "return-case-one-test-product-1", status: "open", ...item }]],
    stands: { status: "open", ...item },
    shows: ["return-case-one", "test-product"],
    answer: { received_on: "2026-11-28", serial: "TEST-SERIAL", lot: "test-lot" },
    becomes: { status: "in-progress", ...item, received_on: "2026-11-28", serial: "TEST-SERIAL", lot: "test-lot" },
    // Every unit has arrived with this one. An approved return is a person's record, so their yes says so on it.
    also: { writes: ReturnAuthorisation, id: "return-case-one", becomes: { ...oneUnit, received: "2026-11-28", reason_code: "return" } },
    next: "arrived on 2026-11-28 under return return-case-one",
    sent_back: [{ when: "it names a day that has not come", fill: { received_on: "2026-12-24" }, why: "2026-12-24" }, { when: "it names no day", fill: { serial: "TEST-SERIAL" }, why: "received_on" }],
    quiet: [over(ReturnAuthorisation, "the return is not approved", { status: "submitted" }), over(ReturnAuthorisation, "the return is gone", null)],
  },
  {
    activity: "6.2.4.2", about: "the unit ends up somewhere", writes: ReturnedItem, id: "return-case-one-test-product-1",
    given: [[ReturnAuthorisation, { id: "return-case-one", ...oneUnit }], [ReturnedItem, { id: "return-case-one-test-product-1", status: "in-progress", ...item, received_on: "2026-11-28" }]],
    stands: { status: "in-progress", ...item, received_on: "2026-11-28" },
    shows: ["2026-11-28", "test-product"],
    answer: { ended: { where: "stock", on: "2026-11-29" } },
    becomes: { status: "resolved", ...item, received_on: "2026-11-28", ended: { where: "stock", on: "2026-11-29" } },
    sent_back: [{ when: "it ended before it arrived", fill: { ended: { where: "stock", on: "2026-11-01" } }, why: "2026-11-28" }],
    quiet: [over(ReturnedItem, "it already ended up somewhere", { status: "resolved", ended: { where: "scrapped", on: "2026-11-29" } })],
  },
  {
    activity: "6.3.2.1", ...claimId, given: [[SupportCase, CASE], [ProductRegistration, UNIT]],
    stands: { status: "open", ...came }, shows: ["customer-one", "Test summary", "test-product"],
    answer: { failed_on: "2026-11-18", asks_for: "repair", failed_part: { name: "Test part", number: "P-1" }, proof: { sent: ["test-photo.jpg"] } },
    becomes: received,
    sent_back: [{ when: "it does not say what the customer asks for", fill: { failed_on: "2026-11-18" }, why: "asks_for" }, { when: "it names a day that has not come", fill: { failed_on: "2026-12-24", asks_for: "repair" }, why: "2026-12-24" }],
    quiet: [over(SupportCase, "the case is about something else", { reason: "billing" }), over(SupportCase, "the case is closed", { status: "closed" }), over(SupportCase, "no case says so", null)],
  },
  {
    activity: "6.3.2.2", ...claimId, given: [[SupportCase, CASE], [ProductRegistration, UNIT], claim(received)],
    stands: received, shows: ["Test summary", "2026-11-18", "Test part"],
    answer: { cover: covered.cover }, becomes: covered,
    sent_back: [{ when: "it is covered and no term says so", fill: { cover: { covered: "yes", why: "Test reason" } }, why: "term" }, { when: "it says nothing about the cover", fill: {}, why: "cover" }],
    quiet: [over(WarrantyClaim, "nobody said yet when it failed", { failed_on: null }), closed],
  },
  {
    activity: "6.3.2.3", about: "what the examination found", ...claimId, given: [[SupportCase, CASE], claim(covered)],
    stands: covered, shows: ["Test summary", "Test part"],
    answer: { investigation: examined.investigation }, becomes: examined,
    sent_back: [{ when: "it does not say what was found", fill: { investigation: { by: PERSON } }, why: "found" }],
    quiet: [over(WarrantyClaim, "nobody said yet whether it is covered", { cover: null }), over(WarrantyClaim, "it is not covered", { cover: { covered: "no", term: "Test term", why: "Test reason" } }), closed],
  },
  {
    activity: "6.3.2.3", about: "how the returned unit was examined", writes: ReturnedItem, id: "item-one",
    given: [[SupportCase, CASE], claim(examined), [ReturnAuthorisation, { id: "return-case-one", ...oneUnit }], [ReturnedItem, { id: "item-one", status: "in-progress", ...item, received_on: "2026-11-28" }]],
    stands: { status: "in-progress", ...item, received_on: "2026-11-28" }, shows: ["test-product", "2026-11-28"],
    answer: { checks: [{ on: "2026-11-29", by: PERSON, how: "Test method", condition: "repairable" }] },
    becomes: { status: "in-progress", ...item, received_on: "2026-11-28", checks: [{ on: "2026-11-29", by: PERSON, how: "Test method", condition: "repairable" }] },
    sent_back: [{ when: "it does not say how", fill: { checks: [{ on: "2026-11-29", by: PERSON, condition: "repairable" }] }, why: "how" }],
    quiet: [over(ReturnedItem, "it has not arrived", { status: "open", received_on: null }), over(ReturnAuthorisation, "the return belongs to no claim", { case: null })],
  },
  {
    activity: "6.3.2.4", ...claimId, given: [[SupportCase, CASE], [Supplier, SUPPLIER], claim(examined)],
    stands: examined, shows: ["Test finding", "Test part", "supplier-one"],
    answer: { responsible: placed.responsible }, becomes: placed,
    sent_back: [{ when: "a supplier answers for it and none is named", fill: { responsible: { who: "supplier", why: "Test reason" } }, why: "supplier" }, { when: "the business has no such supplier", fill: { responsible: { who: "supplier", supplier: "nobody", why: "Test reason" } }, why: "nobody" }],
    quiet: [over(WarrantyClaim, "nothing was found yet", { investigation: { by: PERSON } }), closed],
  },
  {
    activity: "6.3.2.5", ...claimId, given: [[SupportCase, CASE], claim(placed)],
    stands: placed, shows: ["repair", "Test part", "Test finding"],
    answer: { approved_up_to: allowed.approved_up_to, remedy: allowed.remedy }, becomes: allowed,
    sent_back: [{ when: "it names no sum", fill: { remedy: allowed.remedy }, why: "approved_up_to" }],
    quiet: [
      over(WarrantyClaim, "nobody said yet who answers for it", { responsible: null }), over(WarrantyClaim, "the customer asks for money back, so there is no work", { asks_for: "refund" }),
      over(WarrantyClaim, "it is not sure whether it is covered", { cover: { covered: "unsure", why: "Test reason" } }), closed,
    ],
  },
  {
    activity: "6.3.2.9", about: "an approved claim", ...claimId, given: [[SupportCase, CASE], [DecisionRecord, approved], claim(allowed)],
    stands: { ...allowed, decision: "warranty-claim-case-one" }, shows: ["Test summary", "40 USD"],
    answer: { done: finished.done, cost: finished.cost }, becomes: finished,
    sent_back: [{ when: "it says refused, and the claim was approved", fill: { done: { what: "refused", on: "2026-11-30" } }, why: "approved" }, { when: "it does not say what was done", fill: { cost: finished.cost }, why: "done" }],
    quiet: [over(DecisionRecord, "nobody decided yet", { status: "open", answer: null, decided_at: null }), over(DecisionRecord, "the decision is not there", null), closed],
  },
  {
    // Nothing is reconciled in a business that does not record its spending, so the example records some.
    activity: "6.3.2.10", ...claimId,
    given: [[SupportCase, CASE], claim(finished), [SpendRegister, { id: "test-spend", vendor: "Test vendor", purpose: "Test purpose", amount: 1, currency: "USD", cadence: "monthly", account: "test-account", function: "customer-service", status: "active" }]],
    stands: finished, shows: ["repaired", "35 USD", "40 USD"],
    answer: { checked: { on: "2026-12-01", by: "founder", differs: "Test difference" } },
    // Something that does not match has to be followed up, so the claim stays open.
    becomes: { ...finished, checked: { on: "2026-12-01", by: "founder", differs: "Test difference" } },
    plain: { ...finished, status: "resolved", checked: { on: TODAY, by: PERSON } },
    sent_back: [], quiet: [over(WarrantyClaim, "nothing was done yet", { done: null }), closed],
  },
  {
    activity: "6.3.3.1", writes: SupplierRecoveryClaim, id: "recovery-case-one",
    given: [[SupportCase, CASE], [Supplier, SUPPLIER], [ProductRegistration, UNIT], claim(placed), [DecisionRecord, approved], [DecisionRecord, chosen]],
    // The claim cannot exist before somebody says what the business wants from the supplier.
    stands: null, shows: ["Test supplier", "Test cause", "Test part"],
    answer: { asks_for: "money", supplier_reference: "TEST-REF", purchase_order: "test-purchase", costs }, becomes: claimed,
    sent_back: [{ when: "it does not say what the business wants", fill: { costs }, why: "asks_for" }],
    quiet: [over(SupportCase, "nothing says why the product failed", { root_cause: null }), over(Supplier, "the supplier is gone", null), over(SupportCase, "the case is gone", null)],
  },
  {
    activity: "6.3.3.2", writes: SupplierRecoveryClaim, id: "recovery-case-one",
    given: [[SupportCase, { ...CASE, recall: "test-recall" }], [Supplier, SUPPLIER], [DecisionRecord, chosen], [SupplierRecoveryClaim, { id: "recovery-case-one", ...claimed }]],
    stands: { ...claimed, recall: "test-recall" }, shows: ["Test supplier", "Test cause", "35 USD"],
    answer: { sent_on: "2026-11-26", answers: [{ on: "2026-11-28", said: "Test answer", offers: "Test offer" }], agreed: { what: "Test agreement", on: "2026-11-29" }, returns: { what: "Test part", paid_by: "supplier", how: "Test carrier" } },
    becomes: {
      ...claimed, recall: "test-recall", status: "issued", sent_on: "2026-11-26", answers: [{ on: "2026-11-28", said: "Test answer", offers: "Test offer" }],
      agreed: { what: "Test agreement", on: "2026-11-29" }, returns: { what: "Test part", paid_by: "supplier", how: "Test carrier" },
    },
    sent_back: [{ when: "nothing was agreed", fill: { sent_on: "2026-11-26" }, why: "agreed" }],
    quiet: [over(SupplierRecoveryClaim, "both already agreed", { status: "issued", agreed: { what: "Test agreement", on: "2026-11-29" } }), over(SupplierRecoveryClaim, "the claim is void", { status: "void" })],
  },
];

export const settled: readonly Settled[] = [
  {
    activity: "6.3.2.9", says: "a rejected claim is written down as refused on the day it was decided", writes: WarrantyClaim, id: "claim-case-one",
    given: [[SupportCase, CASE], [DecisionRecord, rejected], claim(covered)],
    becomes: { ...covered, decision: "warranty-claim-case-one", done: { what: "refused", on: "2026-11-25" } },
  },
  {
    activity: "6.2.4.1", says: "each unit of an approved return gets its own record", writes: ReturnedItem, id: "return-case-one-test-product-2",
    given: [[SupportCase, backCase], [SalesOrder, SALE], [ReturnAuthorisation, { id: "return-case-one", ...authorised }]],
    becomes: { status: "open", ...item },
  },
];
