import { E3_5_4_2 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, MarketingAndSalesAgent } from "../../../../../shared/owed.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { CustomerAccount } from "../../../../../../records/types/customer-account.record.ts";
import { Interaction } from "../../../../../../records/types/interaction.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10206, name: "Record key customer communication profile details"
// APQC PCF 8.0, element 10206, definition: "Providing information about important business rules regarding communicating with customers."
// Ours, printed from the slots below, name: "Record the information about how and when a customer wishes to be contacted"
// Ours, printed from the slots below, definition: "Record the information about how and when a customer wishes to be contacted, so that anyone who may see it can rely on what is on record about how and when a customer wishes to be contacted. What it says is stated by the customer account record. Where it comes from is stated by the interaction record. What it is used for is stated by the interaction record. That it is right is shown by nothing, because nothing checks a customer's wishes again once they are recorded. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the relationship record is written. It reads the customer account and relationship records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The marketing and sales agent performs it. It writes the customer account record."
export const e3_5_4_2_6: Element = {
  id: "3.5.4.2.6", level: 5, parent: E3_5_4_2,
  pcf_id: 10206,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("record", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: CustomerAccount, words: "how and when a customer wishes to be contacted" }, {
    holds: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    source: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    used_for: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    correct: proposed({ none: "nothing checks a customer's wishes again once they are recorded" }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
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
