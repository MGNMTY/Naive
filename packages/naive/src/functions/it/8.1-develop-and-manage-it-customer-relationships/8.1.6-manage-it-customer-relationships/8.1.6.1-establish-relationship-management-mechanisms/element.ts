import { E8_1_2_2, E8_1_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, ItLandscapeComputation, RelationshipMechanismDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";

// APQC PCF 8.0, element 20642, name: "Establish relationship management mechanisms"
// APQC PCF 8.0, element 20642, definition: "Create mechanisms for effective public relationship in order to preserve the image and goodwill of the organization through the process."
// Ours, printed from the slots below, name: "Make the decision about how each group raises its needs with IT"
// Ours, printed from the slots below, definition: "Make the decision about how each group raises its needs with IT, so that the choice about how each group raises its needs with IT is made once, by the one who may make it, for reasons that can be read later. The question is stated by the relationship mechanism decision. What could be chosen is stated by the relationship mechanism decision. The options are judged by the goal record. What is known about each option is stated by the service record and it landscape, which activity 8.1.2.2 computes. Who may decide is stated by the decision rights record. What follows from it is stated by the relationship mechanism decision. It starts when a function's goals change or the review of the relationship between IT and its customers falls due. It reads the service, goal and service request records. It is held to the decision rights record. The founder performs it. It writes the request record. It records the relationship mechanism decision."
export const e8_1_6_1: Element = {
  id: "8.1.6.1", level: 4, parent: E8_1_6,
  pcf_id: 20642,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: RelationshipMechanismDecision, words: "how each group raises its needs with IT" }, {
    question: proposed({ decision: RelationshipMechanismDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: RelationshipMechanismDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Service }, { computed: ItLandscapeComputation, from: E8_1_2_2 }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ decision: RelationshipMechanismDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: RelationshipMechanismDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Goal, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_1_6 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("preserve the image", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
