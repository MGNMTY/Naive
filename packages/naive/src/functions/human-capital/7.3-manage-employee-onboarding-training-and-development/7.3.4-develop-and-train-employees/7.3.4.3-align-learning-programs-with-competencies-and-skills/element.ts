import { E7_3_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ClassificationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Skill } from "../../../../../records/types/skill.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";

// APQC PCF 8.0, element 10491, name: "Align learning programs with competencies and skills"
// APQC PCF 8.0, element 10491, definition: "Aligning the learning programs with the core capabilities and competencies of the organization. Contextualize the training programs so that employees can expand their knowledge base and add new skills in line with the core competencies of the organization."
// Ours, printed from the slots below, name: "Set the classification of learning programs by the skill each one builds"
// Ours, printed from the slots below, definition: "Set the classification of learning programs by the skill each one builds, so that two people put the same learning programs by the skill each one builds in the same group. The groups are stated by the skill record. Which group is part of which is stated by nothing, because the skills stand side by side and none is part of another. What puts a thing in a group is stated by the training plan record. Who relies on it is stated by the training plan record. It is changed only by the decision rights record. It starts when a training plan is adopted or a certificate nears expiry. It reads the training plan and skill records. The human capital agent performs it. It writes the training plan record."
export const e7_3_4_3: Element = {
  id: "7.3.4.3", level: 4, parent: E7_3_4,
  pcf_id: 10491,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: TrainingPlan, words: "learning programs by the skill each one builds" }, {
    groups: proposed({ record: Skill }, TEMPLATE_DRAFT),
    order: proposed({ none: "the skills stand side by side and none is part of another" }, TEMPLATE_DRAFT),
    test: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    used_by: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingPlan, place: "inside" },
    { record: Skill, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
