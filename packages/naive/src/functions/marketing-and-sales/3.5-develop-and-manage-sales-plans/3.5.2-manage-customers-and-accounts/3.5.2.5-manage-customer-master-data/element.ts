import { E3_3_5, E3_5_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, CustomerMeasuresComputation, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { CustomerMerge } from "../../../../../records/types/customer-merge.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 14208, name: "Manage customer master data"
// APQC PCF 8.0, element 14208, definition: "Managing the corpus of data relating all customers acquired over time. Manage the storage, maintenance, access, revision, and usage of all data on customers. Ensure its security, and determine legitimate use cases that are beneficial to the organization."
// Ours, printed from the slots below, name: "Manage the information about every customer"
// Ours, printed from the slots below, definition: "Manage the information about every customer, so that anyone who may see it can rely on what is on record about every customer. What it says is stated by the customer account record and the party record. Where it comes from is stated by the sales order record and the relationship record. What it is used for is stated by the sales order record and customer measures, which process 3.3.5 computes. That it is right is shown by the party record. Who may see and change it is stated by the decision rights record and the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the relationship record is written. It reads the customer account, relationship and sales order records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the customer account and customer merge records."
export const e3_5_2_5: Element = {
  id: "3.5.2.5", level: 4, parent: E3_5_2,
  pcf_id: 14208,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.55), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: CustomerAccount, words: "every customer" }, {
    holds: proposed([{ record: CustomerAccount }, { record: Party }], TEMPLATE_DRAFT),
    source: proposed([{ record: SalesOrder }, { record: Relationship }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: SalesOrder }, { computed: CustomerMeasuresComputation, from: E3_3_5 }], TEMPLATE_DRAFT),
    correct: proposed({ record: Party }, TEMPLATE_DRAFT),
    access: proposed([{ record: DecisionRights }, { decision: AccessAndRetentionDecision }], TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: CustomerAccount, type: "stored", place: "inside" },
    { record: CustomerMerge, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_5_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
