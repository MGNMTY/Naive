import { E13, E13_5_4, E13_6, E13_6_5 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { SystemTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_3, E5_4_2 } from "../../../service-delivery/handles.ts";
import { AccessAndRetentionDecision, CapabilitiesAgent, ContentAudit, ContentAuditComputation, ContentSystemsOfRecordDecision } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { ContentReview } from "../../../../records/types/content-review.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { KnowledgeSources } from "../../../../records/types/knowledge-sources.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const ContentSystemsOfRecordDecided = owed("content-systems-of-record-decided", "trigger", "an event with no module yet", "the content systems of record are decided");
const ContentAuditDue = owed("content-audit-due", "trigger", "a schedule with no module yet", "a content audit falls due");

// APQC PCF 8.0, element 21663, name: "Manage content infrastructure"
// APQC PCF 8.0, element 21663, definition: "Managing the systems, tools, and repositories that support content storage, access, administration, and control across the content lifecycle. Consider AI supported content services (e.g., auto classification, semantic enrichment, embeddings stores, and knowledge graph infrastructure)."
// Ours, printed from the slots below, name: "Run the system for storing and controlling content"
// Ours, printed from the slots below, definition: "Run the system for storing and controlling content, so that those who rely on storing and controlling content can count on it to work, and know what happens when it does not. What it does for its users is stated by the content systems of record decision. What it is made of is stated by the knowledge sources record. What it is connected to is stated by the connection record. Who uses it is stated by the permission record. How well it is working is seen from the connection record. What happens when it fails is stated by the connection record. Who answers for it is stated by the knowledge sources record. It starts when the content systems of record are decided or a content audit falls due. It reads the knowledge sources, connection and obligation records. It is held to the content systems of record and access and retention records. The capabilities agent performs it. It writes the knowledge sources, request, content review and knowledge article records. It computes content audit."
export const e13_6_4: Element = {
  id: "13.6.4", level: 3, parent: E13_6,
  pcf_id: 21663,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SystemTemplate, { of: KnowledgeSources, words: "storing and controlling content" }, {
    does: proposed({ decision: ContentSystemsOfRecordDecision }, TEMPLATE_DRAFT),
    parts: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ record: Permission }, TEMPLATE_DRAFT),
    state: proposed({ record: Connection }, TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: KnowledgeSources, type: "stored", place: "inside" },
    { record: ContentAudit, type: "computed", place: "inside", by: ContentAuditComputation },
    { record: Request, type: "stored", place: "inside" },
    { record: ContentReview, type: "stored", place: "inside" },
    { record: KnowledgeArticle, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored", "computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: ContentSystemsOfRecordDecision, source: E13 },
    { ref: AccessAndRetentionDecision, source: E13 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ContentSystemsOfRecordDecided },
    { kind: "schedule", ref: ContentAuditDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_6_5,"kind":"mechanism"},{"to":E13_5_4,"kind":"mechanism"},{"to":E5_3_3,"kind":"mechanism"},{"to":E5_4_2,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.96),
};
