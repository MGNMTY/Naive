import { E3_5_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10195, name: "Collect and maintain account information"
// APQC PCF 8.0, element 10195, definition: "Collecting and maintaining all account information. Collect information about the purchase, servicing, return, and/or commitment of any products/services on part of the organization to its customers. Bring together information from various organizational divisions, and update periodically."
// Ours, printed from the slots below, name: "Collect and keep the information about each customer's account and what they bought"
// Ours, printed from the slots below, definition: "Collect and keep the information about each customer's account and what they bought, so that anyone who may see it can rely on what is on record about each customer's account and what they bought. What it says is stated by the customer account record, the customer contract record and the sales order record. Where it comes from is stated by the relationship record, the customer contract record and the sales order record. What it is used for is stated by the sales order record and the support case record. That it is right is shown by nothing, because nothing checks an account's details against the customer yet. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the relationship record is written. It reads the customer account, relationship and customer contract records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The marketing and sales agent performs it. It writes the customer account record."
export const e3_5_4_2: Element = {
  id: "3.5.4.2", level: 4, parent: E3_5_4,
  pcf_id: 10195,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("collect and keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: CustomerAccount, words: "each customer's account and what they bought" }, {
    holds: proposed([{ record: CustomerAccount }, { record: Contract }, { record: SalesOrder }], TEMPLATE_DRAFT),
    source: proposed([{ record: Relationship }, { record: Contract }, { record: SalesOrder }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: SalesOrder }, { record: SupportCase }], TEMPLATE_DRAFT),
    correct: proposed({ none: "nothing checks an account's details against the customer yet" }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: CustomerAccount, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Contract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
