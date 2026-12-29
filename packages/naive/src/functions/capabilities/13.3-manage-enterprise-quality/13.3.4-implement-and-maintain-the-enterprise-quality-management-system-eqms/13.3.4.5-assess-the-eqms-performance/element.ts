import { E13_3_4, E13_3_4_3, E13_3_4_5, E13_3_4_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, EqmsAssessmentComputation, QualityPlan } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { PerformanceAssessment } from "../../../../../records/types/performance-assessment.record.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { QualityCharacteristic } from "../../../../../records/types/quality-characteristic.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 17503, name: "Assess the EQMS performance"
// APQC PCF 8.0, element 17503, definition: "Benchmarking current performance in quality metrics that span across the value chain. Identify gaps in performance as compared to industry peers. Identify and implement complementary EQMS capabilities. Enable a continuous improvement environment."
// Ours, printed from the slots below, name: "Make the assessment of the quality system as a whole"
// Ours, printed from the slots below, definition: "Make the assessment of the quality system as a whole, so that whether the quality system as a whole is good enough is known from evidence, and something is done about it. What is looked at is stated by the quality plan record and the postmortem record. It is held against the goal record and the quality plan record. The evidence is stated by the metric reading record and the postmortem record. What was found is stated by eqms assessment, which activity 13.3.4.5 computes. Who judges is stated by the decision rights record. What is done about it is stated by a request request that activity 13.3.4.3 raises and a request request that activity 13.3.4.6 raises. It starts when the quality plan is accepted for the first time or the yearly management review of quality falls due. It reads the quality characteristic, quality plan, postmortem, metric reading and goal records. It is held to the values and decision rights records. The capabilities agent performs it. It writes the decision record, metric reading, performance assessment, project and request records."
export const e13_3_4_5: Element = {
  id: "13.3.4.5", level: 4, parent: E13_3_4,
  pcf_id: 17503,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.67), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: PerformanceAssessment, words: "the quality system as a whole" }, {
    of: proposed([{ record: QualityPlan }, { record: Postmortem }], TEMPLATE_DRAFT),
    against: proposed([{ record: Goal }, { record: QualityPlan }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: MetricReading }, { record: Postmortem }], TEMPLATE_DRAFT),
    found: proposed({ computed: EqmsAssessmentComputation, from: E13_3_4_5 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed([{ request: Request, raised_by: E13_3_4_3 }, { request: Request, raised_by: E13_3_4_6 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: PerformanceAssessment, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: QualityCharacteristic, place: "inside" },
    { record: QualityPlan, place: "inside" },
    { record: Postmortem, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
