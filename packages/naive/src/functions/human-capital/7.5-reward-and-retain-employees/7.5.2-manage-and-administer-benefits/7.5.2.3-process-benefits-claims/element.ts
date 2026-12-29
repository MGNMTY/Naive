import { E7_5_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { BenefitClaim } from "../../../../../records/types/benefit-claim.record.ts";
import { BenefitEnrollment } from "../../../../../records/types/benefit-enrollment.record.ts";

// APQC PCF 8.0, element 10506, name: "Process benefits claims"
// APQC PCF 8.0, element 10506, definition: "Processing any formal requests or demands made by the employees claiming that they have earned some benefits. Includes escalation to management."
// Ours, printed from the slots below, name: "Process each request for a benefit an employee has earned"
// Ours, printed from the slots below, definition: "Process each request for a benefit an employee has earned, so that whoever asks for a benefit an employee has earned gets a fair answer in time. Who asks is stated by the benefit enrollment record. What is asked is stated by the benefit claim record. What entitles them to it is stated by the benefit enrollment record. Who may answer it is stated by the connection record. By when it is answered is stated by the benefit claim record. The answer, and why, is stated by the benefit claim record. It starts when the benefit enrollment record is written. It reads the benefit enrollment and connection records. It is held to the decision rights record. The human capital agent performs it. It writes the benefit claim record."
export const e7_5_2_3: Element = {
  id: "7.5.2.3", level: 4, parent: E7_5_2,
  pcf_id: 10506,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("process", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: BenefitEnrollment, words: "a benefit an employee has earned" }, {
    asker: proposed({ record: BenefitEnrollment }, TEMPLATE_DRAFT),
    asked: proposed({ record: BenefitClaim }, TEMPLATE_DRAFT),
    entitled: proposed({ record: BenefitEnrollment }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: Connection }, TEMPLATE_DRAFT),
    due: proposed({ record: BenefitClaim }, TEMPLATE_DRAFT),
    answer: proposed({ record: BenefitClaim }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: BenefitClaim, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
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
