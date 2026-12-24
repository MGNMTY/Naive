import { E7_3_4_6 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../../shared/owed.ts";
import { People } from "../../../../../../records/types/people.record.ts";
import { TrainingPlan } from "../../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../../records/types/training-record.record.ts";

// APQC PCF 8.0, element 20127, name: "Administer certification tests"
// APQC PCF 8.0, element 20127, definition: "Providing tests to the workforce that will satisfy completion of certifications."
// Ours, printed from the slots below, name: "Give the assessment of a person's skill in a certificate test"
// Ours, printed from the slots below, definition: "Give the assessment of a person's skill in a certificate test, so that whether a person's skill in a certificate test is good enough is known from evidence, and something is done about it. What is looked at is stated by the people record. It is held against the training plan record. The evidence is stated by the training record. What was found is stated by the training record. Who judges is stated by the training record. What is done about it is stated by the training record. It starts when a training plan is adopted or a certificate nears expiry. It reads the training plan and people records. The human capital agent performs it. It writes the training record record."
export const e7_3_4_6_2: Element = {
  id: "7.3.4.6.2", level: 5, parent: E7_3_4_6,
  pcf_id: 20127,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: TrainingRecord, words: "a person's skill in a certificate test" }, {
    of: proposed({ record: People }, TEMPLATE_DRAFT),
    against: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    evidence: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    found: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    by: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    next: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
