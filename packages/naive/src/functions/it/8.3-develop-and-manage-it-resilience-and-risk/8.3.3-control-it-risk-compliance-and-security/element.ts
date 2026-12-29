import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_6_4 } from "../../../capabilities/handles.ts";
import { E8_3, E8_3_8, E8_5_3, E8_6_1, E8_6_2, E8_6_5, E8_7_6, E8_7_7, E8_7_8 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ControlTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_1_4, E2_3_1, E2_3_3 } from "../../../products/handles.ts";
import { E5_3_2, E5_3_3, E5_4_2 } from "../../../service-delivery/handles.ts";
import { ConnectionAdded, ItAgent, ItThreatAssessment, ItThreatAssessmentComputation, ObligationAdded, QuarterlyReviewDue, RiskReportingDecision, TrainingRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { SavedView } from "../../../../records/types/saved-view.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";

const ThreatIdentified = owed("threat-identified", "trigger", "an event with no module yet", "a new threat is identified");

// APQC PCF 8.0, element 20721, name: "Control IT risk, compliance, and security"
// APQC PCF 8.0, element 20721, definition: "Ensuring effective control over IT and cybersecurity risks, compliance obligations, and security measures. Formulate and execute guidelines in line with regulatory bodies and organizational security objectives. Implement proactive measures such as threat intelligence, vulnerability management, and OT-specific controls to safeguard the organization’s IT and OT environments. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."
// Ours, printed from the slots below, name: "Run the controls on the use of company systems and data"
// Ours, printed from the slots below, definition: "Run the controls on the use of company systems and data, so that a mistake or a fraud in the use of company systems and data is stopped, or seen soon after. The risk it holds down is stated by the risk record. What it checks or limits is stated by the control record. It is performed by the control record. When it runs is stated by the control record. That it ran is shown by the control record and the control test record. What follows when it fails is stated by the corrective action record. It starts when an obligation is added, a new threat is identified, a connection is added or the quarterly review falls due. It reads the obligation, risk, policy, control, connection, configuration item, permission, process, people, skill, service, incident, spend register, control test and audit finding records. It is held to the decision rights record. The IT agent performs it. It writes the policy, control, request, training plan, saved view and decision record records. It records the risk reporting decision. It raises a training request. It computes it threat assessment."
export const e8_3_3: Element = {
  id: "8.3.3", level: 3, parent: E8_3,
  pcf_id: 20721,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.57), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Control, words: "the use of company systems and data" }, {
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    check: proposed({ record: Control }, TEMPLATE_DRAFT),
    by: proposed({ record: Control }, TEMPLATE_DRAFT),
    when: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Control }, { record: ControlTest }], TEMPLATE_DRAFT),
    failed: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItThreatAssessment, type: "computed", place: "inside", by: ItThreatAssessmentComputation },
    { record: Policy, type: "stored", place: "inside" },
    { record: Control, type: "stored", place: "inside" },
    { record: TrainingRequest, type: "stored", place: "inside" },
    { record: RiskReportingDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: TrainingPlan, type: "stored", place: "inside" },
    { record: SavedView, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Permission, place: "inside" },
    { record: Process, place: "inside" },
    { record: People, place: "inside" },
    { record: Skill, place: "inside" },
    { record: Service, place: "inside" },
    { record: Incident, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: ControlTest, place: "inside" },
    { record: AuditFinding, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ObligationAdded },
    { kind: "event", ref: ThreatIdentified },
    { kind: "event", ref: ConnectionAdded },
    { kind: "schedule", ref: QuarterlyReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E8_3_8,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E2_1_4,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E8_5_3,"kind":"control"},{"to":E8_6_1,"kind":"control"},{"to":E8_6_2,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E13_6_4,"kind":"control"},{"to":E2_3_1,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E8_7_7,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};
