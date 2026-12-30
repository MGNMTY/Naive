import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_1_2, E11_1_2_7, E11_1_2_8 } from "../../../handles.ts";
import { ReviewFunctionRisksRequest, RiskAndComplianceAgent, RiskProcessConformance, RiskProcessConformanceComputation } from "../../../../shared/owed.ts";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 16453, name: "Ensure that each business unit/function follows the enterprise risk management process"
// APQC PCF 8.0, element 16453, definition: "Checking each business unit's/function's options and activities to improve opportunities and lessen threats."
// Ours, printed from the slots below, name: "Make the assessment of each function's way of handling its risks"
// Ours, printed from the slots below, definition: "Make the assessment of each function's way of handling its risks, so that whether each function's way of handling its risks is good enough is known from evidence, and something is done about it. What is looked at is stated by the risk record. It is held against the policy record. The evidence is stated by the risk record. What was found is stated by risk process conformance, which activity 11.1.2.8 computes. Who judges is stated by nothing, because code compares each risk with the policy and no person judges it. What is done about it is stated by a request to review function risks that activity 11.1.2.7 raises. It starts when the risk record is written. It reads the risk and policy records. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the audit finding record. It computes risk process conformance."
export const e11_1_2_8: Element = {
  id: "11.1.2.8", level: 4, parent: E11_1_2,
  pcf_id: 16453,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.41), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Risk, words: "each function's way of handling its risks" }, {
    of: proposed({ record: Risk }, TEMPLATE_DRAFT),
    against: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Risk }, TEMPLATE_DRAFT),
    found: proposed({ computed: RiskProcessConformanceComputation, from: E11_1_2_8 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code compares each risk with the policy and no person judges it" }, TEMPLATE_DRAFT),
    next: proposed({ request: ReviewFunctionRisksRequest, raised_by: E11_1_2_7 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RiskProcessConformance, type: "computed", place: "inside", by: RiskProcessConformanceComputation }, { record: AuditFinding, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to improve opportunities and lessen threats", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
