import { E8_6_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DeploymentStandardsDecision, Founder } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";

// APQC PCF 8.0, element 20846, name: "Approve change/release deployment"
// APQC PCF 8.0, element 20846, definition: "Permitting for the change/release deployment. Approve deployment based on the evaluation of business impact due to change/release."
// Ours, printed from the slots below, name: "Make the decision about letting a planned IT change go ahead"
// Ours, printed from the slots below, definition: "Make the decision about letting a planned IT change go ahead, so that the choice about letting a planned IT change go ahead is made once, by the one who may make it, for reasons that can be read later. The question is stated by the change request record. What could be chosen is stated by the change request record. The options are judged by the deployment standards decision. What is known about each option is stated by the change request record. Who may decide is stated by the delegation record. What follows from it is stated by the change request record. It starts when a change is planned. It reads the change request record. It is held to the delegation record. The founder performs it. It writes the change request record."
export const e8_6_3_6: Element = {
  id: "8.6.3.6", level: 4, parent: E8_6_3,
  pcf_id: 20846,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ChangeRequest, words: "letting a planned IT change go ahead" }, {
    question: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    options: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    criteria: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    decider: proposed({ record: Delegation }, TEMPLATE_DRAFT),
    consequences: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ChangeRequest, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: Delegation, source: E8_6_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
