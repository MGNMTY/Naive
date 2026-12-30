import { E13_1_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../shared/owed.ts";
import { BenchmarkComparison } from "../../../../../records/types/benchmark-comparison.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { PerformanceAssessment } from "../../../../../records/types/performance-assessment.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";

// APQC PCF 8.0, element 16389, name: "Analyze processes"
// APQC PCF 8.0, element 16389, definition: "Assessing and examining the set of activities and tasks that, once completed, will accomplish an organizational goal. Create a business process model that captures how a business process works and how individuals from different groups work together to achieve a business goal."
// Ours, printed from the slots below, name: "Make the assessment of the way each process runs today"
// Ours, printed from the slots below, definition: "Make the assessment of the way each process runs today, so that whether the way each process runs today is good enough is known from evidence, and something is done about it. What is looked at is stated by the process record. It is held against the benchmark comparison record and the knowledge article record. The evidence is stated by the process record and the metric reading record. What was found is stated by the process record. Who judges is stated by the process record. What is done about it is stated by the process record. It starts when a process is adopted, an amendment to the process framework is accepted or a request to revise a process arrives. It reads the process, knowledge article and benchmark comparison records. It is held to the governance approach and decision rights records. The capabilities agent performs it. It writes the process and performance assessment records."
export const e13_1_3_2: Element = {
  id: "13.1.3.2", level: 4, parent: E13_1_3,
  pcf_id: 16389,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Process, words: "the way each process runs today" }, {
    of: proposed({ record: Process }, TEMPLATE_DRAFT),
    against: proposed([{ record: BenchmarkComparison }, { record: KnowledgeArticle }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Process }, { record: MetricReading }], TEMPLATE_DRAFT),
    found: proposed({ record: Process }, TEMPLATE_DRAFT),
    by: proposed({ record: Process }, TEMPLATE_DRAFT),
    next: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }, { record: PerformanceAssessment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
    { record: BenchmarkComparison, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("achieve a business goal", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
