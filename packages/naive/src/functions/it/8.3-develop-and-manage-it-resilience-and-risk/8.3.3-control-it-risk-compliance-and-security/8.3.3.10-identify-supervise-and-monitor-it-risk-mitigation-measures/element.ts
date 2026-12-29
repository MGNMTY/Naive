import { E8_3_3, E8_3_3_10 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItThreatAssessment, ItThreatAssessmentComputation } from "../../../../shared/owed.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";

// APQC PCF 8.0, element 20730, name: "Identify, supervise and monitor IT risk mitigation measures"
// APQC PCF 8.0, element 20730, definition: "Identifying and supervising a blueprint of measures for managing risk in IT. Monitor actions to enhance opportunities and reduce threats to project objectives."
// Ours, printed from the slots below, name: "Carry out the assessment of the work done to bring each IT risk down"
// Ours, printed from the slots below, definition: "Carry out the assessment of the work done to bring each IT risk down, so that whether the work done to bring each IT risk down is good enough is known from evidence, and something is done about it. What is looked at is stated by the control record. It is held against the risk record. The evidence is stated by the control test record. What was found is stated by it threat assessment, which activity 8.3.3.10 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the risk record. It starts when the control record is written. It reads the risk, control, control test and audit finding records. It is held to the decision rights record. The IT agent performs it. It writes the request record. It computes it threat assessment."
export const e8_3_3_10: Element = {
  id: "8.3.3.10", level: 4, parent: E8_3_3,
  pcf_id: 20730,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Control, words: "the work done to bring each IT risk down" }, {
    of: proposed({ record: Control }, TEMPLATE_DRAFT),
    against: proposed({ record: Risk }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    found: proposed({ computed: ItThreatAssessmentComputation, from: E8_3_3_10 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItThreatAssessment, type: "computed", place: "inside", by: ItThreatAssessmentComputation },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
    { record: AuditFinding, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
