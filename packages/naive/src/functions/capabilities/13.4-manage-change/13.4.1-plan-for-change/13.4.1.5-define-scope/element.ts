import { E13_4_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangePlan } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";

// APQC PCF 8.0, element 11143, name: "Define scope"
// APQC PCF 8.0, element 11143, definition: "Defining the extent of the area or subject matter that the change process deals with or to which it is relevant. Establish a set of tools, processes, skills, and principles for managing the people side of change to achieve the required outcomes of the change process."
// Ours, printed from the slots below, name: "Make the decision about how far a change reaches"
// Ours, printed from the slots below, definition: "Make the decision about how far a change reaches, so that the choice about how far a change reaches is made once, by the one who may make it, for reasons that can be read later. The question is stated by the change plan record. What could be chosen is stated by nothing, because no record holds the wider or narrower changes that were weighed. The options are judged by the goal record. What is known about each option is stated by the project record and the process record. Who may decide is stated by the decision rights record. What follows from it is stated by the change plan record. It starts when a request for change arrives, a process is redesigned or a project of kind process change is opened. It reads the project, process and goal records. It is held to the decision rights record. The capabilities agent performs it. It writes the organizational change, project and decision record records."
export const e13_4_1_5: Element = {
  id: "13.4.1.5", level: 4, parent: E13_4_1,
  pcf_id: 11143,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ChangePlan, words: "how far a change reaches" }, {
    question: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    options: proposed({ none: "no record holds the wider or narrower changes that were weighed" }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Project }, { record: Process }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: OrganizationalChange, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Process, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("achieve the required outcomes of the change process", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
