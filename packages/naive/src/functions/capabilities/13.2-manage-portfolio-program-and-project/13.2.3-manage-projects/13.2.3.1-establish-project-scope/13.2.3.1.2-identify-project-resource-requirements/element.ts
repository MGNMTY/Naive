import { E13_2_3_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../../shared/owed.ts";
import { Budget } from "../../../../../../records/types/budget.record.ts";
import { People } from "../../../../../../records/types/people.record.ts";
import { Project } from "../../../../../../records/types/project.record.ts";
import { TeamPlan } from "../../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 16412, name: "Identify project resource requirements"
// APQC PCF 8.0, element 16412, definition: "Identifying the prerequisites of business projects. Identify the people with appropriate and applicable skills and competencies. Locate resources such as capital, facilities, equipment, material, and information required to accomplish the objectives of a specific project."
// Ours, printed from the slots below, name: "List the resources for a proposed project"
// Ours, printed from the slots below, definition: "List the resources for a proposed project, so that the work of a proposed project is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the project record. What is there is stated by the team plan record, the people record and the budget record. When it is needed is stated by the project record. Where it comes from is stated by the team plan record and the budget record. What it costs is stated by the project record. What happens when there is not enough is stated by nothing, because no record says what gives way when a project is short of people or money. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project, team plan, people and budget records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the project record."
export const e13_2_3_1_2: Element = {
  id: "13.2.3.1.2", level: 5, parent: E13_2_3_1,
  pcf_id: 16412,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.35), content: proposed("list", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: Project, words: "a proposed project" }, {
    what: proposed({ record: Project }, TEMPLATE_DRAFT),
    have: proposed([{ record: TeamPlan }, { record: People }, { record: Budget }], TEMPLATE_DRAFT),
    when: proposed({ record: Project }, TEMPLATE_DRAFT),
    from: proposed([{ record: TeamPlan }, { record: Budget }], TEMPLATE_DRAFT),
    cost: proposed({ record: Project }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what gives way when a project is short of people or money" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to accomplish the objectives of a specific project", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
