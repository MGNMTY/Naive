import { E3_5_2_5 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, MarketingAndSalesAgent } from "../../../../../shared/owed.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { CustomerAccount } from "../../../../../../records/types/customer-account.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Party } from "../../../../../../records/types/party.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 16599, name: "De-duplicate customer data"
// APQC PCF 8.0, element 16599, definition: "Eliminating redundant information in customer data."
// Ours, printed from the slots below, name: "Merge the information about a customer recorded more than once"
// Ours, printed from the slots below, definition: "Merge the information about a customer recorded more than once, so that anyone who may see it can rely on what is on record about a customer recorded more than once. What it says is stated by the customer account record. Where it comes from is stated by the customer account record and the relationship record. What it is used for is stated by the customer account record. That it is right is shown by the party record. Who may see and change it is stated by the decision rights record. How long it is kept is stated by the access and retention decision. It starts when the relationship record is written. It reads the customer account and relationship records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the customer account record."
export const e3_5_2_5_2: Element = {
  id: "3.5.2.5.2", level: 5, parent: E3_5_2_5,
  pcf_id: 16599,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("merge", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: CustomerAccount, words: "a customer recorded more than once" }, {
    holds: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    source: proposed([{ record: CustomerAccount }, { record: Relationship }], TEMPLATE_DRAFT),
    used_for: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    correct: proposed({ record: Party }, TEMPLATE_DRAFT),
    access: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_5_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
