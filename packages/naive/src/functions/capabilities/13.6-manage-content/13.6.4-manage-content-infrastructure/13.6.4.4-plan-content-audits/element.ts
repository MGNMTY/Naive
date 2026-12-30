import { E13_6_4, E13_6_4_4, E13_6_4_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, CapabilitiesAgent, ContentAudit, ContentAuditComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { KnowledgeSources } from "../../../../../records/types/knowledge-sources.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 21667, name: "Plan content audits"
// APQC PCF 8.0, element 21667, definition: "Planning content audits by defining scope, criteria, timing, and responsibilities to assess compliance and effectiveness of content management practices."
// Ours, printed from the slots below, name: "Draw up the plan for the next round of content checks"
// Ours, printed from the slots below, definition: "Draw up the plan for the next round of content checks, so that those who work on the next round of content checks reach one result by a date, and each knows their part. The result it is meant to reach is stated by the access and retention decision. The work that gets there is stated by content audit, which activity 13.6.4.4 computes. Who does each part is stated by the knowledge sources record. By when each part is done is stated by content audit, which activity 13.6.4.4 computes. The money and hours it may use are stated by nothing, because no money or hours are set apart for these checks. What it takes for granted is stated by nothing, because nothing written says what the plan takes for granted. Whether it is on course is seen from content audit, which activity 13.6.4.5 computes. It is approved only by the decision rights record. It starts when the knowledge sources record is written. It reads the knowledge sources and obligation records. It is held to the access and retention record. The capabilities agent performs it. It writes the request record. It computes content audit."
export const e13_6_4_4: Element = {
  id: "13.6.4.4", level: 4, parent: E13_6_4,
  pcf_id: 21667,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.55), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: KnowledgeArticle, words: "the next round of content checks" }, {
    result: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    work: proposed({ computed: ContentAuditComputation, from: E13_6_4_4 }, TEMPLATE_DRAFT),
    who: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
    dates: proposed({ computed: ContentAuditComputation, from: E13_6_4_4 }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no money or hours are set apart for these checks" }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "nothing written says what the plan takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ContentAuditComputation, from: E13_6_4_5 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: ContentAudit, type: "computed", place: "inside", by: ContentAuditComputation },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["computed", "stored"],
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccessAndRetentionDecision, source: E13_6_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
