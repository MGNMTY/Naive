// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_3, E12_3_2 } from "./handles.ts";
import { E13_1_5, E13_3_3, E13_4_1, E13_4_2, E13_6_6 } from "../../capabilities/pcf/handles.ts";
import { E9_8_1 } from "../../finance/pcf/handles.ts";
import { E8_3_1, E8_3_2, E8_3_3, E8_6_2 } from "../../it/pcf/handles.ts";
import { E11_1_2, E11_3_1, E11_3_3, E11_3_6, E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ReportTemplate } from "../../metamodel/head-nouns.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../records/types/audit.record.ts";
import { Board } from "../../../records/types/board.record.ts";
import { Disclosure } from "../../../records/types/disclosure.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const AuditFindingsReportDocument = owed("audit-findings-report", "document-kind", "a document kind with no module yet", "audit findings report");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const RemediationRequest = owed("remediation", "request", "a request kind with no module yet", "remediation");
const ExternalRelationshipsAgent = owed("external-relationships-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AuditFindingRecorded = owed("audit-finding-recorded", "trigger", "an event with no module yet", "an audit finding is recorded");
const BoardMeetingDue = owed("board-meeting-due", "trigger", "a schedule with no module yet", "a board meeting falls due");

// APQC PCF 8.0, element 11043, name: "Report audit findings"
// APQC PCF 8.0, element 11043, definition: "Reporting audit findings to management. Practice an internal audit with criteria for confirming a problem, a description of the situation, and the root cause of the problem. Make recommendations that resolve the issue."
// Ours, printed from the slots below, name: "Send the report on each fault an audit found"
// Ours, printed from the slots below, definition: "Send the report on each fault an audit found, so that its readers know how each fault an audit found stands, and can trust the figures without asking again. Who reads it is stated by the board record and the disclosure record. What they decide with it is stated by the board record and a remediation request that process 12.3.2 raises. The period it covers is stated by the audit record. What it says is stated by the audit findings report record. Its figures come from the audit finding record, the audit record and the risk record. When it is due is stated by the board record. Who stands behind it is stated by the disclosure record. It starts when an audit finding is recorded or a board meeting falls due. It reads the audit finding, audit, risk and board records. It is held to the publication policy record. The external relationships agent performs it. It writes the relationship and disclosure records. It raises a remediation request. It compiles audit findings report."
export const e12_3_2: Element = {
  id: "12.3.2", level: 3, parent: E12_3,
  pcf_id: 11043,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: AuditFinding, words: "each fault an audit found" }, {
    readers: proposed([{ record: Board }, { record: Disclosure }], TEMPLATE_DRAFT),
    decides: proposed([{ record: Board }, { request: RemediationRequest, raised_by: E12_3_2 }], TEMPLATE_DRAFT),
    period: proposed({ record: Audit }, TEMPLATE_DRAFT),
    content: proposed({ record: AuditFindingsReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: AuditFinding }, { record: Audit }, { record: Risk }], TEMPLATE_DRAFT),
    due: proposed({ record: Board }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Disclosure }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AuditFindingsReportDocument, type: "compiled", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
    { record: Disclosure, type: "stored", place: "inside" },
    { record: RemediationRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: AuditFinding, place: "inside" },
    { record: Audit, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Board, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: AuditFindingRecorded },
    { kind: "schedule", ref: BoardMeetingDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E11_3_1,"kind":"input"},{"to":E8_3_1,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_3_6,"kind":"input"},{"to":E13_3_3,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E8_3_3,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E8_6_2,"kind":"input"},{"to":E8_3_2,"kind":"input"},{"to":E9_8_1,"kind":"input"},{"to":E11_3_3,"kind":"input"},{"to":E13_4_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
