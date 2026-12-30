import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_1_2, E11_1_2_4, E11_1_3_4 } from "../../../handles.ts";
import { ControlForATreatmentRequest, RiskAndComplianceAgent, RiskTreatmentDecision, RiskTreatmentStatus, RiskTreatmentStatusComputation } from "../../../../shared/owed.ts";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 16449, name: "Verify business unit and functional risk mitigation plans are implemented"
// APQC PCF 8.0, element 16449, definition: "Checking that the blueprint created for managing risk in individual business units and divisions is correctly effectuated. Validate the implementation of all activities geared to mitigate risks."
// Ours, printed from the slots below, name: "Make the assessment of each function's work to reduce its risks"
// Ours, printed from the slots below, definition: "Make the assessment of each function's work to reduce its risks, so that whether each function's work to reduce its risks is good enough is known from evidence, and something is done about it. What is looked at is stated by the risk record. It is held against the risk record and the risk treatment decision. The evidence is stated by the control record. What was found is stated by risk treatment status, which activity 11.1.2.4 computes. Who judges is stated by nothing, because code compares each treatment with its controls and no person judges it. What is done about it is stated by a control for a treatment request that activity 11.1.3.4 raises. It starts when the risk record is written. It reads the risk and control records. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the audit finding record. It computes risk treatment status."
export const e11_1_2_4: Element = {
  id: "11.1.2.4", level: 4, parent: E11_1_2,
  pcf_id: 16449,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.46), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Risk, words: "each function's work to reduce its risks" }, {
    of: proposed({ record: Risk }, TEMPLATE_DRAFT),
    against: proposed([{ record: Risk }, { decision: RiskTreatmentDecision }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Control }, TEMPLATE_DRAFT),
    found: proposed({ computed: RiskTreatmentStatusComputation, from: E11_1_2_4 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code compares each treatment with its controls and no person judges it" }, TEMPLATE_DRAFT),
    next: proposed({ request: ControlForATreatmentRequest, raised_by: E11_1_3_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RiskTreatmentStatus, type: "computed", place: "inside", by: RiskTreatmentStatusComputation }, { record: AuditFinding, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Control, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to mitigate risks", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
