import { heldLikeItsParent, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate, ObligationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_2_2, E11_2_2_6 } from "../../../handles.ts";
import { ObligationsDue, ObligationsDueComputation, RiskAndComplianceAgent, WeeklyComplianceCheckDue } from "../../../../shared/owed.ts";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { Filing } from "../../../../../records/types/filing.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";

// APQC PCF 8.0, element 16469, name: "Monitor and test regulatory compliance position and existing controls"
// APQC PCF 8.0, element 16469, definition: "Monitoring, appraising, and evaluating the compliance position of the organization in order to fine-tune for effective remediation. Track efforts for handling regulatory and compliance requirements necessitated by law. Test the robustness of internal frameworks, procedures, and approaches for dealing with these requirements, in order to clearly identify any necessary changes."
// Ours, printed from the slots below, name: "Make the assessment of each control that keeps the business within the law"
// Ours, printed from the slots below, definition: "Make the assessment of each control that keeps the business within the law, so that whether each control that keeps the business within the law is good enough is known from evidence, and something is done about it. What is looked at is stated by the control record. It is held against the control record and the obligation record. The evidence is stated by the control test record. What was found is stated by the control test record and the audit finding record. Who judges is stated by the control test record. What is done about it is stated by the audit finding record. Its other object is the obligations on whatever falls due soon, so that the business does what it must about whatever falls due soon, and can show that it did. What must or must not be done is stated by the obligation record. Where it comes from is stated by the obligation record. Who must do it is stated by the obligation record. By when is stated by obligations due, which activity 11.2.2.6 computes. That it was kept is shown by the obligation record and the filing record. What follows when it is not kept is stated by the obligation record. It starts when the weekly compliance check is due. It reads the control and obligation records. It is held to the publication policy and decision rights records. The risk and compliance agent performs it. It writes the control test and audit finding records. It computes obligations due."
export const e11_2_2_6: Element = {
  id: "11.2.2.6", level: 4, parent: E11_2_2,
  pcf_id: 16469,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Control, words: "each control that keeps the business within the law" }, {
    of: proposed({ record: Control }, TEMPLATE_DRAFT),
    against: proposed([{ record: Control }, { record: Obligation }], TEMPLATE_DRAFT),
    evidence: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    found: proposed([{ record: ControlTest }, { record: AuditFinding }], TEMPLATE_DRAFT),
    by: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    next: proposed({ record: AuditFinding }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ObligationTemplate, { of: Obligation, words: "whatever falls due soon" }, {
      says: proposed({ record: Obligation }, TEMPLATE_DRAFT),
      source: proposed({ record: Obligation }, TEMPLATE_DRAFT),
      bound: proposed({ record: Obligation }, TEMPLATE_DRAFT),
      due: proposed({ computed: ObligationsDueComputation, from: E11_2_2_6 }, TEMPLATE_DRAFT),
      shown: proposed([{ record: Obligation }, { record: Filing }], TEMPLATE_DRAFT),
      broken: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ControlTest, type: "stored", place: "inside" },
    { record: AuditFinding, type: "stored", place: "inside" },
    { record: ObligationsDue, type: "computed", place: "inside", by: ObligationsDueComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "schedule", ref: WeeklyComplianceCheckDue }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("fine - tune for effective remediation", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
