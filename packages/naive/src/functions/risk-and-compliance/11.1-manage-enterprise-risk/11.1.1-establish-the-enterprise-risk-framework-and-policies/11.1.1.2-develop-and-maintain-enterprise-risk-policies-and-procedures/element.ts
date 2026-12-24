import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate, ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_1_1, E11_1_2_5, E11_1_2_8 } from "../../../handles.ts";
import { RiskAndComplianceAgent, RiskProcessConformanceComputation, RiskToleranceDecision, RiskTreatmentDecision, RisksDueComputation } from "../../../../shared/owed.ts";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Exercise } from "../../../../../records/types/exercise.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 16441, name: "Develop and maintain enterprise risk policies and procedures"
// APQC PCF 8.0, element 16441, definition: "Establishing and maintaining the policies and procedures for managing risk. Create rules and regulations for enterprise risk dealing with hazardous, financial, operational, and strategic risks."
// Ours, printed from the slots below, name: "Write the policy on judging and treating risks"
// Ours, printed from the slots below, definition: "Write the policy on judging and treating risks, so that every case of judging and treating risks is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record and the risk tolerance decision. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from risk process conformance, which activity 11.1.2.8 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. Its other object is the process for handling a risk from first sight to an answer, so that handling a risk from first sight to an answer comes out the same way each time, whoever does the work. What starts it is stated by the incident record, the audit finding record, the exercise record and risks due, which activity 11.1.2.5 computes. What it takes in is stated by the goal record, the constraints record, the money summary record and the policy record. The steps are stated by the policy record. The rules it is held to are stated by the policy record and the risk tolerance decision. What comes out is stated by the risk record and the risk treatment decision. Whether it goes right is seen from risk process conformance, which activity 11.1.2.8 computes. Who answers for it is stated by the policy record. It starts when the risk tolerance decision is taken. It reads the policy, risk tolerance, goal and decision rights records. It is held to the decision rights record. The risk and compliance agent performs it. It writes the policy record."
export const e11_1_1_2: Element = {
  id: "11.1.1.2", level: 4, parent: E11_1_1,
  pcf_id: 16441,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Policy, words: "judging and treating risks" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Policy }, { decision: RiskToleranceDecision }], TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: RiskProcessConformanceComputation, from: E11_1_2_8 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: Risk, words: "handling a risk from first sight to an answer" }, {
      start: proposed([{ record: Incident }, { record: AuditFinding }, { record: Exercise }, { computed: RisksDueComputation, from: E11_1_2_5 }], TEMPLATE_DRAFT),
      uses: proposed([{ record: Goal }, { record: Constraints }, { record: MoneySummary }, { record: Policy }], TEMPLATE_DRAFT),
      steps: proposed({ record: Policy }, TEMPLATE_DRAFT),
      rules: proposed([{ record: Policy }, { decision: RiskToleranceDecision }], TEMPLATE_DRAFT),
      result: proposed([{ record: Risk }, { decision: RiskTreatmentDecision }], TEMPLATE_DRAFT),
      watched: proposed({ computed: RiskProcessConformanceComputation, from: E11_1_2_8 }, TEMPLATE_DRAFT),
      owner: proposed({ record: Policy }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: RiskToleranceDecision, place: "inside" },
    { record: Goal, place: "inside" },
    { record: DecisionRights, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E11_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
