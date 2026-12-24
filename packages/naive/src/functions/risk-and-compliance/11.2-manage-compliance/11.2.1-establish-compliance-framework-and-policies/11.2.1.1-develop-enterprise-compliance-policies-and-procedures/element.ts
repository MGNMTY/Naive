import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate, ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_2_1 } from "../../../handles.ts";
import { PrivacyPolicyDocumentDocument, ReflectAnObligationInAPolicyRequest, RiskAndComplianceAgent } from "../../../../shared/owed.ts";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 17469, name: "Develop enterprise compliance policies and procedures"
// APQC PCF 8.0, element 17469, definition: "Creating a standardized approach to ethics and compliance. Have a programmatic approach for compliance that focuses on the definite risks the organization faces."
// Ours, printed from the slots below, name: "Write the policy on keeping the law, acting honestly and guarding personal data"
// Ours, printed from the slots below, definition: "Write the policy on keeping the law, acting honestly and guarding personal data, so that every case of keeping the law, acting honestly and guarding personal data is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the audit finding record and the control test record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. Its other object is the process for keeping to the business's own rules, so that keeping to the business's own rules comes out the same way each time, whoever does the work. What starts it is stated by nothing, because no record says what sets off the steps for following a rule. What it takes in is stated by the obligation record and the risk record. The steps are stated by nothing, because a policy holds its rules, and no record holds the steps for following them. The rules it is held to are stated by the policy record. What comes out is stated by the control record. Whether it goes right is seen from the control test record and the audit finding record. Who answers for it is stated by the policy record. It starts when the risk policy is accepted, a new obligation must be reflected in a policy or an internal audit is due. It reads the risk and obligation records. It is held to the decision rights record. The risk and compliance agent performs it. It writes the policy record. It raises a request to reflect an obligation in a policy. It compiles privacy policy document."
export const e11_2_1_1: Element = {
  id: "11.2.1.1", level: 4, parent: E11_2_1,
  pcf_id: 17469,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Policy, words: "keeping the law, acting honestly and guarding personal data" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed([{ record: AuditFinding }, { record: ControlTest }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: Policy, words: "keeping to the business's own rules" }, {
      start: proposed({ none: "no record says what sets off the steps for following a rule" }, TEMPLATE_DRAFT),
      uses: proposed([{ record: Obligation }, { record: Risk }], TEMPLATE_DRAFT),
      steps: proposed({ none: "a policy holds its rules, and no record holds the steps for following them" }, TEMPLATE_DRAFT),
      rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
      result: proposed({ record: Control }, TEMPLATE_DRAFT),
      watched: proposed([{ record: ControlTest }, { record: AuditFinding }], TEMPLATE_DRAFT),
      owner: proposed({ record: Policy }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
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
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
