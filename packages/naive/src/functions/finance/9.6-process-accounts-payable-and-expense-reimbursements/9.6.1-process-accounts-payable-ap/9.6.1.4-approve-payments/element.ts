import { E9_6_1, E9_6_1_7 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, Payables, PayablesComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10872, name: "Approve payments"
// APQC PCF 8.0, element 10872, definition: "Processing payments for products/services."
// Ours, printed from the slots below, name: "Make the decision about paying a supplier's bill that is due"
// Ours, printed from the slots below, definition: "Make the decision about paying a supplier's bill that is due, so that the choice about paying a supplier's bill that is due is made once, by the one who may make it, for reasons that can be read later. The question is stated by the payment record. What could be chosen is stated by the payment record. The options are judged by the purchase order record and the invoice record. What is known about each option is stated by payables, which activity 9.6.1.7 computes and the money account record. Who may decide is stated by the decision rights record and the delegation record. What follows from it is stated by the payment record. It starts when the invoice record is written. It reads the invoice, payables, supplier and money account records. It is held to the decision rights and delegation records. The founder performs it. It writes the payment record."
export const e9_6_1_4: Element = {
  id: "9.6.1.4", level: 4, parent: E9_6_1,
  pcf_id: 10872,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.56), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Payment, words: "paying a supplier's bill that is due" }, {
    question: proposed({ record: Payment }, TEMPLATE_DRAFT),
    options: proposed({ record: Payment }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: PurchaseOrder }, { record: Invoice }], TEMPLATE_DRAFT),
    evidence: proposed([{ computed: PayablesComputation, from: E9_6_1_7 }, { record: MoneyAccount }], TEMPLATE_DRAFT),
    decider: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    consequences: proposed({ record: Payment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Payment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Payables, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E9_6_1 },
    { ref: Delegation, source: E9_6_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
