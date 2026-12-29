import { E13_6_4, E13_6_4_5, E13_6_4_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, CapabilitiesAgent, ContentAuditComputation } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { ContentReview } from "../../../../../records/types/content-review.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { KnowledgeSources } from "../../../../../records/types/knowledge-sources.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 21668, name: "Perform content audits"
// APQC PCF 8.0, element 21668, definition: "Conducting reviews of content to evaluate compliance with defined standards, controls, and retention requirements. Includes auditing for semantic accuracy, metadata completeness, and AI-readiness. Consider leveraging all forms of new and evolving technology such as artificial intelligence (AI)."
// Ours, printed from the slots below, name: "Carry out the assessment of each piece of content picked for a check"
// Ours, printed from the slots below, definition: "Carry out the assessment of each piece of content picked for a check, so that whether each piece of content picked for a check is good enough is known from evidence, and something is done about it. What is looked at is stated by the knowledge article record. It is held against the access and retention decision and the obligation record. The evidence is stated by the knowledge sources record and the connection record. What was found is stated by content audit, which activity 13.6.4.5 computes. Who judges is stated by nothing, because code runs the check and nobody is named to judge the result. What is done about it is stated by a request request that activity 13.6.4.6 raises. It starts when the knowledge sources record is written. It reads the knowledge sources and connection records. It is held to the access and retention record. The capabilities agent performs it. It writes the content review, knowledge article and request records."
export const e13_6_4_5: Element = {
  id: "13.6.4.5", level: 4, parent: E13_6_4,
  pcf_id: 21668,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: KnowledgeArticle, words: "each piece of content picked for a check" }, {
    of: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    against: proposed([{ decision: AccessAndRetentionDecision }, { record: Obligation }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: KnowledgeSources }, { record: Connection }], TEMPLATE_DRAFT),
    found: proposed({ computed: ContentAuditComputation, from: E13_6_4_5 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code runs the check and nobody is named to judge the result" }, TEMPLATE_DRAFT),
    next: proposed({ request: Request, raised_by: E13_6_4_6 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: ContentReview, type: "stored", place: "inside" },
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccessAndRetentionDecision, source: E13_6_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
