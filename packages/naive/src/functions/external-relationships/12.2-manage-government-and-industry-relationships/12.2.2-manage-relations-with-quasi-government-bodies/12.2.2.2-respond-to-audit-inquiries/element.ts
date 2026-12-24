import { E12_2_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AuditEvidenceRequest, AuditInquiryResponseDocument, ExternalRelationshipsAgent } from "../../../../shared/owed.ts";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../../../records/types/audit.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Disclosure } from "../../../../../records/types/disclosure.record.ts";
import { Filing } from "../../../../../records/types/filing.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";

// APQC PCF 8.0, element 12876, name: "Respond to audit inquiries"
// APQC PCF 8.0, element 12876, definition: "Cooperating with auditors regarding potential or ongoing inquiries."
// Ours, printed from the slots below, name: "Answer each request for proof in an audit inquiry"
// Ours, printed from the slots below, definition: "Answer each request for proof in an audit inquiry, so that whoever asks for proof in an audit inquiry gets a fair answer in time. Who asks is stated by the audit record. What is asked is stated by the audit record and the audit finding record. What entitles them to it is stated by the obligation record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the audit finding record. The answer, and why, is stated by the audit inquiry response record and the disclosure record. It starts when an agency the business must deal with is named, an audit inquiry is routed to External relationships or a meeting with an agency falls due. It reads the audit, audit finding, filing and obligation records. It is held to the publication policy and decision rights records. The external relationships agent performs it. It writes the disclosure record. It raises an audit evidence request. It compiles audit inquiry response."
export const e12_2_2_2: Element = {
  id: "12.2.2.2", level: 4, parent: E12_2_2,
  pcf_id: 12876,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Audit, words: "proof in an audit inquiry" }, {
    asker: proposed({ record: Audit }, TEMPLATE_DRAFT),
    asked: proposed([{ record: Audit }, { record: AuditFinding }], TEMPLATE_DRAFT),
    entitled: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: AuditFinding }, TEMPLATE_DRAFT),
    answer: proposed([{ record: AuditInquiryResponseDocument }, { record: Disclosure }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AuditInquiryResponseDocument, type: "compiled", place: "inside" },
    { record: Disclosure, type: "stored", place: "inside" },
    { record: AuditEvidenceRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Audit, place: "inside" },
    { record: AuditFinding, place: "inside" },
    { record: Filing, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E12_2_2 },
    { ref: DecisionRights, source: E12_2_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
