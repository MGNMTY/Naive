// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12_3 } from "./handles.ts";
import { E13_1_5, E13_3_3, E13_4_1, E13_4_2, E13_6_6 } from "../../capabilities/pcf/handles.ts";
import { E9_8_1 } from "../../finance/pcf/handles.ts";
import { E8_3_1, E8_3_2, E8_3_3, E8_6_2 } from "../../it/pcf/handles.ts";
import { E11_1_2, E11_3_1, E11_3_3, E11_3_6, E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { AuditFindingsReportDocument } from "../../metamodel/owed-documents.ts";
import { Relationship } from "../../metamodel/owed-records.ts";
import { RemediationRequest } from "../../metamodel/owed-requests.ts";
import { ExternalRelationshipsAgent } from "../../metamodel/owed-roles.ts";
import { AuditFindingRecorded, BoardMeetingDue } from "../../metamodel/owed-triggers.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../records/types/audit.record.ts";
import { Board } from "../../../records/types/board.record.ts";
import { Disclosure } from "../../../records/types/disclosure.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 11043, name: "Report audit findings"
// APQC PCF 8.0, element 11043, definition: "Reporting audit findings to management. Practice an internal audit with criteria for confirming a problem, a description of the situation, and the root cause of the problem. Make recommendations that resolve the issue."
export const e12_3_2: Element = {
  id: "12.3.2", level: 3, parent: E12_3,
  pcf_id: 11043,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E11_3_1,"kind":"input"},{"to":E8_3_1,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_3_6,"kind":"input"},{"to":E13_3_3,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E8_3_3,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E8_6_2,"kind":"input"},{"to":E8_3_2,"kind":"input"},{"to":E9_8_1,"kind":"input"},{"to":E11_3_3,"kind":"input"},{"to":E13_4_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
