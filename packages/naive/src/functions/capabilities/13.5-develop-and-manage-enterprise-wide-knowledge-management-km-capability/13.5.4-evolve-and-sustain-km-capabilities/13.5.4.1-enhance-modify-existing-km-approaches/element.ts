import { E13_5_2_1, E13_5_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, KmApproachChangeDecision, KmAssessmentComputation, KmStrategyDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { PerformanceAssessment } from "../../../../../records/types/performance-assessment.record.ts";
import { ProcessImprovement } from "../../../../../records/types/process-improvement.record.ts";
import { ProjectStep } from "../../../../../records/types/project-step.record.ts";

// APQC PCF 8.0, element 11113, name: "Enhance/Modify existing KM approaches"
// APQC PCF 8.0, element 11113, definition: "Leveraging KM evaluations and identified gap to enhance existing approaches."
// Ours, printed from the slots below, name: "Make each change to a way of keeping knowledge already in use"
// Ours, printed from the slots below, definition: "Make each change to a way of keeping knowledge already in use, so that a way of keeping knowledge already in use is altered on purpose, and what depended on the old way still works. What is altered is stated by the KM approach change decision. Why it is made is stated by km assessment, which activity 13.5.2.1 computes. Whom and what it touches is stated by the KM approach change decision. What could go wrong is stated by nothing, because no risk is written down for a change of method. How it is undone is stated by nothing, because nothing written says how to go back to the old method. It is approved only by the decision rights record. That it took hold is shown by the metric reading record. It starts when the KM assessment falls below a line or use of the knowledge base outgrows its infrastructure. It reads the performance assessment record. It is held to the KM strategy record. The founder performs it. It writes the process improvement and project step records. It records the KM approach change decision."
export const e13_5_4_1: Element = {
  id: "13.5.4.1", level: 4, parent: E13_5_4,
  pcf_id: 11113,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: KnowledgeArticle, words: "a way of keeping knowledge already in use" }, {
    from_to: proposed({ decision: KmApproachChangeDecision }, TEMPLATE_DRAFT),
    reason: proposed({ computed: KmAssessmentComputation, from: E13_5_2_1 }, TEMPLATE_DRAFT),
    touches: proposed({ decision: KmApproachChangeDecision }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no risk is written down for a change of method" }, TEMPLATE_DRAFT),
    back: proposed({ none: "nothing written says how to go back to the old method" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KmApproachChangeDecision, type: "stored", place: "inside" }, { record: ProcessImprovement, type: "stored", place: "inside" }, { record: ProjectStep, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: PerformanceAssessment, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: KmStrategyDecision, source: E13_5_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to enhance existing approaches", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
