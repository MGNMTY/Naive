import { E7_3_4, E7_3_4_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { NeedTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DevelopmentNeeds, DevelopmentNeedsComputation, HumanCapitalAgent } from "../../../../shared/owed.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Skill } from "../../../../../records/types/skill.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";

// APQC PCF 8.0, element 10492, name: "Establish training needs by analysis of required and available skills"
// APQC PCF 8.0, element 10492, definition: "Determining the training necessitated by business processes, using an examination of skill sets that are needed by the organization and those already possessed. Examine the various skills required by individual employees. Design training in light of the availability of resources to provide specific segments of training."
// Ours, printed from the slots below, name: "Find each need of each person for training"
// Ours, printed from the slots below, definition: "Find each need of each person for training, so that the business can tell which needs of each person for training are worth meeting, and when one has been met. Who has it is stated by the training plan record. What is lacking is stated by the training plan record and development needs, which activity 7.3.4.1 computes. Whether it is needed or wanted is stated by nothing, because no record tells the training a person must have from what they would like. How often it is felt, and what it costs, is stated by the training plan record. How it is met today is stated by the skill record. That it is real is shown by the skill record, the process record and the postmortem record. What would count as met is stated by the training plan record. It starts when the development needs record is written. It reads the development needs, skill, people, process and postmortem records. The human capital agent performs it. It writes the training plan record."
export const e7_3_4_4: Element = {
  id: "7.3.4.4", level: 4, parent: E7_3_4,
  pcf_id: 10492,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.58), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(NeedTemplate, { of: TrainingPlan, words: "each person for training" }, {
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    lack: proposed([{ record: TrainingPlan }, { computed: DevelopmentNeedsComputation, from: E7_3_4_1 }], TEMPLATE_DRAFT),
    kind: proposed({ none: "no record tells the training a person must have from what they would like" }, TEMPLATE_DRAFT),
    weight: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    met_today: proposed({ record: Skill }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Skill }, { record: Process }, { record: Postmortem }], TEMPLATE_DRAFT),
    met_when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DevelopmentNeeds, place: "inside" },
    { record: Skill, place: "inside" },
    { record: People, place: "inside" },
    { record: Process, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
