import { E13_6_3, E13_6_4_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, ContentAuditComputation, Founder } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { KnowledgeSources } from "../../../../../records/types/knowledge-sources.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 21662, name: "Develop content audit and retention requirements"
// APQC PCF 8.0, element 21662, definition: "Establishing audit and retention requirements to ensure content is reviewed, retained, archived, or disposed of in accordance with governance, legal, and operational obligations."
// Ours, printed from the slots below, name: "Write the policy on checking, keeping and disposing of content"
// Ours, printed from the slots below, definition: "Write the policy on checking, keeping and disposing of content, so that every case of checking, keeping and disposing of content is decided the same way, without asking each time. The rules are stated by the access and retention decision. Whom and what they bind is stated by the knowledge article record and the knowledge sources record. The figures it fixes are stated by the access and retention decision. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from content audit, which activity 13.6.4.5 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the decision gives no date for reading it again. It starts when a new kind of content is added, an obligation is added or a connection is added. It reads the knowledge sources and obligation records. It is held to the rule that a person chooses the system of record and the rule that a box lives only on the Naive platform. The founder performs it. It writes the request record. It records the access and retention decision."
export const e13_6_3_2: Element = {
  id: "13.6.3.2", level: 4, parent: E13_6_3,
  pcf_id: 21662,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: KnowledgeArticle, words: "checking, keeping and disposing of content" }, {
    rules: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    binds: proposed([{ record: KnowledgeArticle }, { record: KnowledgeSources }], TEMPLATE_DRAFT),
    limits: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: ContentAuditComputation, from: E13_6_4_5 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the decision gives no date for reading it again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: AccessAndRetentionDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to ensure content", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
