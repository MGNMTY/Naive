import { E13_6_4, E13_6_4_5, E13_6_4_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ContentAudit, ContentAuditComputation, FixNonComplianceRequest } from "../../../../shared/owed.ts";
import { ContentReview } from "../../../../../records/types/content-review.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { KnowledgeSources } from "../../../../../records/types/knowledge-sources.record.ts";

// APQC PCF 8.0, element 21669, name: "Track content non-compliance resolution"
// APQC PCF 8.0, element 21669, definition: "Tracking identified content non-compliance issues and monitoring corrective actions to ensure timely resolution and adherence to content standards."
// Ours, printed from the slots below, name: "Follow up each issue with content that breaks a rule"
// Ours, printed from the slots below, definition: "Follow up each issue with content that breaks a rule, so that what has gone wrong with content that breaks a rule is put right, and does not come back. What went wrong is stated by content audit, which activity 13.6.4.5 computes. Whom it harms, and how badly, is stated by nothing, because the check does not say who is harmed. Why it happened is stated by nothing, because the check finds what is wrong and not why. What puts it right is stated by a request to fix non-compliance that activity 13.6.4.6 raises. Who answers for it is stated by the knowledge sources record. That it is over is shown by content audit, which activity 13.6.4.5 computes. It starts when the content review record is written, the content audit record is written or the knowledge sources record is written. It reads the content review, content audit and knowledge sources records. It is held to the content systems of record and access and retention records. The capabilities agent performs it. It raises a request to fix non-compliance."
export const e13_6_4_6: Element = {
  id: "13.6.4.6", level: 4, parent: E13_6_4,
  pcf_id: 21669,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("follow up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: KnowledgeArticle, words: "content that breaks a rule" }, {
    what: proposed({ computed: ContentAuditComputation, from: E13_6_4_5 }, TEMPLATE_DRAFT),
    harmed: proposed({ none: "the check does not say who is harmed" }, TEMPLATE_DRAFT),
    cause: proposed({ none: "the check finds what is wrong and not why" }, TEMPLATE_DRAFT),
    fix: proposed({ request: FixNonComplianceRequest, raised_by: E13_6_4_6 }, TEMPLATE_DRAFT),
    owner: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
    closed_when: proposed({ computed: ContentAuditComputation, from: E13_6_4_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FixNonComplianceRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ContentReview, place: "inside" },
    { record: ContentAudit, place: "inside" },
    { record: KnowledgeSources, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure timely resolution", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
