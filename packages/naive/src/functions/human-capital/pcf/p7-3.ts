// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E7 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { CompetenceTemplate } from "../../metamodel/head-nouns.ts";
import { People } from "../../../records/types/people.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../records/types/training-record.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PerformanceReview = owed("performance-review", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 20599, name: "Manage employee onboarding, training, and development"
// APQC PCF 8.0, element 20599, definition: "Assisting employees in developing their capabilities, and providing them counseling services. Handle the orientation and deployment of the employees. Administer the performance of employees. Administer the development and enhancement of the employees. Provide training and development programs for employees. Suggested KPIs"
// Ours, printed from the slots below, name: "Build each competence of the people who work for the business"
// Ours, printed from the slots below, definition: "Build each competence of the people who work for the business, so that the business knows what the people who work for the business can be relied on to do, what must be bought or learned, and what others cannot easily copy. The one who has the ability is stated by the skill record. The result it reaches is stated by the performance review record. It has been shown by the training record. What keeps others from copying it is stated by nothing, because no record says what keeps others from copying what people here can do. It rests on the people record and the training plan record. It is kept up by the training plan record. It starts when a hire is signed, a period starts, a period ends, a one-on-one meeting falls due, a review names a development need, the team plan names a successor, a training plan is adopted or a certificate nears expiry. It reads the role, policy, connection, activity summary, meeting, org unit, team plan, budget, skill, process, postmortem, goal and obligation records. It is held to the delegation and decision rights records. The human capital agent performs it. It writes the people, performance review, meeting obligation, training record and training plan records. It raises a request to provision access. It computes onboarding progress, development needs and learning evaluation."
export const e7_3: Element = {
  id: "7.3", level: 2, parent: E7,
  pcf_id: 20599,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CompetenceTemplate, { of: Skill, words: "the people who work for the business" }, {
    holder: proposed({ record: Skill }, TEMPLATE_DRAFT),
    result: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    proof: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    hard_to_copy: proposed({ none: "no record says what keeps others from copying what people here can do" }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: People }, { record: TrainingPlan }], TEMPLATE_DRAFT),
    upkeep: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
