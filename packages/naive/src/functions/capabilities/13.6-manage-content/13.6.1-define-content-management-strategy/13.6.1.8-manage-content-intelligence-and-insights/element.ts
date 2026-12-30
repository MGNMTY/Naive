import { E13_6_1, E13_6_1_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ContentIntelligence, ContentIntelligenceComputation, ContentStrategyDecision } from "../../../../shared/owed.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { Publications } from "../../../../../records/types/publications.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 21711, name: "Manage content intelligence and insights"
// APQC PCF 8.0, element 21711, definition: "Monitor and analyze content ecosystem performance to understand search behavior, user intent, knowledge gaps, content effectiveness, and content lifecycle health. Use content usage patterns and derived insights to identify emerging needs, anticipate gaps, recommend updates or new content, and continuously optimize the relevance, quality, and accessibility of the content ecosystem. This includes leveraging all forms of new and evolving technology such as artificial intelligence (AI)"
// Ours, printed from the slots below, name: "Gather the information about which content people look for, use and fail to find"
// Ours, printed from the slots below, definition: "Gather the information about which content people look for, use and fail to find, so that anyone who may see it can rely on what is on record about which content people look for, use and fail to find. What it says is stated by content intelligence, which activity 13.6.1.8 computes. Where it comes from is stated by the knowledge article record, the publications record and the support case record. What it is used for is stated by the content strategy decision. That it is right is shown by nothing, because nothing checks these figures a second time. Who may see and change it is stated by nothing, because nothing says who may see these figures. How long it is kept is stated by nothing, because the figures are worked out again on each reading and never stored. It starts when the intake of a new business is finished or content intelligence shows a gap. It reads the knowledge article, publications and support case records. It is held to the publication policy and decision rights records. The capabilities agent performs it. It writes the knowledge article, metric reading and request records. It computes content intelligence."
export const e13_6_1_8: Element = {
  id: "13.6.1.8", level: 4, parent: E13_6_1,
  pcf_id: 21711,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.65), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: KnowledgeArticle, words: "which content people look for, use and fail to find" }, {
    holds: proposed({ computed: ContentIntelligenceComputation, from: E13_6_1_8 }, TEMPLATE_DRAFT),
    source: proposed([{ record: KnowledgeArticle }, { record: Publications }, { record: SupportCase }], TEMPLATE_DRAFT),
    used_for: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
    correct: proposed({ none: "nothing checks these figures a second time" }, TEMPLATE_DRAFT),
    access: proposed({ none: "nothing says who may see these figures" }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "the figures are worked out again on each reading and never stored" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: ContentIntelligence, type: "computed", place: "inside", by: ContentIntelligenceComputation },
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["computed", "stored"],
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: Publications, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to understand search behavior", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
