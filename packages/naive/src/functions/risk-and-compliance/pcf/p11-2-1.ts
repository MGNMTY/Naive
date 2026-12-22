// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E11_2, E11_2_1 } from "./handles.ts";
import { E9_2_1, E9_3_3, E9_6_1 } from "../../finance/pcf/handles.ts";
import { E7_7_2 } from "../../human-capital/pcf/handles.ts";
import { E8_3_8, E8_6_2, E8_6_5, E8_7_6 } from "../../it/pcf/handles.ts";
import { E3_5_2, E3_5_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_3_3, E5_3_4, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E4_3_2, E4_3_4 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { VenturePhaseControl } from "../../metamodel/owed-controls.ts";
import { PrivacyPolicyDocumentDocument } from "../../metamodel/owed-documents.ts";
import { ControlsToolRequest, ReflectAnObligationInAPolicyRequest } from "../../metamodel/owed-requests.ts";
import { RiskAndComplianceAgent } from "../../metamodel/owed-roles.ts";
import { InternalAuditDue, ObligationNeedsPolicy, RiskPolicyAccepted } from "../../metamodel/owed-triggers.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../records/types/audit.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 17468, name: "Establish compliance framework and policies"
// APQC PCF 8.0, element 17468, definition: "Developing a set of procedures detailing an organization's progress in complying with established guidelines, provisions, and legislation."
export const e11_2_1: Element = {
  id: "11.2.1", level: 3, parent: E11_2,
  pcf_id: 17468,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Policy, type: "stored", place: "inside" },
    { record: Control, type: "stored", place: "inside" },
    { record: Audit, type: "stored", place: "inside" },
    { record: AuditFinding, type: "stored", place: "inside" },
    { record: PrivacyPolicyDocumentDocument, type: "compiled", place: "inside" },
    { record: ControlsToolRequest, type: "stored", place: "inside" },
    { record: ReflectAnObligationInAPolicyRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: VenturePhaseControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RiskPolicyAccepted },
    { kind: "event", ref: ObligationNeedsPolicy },
    { kind: "schedule", ref: InternalAuditDue },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E3_5_2,"kind":"control"},{"to":E3_5_8,"kind":"control"},{"to":E4_3_2,"kind":"control"},{"to":E4_3_4,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E7_7_2,"kind":"control"},{"to":E8_3_8,"kind":"control"},{"to":E8_6_2,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E9_2_1,"kind":"control"},{"to":E9_3_3,"kind":"control"},{"to":E9_6_1,"kind":"control"}], PAIRWISE_ARROWS, 0.99),
};

// APQC PCF 8.0, element 17469, name: "Develop enterprise compliance policies and procedures"
// APQC PCF 8.0, element 17469, definition: "Creating a standardized approach to ethics and compliance. Have a programmatic approach for compliance that focuses on the definite risks the organization faces."
export const e11_2_1_1: Element = {
  id: "11.2.1.1", level: 4, parent: E11_2_1,
  pcf_id: 17469,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Policy, type: "stored", place: "inside" },
    { record: PrivacyPolicyDocumentDocument, type: "compiled", place: "inside" },
    { record: ReflectAnObligationInAPolicyRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E11_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 17470, name: "Implement enterprise compliance activities"
// APQC PCF 8.0, element 17470, definition: "Implementing standardized for ethics and compliance. Have a programmatic approach, built from the top down, to enterprise compliance that focuses on the definite risks the organization faces."
export const e11_2_1_2: Element = {
  id: "11.2.1.2", level: 4, parent: E11_2_1,
  pcf_id: 17470,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Control, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Policy, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 14133, name: "Manage internal audits"
// APQC PCF 8.0, element 14133, definition: "Managing accounts and prepare regular reports on financial performance."
export const e11_2_1_3: Element = {
  id: "11.2.1.3", level: 4, parent: E11_2_1,
  pcf_id: 14133,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.63), content: proposed("audit", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Audit, type: "stored", place: "inside" },
    { record: AuditFinding, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 14137, name: "Maintain controls-related technologies and tools"
// APQC PCF 8.0, element 14137, definition: "Managing technologies and tools related to the confidentiality, integrity, and availability of data in order to ensure the security of the organization's information. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."
export const e11_2_1_4: Element = {
  id: "11.2.1.4", level: 4, parent: E11_2_1,
  pcf_id: 14137,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.66), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Control, type: "stored", place: "inside" },
    { record: ControlsToolRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure the security of the organization 's information", DEFINITION_CUE, 1),
  arrows: hole("not derived yet"),
};
