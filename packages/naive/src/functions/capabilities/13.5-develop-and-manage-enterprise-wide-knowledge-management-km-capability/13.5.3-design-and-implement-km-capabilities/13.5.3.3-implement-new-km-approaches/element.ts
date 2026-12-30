import { E13_4_3_4, E13_5_3, E13_5_3_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangeAdoptionComputation, KmApproachesDecision } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { EmployeeCommunication } from "../../../../../records/types/employee-communication.record.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { ProcessImprovement } from "../../../../../records/types/process-improvement.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11115, name: "Implement new KM approaches"
// APQC PCF 8.0, element 11115, definition: "Implementing new policies, procedures, and guidelines to support knowledge management."
// Ours, printed from the slots below, name: "Carry out each change to daily work that a new way of keeping knowledge brings"
// Ours, printed from the slots below, definition: "Carry out each change to daily work that a new way of keeping knowledge brings, so that daily work that a new way of keeping knowledge brings is altered on purpose, and what depended on the old way still works. What is altered is stated by the request record that activity 13.5.3.3 writes. Why it is made is stated by the KM approaches decision. Whom and what it touches is stated by the change request record. What could go wrong is stated by the change request record. How it is undone is stated by the change request record. It is approved only by the decision rights record. That it took hold is shown by change adoption, which activity 13.4.3.4 computes. It starts when the KM approaches decision is taken. It reads the KM approaches record. It is held to the KM strategy record. The capabilities agent performs it. It writes the request, organizational change, process improvement, project and employee communication records."
export const e13_5_3_3: Element = {
  id: "13.5.3.3", level: 4, parent: E13_5_3,
  pcf_id: 11115,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: ChangeRequest, words: "daily work that a new way of keeping knowledge brings" }, {
    from_to: proposed({ record: Request, writer: E13_5_3_3 }, TEMPLATE_DRAFT),
    reason: proposed({ decision: KmApproachesDecision }, TEMPLATE_DRAFT),
    touches: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    back: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: ChangeAdoptionComputation, from: E13_4_3_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: Request, type: "stored", place: "inside" },
    { record: OrganizationalChange, type: "stored", place: "inside" },
    { record: ProcessImprovement, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: EmployeeCommunication, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([{ record: KmApproachesDecision, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support knowledge management", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
