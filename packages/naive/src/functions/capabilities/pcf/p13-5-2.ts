// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13_1_5, E13_4_1, E13_4_2, E13_5, E13_5_1, E13_5_2, E13_5_2_1, E13_5_2_2, E13_5_2_3, E13_8_11 } from "./handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E1_3_1 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, NeedTemplate } from "../../metamodel/head-nouns.ts";
import { Glossary } from "../../../records/types/glossary.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { WhereUsed } from "../../../records/types/where-used.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const KmAssessmentComputation = owed("km-assessment", "computation", "a computation with no module yet");
const KmApproachChangeDecision = owed("km-approach-change", "decision", "a decision kind with no module yet", "KM approach change");
const KmStrategyDecision = owed("km-strategy", "decision", "a decision kind with no module yet", "KM strategy");
const KmAssessment = owed("km-assessment", "record-type", "a derived record type with no module yet");
const ArticleGapRequest = owed("article-gap", "request", "a request kind with no module yet", "article gap");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const KmReviewDue = owed("km-review-due", "trigger", "a schedule with no module yet", "the KM review falls due");
const SupportQuestionRepeated = owed("support-question-repeated", "trigger", "an event with no module yet", "support cases repeat a question");

// APQC PCF 8.0, element 11096, name: "Assess KM capabilities"
// APQC PCF 8.0, element 11096, definition: "Assessing the maturity of the existing initiatives in knowledge management, and evaluating existing KM approaches. Identify the gaps and needs in order to enhance the existing KM approaches. Develop and implement new KM approaches."
// Ours, printed from the slots below, name: "Make the assessment of the way the business keeps and reuses what it knows"
// Ours, printed from the slots below, definition: "Make the assessment of the way the business keeps and reuses what it knows, so that whether the way the business keeps and reuses what it knows is good enough is known from evidence, and something is done about it. What is looked at is stated by the knowledge article record. It is held against the KM strategy decision and the metric record. The evidence is stated by the support case record, the where used record and the glossary record. What was found is stated by km assessment, which activity 13.5.2.1 computes. Who judges is stated by nothing, because code works the figures out and nobody is named to judge them. What is done about it is stated by an article gap request that activity 13.5.2.3 raises. It starts when the KM review falls due or support cases repeat a question. It reads the knowledge article, support case, where used and glossary records. The capabilities agent performs it. It raises an article gap request. It computes km assessment."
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
    next: proposed({ request: ArticleGapRequest, raised_by: E13_5_2_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: KmAssessment, type: "computed", place: "inside", by: KmAssessmentComputation },
    { record: ArticleGapRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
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

// APQC PCF 8.0, element 11110, name: "Assess maturity of existing KM initiatives"
// APQC PCF 8.0, element 11110, definition: "Evaluating if initiatives are effective or should be discarded. Design a framework for assessing maturity, typically from Level 1 (undefined), Level 2 (repeatable), Level 3 (defined), and Level 4 (managed) through Level 5 (optimized)."
// Ours, printed from the slots below, name: "Make the assessment of the maturity of each effort to keep knowledge"
// Ours, printed from the slots below, definition: "Make the assessment of the maturity of each effort to keep knowledge, so that whether the maturity of each effort to keep knowledge is good enough is known from evidence, and something is done about it. What is looked at is stated by the knowledge article record. It is held against nothing, because no scale of maturity is written down yet. The evidence is stated by the knowledge article record and the where used record. What was found is stated by km assessment, which activity 13.5.2.1 computes. Who judges is stated by nothing, because code works the level out and nobody is named to judge it. What is done about it is stated by the KM strategy decision. It starts when the KM review falls due or support cases repeat a question. It reads the knowledge article and where used records. The capabilities agent performs it. It computes km assessment."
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
  outputs: proposed([{ record: KmAssessment, type: "computed", place: "inside", by: KmAssessmentComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 11111, name: "Evaluate existing KM approaches"
// APQC PCF 8.0, element 11111, definition: "Evaluating existing procedures, policies, and guidelines for knowledge management. Study and examine the organization's approach against industry best practices by benchmarking, competitive analysis, etc."
// Ours, printed from the slots below, name: "Make the assessment of each rule and method now used to keep knowledge"
// Ours, printed from the slots below, definition: "Make the assessment of each rule and method now used to keep knowledge, so that whether each rule and method now used to keep knowledge is good enough is known from evidence, and something is done about it. What is looked at is stated by the KM strategy decision. It is held against nothing, because no outside practice to compare with is on record. The evidence is stated by the where used record, the glossary record and the knowledge article record. What was found is stated by km assessment, which activity 13.5.2.2 computes. Who judges is stated by nothing, because code works the result out and nobody is named to judge it. What is done about it is stated by the KM approach change decision. It starts when the KM review falls due or support cases repeat a question. It reads the knowledge article, where used and glossary records. The capabilities agent performs it. It computes km assessment."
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
  outputs: proposed([{ record: KmAssessment, type: "computed", place: "inside", by: KmAssessmentComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 11112, name: "Identify gaps and needs"
// APQC PCF 8.0, element 11112, definition: "Assessing the KM approach evaluations in order to identify any gaps or needs. Compare the performance of the KM approach against the desired or expected performance, as well as against the standard knowledge management industry approach."
// Ours, printed from the slots below, name: "Identify each need of people whose question no article answers yet"
// Ours, printed from the slots below, definition: "Identify each need of people whose question no article answers yet, so that the business can tell which needs of people whose question no article answers yet are worth meeting, and when one has been met. Who has it is stated by the support case record. What is lacking is stated by an article gap request that activity 13.5.2.3 raises. Whether it is needed or wanted is stated by nothing, because a case does not say whether the answer was needed or only wanted. How often it is felt, and what it costs, is stated by the support case record. How it is met today is stated by the support case record. That it is real is shown by the support case record. What would count as met is stated by the knowledge article record. It starts when the km assessment record is written. It reads the support case, knowledge article and km assessment records. The capabilities agent performs it. It raises an article gap request."
export const e13_5_2_3: Element = {
  id: "13.5.2.3", level: 4, parent: E13_5_2,
  pcf_id: 11112,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(NeedTemplate, { of: SupportCase, words: "people whose question no article answers yet" }, {
    who: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    lack: proposed({ request: ArticleGapRequest, raised_by: E13_5_2_3 }, TEMPLATE_DRAFT),
    kind: proposed({ none: "a case does not say whether the answer was needed or only wanted" }, TEMPLATE_DRAFT),
    weight: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    met_today: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    evidence: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    met_when: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ArticleGapRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
    { record: KmAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
