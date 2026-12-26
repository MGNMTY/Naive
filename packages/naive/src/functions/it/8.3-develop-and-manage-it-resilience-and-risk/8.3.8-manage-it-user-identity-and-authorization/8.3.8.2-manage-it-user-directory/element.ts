import { E8_3_8, E8_3_8_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessReviewComputation, ItAgent } from "../../../../shared/owed.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { UserAccount } from "../../../../../records/types/user-account.record.ts";

// APQC PCF 8.0, element 20758, name: "Manage IT user directory"
// APQC PCF 8.0, element 20758, definition: "Managing directory of user profiles and access requirements across different levels in the organization's IT network."
// Ours, printed from the slots below, name: "Keep the information about each person who uses company systems"
// Ours, printed from the slots below, definition: "Keep the information about each person who uses company systems, so that anyone who may see it can rely on what is on record about each person who uses company systems. What it says is stated by the people record. Where it comes from is stated by the people record. What it is used for is stated by the permission record. That it is right is shown by access review, which activity 8.3.8.5 computes. Who may see and change it is stated by the permission record. How long it is kept is stated by the policy record. It starts when a person joins, a person changes, a person leaves, a role is added, a role changes, a role is removed, a service request asks for access or the quarterly review falls due. It reads the people and team plan records. It is held to the delegation and decision rights records. The IT agent performs it. It writes the permission and user account records."
export const e8_3_8_2: Element = {
  id: "8.3.8.2", level: 4, parent: E8_3_8,
  pcf_id: 20758,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.59), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: People, words: "each person who uses company systems" }, {
    holds: proposed({ record: People }, TEMPLATE_DRAFT),
    source: proposed({ record: People }, TEMPLATE_DRAFT),
    used_for: proposed({ record: Permission }, TEMPLATE_DRAFT),
    correct: proposed({ computed: AccessReviewComputation, from: E8_3_8_5 }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Permission, type: "stored", place: "inside" }, { record: UserAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
