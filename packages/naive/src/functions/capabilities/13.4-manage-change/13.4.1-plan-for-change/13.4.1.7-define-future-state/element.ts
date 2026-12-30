import { E13_4_1, E13_4_3_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { VisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangeAdoptionComputation, ChangePlan } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11145, name: "Define future state"
// APQC PCF 8.0, element 11145, definition: "Determining the state or position that the organization wants to be in after the implementation of the change. Gather necessary information about the processes, structures, and cultures. Define resource requirements."
// Ours, printed from the slots below, name: "Describe the vision of the work as it will be done after a change"
// Ours, printed from the slots below, definition: "Describe the vision of the work as it will be done after a change, so that anyone who chooses for the work as it will be done after a change can tell which choice brings the end it is meant to reach closer. What it means to become is stated by the change plan record. The date it is meant for is stated by the change plan record and the project record. Why this end was chosen is stated by the goal record and the change plan record. How it is seen to come closer is change adoption, which activity 13.4.3.4 computes. It is settled, and changed, only by the decision rights record. It starts when a request for change arrives, a process is redesigned or a project of kind process change is opened. It reads the organizational change, change plan, process and goal records. It is held to the decision rights record. The capabilities agent performs it. It writes the organizational change, process and request records."
export const e13_4_1_7: Element = {
  id: "13.4.1.7", level: 4, parent: E13_4_1,
  pcf_id: 11145,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("describe", TEMPLATE_DRAFT) },
  object: proposed(objectOf(VisionTemplate, { of: ChangePlan, words: "the work as it will be done after a change" }, {
    end_state: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    horizon: proposed([{ record: ChangePlan }, { record: Project }], TEMPLATE_DRAFT),
    grounds: proposed([{ record: Goal }, { record: ChangePlan }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ChangeAdoptionComputation, from: E13_4_3_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: OrganizationalChange, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: OrganizationalChange, place: "inside" },
    { record: ChangePlan, place: "inside" },
    { record: Process, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
