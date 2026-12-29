import { E7_3_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../records/types/training-record.record.ts";
import { EmployeeCertificate } from "../../../../../records/types/employee-certificate.record.ts";

// APQC PCF 8.0, element 20125, name: "Manage examinations and certifications"
// APQC PCF 8.0, element 20125, definition: "Managing identified training programs for employees. Engage with industries to provide certifications, administer certification test, and maintain active certification."
// Ours, printed from the slots below, name: "Manage the process for testing and certifying what people can do"
// Ours, printed from the slots below, definition: "Manage the process for testing and certifying what people can do, so that testing and certifying what people can do comes out the same way each time, whoever does the work. What starts it is stated by the training plan record and the training record. What it takes in is stated by the training record and the people record. The steps are stated by nothing, because the steps for testing and certifying people are not written down yet. The rules it is held to are stated by the obligation record. What comes out is stated by the training record. Whether it goes right is seen from the training record. Who answers for it is stated by the training plan record. It starts when a training plan is adopted or a certificate nears expiry. It reads the training record, people and obligation records. The human capital agent performs it. It writes the training record and employee certificate records."
export const e7_3_4_6: Element = {
  id: "7.3.4.6", level: 4, parent: E7_3_4,
  pcf_id: 20125,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: TrainingRecord, words: "testing and certifying what people can do" }, {
    start: proposed([{ record: TrainingPlan }, { record: TrainingRecord }], TEMPLATE_DRAFT),
    uses: proposed([{ record: TrainingRecord }, { record: People }], TEMPLATE_DRAFT),
    steps: proposed({ none: "the steps for testing and certifying people are not written down yet" }, TEMPLATE_DRAFT),
    rules: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    result: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    watched: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    owner: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TrainingRecord, type: "stored", place: "inside" },
    { record: EmployeeCertificate, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingRecord, place: "inside" },
    { record: People, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
