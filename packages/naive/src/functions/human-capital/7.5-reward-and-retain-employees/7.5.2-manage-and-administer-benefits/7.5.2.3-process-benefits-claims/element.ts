import { E7_5_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../../../metamodel/sources.ts";
import { BenefitEnrollment, HumanCapitalAgent } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";

// APQC PCF 8.0, element 10506, name: "Process benefits claims"
// APQC PCF 8.0, element 10506, definition: "Processing any formal requests or demands made by the employees claiming that they have earned some benefits. Includes escalation to management."
// Ours, printed from the slots below, name: "Process each request for a benefit an employee has earned"
// Ours, printed from the slots below, definition: "Process each request for a benefit an employee has earned, so that whoever asks for a benefit an employee has earned gets a fair answer in time. Who asks is stated by the benefit enrollment record. What is asked is stated by nothing, because the claim itself stays with the benefits provider. What entitles them to it is stated by the benefit enrollment record. Who may answer it is stated by the connection record. By when it is answered is stated by nothing, because the date for an answer stays with the benefits provider. The answer, and why, is stated by nothing, because the answer stays with the benefits provider. It starts when the benefit enrollment record is written. It reads the benefit enrollment and connection records. It is held to the decision rights record. The human capital agent performs it."
export const e7_5_2_3: Element = {
  id: "7.5.2.3", level: 4, parent: E7_5_2,
  pcf_id: 10506,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("process", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: BenefitEnrollment, words: "a benefit an employee has earned" }, {
    asker: proposed({ record: BenefitEnrollment }, TEMPLATE_DRAFT),
    asked: proposed({ none: "the claim itself stays with the benefits provider" }, TEMPLATE_DRAFT),
    entitled: proposed({ record: BenefitEnrollment }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: Connection }, TEMPLATE_DRAFT),
    due: proposed({ none: "the date for an answer stays with the benefits provider" }, TEMPLATE_DRAFT),
    answer: proposed({ none: "the answer stays with the benefits provider" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("claims stay with the provider, so the design makes nothing here"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: BenefitEnrollment, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
