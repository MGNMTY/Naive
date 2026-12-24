import { E13_2_3_3 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { RoleTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../../shared/owed.ts";
import { Delegation } from "../../../../../../records/types/delegation.record.ts";
import { People } from "../../../../../../records/types/people.record.ts";
import { Project } from "../../../../../../records/types/project.record.ts";
import { Skill } from "../../../../../../records/types/skill.record.ts";
import { TeamPlan } from "../../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 11123, name: "Define roles and resources"
// APQC PCF 8.0, element 11123, definition: "Outlining the resources and their roles in the business projects."
// Ours, printed from the slots below, name: "Define each role in an approved project"
// Ours, printed from the slots below, definition: "Define each role in an approved project, so that every part of an approved project has one holder who knows it is theirs. What its holder answers for is stated by the project record and the team plan record. What its holder may decide is stated by the team plan record and the delegation record. What its holder must be able to do is stated by the skill record and the team plan record. Who holds it is stated by the team plan record and the people record. Who oversees it is stated by the project record and the people record. Who stands in is stated by nothing, because no record names who stands in for a person on a project. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project, team plan and people records. It is held to the portfolio governance record. The capabilities agent performs it. It writes the project record."
export const e13_2_3_3_1: Element = {
  id: "13.2.3.3.1", level: 5, parent: E13_2_3_3,
  pcf_id: 11123,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RoleTemplate, { of: Project, words: "an approved project" }, {
    does: proposed([{ record: Project }, { record: TeamPlan }], TEMPLATE_DRAFT),
    may: proposed([{ record: TeamPlan }, { record: Delegation }], TEMPLATE_DRAFT),
    needs: proposed([{ record: Skill }, { record: TeamPlan }], TEMPLATE_DRAFT),
    holder: proposed([{ record: TeamPlan }, { record: People }], TEMPLATE_DRAFT),
    reports_to: proposed([{ record: Project }, { record: People }], TEMPLATE_DRAFT),
    cover: proposed({ none: "no record names who stands in for a person on a project" }, TEMPLATE_DRAFT),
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
