import { E3_5_4_2 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../../shared/owed.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { CustomerAccount } from "../../../../../../records/types/customer-account.record.ts";
import { Interaction } from "../../../../../../records/types/interaction.record.ts";
import { Party } from "../../../../../../records/types/party.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10207, name: "Review involved party information"
// APQC PCF 8.0, element 10207, definition: "Revising information about involved parties."
// Ours, printed from the slots below, name: "Make the assessment of what is on record about everyone named on an account"
// Ours, printed from the slots below, definition: "Make the assessment of what is on record about everyone named on an account, so that whether what is on record about everyone named on an account is good enough is known from evidence, and something is done about it. What is looked at is stated by the customer account record and the relationship record. It is held against the party record. The evidence is stated by the customer account record and the interaction record. What was found is stated by the customer account record. Who judges is stated by nothing, because no record names who checks the people on an account. What is done about it is stated by the customer account record. It starts when the relationship record is written. It reads the customer account and relationship records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The marketing and sales agent performs it. It writes the customer account record."
export const e3_5_4_2_7: Element = {
  id: "3.5.4.2.7", level: 5, parent: E3_5_4_2,
  pcf_id: 10207,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: CustomerAccount, words: "what is on record about everyone named on an account" }, {
    of: proposed([{ record: CustomerAccount }, { record: Relationship }], TEMPLATE_DRAFT),
    against: proposed({ record: Party }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: CustomerAccount }, { record: Interaction }], TEMPLATE_DRAFT),
    found: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    by: proposed({ none: "no record names who checks the people on an account" }, TEMPLATE_DRAFT),
    next: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
