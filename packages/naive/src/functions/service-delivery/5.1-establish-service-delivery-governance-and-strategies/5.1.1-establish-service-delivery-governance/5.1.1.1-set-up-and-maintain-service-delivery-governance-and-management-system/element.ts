import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_1_1 } from "../../../handles.ts";
import { DeliveryGovernanceDecision, Founder } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";

// APQC PCF 8.0, element 20028, name: "Set up and maintain service delivery governance and management system"
// APQC PCF 8.0, element 20028, definition: "Providing a system for which to manage customer needs and a structure for which to facilitate service delivery to fulfill those needs."
// Ours, printed from the slots below, name: "Make the decision about who may approve extra work, sign off finished work and change a service"
// Ours, printed from the slots below, definition: "Make the decision about who may approve extra work, sign off finished work and change a service, so that the choice about who may approve extra work, sign off finished work and change a service is made once, by the one who may make it, for reasons that can be read later. The question is stated by the delivery governance decision. What could be chosen is stated by the delivery governance decision. The options are judged by the goal record. What is known about each option is stated by the service offer record. Who may decide is stated by the decision rights record. What follows from it is stated by the delivery governance decision. It starts when a service offer is first approved, a governance review falls due or shortfalls form a pattern. It reads the goal and service offer records. It is held to the decision rights record. The founder performs it. It records the delivery governance decision."
export const e5_1_1_1: Element = {
  id: "5.1.1.1", level: 4, parent: E5_1_1,
  pcf_id: 20028,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: E5_1_1, words: "who may approve extra work, sign off finished work and change a service" }, {
    question: proposed({ decision: DeliveryGovernanceDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: DeliveryGovernanceDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ decision: DeliveryGovernanceDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeliveryGovernanceDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
