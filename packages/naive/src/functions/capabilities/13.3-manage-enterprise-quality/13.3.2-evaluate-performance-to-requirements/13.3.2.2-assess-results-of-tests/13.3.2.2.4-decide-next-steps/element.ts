import { E13_3_2_2, E13_3_2_2_2 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { DispositionDecision, Founder, QualityEvaluation, QualityEvaluationComputation, QualityPlan } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { PerformanceAssessment } from "../../../../../../records/types/performance-assessment.record.ts";
import { Postmortem } from "../../../../../../records/types/postmortem.record.ts";
import { QualityCharacteristic } from "../../../../../../records/types/quality-characteristic.record.ts";

// APQC PCF 8.0, element 17491, name: "Decide next steps"
// APQC PCF 8.0, element 17491, definition: "Selecting the subsequent actions that the organization can adopt for improving the enterprise quality. Select measures and recommended actions for managing the enterprise quality."
// Ours, printed from the slots below, name: "Make the decision about what to do after a quality test"
// Ours, printed from the slots below, definition: "Make the decision about what to do after a quality test, so that the choice about what to do after a quality test is made once, by the one who may make it, for reasons that can be read later. The question is stated by the disposition of a test result decision. What could be chosen is stated by the disposition of a test result decision. The options are judged by the quality plan record. What is known about each option is stated by quality evaluation, which task 13.3.2.2.2 computes. Who may decide is stated by the decision rights record. What follows from it is stated by the disposition of a test result decision and the postmortem record. It starts when the performance assessment record is written or the quality evaluation record is written. It reads the performance assessment, quality evaluation and disposition of a test result records. It is held to the quality characteristic and quality plan records. The founder performs it. It records the disposition of a test result decision."
export const e13_3_2_2_4: Element = {
  id: "13.3.2.2.4", level: 5, parent: E13_3_2_2,
  pcf_id: 17491,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: DispositionDecision, words: "what to do after a quality test" }, {
    question: proposed({ decision: DispositionDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: DispositionDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_2_2 }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ decision: DispositionDecision }, { record: Postmortem }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DispositionDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PerformanceAssessment, place: "inside" },
    { record: QualityEvaluation, place: "inside" },
    { record: DispositionDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: QualityCharacteristic, source: E13_3_2_2 }, { ref: QualityPlan, source: E13_3_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
