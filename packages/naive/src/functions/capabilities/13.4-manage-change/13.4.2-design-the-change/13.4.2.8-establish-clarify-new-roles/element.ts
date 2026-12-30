import { E13_4_2, E13_4_2_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RoleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangePlan, TrainingAndRolesRequest } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { OrgUnit } from "../../../../../records/types/org-unit.record.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Skill } from "../../../../../records/types/skill.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 11158, name: "Establish/Clarify new roles"
// APQC PCF 8.0, element 11158, definition: "Establishing and explaining the new roles to employees. Assign roles and responsibilities to resources."
// Ours, printed from the slots below, name: "Settle each role in the work as it is done after a change"
// Ours, printed from the slots below, definition: "Settle each role in the work as it is done after a change, so that every part of the work as it is done after a change has one holder who knows it is theirs. What its holder answers for is stated by a training and roles request that activity 13.4.2.8 raises. What its holder may decide is stated by the decision rights record and the team plan record. What its holder must be able to do is stated by the skill record. Who holds it is stated by the team plan record and the people record. Who oversees it is stated by the people record and the org unit record. Who stands in is stated by nothing, because no record names who stands in for a person in a new role. It starts when the organizational change record is written or the change plan record is written. It reads the organizational change and change plan records. It is held to the decision rights record. The capabilities agent performs it. It raises a training and roles request."
export const e13_4_2_8: Element = {
  id: "13.4.2.8", level: 4, parent: E13_4_2,
  pcf_id: 11158,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.62), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RoleTemplate, { of: TrainingAndRolesRequest, words: "the work as it is done after a change" }, {
    does: proposed({ request: TrainingAndRolesRequest, raised_by: E13_4_2_8 }, TEMPLATE_DRAFT),
    may: proposed([{ record: DecisionRights }, { record: TeamPlan }], TEMPLATE_DRAFT),
    needs: proposed({ record: Skill }, TEMPLATE_DRAFT),
    holder: proposed([{ record: TeamPlan }, { record: People }], TEMPLATE_DRAFT),
    reports_to: proposed([{ record: People }, { record: OrgUnit }], TEMPLATE_DRAFT),
    cover: proposed({ none: "no record names who stands in for a person in a new role" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingAndRolesRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: OrganizationalChange, place: "inside" }, { record: ChangePlan, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
