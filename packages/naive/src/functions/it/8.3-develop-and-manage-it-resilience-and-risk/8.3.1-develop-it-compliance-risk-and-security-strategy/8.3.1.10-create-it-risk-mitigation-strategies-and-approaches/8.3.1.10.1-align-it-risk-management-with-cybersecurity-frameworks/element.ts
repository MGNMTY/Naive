import { E8_3_1_10 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ItAgent, ItRiskToleranceDecision } from "../../../../../shared/owed.ts";
import { ActivityAssignments } from "../../../../../../records/types/activity-assignments.record.ts";
import { Control } from "../../../../../../records/types/control.record.ts";
import { Obligation } from "../../../../../../records/types/obligation.record.ts";
import { Risk } from "../../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 21695, name: "Align IT risk management with cybersecurity frameworks"
// APQC PCF 8.0, element 21695, definition: "Include alignment with established cybersecurity frameworks like NIST CSF, ISO 27001, and ENISA risk management guidelines."
// Ours, printed from the slots below, name: "Carry out the assessment of the fit between IT safeguards and published security standards"
// Ours, printed from the slots below, definition: "Carry out the assessment of the fit between IT safeguards and published security standards, so that whether the fit between IT safeguards and published security standards is good enough is known from evidence, and something is done about it. What is looked at is stated by the control record. It is held against nothing, because no record holds the text of a published security standard, and a control only names the entry it comes from. The evidence is stated by the control record. What was found is stated by the control record. Who judges is stated by the activity assignments record. What is done about it is stated by the control record. It starts when the risk entry request is raised or the IT risk tolerance decision is taken. It reads the risk, obligation and IT risk tolerance records. It is held to the decision rights and delegation records. The IT agent performs it. It writes the control record."
export const e8_3_1_10_1: Element = {
  id: "8.3.1.10.1", level: 5, parent: E8_3_1_10,
  pcf_id: 21695,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Control, words: "the fit between IT safeguards and published security standards" }, {
    of: proposed({ record: Control }, TEMPLATE_DRAFT),
    against: proposed({ none: "no record holds the text of a published security standard, and a control only names the entry it comes from" }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Control }, TEMPLATE_DRAFT),
    found: proposed({ record: Control }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: Control }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Control, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: ItRiskToleranceDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
