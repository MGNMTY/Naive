import { E13_3_2_1 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ClassificationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, DispositionDecision, QualityEvaluation, QualityEvaluationComputation, QualityPlan } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { PerformanceAssessment } from "../../../../../../records/types/performance-assessment.record.ts";
import { QualityCharacteristic } from "../../../../../../records/types/quality-characteristic.record.ts";

// APQC PCF 8.0, element 17486, name: "Determine disposition of result(s)"
// APQC PCF 8.0, element 17486, definition: "Deciding whether to take any additional actions based on the results of quality tests. Initiate a quarantine disposition and relocated inventory, scrap workflow item and scrap transaction, rework operation, net-able and nonnet-able items, and the activity list."
// Ours, printed from the slots below, name: "Make the classification of test results"
// Ours, printed from the slots below, definition: "Make the classification of test results, so that two people put the same test results in the same group. The groups are stated by the quality plan record. Which group is part of which is stated by nothing, because a result either meets the plan or does not, and neither group is part of the other. What puts a thing in a group is stated by the quality plan record. Who relies on it is stated by the disposition of a test result decision. It is changed only by the decision rights record. It starts when a sample in the sampling plan falls due or a release is deployed. It reads the quality characteristic, quality plan, performance assessment and quality evaluation records. It is held to the quality characteristic and quality plan records. The capabilities agent performs it. It computes quality evaluation."
export const e13_3_2_1_3: Element = {
  id: "13.3.2.1.3", level: 5, parent: E13_3_2_1,
  pcf_id: 17486,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: QualityEvaluation, words: "test results" }, {
    groups: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    order: proposed({ none: "a result either meets the plan or does not, and neither group is part of the other" }, TEMPLATE_DRAFT),
    test: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    used_by: proposed({ decision: DispositionDecision }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualityEvaluation, type: "computed", place: "inside", by: QualityEvaluationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityCharacteristic, place: "inside" },
    { record: QualityPlan, place: "inside" },
    { record: PerformanceAssessment, place: "inside" },
    { record: QualityEvaluation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: QualityCharacteristic, source: E13_3_2_1 }, { ref: QualityPlan, source: E13_3_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
