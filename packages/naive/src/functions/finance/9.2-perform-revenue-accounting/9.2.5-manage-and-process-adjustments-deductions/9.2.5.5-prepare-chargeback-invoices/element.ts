import { E9_2_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TransactionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AdjustmentDecision, FinanceAgent } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";

// APQC PCF 8.0, element 10813, name: "Prepare chargeback invoices"
// APQC PCF 8.0, element 10813, definition: "Creating a mechanism for consumer protection in case of a higher price charged. When a supplier sells a product at a higher price to the distributor than the price they have set with the end user, submit a chargeback to the supplier to recover the money lost in the transaction."
// Ours, printed from the slots below, name: "Draw up each transaction for a credit note or a chargeback on a disputed bill"
// Ours, printed from the slots below, definition: "Draw up each transaction for a credit note or a chargeback on a disputed bill, so that the money for a credit note or a chargeback on a disputed bill moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the invoice record. How much is stated by the invoice record. What entitles it is stated by the adjustment decision. When it is due, and when it moved, is stated by the invoice record. It is approved only by the decision rights record. Where it is booked is stated by the journal entry record. It starts when the decision record record is written. It reads the decision record, invoice, product and service offer records. It is held to the policy record. The finance agent performs it. It writes the invoice record."
export const e9_2_5_5: Element = {
  id: "9.2.5.5", level: 4, parent: E9_2_5,
  pcf_id: 10813,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Invoice, words: "a credit note or a chargeback on a disputed bill" }, {
    parties: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    amount: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    reason: proposed({ decision: AdjustmentDecision }, TEMPLATE_DRAFT),
    date: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Invoice, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DecisionRecord, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Policy, source: E9_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
