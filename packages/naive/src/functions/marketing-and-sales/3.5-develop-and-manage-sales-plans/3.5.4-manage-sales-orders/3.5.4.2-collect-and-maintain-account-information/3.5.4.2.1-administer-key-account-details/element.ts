import { E3_5_4_2 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, MarketingAndSalesAgent } from "../../../../../shared/owed.ts";
import { Contract } from "../../../../../../records/types/contract.record.ts";
import { CustomerAccount } from "../../../../../../records/types/customer-account.record.ts";
import { SalesOrder } from "../../../../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 10201, name: "Administer key account details"
// APQC PCF 8.0, element 10201, definition: "Managing essential information of customer accounts."
// Ours, printed from the slots below, name: "Keep the information about the terms and key facts of each customer account"
// Ours, printed from the slots below, definition: "Keep the information about the terms and key facts of each customer account, so that anyone who may see it can rely on what is on record about the terms and key facts of each customer account. What it says is stated by the customer account record and the customer contract record. Where it comes from is stated by the customer contract record. What it is used for is stated by the sales order record. That it is right is shown by the customer contract record. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the relationship record is written. It reads the customer account and customer contract records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The marketing and sales agent performs it. It writes the customer account record."
export const e3_5_4_2_1: Element = {
  id: "3.5.4.2.1", level: 5, parent: E3_5_4_2,
  pcf_id: 10201,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.51), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: CustomerAccount, words: "the terms and key facts of each customer account" }, {
    holds: proposed([{ record: CustomerAccount }, { record: Contract }], TEMPLATE_DRAFT),
    source: proposed({ record: Contract }, TEMPLATE_DRAFT),
    used_for: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    correct: proposed({ record: Contract }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Contract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
