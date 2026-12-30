import { E13_5_2, E13_5_2_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, KmAssessmentComputation, KmStrategyDecision } from "../../../../shared/owed.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { PerformanceAssessment } from "../../../../../records/types/performance-assessment.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { WhereUsed } from "../../../../../records/types/where-used.record.ts";

// APQC PCF 8.0, element 11110, name: "Assess maturity of existing KM initiatives"
// APQC PCF 8.0, element 11110, definition: "Evaluating if initiatives are effective or should be discarded. Design a framework for assessing maturity, typically from Level 1 (undefined), Level 2 (repeatable), Level 3 (defined), and Level 4 (managed) through Level 5 (optimized)."
// Ours, printed from the slots below, name: "Make the assessment of the maturity of each effort to keep knowledge"
// Ours, printed from the slots below, definition: "Make the assessment of the maturity of each effort to keep knowledge, so that whether the maturity of each effort to keep knowledge is good enough is known from evidence, and something is done about it. What is looked at is stated by the knowledge article record. It is held against nothing, because no scale of maturity is written down yet. The evidence is stated by the knowledge article record and the where used record. What was found is stated by km assessment, which activity 13.5.2.1 computes. Who judges is stated by nothing, because code works the level out and nobody is named to judge it. What is done about it is stated by the KM strategy decision. It starts when the KM review falls due or support cases repeat a question. It reads the knowledge article and where used records. The capabilities agent performs it. It writes the metric reading, performance assessment and project records."
export const e13_5_2_1: Element = {
  id: "13.5.2.1", level: 4, parent: E13_5_2,
  pcf_id: 11110,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: KnowledgeArticle, words: "the maturity of each effort to keep knowledge" }, {
    of: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    against: proposed({ none: "no scale of maturity is written down yet" }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: KnowledgeArticle }, { record: WhereUsed }], TEMPLATE_DRAFT),
    found: proposed({ computed: KmAssessmentComputation, from: E13_5_2_1 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works the level out and nobody is named to judge it" }, TEMPLATE_DRAFT),
    next: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: MetricReading, type: "stored", place: "inside" },
    { record: PerformanceAssessment, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: WhereUsed, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
