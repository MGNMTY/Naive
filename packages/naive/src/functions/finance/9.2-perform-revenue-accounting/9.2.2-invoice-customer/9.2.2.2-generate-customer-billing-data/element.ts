import { E9_2_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TransactionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ExchangeRate } from "../../../../../records/types/exchange-rate.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { TaxRegistration } from "../../../../../records/types/tax-registration.record.ts";

// APQC PCF 8.0, element 10795, name: "Generate customer billing data"
// APQC PCF 8.0, element 10795, definition: "Preparing detailed reports about products purchased by customers. Record and generate a detail account of transactions made by customers fat a particular time and location. Include all details about products such as price, quantity, and name."
// Ours, printed from the slots below, name: "Draw up each transaction for goods and services a customer is billed for"
// Ours, printed from the slots below, definition: "Draw up each transaction for goods and services a customer is billed for, so that the money for goods and services a customer is billed for moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the invoice record. How much is stated by the invoice record. What entitles it is stated by the service engagement record and the sales order record. When it is due, and when it moved, is stated by the invoice record. It is approved only by the decision rights record. Where it is booked is stated by the journal entry record. It starts when a sale is won, a service milestone is accepted or a billing period ends. It reads the product, service offer, service engagement, tax registration, exchange rate and customer account records. The finance agent performs it. It writes the invoice record."
export const e9_2_2_2: Element = {
  id: "9.2.2.2", level: 4, parent: E9_2_2,
  pcf_id: 10795,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Invoice, words: "goods and services a customer is billed for" }, {
    parties: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    amount: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    reason: proposed([{ record: ServiceEngagement }, { record: SalesOrder }], TEMPLATE_DRAFT),
    date: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Invoice, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: ExchangeRate, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
