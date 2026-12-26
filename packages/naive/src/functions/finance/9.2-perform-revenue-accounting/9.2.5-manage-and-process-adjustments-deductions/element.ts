import { E9, E9_2, E9_3_4 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_AND_PROGRAM, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { FinanceAgent } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { ElementOwners } from "../../../../records/types/element-owners.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { Meeting } from "../../../../records/types/meeting.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";

const InvoiceShortPaid = owed("invoice-short-paid", "trigger", "an event with no module yet", "a customer short-pays an invoice");
const InvoiceDisputed = owed("invoice-disputed", "trigger", "an event with no module yet", "a customer disputes an invoice");

// APQC PCF 8.0, element 10746, name: "Manage and process adjustments/deductions"
// APQC PCF 8.0, element 10746, definition: "Creating and providing funds for necessary adjustments and deductions, including all expenses that were required for the business at certain point in time."
// Ours, printed from the slots below, name: "Run the process for settling amounts customers dispute or take off a bill"
// Ours, printed from the slots below, definition: "Run the process for settling amounts customers dispute or take off a bill, so that settling amounts customers dispute or take off a bill comes out the same way each time, whoever does the work. What starts it is stated by the payment record and the support case record. What it takes in is stated by the invoice record, the payment record and the support case record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the invoice record and the journal entry record. Whether it goes right is seen from the support case record. Who answers for it is stated by the process record and the element owners record. It starts when a customer short-pays an invoice or a customer disputes an invoice. It reads the invoice, payment, support case, service offer, product and customer records. It is held to the policy record. The finance agent performs it. It writes the invoice, decision record, policy, journal entry, request and meeting records."
export const e9_2_5: Element = {
  id: "9.2.5", level: 3, parent: E9_2,
  pcf_id: 10746,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.35), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Invoice, words: "settling amounts customers dispute or take off a bill" }, {
    start: proposed([{ record: Payment }, { record: SupportCase }], TEMPLATE_DRAFT),
    uses: proposed([{ record: Invoice }, { record: Payment }, { record: SupportCase }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    result: proposed([{ record: Invoice }, { record: JournalEntry }], TEMPLATE_DRAFT),
    watched: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    owner: proposed([{ record: Process }, { record: ElementOwners }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Invoice, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Meeting, type: "stored", place: "inside" },
  ], VIEW_AND_PROGRAM),
  output_types: proposed(["stored"], VIEW_AND_PROGRAM),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: Product, place: "inside" },
    { record: Customer, place: "inside" },
  ], VIEW_AND_PROGRAM),
  controls: proposed([{ ref: Policy, source: E9 }], VIEW_AND_PROGRAM),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: InvoiceShortPaid },
    { kind: "event", ref: InvoiceDisputed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_4,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
