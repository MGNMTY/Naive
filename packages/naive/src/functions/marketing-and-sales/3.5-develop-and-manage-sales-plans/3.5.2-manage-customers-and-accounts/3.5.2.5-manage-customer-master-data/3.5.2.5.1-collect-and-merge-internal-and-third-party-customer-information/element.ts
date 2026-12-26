import { E3_5_2_5 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, MarketingAndSalesAgent } from "../../../../../shared/owed.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { CustomerAccount } from "../../../../../../records/types/customer-account.record.ts";
import { CustomerMerge } from "../../../../../../records/types/customer-merge.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Party } from "../../../../../../records/types/party.record.ts";
import { SalesOrder } from "../../../../../../records/types/sales-order.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 16598, name: "Collect and merge internal and third-party customer information"
// APQC PCF 8.0, element 16598, definition: "Gathering the data about customers. Combine the information available locally with the data obtained from external sources."
// Ours, printed from the slots below, name: "Bring together the information about a customer from the business's own records and outside sources"
// Ours, printed from the slots below, definition: "Bring together the information about a customer from the business's own records and outside sources, so that anyone who may see it can rely on what is on record about a customer from the business's own records and outside sources. What it says is stated by the customer account record. Where it comes from is stated by the relationship record, the sales order record and the party record. What it is used for is stated by the customer account record. That it is right is shown by nothing, because nothing says which source is right when two disagree about a customer. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the relationship record is written. It reads the customer account, relationship and sales order records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the customer account record."
export const e3_5_2_5_1: Element = {
  id: "3.5.2.5.1", level: 5, parent: E3_5_2_5,
  pcf_id: 16598,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("bring together", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: CustomerAccount, words: "a customer from the business's own records and outside sources" }, {
    holds: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    source: proposed([{ record: Relationship }, { record: SalesOrder }, { record: Party }], TEMPLATE_DRAFT),
    used_for: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    correct: proposed({ record: CustomerMerge }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_5_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
