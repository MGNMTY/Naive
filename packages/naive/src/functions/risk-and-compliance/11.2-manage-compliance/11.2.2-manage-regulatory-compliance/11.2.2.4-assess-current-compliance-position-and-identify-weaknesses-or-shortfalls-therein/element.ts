import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_2_2, E11_2_2_4 } from "../../../handles.ts";
import { CompliancePosition, CompliancePositionComputation, ConstraintRegister, RiskAndComplianceAgent } from "../../../../shared/owed.ts";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { Filing } from "../../../../../records/types/filing.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 16467, name: "Assess current compliance position and identify weaknesses or shortfalls therein"
// APQC PCF 8.0, element 16467, definition: "Evaluating current regulatory policies and regulations. Assess their performance. Make necessary changes."
// Ours, printed from the slots below, name: "Make the assessment of the business's standing with the law"
// Ours, printed from the slots below, definition: "Make the assessment of the business's standing with the law, so that whether the business's standing with the law is good enough is known from evidence, and something is done about it. What is looked at is stated by the obligation record, the policy record and the control record. It is held against the obligation record and the constraint register record. The evidence is stated by the control test record and the filing record. What was found is stated by compliance position, which activity 11.2.2.4 computes and the audit finding record. Who judges is stated by nothing, because code works out the position and no record names who judges it. What is done about it is stated by the audit finding record. It starts when the obligation record is written or the control record is written. It reads the obligation, policy, control, control test, filing and constraint register records. It is held to the publication policy and decision rights records. The risk and compliance agent performs it. It writes the audit finding record. It computes compliance position."
export const e11_2_2_4: Element = {
  id: "11.2.2.4", level: 4, parent: E11_2_2,
  pcf_id: 16467,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.55), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: CompliancePositionComputation, words: "the business's standing with the law" }, {
    of: proposed([{ record: Obligation }, { record: Policy }, { record: Control }], TEMPLATE_DRAFT),
    against: proposed([{ record: Obligation }, { record: ConstraintRegister }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: ControlTest }, { record: Filing }], TEMPLATE_DRAFT),
    found: proposed([{ computed: CompliancePositionComputation, from: E11_2_2_4 }, { record: AuditFinding }], TEMPLATE_DRAFT),
    by: proposed({ none: "code works out the position and no record names who judges it" }, TEMPLATE_DRAFT),
    next: proposed({ record: AuditFinding }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CompliancePosition, type: "computed", place: "inside", by: CompliancePositionComputation },
    { record: AuditFinding, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
    { record: Filing, place: "inside" },
    { record: ConstraintRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
