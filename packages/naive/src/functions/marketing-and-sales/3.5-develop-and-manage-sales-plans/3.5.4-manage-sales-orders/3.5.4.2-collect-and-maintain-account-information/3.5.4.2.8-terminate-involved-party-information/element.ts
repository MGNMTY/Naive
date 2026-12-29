import { E3_5_4_2 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, MarketingAndSalesAgent } from "../../../../../shared/owed.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { CustomerAccount } from "../../../../../../records/types/customer-account.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../../../../records/types/interaction.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10208, name: "Terminate involved party information"
// APQC PCF 8.0, element 10208, definition: "Dismissing information about involved parties."
// Ours, printed from the slots below, name: "Remove the information about people and companies who have left an account"
// Ours, printed from the slots below, definition: "Remove the information about people and companies who have left an account, so that anyone who may see it can rely on what is on record about people and companies who have left an account. What it says is stated by the customer account record. Where it comes from is stated by the relationship record and the interaction record. What it is used for is stated by nothing, because it is of no more use once they have left. That it is right is shown by the relationship record. Who may see and change it is stated by the decision rights record. How long it is kept is stated by the access and retention decision. It starts when the relationship record is written. It reads the customer account and relationship records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The marketing and sales agent performs it. It writes the customer account record."
export const e3_5_4_2_8: Element = {
  id: "3.5.4.2.8", level: 5, parent: E3_5_4_2,
  pcf_id: 10208,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("remove", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: CustomerAccount, words: "people and companies who have left an account" }, {
    holds: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    source: proposed([{ record: Relationship }, { record: Interaction }], TEMPLATE_DRAFT),
    used_for: proposed({ none: "it is of no more use once they have left" }, TEMPLATE_DRAFT),
    correct: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    access: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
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
