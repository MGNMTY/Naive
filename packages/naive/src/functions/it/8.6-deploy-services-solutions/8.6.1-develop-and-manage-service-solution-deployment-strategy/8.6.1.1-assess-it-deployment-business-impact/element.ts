import { E8_6_1, E8_6_1_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DeploymentOutcomes, DeploymentOutcomesComputation, DeploymentStandardsDecision, ItAgent } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20826, name: "Assess IT deployment business impact"
// APQC PCF 8.0, element 20826, definition: "Evaluate the impact of IT deployment (products/services) on the business. Compare pre and post development performance, behavior of resources, and cost to assess organizational benefit."
// Ours, printed from the slots below, name: "Make the assessment of the effect of IT changes on the business's work"
// Ours, printed from the slots below, definition: "Make the assessment of the effect of IT changes on the business's work, so that whether the effect of IT changes on the business's work is good enough is known from evidence, and something is done about it. What is looked at is stated by the change request record. It is held against the process record. The evidence is stated by deployment outcomes, which activity 8.6.1.6 computes. What was found is stated by the deployment standards decision. Who judges is stated by the team plan record. What is done about it is stated by the deployment standards decision. It starts when the first deployment or deployment outcomes cross a line. It reads the process, change request and deployment outcomes records. It is held to the decision rights and delegation records. The IT agent performs it. It records the deployment standards decision."
export const e8_6_1_1: Element = {
  id: "8.6.1.1", level: 4, parent: E8_6_1,
  pcf_id: 20826,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Process, words: "the effect of IT changes on the business's work" }, {
    of: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    against: proposed({ record: Process }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: DeploymentOutcomesComputation, from: E8_6_1_6 }, TEMPLATE_DRAFT),
    found: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
    by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    next: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeploymentStandardsDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: ChangeRequest, place: "inside" },
    { record: DeploymentOutcomes, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to assess organizational benefit", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
