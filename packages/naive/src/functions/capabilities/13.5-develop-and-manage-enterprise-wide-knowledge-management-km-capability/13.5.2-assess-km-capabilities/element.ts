import { E13_1_5, E13_4_1, E13_4_2, E13_5, E13_5_1, E13_5_2_1, E13_5_2_3, E13_8_11 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_3_1 } from "../../../risk-and-compliance/handles.ts";
import { CapabilitiesAgent, KmAssessmentComputation, KmStrategyDecision } from "../../../shared/owed.ts";
import { E1_3_1 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { BenchmarkComparison } from "../../../../records/types/benchmark-comparison.record.ts";
import { Glossary } from "../../../../records/types/glossary.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { WhereUsed } from "../../../../records/types/where-used.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const KmReviewDue = owed("km-review-due", "trigger", "a schedule with no module yet", "the KM review falls due");
const SupportQuestionRepeated = owed("support-question-repeated", "trigger", "an event with no module yet", "support cases repeat a question");

// APQC PCF 8.0, element 11096, name: "Assess KM capabilities"
// APQC PCF 8.0, element 11096, definition: "Assessing the maturity of the existing initiatives in knowledge management, and evaluating existing KM approaches. Identify the gaps and needs in order to enhance the existing KM approaches. Develop and implement new KM approaches."
// Ours, printed from the slots below, name: "Make the assessment of the way the business keeps and reuses what it knows"
// Ours, printed from the slots below, definition: "Make the assessment of the way the business keeps and reuses what it knows, so that whether the way the business keeps and reuses what it knows is good enough is known from evidence, and something is done about it. What is looked at is stated by the knowledge article record. It is held against the KM strategy decision and the metric record. The evidence is stated by the support case record, the where used record and the glossary record. What was found is stated by km assessment, which activity 13.5.2.1 computes. Who judges is stated by nothing, because code works the figures out and nobody is named to judge them. What is done about it is stated by the request record that activity 13.5.2.3 writes. It starts when the KM review falls due or support cases repeat a question. It reads the knowledge article, support case, where used and glossary records. The capabilities agent performs it. It writes the performance assessment, request, metric reading, project and benchmark comparison records."
export const e13_5_2: Element = {
  id: "13.5.2", level: 3, parent: E13_5,
  pcf_id: 11096,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.58), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: KnowledgeArticle, words: "the way the business keeps and reuses what it knows" }, {
    of: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    against: proposed([{ decision: KmStrategyDecision }, { record: Metric }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: SupportCase }, { record: WhereUsed }, { record: Glossary }], TEMPLATE_DRAFT),
    found: proposed({ computed: KmAssessmentComputation, from: E13_5_2_1 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works the figures out and nobody is named to judge them" }, TEMPLATE_DRAFT),
    next: proposed({ record: Request, writer: E13_5_2_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PerformanceAssessment, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: BenchmarkComparison, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: WhereUsed, place: "inside" },
    { record: Glossary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: KmReviewDue },
    { kind: "event", ref: SupportQuestionRepeated },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("enhance the existing KM approaches", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: proposed([{"to":E11_3_1,"kind":"input"},{"to":E13_5_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_4_2,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E13_1_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
