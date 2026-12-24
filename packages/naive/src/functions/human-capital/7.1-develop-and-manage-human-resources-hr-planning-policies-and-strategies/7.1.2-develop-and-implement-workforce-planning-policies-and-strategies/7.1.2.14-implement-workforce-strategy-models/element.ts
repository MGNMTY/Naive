import { E7_1_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { OrganizationStructure } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { OrgUnit } from "../../../../../records/types/org-unit.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { Team } from "../../../../../records/types/team.record.ts";

// APQC PCF 8.0, element 20122, name: "Implement workforce strategy models"
// APQC PCF 8.0, element 20122, definition: "Implementing models for effectively strategizing the work force of the organization. Carry out all aspects of performance required for the work force to function, including recruitment, selection, retention, and professional development."
// Ours, printed from the slots below, name: "Put in place the organization structure for the workforce the business chose"
// Ours, printed from the slots below, definition: "Put in place the organization structure for the workforce the business chose, so that everyone in the workforce the business chose knows whom they work with, who decides and where to turn. The groups are stated by the org unit record and the team record. Who answers to whom is stated by the org unit record. The roles in each group are stated by the org unit record and the team record. How the groups work together is stated by the team record. It is settled, and changed, only by the decision rights record. It starts when the team plan record is written. It reads the team plan and people records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It writes the org unit and team records."
export const e7_1_2_14: Element = {
  id: "7.1.2.14", level: 4, parent: E7_1_2,
  pcf_id: 20122,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.65), content: proposed("put in place", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrganizationStructure, { of: Team, words: "the workforce the business chose" }, {
    units: proposed([{ record: OrgUnit }, { record: Team }], TEMPLATE_DRAFT),
    lines: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
    roles: proposed([{ record: OrgUnit }, { record: Team }], TEMPLATE_DRAFT),
    together: proposed({ record: Team }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: OrgUnit, type: "stored", place: "inside" },
    { record: Team, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
