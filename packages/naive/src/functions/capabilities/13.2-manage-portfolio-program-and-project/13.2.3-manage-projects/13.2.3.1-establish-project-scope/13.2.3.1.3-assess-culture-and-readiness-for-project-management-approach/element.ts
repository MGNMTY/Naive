import { E13_2_3_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../../shared/owed.ts";
import { People } from "../../../../../../records/types/people.record.ts";
import { Project } from "../../../../../../records/types/project.record.ts";
import { TeamPlan } from "../../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 11118, name: "Assess culture and readiness for project management approach"
// APQC PCF 8.0, element 11118, definition: "Evaluating the culture and readiness of the organizational environment is order to implement the project management approach."
// Ours, printed from the slots below, name: "Make the assessment of the team's readiness to work in projects"
// Ours, printed from the slots below, definition: "Make the assessment of the team's readiness to work in projects, so that whether the team's readiness to work in projects is good enough is known from evidence, and something is done about it. What is looked at is stated by the people record and the team plan record. It is held against nothing, because no record says how ready a team must be before it starts a project. The evidence is stated by the people record and the team plan record. What was found is stated by the project record. Who judges is stated by the project record. What is done about it is stated by the project record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project, team plan and people records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the project record."
export const e13_2_3_1_3: Element = {
  id: "13.2.3.1.3", level: 5, parent: E13_2_3_1,
  pcf_id: 11118,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: People, words: "the team's readiness to work in projects" }, {
    of: proposed([{ record: People }, { record: TeamPlan }], TEMPLATE_DRAFT),
    against: proposed({ none: "no record says how ready a team must be before it starts a project" }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: People }, { record: TeamPlan }], TEMPLATE_DRAFT),
    found: proposed({ record: Project }, TEMPLATE_DRAFT),
    by: proposed({ record: Project }, TEMPLATE_DRAFT),
    next: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
