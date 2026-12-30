import { E13_5_2, E13_5_2_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, KmApproachChangeDecision, KmAssessmentComputation, KmStrategyDecision } from "../../../../shared/owed.ts";
import { BenchmarkComparison } from "../../../../../records/types/benchmark-comparison.record.ts";
import { Glossary } from "../../../../../records/types/glossary.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { PerformanceAssessment } from "../../../../../records/types/performance-assessment.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { WhereUsed } from "../../../../../records/types/where-used.record.ts";

// APQC PCF 8.0, element 11111, name: "Evaluate existing KM approaches"
// APQC PCF 8.0, element 11111, definition: "Evaluating existing procedures, policies, and guidelines for knowledge management. Study and examine the organization's approach against industry best practices by benchmarking, competitive analysis, etc."
// Ours, printed from the slots below, name: "Make the assessment of each rule and method now used to keep knowledge"
// Ours, printed from the slots below, definition: "Make the assessment of each rule and method now used to keep knowledge, so that whether each rule and method now used to keep knowledge is good enough is known from evidence, and something is done about it. What is looked at is stated by the KM strategy decision. It is held against nothing, because no outside practice to compare with is on record. The evidence is stated by the where used record, the glossary record and the knowledge article record. What was found is stated by km assessment, which activity 13.5.2.2 computes. Who judges is stated by nothing, because code works the result out and nobody is named to judge it. What is done about it is stated by the KM approach change decision. It starts when the KM review falls due or support cases repeat a question. It reads the knowledge article, where used and glossary records. The capabilities agent performs it. It writes the benchmark comparison, performance assessment and request records."
export const e13_5_2_2: Element = {
  id: "13.5.2.2", level: 4, parent: E13_5_2,
  pcf_id: 11111,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: KnowledgeArticle, words: "each rule and method now used to keep knowledge" }, {
    of: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    against: proposed({ none: "no outside practice to compare with is on record" }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: WhereUsed }, { record: Glossary }, { record: KnowledgeArticle }], TEMPLATE_DRAFT),
    found: proposed({ computed: KmAssessmentComputation, from: E13_5_2_2 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works the result out and nobody is named to judge it" }, TEMPLATE_DRAFT),
    next: proposed({ decision: KmApproachChangeDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: BenchmarkComparison, type: "stored", place: "inside" },
    { record: PerformanceAssessment, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: WhereUsed, place: "inside" },
    { record: Glossary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
