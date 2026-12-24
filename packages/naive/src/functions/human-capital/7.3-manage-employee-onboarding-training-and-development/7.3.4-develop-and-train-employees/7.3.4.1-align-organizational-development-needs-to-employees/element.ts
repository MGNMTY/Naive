import { E7_3_4, E7_3_4_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { NeedTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DevelopmentNeeds, DevelopmentNeedsComputation, HumanCapitalAgent } from "../../../../shared/owed.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Skill } from "../../../../../records/types/skill.record.ts";

// APQC PCF 8.0, element 21706, name: "Align organizational development needs to employees"
// APQC PCF 8.0, element 21706, definition: "Identifying the skills, competencies, and knowledge required by the organization to achieve its strategic goals and ensuring employees' growth directly contributes to achieving those goals."
// Ours, printed from the slots below, name: "Work out each need of the business's goals for missing skills"
// Ours, printed from the slots below, definition: "Work out each need of the business's goals for missing skills, so that the business can tell which needs of the business's goals for missing skills are worth meeting, and when one has been met. Who has it is stated by the goal record. What is lacking is stated by development needs, which activity 7.3.4.1 computes. Whether it is needed or wanted is stated by nothing, because no record tells the skills a goal cannot do without from those that would only help. How often it is felt, and what it costs, is stated by the skill record. How it is met today is stated by the skill record and the people record. That it is real is shown by the goal record. What would count as met is stated by the skill record. It starts when a training plan is adopted or a certificate nears expiry. It reads the goal, skill and people records. The human capital agent performs it. It computes development needs."
export const e7_3_4_1: Element = {
  id: "7.3.4.1", level: 4, parent: E7_3_4,
  pcf_id: 21706,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(NeedTemplate, { of: Goal, words: "the business's goals for missing skills" }, {
    who: proposed({ record: Goal }, TEMPLATE_DRAFT),
    lack: proposed({ computed: DevelopmentNeedsComputation, from: E7_3_4_1 }, TEMPLATE_DRAFT),
    kind: proposed({ none: "no record tells the skills a goal cannot do without from those that would only help" }, TEMPLATE_DRAFT),
    weight: proposed({ record: Skill }, TEMPLATE_DRAFT),
    met_today: proposed([{ record: Skill }, { record: People }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Goal }, TEMPLATE_DRAFT),
    met_when: proposed({ record: Skill }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DevelopmentNeeds, type: "computed", place: "inside", by: DevelopmentNeedsComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Skill, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
