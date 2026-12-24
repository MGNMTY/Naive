import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BusinessModelGovernanceDecision, Founder } from "../../../../shared/owed.ts";
import { E1_4_1 } from "../../../handles.ts";
import { BusinessModel } from "../../../../../records/types/business-model.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";

// APQC PCF 8.0, element 20947, name: "Secure appropriate approvals"
// APQC PCF 8.0, element 20947, definition: "Obtaining required permissions, licenses and authorizations that legitimize the business, help to mitigate associated risks and safeguard the operations."
// Ours, printed from the slots below, name: "Get the decision about approving the business model"
// Ours, printed from the slots below, definition: "Get the decision about approving the business model, so that the choice about approving the business model is made once, by the one who may make it, for reasons that can be read later. The question is stated by the business model record. What could be chosen is stated by the business model record. The options are judged by the business model governance decision. What is known about each option is stated by the business model record. Who may decide is stated by the decision rights record and the business model governance decision. What follows from it is stated by the business model record. It starts when the value proposition is accepted. It reads the business model record. It is held to the business model governance record. The founder performs it. It writes the business model record."
export const e1_4_1_2: Element = {
  id: "1.4.1.2", level: 4, parent: E1_4_1,
  pcf_id: 20947,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("get", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: BusinessModel, words: "approving the business model" }, {
    question: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    options: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    criteria: proposed({ decision: BusinessModelGovernanceDecision }, TEMPLATE_DRAFT),
    evidence: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    decider: proposed([{ record: DecisionRights }, { decision: BusinessModelGovernanceDecision }], TEMPLATE_DRAFT),
    consequences: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: BusinessModel, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: BusinessModelGovernanceDecision, source: E1_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
