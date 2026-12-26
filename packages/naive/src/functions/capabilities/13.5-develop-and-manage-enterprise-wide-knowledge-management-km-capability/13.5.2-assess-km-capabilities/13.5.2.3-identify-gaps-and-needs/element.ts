import { E13_5_2, E13_5_2_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { NeedTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ArticleGapRequest, CapabilitiesAgent } from "../../../../shared/owed.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { PerformanceAssessment } from "../../../../../records/types/performance-assessment.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 11112, name: "Identify gaps and needs"
// APQC PCF 8.0, element 11112, definition: "Assessing the KM approach evaluations in order to identify any gaps or needs. Compare the performance of the KM approach against the desired or expected performance, as well as against the standard knowledge management industry approach."
// Ours, printed from the slots below, name: "Identify each need of people whose question no article answers yet"
// Ours, printed from the slots below, definition: "Identify each need of people whose question no article answers yet, so that the business can tell which needs of people whose question no article answers yet are worth meeting, and when one has been met. Who has it is stated by the support case record. What is lacking is stated by an article gap request that activity 13.5.2.3 raises. Whether it is needed or wanted is stated by nothing, because a case does not say whether the answer was needed or only wanted. How often it is felt, and what it costs, is stated by the support case record. How it is met today is stated by the support case record. That it is real is shown by the support case record. What would count as met is stated by the knowledge article record. It starts when the performance assessment record is written. It reads the support case, knowledge article and performance assessment records. The capabilities agent performs it. It raises an article gap request."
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
    { record: PerformanceAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
