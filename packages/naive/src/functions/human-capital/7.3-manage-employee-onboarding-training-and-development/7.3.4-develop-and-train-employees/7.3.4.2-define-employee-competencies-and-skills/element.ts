import { E7_3_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CompetenceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Role } from "../../../../../records/types/role.record.ts";
import { Skill } from "../../../../../records/types/skill.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../records/types/training-record.record.ts";

// APQC PCF 8.0, element 16940, name: "Define employee competencies and skills"
// APQC PCF 8.0, element 16940, definition: "Defining the skills, knowledge, abilities, and attributes needed to achieve the desired core capabilities and competencies of the organization."
// Ours, printed from the slots below, name: "Define each competence of the person a role calls for"
// Ours, printed from the slots below, definition: "Define each competence of the person a role calls for, so that the business knows what the person a role calls for can be relied on to do, what must be bought or learned, and what others cannot easily copy. The one who has the ability is stated by the role record and the people record. The result it reaches is stated by the process record. It has been shown by the training record. What keeps others from copying it is stated by nothing, because no record says what keeps others from copying what a role calls for. It rests on the skill record. It is kept up by the training plan record. It starts when a training plan is adopted or a certificate nears expiry. It reads the skill, people and process records. The human capital agent performs it. It writes the training plan record."
export const e7_3_4_2: Element = {
  id: "7.3.4.2", level: 4, parent: E7_3_4,
  pcf_id: 16940,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CompetenceTemplate, { of: Skill, words: "the person a role calls for" }, {
    holder: proposed([{ record: Role }, { record: People }], TEMPLATE_DRAFT),
    result: proposed({ record: Process }, TEMPLATE_DRAFT),
    proof: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    hard_to_copy: proposed({ none: "no record says what keeps others from copying what a role calls for" }, TEMPLATE_DRAFT),
    rests_on: proposed({ record: Skill }, TEMPLATE_DRAFT),
    upkeep: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Skill, place: "inside" },
    { record: People, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("achieve the desired core capabilities", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
