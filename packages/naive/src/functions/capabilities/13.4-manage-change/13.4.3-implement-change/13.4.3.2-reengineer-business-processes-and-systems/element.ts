import { E13_4_3, E13_4_3_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangePlan, ItChangeRequest, ReviseProcessRequest } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";

// APQC PCF 8.0, element 11161, name: "Reengineer business processes and systems"
// APQC PCF 8.0, element 11161, definition: "Restructuring, redesigning, repurposing, and/or retrofitting existing business processes, activities, and frameworks in order to effectuate the desired change. Review pertinent processes from the ground up by starting with the desired result. (Build on Select a process improvement methodology [11138] to create business processes that perfectly fit with the road map for change.)"
// Ours, printed from the slots below, name: "Order each change to a process or a system that a change plan covers"
// Ours, printed from the slots below, definition: "Order each change to a process or a system that a change plan covers, so that a process or a system that a change plan covers is altered on purpose, and what depended on the old way still works. What is altered is stated by a request to revise process that activity 13.4.3.2 raises and an IT change request that activity 13.4.3.2 raises. Why it is made is stated by the change plan record. Whom and what it touches is stated by the process record and the connection record. What could go wrong is stated by the change request record. How it is undone is stated by the change request record. It is approved only by the decision rights record. That it took hold is shown by the process record and the change request record. It starts when the change plan record is written. It reads the organizational change, change plan, process and connection records. It is held to the decision rights record. The capabilities agent performs it. It raises a request to revise process and an IT change request."
export const e13_4_3_2: Element = {
  id: "13.4.3.2", level: 4, parent: E13_4_3,
  pcf_id: 11161,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("order", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: ChangePlan, words: "a process or a system that a change plan covers" }, {
    from_to: proposed([{ request: ReviseProcessRequest, raised_by: E13_4_3_2 }, { request: ItChangeRequest, raised_by: E13_4_3_2 }], TEMPLATE_DRAFT),
    reason: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    touches: proposed([{ record: Process }, { record: Connection }], TEMPLATE_DRAFT),
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    back: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed([{ record: Process }, { record: ChangeRequest }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ReviseProcessRequest, type: "stored", place: "inside" },
    { record: ItChangeRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: OrganizationalChange, place: "inside" },
    { record: ChangePlan, place: "inside" },
    { record: Process, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("effectuate the desired change", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
