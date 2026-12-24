import { BUSINESS } from "../../../../core/element-id.ts";
import { E9_2_1, E9_3_3, E9_6_1 } from "../../../finance/handles.ts";
import { E7_7_2 } from "../../../human-capital/handles.ts";
import { E8_3_8, E8_6_2, E8_6_5, E8_7_6 } from "../../../it/handles.ts";
import { E3_5_2, E3_5_8 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { Governance, PolicyTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_2 } from "../../handles.ts";
import { E5_3_3, E5_3_4, E5_4_2 } from "../../../service-delivery/handles.ts";
import { ControlsToolRequest, PolicyChangeDecision, PrivacyPolicyDocumentDocument, ReflectAnObligationInAPolicyRequest, RiskAndComplianceAgent, RiskPolicyAccepted, VenturePhaseControl } from "../../../shared/owed.ts";
import { E4_3_2, E4_3_4 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { PolicyException } from "../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";

const ObligationNeedsPolicy = owed("obligation-needs-policy", "trigger", "an event with no module yet", "a new obligation must be reflected in a policy");
const InternalAuditDue = owed("internal-audit-due", "trigger", "a schedule with no module yet", "an internal audit is due");

// APQC PCF 8.0, element 17468, name: "Establish compliance framework and policies"
// APQC PCF 8.0, element 17468, definition: "Developing a set of procedures detailing an organization's progress in complying with established guidelines, provisions, and legislation."
// Ours, printed from the slots below, name: "Establish the governance of how the business keeps the law and its own rules"
// Ours, printed from the slots below, definition: "Establish the governance of how the business keeps the law and its own rules, so that decisions about how the business keeps the law and its own rules are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the policy change decision. Who holds each decision is stated by the decision rights record. Each decision is held to the policy record and the obligation record. Whether the rules are kept is seen from the audit record and the control test record. A broken rule is answered by the corrective action record. The governance itself changes only by the policy change decision. Its other object is the policy on keeping the law, so that every case of keeping the law is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the audit finding record and the control test record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the risk policy is accepted, a new obligation must be reflected in a policy or an internal audit is due. It reads the risk, obligation and connection records. It is held to the decision rights and venture phase records. The risk and compliance agent performs it. It writes the policy, control, audit and audit finding records. It raises a controls tool request and a request to reflect an obligation in a policy. It compiles privacy policy document."
export const e11_2_1: Element = {
  id: "11.2.1", level: 3, parent: E11_2,
  pcf_id: 17468,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(Governance, { of: Policy, words: "how the business keeps the law and its own rules" }, {
    decisions: proposed({ decision: PolicyChangeDecision }, TEMPLATE_DRAFT),
    rights: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Policy }, { record: Obligation }], TEMPLATE_DRAFT),
    watching: proposed([{ record: Audit }, { record: ControlTest }], TEMPLATE_DRAFT),
    remedy: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    amendment: proposed({ decision: PolicyChangeDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(PolicyTemplate, { of: Policy, words: "keeping the law" }, {
      rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
      binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
      limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
      exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
      breach: proposed([{ record: AuditFinding }, { record: ControlTest }], TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
      review: proposed({ record: Policy }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E3_5_2,"kind":"control"},{"to":E3_5_8,"kind":"control"},{"to":E4_3_2,"kind":"control"},{"to":E4_3_4,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E7_7_2,"kind":"control"},{"to":E8_3_8,"kind":"control"},{"to":E8_6_2,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E9_2_1,"kind":"control"},{"to":E9_3_3,"kind":"control"},{"to":E9_6_1,"kind":"control"}], PAIRWISE_ARROWS, 0.99),
};
