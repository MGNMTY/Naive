import { E13_6_4, E13_6_4_3, E13_6_4_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ObligationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, CapabilitiesAgent, ContentAudit, ContentAuditComputation } from "../../../../shared/owed.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { KnowledgeSources } from "../../../../../records/types/knowledge-sources.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 21666, name: "Audit content compliance"
// APQC PCF 8.0, element 21666, definition: "Overseeing activities to verify that content complies with established standards, policies, and requirements across its lifecycle."
// Ours, printed from the slots below, name: "Check the obligations on the content the business keeps"
// Ours, printed from the slots below, definition: "Check the obligations on the content the business keeps, so that the business does what it must about the content the business keeps, and can show that it did. What must or must not be done is stated by the obligation record and the access and retention decision. Where it comes from is stated by the obligation record. Who must do it is stated by the knowledge sources record. By when is stated by the obligation record. That it was kept is shown by content audit, which activity 13.6.4.3 computes. What follows when it is not kept is stated by the obligation record and a request request that activity 13.6.4.6 raises. It starts when the knowledge sources record is written. It reads the knowledge sources and obligation records. It is held to the access and retention record. The capabilities agent performs it. It writes the request record. It computes content audit."
export const e13_6_4_3: Element = {
  id: "13.6.4.3", level: 4, parent: E13_6_4,
  pcf_id: 21666,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("check", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ObligationTemplate, { of: KnowledgeArticle, words: "the content the business keeps" }, {
    says: proposed([{ record: Obligation }, { decision: AccessAndRetentionDecision }], TEMPLATE_DRAFT),
    source: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    bound: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    shown: proposed({ computed: ContentAuditComputation, from: E13_6_4_3 }, TEMPLATE_DRAFT),
    broken: proposed([{ record: Obligation }, { request: Request, raised_by: E13_6_4_6 }], TEMPLATE_DRAFT),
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
  purpose: proposed("to verify that content complies with established standards , policies , and requirements across its lifecycle", DEFINITION_CUE, 0.96),
  arrows: derived(readersOfWhatItWrites),
};
