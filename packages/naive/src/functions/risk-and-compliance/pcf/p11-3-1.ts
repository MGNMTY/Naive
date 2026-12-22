// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E11, E11_3 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { RemediationPolicyControl } from "../../metamodel/owed-controls.ts";
import { RiskAndComplianceAgent } from "../../metamodel/owed-roles.ts";
import { AuditFindingRecorded, ControlTestFailed, DamageCauseFound, IncidentOpenedRemediation } from "../../metamodel/owed-triggers.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 11201, name: "Create remediation plans"
// APQC PCF 8.0, element 11201, definition: "Creating plans for remediation efforts. Make a plan to address a case of environmental adulteration. Identify and treat the adulteration so that the area will become operational again."
export const e11_3_1: Element = {
  id: "11.3.1", level: 3, parent: E11_3,
  pcf_id: 11201,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CorrectiveAction, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: AuditFinding, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: RemediationPolicyControl, source: E11 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: AuditFindingRecorded },
    { kind: "event", ref: ControlTestFailed },
    { kind: "event", ref: IncidentOpenedRemediation },
    { kind: "event", ref: DamageCauseFound },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
