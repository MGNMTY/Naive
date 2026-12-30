import { BUSINESS } from "../../../../core/element-id.ts";
import { E13, E13_6, E13_6_7 } from "../../handles.ts";
import { E12_5_5 } from "../../../external-relationships/handles.ts";
import { E7_8_3 } from "../../../human-capital/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_4_3 } from "../../../service-delivery/handles.ts";
import { AccessAndRetentionDecision, Founder } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { ContentReview } from "../../../../records/types/content-review.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { KnowledgeSources } from "../../../../records/types/knowledge-sources.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Publications } from "../../../../records/types/publications.record.ts";

const ArticleDrafted = owed("article-drafted", "trigger", "an event with no module yet", "an article is drafted");

// APQC PCF 8.0, element 21679, name: "Deliver approved content"
// APQC PCF 8.0, element 21679, definition: "Delivering approved content to intended audiences through appropriate channels, repositories, or platforms in accordance with defined standards and controls."
// Ours, printed from the slots below, name: "Run the process for getting a finished article to its readers"
// Ours, printed from the slots below, definition: "Run the process for getting a finished article to its readers, so that getting a finished article to its readers comes out the same way each time, whoever does the work. What starts it is stated by the knowledge article record. What it takes in is stated by the knowledge article record and the knowledge sources record. The steps are stated by the publication policy record. The rules it is held to are stated by the publication policy record and the access and retention decision. What comes out is stated by the publications record. Whether it goes right is seen from the publications record. Who answers for it is stated by the publication policy record. It starts when an article is drafted. It reads the knowledge article and knowledge sources records. It is held to the publication policy and access and retention records. The founder performs it. It writes the knowledge article, publications and content review records."
export const e13_6_6: Element = {
  id: "13.6.6", level: 3, parent: E13_6,
  pcf_id: 21679,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.64), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: KnowledgeArticle, words: "getting a finished article to its readers" }, {
    start: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    uses: proposed([{ record: KnowledgeArticle }, { record: KnowledgeSources }], TEMPLATE_DRAFT),
    steps: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    rules: proposed([{ record: PublicationPolicy }, { decision: AccessAndRetentionDecision }], TEMPLATE_DRAFT),
    result: proposed({ record: Publications }, TEMPLATE_DRAFT),
    watched: proposed({ record: Publications }, TEMPLATE_DRAFT),
    owner: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: Publications, type: "stored", place: "inside" },
    { record: ContentReview, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: KnowledgeSources, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: AccessAndRetentionDecision, source: E13 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: Founder, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ArticleDrafted }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_6_7,"kind":"input"},{"to":E5_4_3,"kind":"input"},{"to":E7_8_3,"kind":"input"},{"to":E12_5_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
