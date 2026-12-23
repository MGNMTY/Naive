import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ControlTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_1_3 } from "../../../handles.ts";
import { ControlForATreatmentRequest, RiskAndComplianceAgent } from "../../../../shared/owed.ts";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 16459, name: "Implement mitigation plans for risks"
// APQC PCF 8.0, element 16459, definition: "Executing mitigation plans to improve opportunities and reduce deviations to project objectives."
// Ours, printed from the slots below, name: "Set up the controls on the work a function's risk could harm"
// Ours, printed from the slots below, definition: "Set up the controls on the work a function's risk could harm, so that a mistake or a fraud in the work a function's risk could harm is stopped, or seen soon after. The risk it holds down is stated by the control record and the risk record. What it checks or limits is stated by the control record. It is performed by the control record. When it runs is stated by the control record. That it ran is shown by the control record. What follows when it fails is stated by the audit finding record and the corrective action record. It starts when the risk record is written. It reads the risk and control records. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the control record. It raises a control for a treatment request."
export const e11_1_3_4: Element = {
  id: "11.1.3.4", level: 4, parent: E11_1_3,
  pcf_id: 16459,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Control, words: "the work a function's risk could harm" }, {
    risk: proposed([{ record: Control }, { record: Risk }], TEMPLATE_DRAFT),
    check: proposed({ record: Control }, TEMPLATE_DRAFT),
    by: proposed({ record: Control }, TEMPLATE_DRAFT),
    when: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Control }, TEMPLATE_DRAFT),
    failed: proposed([{ record: AuditFinding }, { record: CorrectiveAction }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Control, type: "stored", place: "inside" },
    { record: ControlForATreatmentRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Control, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
