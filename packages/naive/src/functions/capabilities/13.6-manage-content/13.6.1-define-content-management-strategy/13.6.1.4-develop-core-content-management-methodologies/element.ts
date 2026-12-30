import { E13_6_1, E13_6_1_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ContentIntelligence, ContentIntelligenceComputation, ContentStrategyDecision } from "../../../../shared/owed.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 21651, name: "Develop core content management methodologies"
// APQC PCF 8.0, element 21651, definition: "Identifying and implementing content management methodologies to effectively store, deliver, and facilitate access to enterprise content. Core methodologies may include prioritization of critical or high-value content, findability to ensure ease of locating relevant content, content lifecycle management, standardization of content creation, review and access, collaboration, and technology integration."
// Ours, printed from the slots below, name: "Design the process for choosing which content matters most and making it easy to find"
// Ours, printed from the slots below, definition: "Design the process for choosing which content matters most and making it easy to find, so that choosing which content matters most and making it easy to find comes out the same way each time, whoever does the work. What starts it is stated by content intelligence, which activity 13.6.1.8 computes. What it takes in is stated by the knowledge article record. The steps are stated by the content strategy decision. The rules it is held to are stated by the content strategy decision. What comes out is stated by the knowledge article record. Whether it goes right is seen from content intelligence, which activity 13.6.1.8 computes. Who answers for it is stated by the content strategy decision. It starts when the intake of a new business is finished or content intelligence shows a gap. It reads the knowledge article and content intelligence records. It is held to the publication policy and decision rights records. The capabilities agent performs it. It writes the knowledge article, metric, process and request records."
export const e13_6_1_4: Element = {
  id: "13.6.1.4", level: 4, parent: E13_6_1,
  pcf_id: 21651,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("design", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: KnowledgeArticle, words: "choosing which content matters most and making it easy to find" }, {
    start: proposed({ computed: ContentIntelligenceComputation, from: E13_6_1_8 }, TEMPLATE_DRAFT),
    uses: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    steps: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
    rules: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
    result: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    watched: proposed({ computed: ContentIntelligenceComputation, from: E13_6_1_8 }, TEMPLATE_DRAFT),
    owner: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: ContentIntelligence, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to effectively store , deliver , and facilitate access to enterprise content", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
