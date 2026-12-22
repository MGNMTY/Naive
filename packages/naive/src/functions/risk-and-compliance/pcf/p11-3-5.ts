// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E11_2_1, E11_3, E11_3_1, E11_3_6, E11_4_1, E11_4_5 } from "./handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E13_1_5, E13_4_1, E13_8_2, E13_8_3, E13_8_10, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E12_2_1 } from "../../external-relationships/pcf/handles.ts";
import { E1_2_2, E1_3_1 } from "../../strategy/pcf/handles.ts";
import { NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { RiskAndComplianceAgent } from "../../metamodel/owed-roles.ts";
import { AuditFindingShowedHarm, IncidentShowedHarm, PostmortemShowedHarm, SupportCaseShowedHarm } from "../../metamodel/owed-triggers.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 11205, name: "Investigate damage cause"
// APQC PCF 8.0, element 11205, definition: "Studying the causes of damage, which could be environmental, physical, social, etc. at country level in order to institute better policies and regulations."
export const e11_3_5: Element = {
  id: "11.3.5", level: 3, parent: E11_3,
  pcf_id: 11205,
  verb: { generic: hole("not derived yet"), content: proposed("investigate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CorrectiveAction, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Incident, place: "inside" },
    { record: Postmortem, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: AuditFinding, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IncidentShowedHarm },
    { kind: "event", ref: PostmortemShowedHarm },
    { kind: "event", ref: SupportCaseShowedHarm },
    { kind: "event", ref: AuditFindingShowedHarm },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E11_3_6,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E11_4_1,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E12_2_1,"kind":"input"},{"to":E11_2_1,"kind":"input"},{"to":E13_8_2,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_8_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
