import { E13_2_3_4 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { ProjectStakeholderRegister } from "../../../../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../../../../records/types/project.record.ts";
import { Requirement } from "../../../../../../records/types/requirement.record.ts";

// APQC PCF 8.0, element 16416, name: "Manage project scope"
// APQC PCF 8.0, element 16416, definition: "Determining and documenting a list of specific project goals, deliverables, tasks, costs, and deadlines. Use the scope statement to explain the boundaries of the project. Assign responsibilities for team members. Set up procedures for verifying and approving the completed tasks."
// Ours, printed from the slots below, name: "Control each change to what a project is to deliver"
// Ours, printed from the slots below, definition: "Control each change to what a project is to deliver, so that what a project is to deliver is altered on purpose, and what depended on the old way still works. What is altered is stated by the project record. Why it is made is stated by the requirement record. Whom and what it touches is stated by the project stakeholder register record and the requirement record. What could go wrong is stated by nothing, because no record says what could go wrong when a project is altered part way. How it is undone is stated by nothing, because no record keeps how such a change to a project is undone. It is approved only by the decision rights record. That it took hold is shown by the project record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project and requirement records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the project record."
export const e13_2_3_4_3: Element = {
  id: "13.2.3.4.3", level: 5, parent: E13_2_3_4,
  pcf_id: 16416,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("control", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Project, words: "what a project is to deliver" }, {
    from_to: proposed({ record: Project }, TEMPLATE_DRAFT),
    reason: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    touches: proposed([{ record: ProjectStakeholderRegister }, { record: Requirement }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a project is altered part way" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record keeps how such a change to a project is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to explain the boundaries of the project", DEFINITION_CUE, 0.87, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
