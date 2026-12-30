import { E9_2_4, E9_2_4_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AgreementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, PROGRAM_SLOTS, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CollectionDecision, Founder, RecoveryRequest } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { Customer } from "../../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 10806, name: "Correspond/Negotiate with delinquent accounts"
// APQC PCF 8.0, element 10806, definition: "Determine ways for customers in default to repay debts (e.g., allowing more time or discounts)."
// Ours, printed from the slots below, name: "Negotiate the agreement on how a late customer will pay what is owed"
// Ours, printed from the slots below, definition: "Negotiate the agreement on how a late customer will pay what is owed, so that each side knows what it promised about how a late customer will pay what is owed, and can hold the other to it. Who is bound is stated by the customer account record. What each side must do is stated by the collection decision. It binds the business only once signed by nothing, because no record holds a signed agreement on paying late. When it starts and ends is stated by the invoice record. Whether it is kept is seen from the payment record. What follows when it is not kept is stated by the policy record and a recovery request that activity 9.2.4.6 raises. It starts when an invoice passes its due date. It reads the invoice, payment, customer, interaction and journal entry records. It is held to the policy record. The founder performs it. It writes the decision record, request and invoice records."
export const e9_2_4_3: Element = {
  id: "9.2.4.3", level: 4, parent: E9_2_4,
  pcf_id: 10806,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("negotiate", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: CustomerAccount, words: "how a late customer will pay what is owed" }, {
    parties: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    promises: proposed({ decision: CollectionDecision }, TEMPLATE_DRAFT),
    signed: proposed({ none: "no record holds a signed agreement on paying late" }, TEMPLATE_DRAFT),
    term: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    kept: proposed({ record: Payment }, TEMPLATE_DRAFT),
    broken: proposed([{ record: Policy }, { request: RecoveryRequest, raised_by: E9_2_4_6 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Invoice, type: "stored", place: "inside" },
  ], PROGRAM_SLOTS),
  output_types: proposed(["stored"], PROGRAM_SLOTS),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Customer, place: "inside" },
    { record: Interaction, place: "inside" },
    { record: JournalEntry, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: proposed([{ ref: Policy, source: E9_2_4 }], PROGRAM_SLOTS),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
