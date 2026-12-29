import { E9_2_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TransactionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ArPolicyControl, FinanceAgent } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { PaymentApplication } from "../../../../../records/types/payment-application.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";

// APQC PCF 8.0, element 10801, name: "Apply cash remittances"
// APQC PCF 8.0, element 10801, definition: "Checking and moving funds between countries for business activities, typically through authorized remittance agents."
// Ours, printed from the slots below, name: "Match each transaction for a bill and the payment that settles it"
// Ours, printed from the slots below, definition: "Match each transaction for a bill and the payment that settles it, so that the money for a bill and the payment that settles it moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the invoice record. How much is stated by the invoice record and the payment record. What entitles it is stated by the invoice record. When it is due, and when it moved, is stated by the invoice record and the payment record. It is approved by nothing, because the match follows the policy and no person approves it. Where it is booked is stated by the payment record. It starts when the bank sync reports money in. It reads the payment, invoice and customer account records. It is held to the AR policy record. The finance agent performs it. It writes the payment and payment application records."
export const e9_2_3_3: Element = {
  id: "9.2.3.3", level: 4, parent: E9_2_3,
  pcf_id: 10801,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("match", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Payment, words: "a bill and the payment that settles it" }, {
    parties: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    amount: proposed([{ record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    reason: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    date: proposed([{ record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    approved_by: proposed({ none: "the match follows the policy and no person approves it" }, TEMPLATE_DRAFT),
    booked: proposed({ record: Payment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Payment, type: "stored", place: "inside" },
    { record: PaymentApplication, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Payment, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ArPolicyControl, source: E9_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
