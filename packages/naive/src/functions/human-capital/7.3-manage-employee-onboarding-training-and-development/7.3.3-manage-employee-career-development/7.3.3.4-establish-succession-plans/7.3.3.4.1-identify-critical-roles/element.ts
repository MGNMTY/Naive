import { E7_3_3_4 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ClassificationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Role } from "../../../../../../records/types/role.record.ts";
import { TeamPlan } from "../../../../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../../../../records/types/training-plan.record.ts";
import { SuccessionPlan } from "../../../../../../records/types/succession-plan.record.ts";

// APQC PCF 8.0, element 21702, name: "Identify critical roles"
// APQC PCF 8.0, element 21702, definition: "Determining roles that are essential to organizational performance or continuity and that require succession planning."
// Ours, printed from the slots below, name: "Make the classification of roles by how hard they are to do without"
// Ours, printed from the slots below, definition: "Make the classification of roles by how hard they are to do without, so that two people put the same roles by how hard they are to do without in the same group. The groups are stated by the training plan record. Which group is part of which is stated by nothing, because no record ranks one key role above another. What puts a thing in a group is stated by the team plan record. Who relies on it is stated by the training plan record. It is changed only by the decision rights record. It starts when a review names a development need or the team plan names a successor. It reads the team plan record. It is held to the decision rights record. The human capital agent performs it. It writes the succession plan record."
export const e7_3_3_4_1: Element = {
  id: "7.3.3.4.1", level: 5, parent: E7_3_3_4,
  pcf_id: 21702,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.59), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: Role, words: "roles by how hard they are to do without" }, {
    groups: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    order: proposed({ none: "no record ranks one key role above another" }, TEMPLATE_DRAFT),
    test: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    used_by: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: SuccessionPlan, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: TeamPlan, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
