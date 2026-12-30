import { E13_3_4_6, E13_3_4_6_3 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { CompetenceTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, QualityPlan, QualitySupportRequest } from "../../../../../shared/owed.ts";
import { People } from "../../../../../../records/types/people.record.ts";
import { PerformanceAssessment } from "../../../../../../records/types/performance-assessment.record.ts";
import { QualityCharacteristic } from "../../../../../../records/types/quality-characteristic.record.ts";
import { Skill } from "../../../../../../records/types/skill.record.ts";
import { TrainingPlan } from "../../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../../records/types/training-record.record.ts";

// APQC PCF 8.0, element 17507, name: "Maintain talent capabilities and competencies"
// APQC PCF 8.0, element 17507, definition: "Maintaining a common denominator for the competency level within the organization's talent circle. Conduct training sessions, skill development activities, and quality excellence activities to ensure that the resources of the organization are competent enough and have the capabilities to achieve the required level of quality."
// Ours, printed from the slots below, name: "Keep up each competence of the people quality depends on"
// Ours, printed from the slots below, definition: "Keep up each competence of the people quality depends on, so that the business knows what the people quality depends on can be relied on to do, what must be bought or learned, and what others cannot easily copy. The one who has the ability is stated by the skill record. The result it reaches is stated by the quality plan record. It has been shown by the skill record and the training record. What keeps others from copying it is stated by nothing, because no record says what keeps others from copying these skills. It rests on the people record and the training record. It is kept up by a quality support request that task 13.3.4.6.3 raises and the training plan record. It starts when the metric reading record is written or the performance assessment record is written. It reads the quality characteristic, quality plan and performance assessment records. It is held to the decision rights record. The capabilities agent performs it. It raises a quality support request."
export const e13_3_4_6_3: Element = {
  id: "13.3.4.6.3", level: 5, parent: E13_3_4_6,
  pcf_id: 17507,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.68), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CompetenceTemplate, { of: Skill, words: "the people quality depends on" }, {
    holder: proposed({ record: Skill }, TEMPLATE_DRAFT),
    result: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    proof: proposed([{ record: Skill }, { record: TrainingRecord }], TEMPLATE_DRAFT),
    hard_to_copy: proposed({ none: "no record says what keeps others from copying these skills" }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: People }, { record: TrainingRecord }], TEMPLATE_DRAFT),
    upkeep: proposed([{ request: QualitySupportRequest, raised_by: E13_3_4_6_3 }, { record: TrainingPlan }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualitySupportRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityCharacteristic, place: "inside" },
    { record: QualityPlan, place: "inside" },
    { record: PerformanceAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure that the resources of the organization are competent enough", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
