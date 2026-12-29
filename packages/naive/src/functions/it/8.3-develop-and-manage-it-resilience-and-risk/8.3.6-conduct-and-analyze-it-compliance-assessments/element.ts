import { E10_4_9 } from "../../../assets/handles.ts";
import { E13_1_5, E13_3_3, E13_8_10, E13_8_11 } from "../../../capabilities/handles.ts";
import { E12_3_2 } from "../../../external-relationships/handles.ts";
import { E9_8_3 } from "../../../finance/handles.ts";
import { E8_3, E8_3_1, E8_3_2, E8_3_3, E8_3_6_3, E8_3_6_4 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_1_2, E11_2_2, E11_3_1, E11_3_6, E11_4_5 } from "../../../risk-and-compliance/handles.ts";
import { ControlTestDue, ControlTestRequest, CorrectiveActionRequest, ItAgent, ItComplianceStatus, ItComplianceStatusComputation } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

const AuditorAsked = owed("auditor-asked", "trigger", "a request with no module yet", "an auditor asks");

// APQC PCF 8.0, element 20743, name: "Conduct and analyze IT compliance assessments"
// APQC PCF 8.0, element 20743, definition: "Evaluate and analyze the IT environment for the compliance of industry regulations and government legislation. Ensure that IT capability and resources meet the set standards."
// Ours, printed from the slots below, name: "Carry out the assessment of IT's record of keeping to the rules"
// Ours, printed from the slots below, definition: "Carry out the assessment of IT's record of keeping to the rules, so that whether IT's record of keeping to the rules is good enough is known from evidence, and something is done about it. What is looked at is stated by the control record, the permission record and the change request record. It is held against the obligation record and the control record. The evidence is stated by the control test record and the audit record. What was found is stated by it compliance status, which activity 8.3.6.3 computes. Who judges is stated by the control test record and the audit record. What is done about it is stated by a corrective action request that activity 8.3.6.4 raises. It starts when a control test falls due or an auditor asks. It reads the obligation, control, control test, audit, connection, permission, change request, audit finding and supplier records. The IT agent performs it. It writes the project and request records. It raises a control test request and a corrective action request. It computes it compliance status."
export const e8_3_6: Element = {
  id: "8.3.6", level: 3, parent: E8_3,
  pcf_id: 20743,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Control, words: "IT's record of keeping to the rules" }, {
    of: proposed([{ record: Control }, { record: Permission }, { record: ChangeRequest }], TEMPLATE_DRAFT),
    against: proposed([{ record: Obligation }, { record: Control }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: ControlTest }, { record: Audit }], TEMPLATE_DRAFT),
    found: proposed({ computed: ItComplianceStatusComputation, from: E8_3_6_3 }, TEMPLATE_DRAFT),
    by: proposed([{ record: ControlTest }, { record: Audit }], TEMPLATE_DRAFT),
    next: proposed({ request: CorrectiveActionRequest, raised_by: E8_3_6_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItComplianceStatus, type: "computed", place: "inside", by: ItComplianceStatusComputation },
    { record: ControlTestRequest, type: "stored", place: "inside" },
    { record: CorrectiveActionRequest, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
    { record: Audit, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
    { record: ChangeRequest, place: "inside" },
    { record: AuditFinding, place: "inside" },
    { record: Supplier, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: ControlTestDue },
    { kind: "request", ref: AuditorAsked },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E11_3_1,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E8_3_1,"kind":"input"},{"to":E9_8_3,"kind":"input"},{"to":E12_3_2,"kind":"input"},{"to":E13_3_3,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E11_3_6,"kind":"input"},{"to":E8_3_3,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E8_3_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
