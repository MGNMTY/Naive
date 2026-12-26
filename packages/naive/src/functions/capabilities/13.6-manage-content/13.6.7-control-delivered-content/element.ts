import { E13, E13_6, E13_6_4_5 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, CapabilitiesAgent, ContentAuditComputation, DeleteContentDecision } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { ContentReview } from "../../../../records/types/content-review.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Publications } from "../../../../records/types/publications.record.ts";

const ArticleReviewDue = owed("article-review-due", "trigger", "a schedule with no module yet", "an article's review date falls due");
const ArticleRetentionEnded = owed("article-retention-ended", "trigger", "a schedule with no module yet", "an article's retention ends");

// APQC PCF 8.0, element 21683, name: "Control delivered content"
// APQC PCF 8.0, element 21683, definition: "Controlling the use, evaluation, retention, and disposition of delivered content to ensure continued relevance, compliance, and value over time. Includes monitoring content quality and semantic coherence."
// Ours, printed from the slots below, name: "Run the process for reviewing articles in use and retiring old ones"
// Ours, printed from the slots below, definition: "Run the process for reviewing articles in use and retiring old ones, so that reviewing articles in use and retiring old ones comes out the same way each time, whoever does the work. What starts it is stated by the knowledge article record. What it takes in is stated by the knowledge article record, the publications record and the obligation record. The steps are stated by the access and retention decision. The rules it is held to are stated by the access and retention decision and the obligation record. What comes out is stated by the knowledge article record and the publications record. Whether it goes right is seen from content audit, which activity 13.6.4.5 computes. Who answers for it is stated by the knowledge article record. It starts when an article's review date falls due or an article's retention ends. It reads the knowledge article, publications and obligation records. It is held to the access and retention record. The capabilities agent performs it. It writes the knowledge article, publications and content review records. It records the delete content decision."
export const e13_6_7: Element = {
  id: "13.6.7", level: 3, parent: E13_6,
  pcf_id: 21683,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: KnowledgeArticle, words: "reviewing articles in use and retiring old ones" }, {
    start: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    uses: proposed([{ record: KnowledgeArticle }, { record: Publications }, { record: Obligation }], TEMPLATE_DRAFT),
    steps: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    rules: proposed([{ decision: AccessAndRetentionDecision }, { record: Obligation }], TEMPLATE_DRAFT),
    result: proposed([{ record: KnowledgeArticle }, { record: Publications }], TEMPLATE_DRAFT),
    watched: proposed({ computed: ContentAuditComputation, from: E13_6_4_5 }, TEMPLATE_DRAFT),
    owner: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: Publications, type: "stored", place: "inside" },
    { record: DeleteContentDecision, type: "stored", place: "inside" },
    { record: ContentReview, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: Publications, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: AccessAndRetentionDecision, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: ArticleReviewDue },
    { kind: "schedule", ref: ArticleRetentionEnded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure continued relevance", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
