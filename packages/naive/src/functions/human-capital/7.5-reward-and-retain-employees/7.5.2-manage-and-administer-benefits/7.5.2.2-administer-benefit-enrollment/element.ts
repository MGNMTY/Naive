import { E7_5_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { BenefitEnrollment } from "../../../../../records/types/benefit-enrollment.record.ts";
import { CompensationPlan } from "../../../../../records/types/compensation-plan.record.ts";

// APQC PCF 8.0, element 10505, name: "Administer benefit enrollment"
// APQC PCF 8.0, element 10505, definition: "Handling the employee enrollment for obtaining benefits. Manage employee enrollment and eligibility, including work and life status/event changes. Encourage employees to enroll for benefits."
// Ours, printed from the slots below, name: "Handle each request for a place in a benefit"
// Ours, printed from the slots below, definition: "Handle each request for a place in a benefit, so that whoever asks for a place in a benefit gets a fair answer in time. Who asks is stated by the benefit enrollment record. What is asked is stated by the benefit enrollment record. What entitles them to it is stated by the compensation plan record and the people record. Who may answer it is stated by the connection record. By when it is answered is stated by nothing, because no record says by when an employee is enrolled. The answer, and why, is stated by the benefit enrollment record. It starts when a person joins, a person has a life event or the benefits enrollment window opens. It reads the compensation plan, people and connection records. It is held to the decision rights record. The human capital agent performs it. It writes the benefit enrollment record."
export const e7_5_2_2: Element = {
  id: "7.5.2.2", level: 4, parent: E7_5_2,
  pcf_id: 10505,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("handle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: BenefitEnrollment, words: "a place in a benefit" }, {
    asker: proposed({ record: BenefitEnrollment }, TEMPLATE_DRAFT),
    asked: proposed({ record: BenefitEnrollment }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: CompensationPlan }, { record: People }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: Connection }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record says by when an employee is enrolled" }, TEMPLATE_DRAFT),
    answer: proposed({ record: BenefitEnrollment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: BenefitEnrollment, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to enroll for benefits", DEFINITION_CUE, 0.71, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
