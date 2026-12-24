import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ControlTemplate, PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_2_2 } from "../../../handles.ts";
import { CompliancePosition, ReflectAnObligationInAPolicyRequest, RiskAndComplianceAgent, TightenConnectionRequest } from "../../../../shared/owed.ts";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 16468, name: "Implement missing or stronger regulatory compliance controls and policies"
// APQC PCF 8.0, element 16468, definition: "Assessing the current policies and policies. Implement missing and necessary changes environmental changes, political changes, technological changes, etc."
// Ours, printed from the slots below, name: "Strengthen the controls on work that falls short of the law"
// Ours, printed from the slots below, definition: "Strengthen the controls on work that falls short of the law, so that a mistake or a fraud in work that falls short of the law is stopped, or seen soon after. The risk it holds down is stated by the control record and the audit finding record. What it checks or limits is stated by the control record. It is performed by the control record. When it runs is stated by the control record. That it ran is shown by the control record. What follows when it fails is stated by the audit finding record and the corrective action record. Its other object is the policy on a legal duty no rule covers yet, so that every case of a legal duty no rule covers yet is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the audit finding record and the control test record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the audit finding record is written, the compliance position record is written or the obligation record is written. It reads the audit finding, compliance position, obligation, policy and control records. It is held to the publication policy and decision rights records. The risk and compliance agent performs it. It writes the control and policy records. It raises a request to reflect an obligation in a policy and a request to tighten connection."
export const e11_2_2_5: Element = {
  id: "11.2.2.5", level: 4, parent: E11_2_2,
  pcf_id: 16468,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("strengthen", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Control, words: "work that falls short of the law" }, {
    risk: proposed([{ record: Control }, { record: AuditFinding }], TEMPLATE_DRAFT),
    check: proposed({ record: Control }, TEMPLATE_DRAFT),
    by: proposed({ record: Control }, TEMPLATE_DRAFT),
    when: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Control }, TEMPLATE_DRAFT),
    failed: proposed([{ record: AuditFinding }, { record: CorrectiveAction }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(PolicyTemplate, { of: Policy, words: "a legal duty no rule covers yet" }, {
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
    { record: Control, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: ReflectAnObligationInAPolicyRequest, type: "stored", place: "inside" },
    { record: TightenConnectionRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: AuditFinding, place: "inside" },
    { record: CompliancePosition, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
