import { E13_6_1, E13_6_4_3, E13_6_4_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { Governance } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, ContentAuditComputation, ContentStrategyDecision, ContentSystemsOfRecordDecision, Founder } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { Publications } from "../../../../../records/types/publications.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 21649, name: "Develop content management governance model"
// APQC PCF 8.0, element 21649, definition: "Establishing a structured framework with roles and responsibilities to oversee and guide content management practices within an organization to ensure content is managed consistently, remains high-quality, meets the needs of users, and enhances the overall content management strategy."
// Ours, printed from the slots below, name: "Set up the governance of the content the business keeps"
// Ours, printed from the slots below, definition: "Set up the governance of the content the business keeps, so that decisions about the content the business keeps are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the content strategy decision, the content systems of record decision and the access and retention decision. Who holds each decision is stated by the decision rights record and the publication policy record. Each decision is held to the publication policy record. Whether the rules are kept is seen from content audit, which activity 13.6.4.3 computes. A broken rule is answered by a request request that activity 13.6.4.6 raises. The governance itself changes only by the decision rights record. It starts when the intake of a new business is finished or content intelligence shows a gap. It reads the knowledge article and publications records. It is held to the decision rights and publication policy records. The founder performs it. It writes the request record. It records the content strategy decision."
export const e13_6_1_2: Element = {
  id: "13.6.1.2", level: 4, parent: E13_6_1,
  pcf_id: 21649,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(Governance, { of: KnowledgeArticle, words: "the content the business keeps" }, {
    decisions: proposed([{ decision: ContentStrategyDecision }, { decision: ContentSystemsOfRecordDecision }, { decision: AccessAndRetentionDecision }], TEMPLATE_DRAFT),
    rights: proposed([{ record: DecisionRights }, { record: PublicationPolicy }], TEMPLATE_DRAFT),
    rules: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    watching: proposed({ computed: ContentAuditComputation, from: E13_6_4_3 }, TEMPLATE_DRAFT),
    remedy: proposed({ request: Request, raised_by: E13_6_4_6 }, TEMPLATE_DRAFT),
    amendment: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: ContentStrategyDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: Publications, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E13_6_1 },
    { ref: PublicationPolicy, source: E13_6_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure content is managed consistently", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
