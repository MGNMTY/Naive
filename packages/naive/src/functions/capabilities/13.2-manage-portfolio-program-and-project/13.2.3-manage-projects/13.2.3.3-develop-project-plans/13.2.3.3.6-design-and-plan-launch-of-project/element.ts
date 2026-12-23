import { E13_2_3_3 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../../records/types/people.record.ts";
import { Project } from "../../../../../../records/types/project.record.ts";

// APQC PCF 8.0, element 11128, name: "Design and plan launch of project"
// APQC PCF 8.0, element 11128, definition: "Creating a plan specifying when to initiate the project and introducing it to the target audience. Clearly define the project team, objectives, timelines, and milestone."
// Ours, printed from the slots below, name: "Write the plan for the launch of a project"
// Ours, printed from the slots below, definition: "Write the plan for the launch of a project, so that those who work on the launch of a project reach one result by a date, and each knows their part. The result it is meant to reach is stated by the project record. The work that gets there is stated by the project record. Who does each part is stated by the project record and the people record. By when each part is done is stated by the project record. The money and hours it may use are stated by the project record. What it takes for granted is stated by nothing, because no record says what the launch of a project takes for granted. Whether it is on course is seen from the project record. It is approved only by the decision rights record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project and people records. It is held to the portfolio governance record. The capabilities agent performs it. It writes the project record."
export const e13_2_3_3_6: Element = {
  id: "13.2.3.3.6", level: 5, parent: E13_2_3_3,
  pcf_id: 11128,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Project, words: "the launch of a project" }, {
    result: proposed({ record: Project }, TEMPLATE_DRAFT),
    work: proposed({ record: Project }, TEMPLATE_DRAFT),
    who: proposed([{ record: Project }, { record: People }], TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed({ record: Project }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the launch of a project takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: Project }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
