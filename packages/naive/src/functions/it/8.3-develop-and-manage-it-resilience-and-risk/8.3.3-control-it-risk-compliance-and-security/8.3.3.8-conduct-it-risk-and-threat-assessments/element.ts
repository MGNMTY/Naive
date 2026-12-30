import { E8_3_3, E8_3_3_5, E8_3_3_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItThreatAssessment, ItThreatAssessmentComputation, TrainingRequest } from "../../../../shared/owed.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 20728, name: "Conduct IT risk and threat assessments"
// APQC PCF 8.0, element 20728, definition: "Evaluate IT risk and threat assessments by way of IT assets, information security, and breach points within the organization."
// Ours, printed from the slots below, name: "Carry out the assessment of the safety of each connected system and device"
// Ours, printed from the slots below, definition: "Carry out the assessment of the safety of each connected system and device, so that whether the safety of each connected system and device is good enough is known from evidence, and something is done about it. What is looked at is stated by the connection record and the configuration item record. It is held against the control record. The evidence is stated by the permission record and the risk record. What was found is stated by it threat assessment, which activity 8.3.3.8 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the control record and a training request that activity 8.3.3.5 raises. It starts when the control record is written or the policy record is written. It reads the connection, configuration item, permission, risk, control and policy records. It is held to the decision rights record. The IT agent performs it. It writes the request record. It computes it threat assessment."
export const e8_3_3_8: Element = {
  id: "8.3.3.8", level: 4, parent: E8_3_3,
  pcf_id: 20728,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Connection, words: "the safety of each connected system and device" }, {
    of: proposed([{ record: Connection }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    against: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Permission }, { record: Risk }], TEMPLATE_DRAFT),
    found: proposed({ computed: ItThreatAssessmentComputation, from: E8_3_3_8 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed([{ record: Control }, { request: TrainingRequest, raised_by: E8_3_3_5 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItThreatAssessment, type: "computed", place: "inside", by: ItThreatAssessmentComputation },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Permission, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Control, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
