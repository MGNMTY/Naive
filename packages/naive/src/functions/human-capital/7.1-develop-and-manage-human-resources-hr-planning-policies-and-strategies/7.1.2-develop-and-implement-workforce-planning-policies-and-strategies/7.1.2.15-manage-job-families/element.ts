import { E7_1_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ClassificationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Role } from "../../../../../records/types/role.record.ts";
import { Skill } from "../../../../../records/types/skill.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { CompensationPlan } from "../../../../../records/types/compensation-plan.record.ts";
import { JobFamily } from "../../../../../records/types/job-family.record.ts";
import { JobRequisition } from "../../../../../records/types/job-requisition.record.ts";

// APQC PCF 8.0, element 21432, name: "Manage job families"
// APQC PCF 8.0, element 21432, definition: "Overseeing a group of similar individual or teams with similar education, skills, training, or experience."
// Ours, printed from the slots below, name: "Manage the classification of jobs that need the same skills"
// Ours, printed from the slots below, definition: "Manage the classification of jobs that need the same skills, so that two people put the same jobs that need the same skills in the same group. The groups are stated by the role record. Which group is part of which is stated by the role record. What puts a thing in a group is stated by the role record and the skill record. Who relies on it is stated by the job requisition record and the compensation plan record. It is changed only by the decision rights record. It starts when the team plan record is written. It reads the role and team plan records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It writes the role and job family records."
export const e7_1_2_15: Element = {
  id: "7.1.2.15", level: 4, parent: E7_1_2,
  pcf_id: 21432,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ClassificationTemplate, { of: Role, words: "jobs that need the same skills" }, {
    groups: proposed({ record: Role }, TEMPLATE_DRAFT),
    order: proposed({ record: Role }, TEMPLATE_DRAFT),
    test: proposed([{ record: Role }, { record: Skill }], TEMPLATE_DRAFT),
    used_by: proposed([{ record: JobRequisition }, { record: CompensationPlan }], TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: Role, type: "stored", place: "inside" },
    { record: JobFamily, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Role, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
