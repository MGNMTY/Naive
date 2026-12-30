import { E13_4_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ClassificationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangePlan } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { OrgUnit } from "../../../../../records/types/org-unit.record.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20143, name: "Identify impacted groups"
// APQC PCF 8.0, element 20143, definition: "Recognizing the impact of threats to critical assets. Determine what groups are impacted by this impact."
// Ours, printed from the slots below, name: "Make the classification of people whose work a change touches"
// Ours, printed from the slots below, definition: "Make the classification of people whose work a change touches, so that two people put the same people whose work a change touches in the same group. The groups are stated by the project stakeholder register record. Which group is part of which is stated by the org unit record and the team plan record. What puts a thing in a group is stated by the change plan record and the process record. Who relies on it is stated by the change plan record. It is changed only by the decision rights record. It starts when the organizational change record is written or the change plan record is written. It reads the organizational change, change plan, project stakeholder register, process, people and team plan records. It is held to the decision rights record. The capabilities agent performs it. It writes the project stakeholder register record."
export const e13_4_1_10: Element = {
  id: "13.4.1.10", level: 4, parent: E13_4_1,
  pcf_id: 20143,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: ProjectStakeholderRegister, words: "people whose work a change touches" }, {
    groups: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    order: proposed([{ record: OrgUnit }, { record: TeamPlan }], TEMPLATE_DRAFT),
    test: proposed([{ record: ChangePlan }, { record: Process }], TEMPLATE_DRAFT),
    used_by: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProjectStakeholderRegister, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: OrganizationalChange, place: "inside" },
    { record: ChangePlan, place: "inside" },
    { record: ProjectStakeholderRegister, place: "inside" },
    { record: Process, place: "inside" },
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
