import { E7_1_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { OrganizationStructure } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { OrgUnit } from "../../../../../records/types/org-unit.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 21430, name: "Determine HR function roles and structure"
// APQC PCF 8.0, element 21430, definition: "Establishing the roles that are required to execute the HR function. This process also examines the organizational structure required to support the organization."
// Ours, printed from the slots below, name: "Set up the organization structure for the HR team"
// Ours, printed from the slots below, definition: "Set up the organization structure for the HR team, so that everyone in the HR team knows whom they work with, who decides and where to turn. The groups are stated by the org unit record. Who answers to whom is stated by the org unit record. The roles in each group are stated by the org unit record. How the groups work together is stated by nothing, because the work of the HR team with other teams is not written down yet. It is settled, and changed, only by the decision rights record. It starts when the team plan record is written. It reads the team plan and people records. It is held to the decision rights, delegation and venture phase records. The human capital agent performs it. It writes the org unit record."
export const e7_1_1_3: Element = {
  id: "7.1.1.3", level: 4, parent: E7_1_1,
  pcf_id: 21430,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrganizationStructure, { of: OrgUnit, words: "the HR team" }, {
    units: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
    lines: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
    roles: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
    together: proposed({ none: "the work of the HR team with other teams is not written down yet" }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OrgUnit, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to execute the HR function", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
