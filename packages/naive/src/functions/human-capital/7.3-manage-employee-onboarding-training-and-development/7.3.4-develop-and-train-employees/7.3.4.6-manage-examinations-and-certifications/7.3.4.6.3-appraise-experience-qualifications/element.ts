import { E7_3_4_6 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../../records/types/people.record.ts";
import { TrainingRecord } from "../../../../../../records/types/training-record.record.ts";

// APQC PCF 8.0, element 20128, name: "Appraise experience qualifications"
// APQC PCF 8.0, element 20128, definition: "Ascertaining the experience level needed to qualify for a specific job or certification within the organization. Some certificates require practical experience as well as training programs."
// Ours, printed from the slots below, name: "Make the assessment of a person's experience for a job or a certificate"
// Ours, printed from the slots below, definition: "Make the assessment of a person's experience for a job or a certificate, so that whether a person's experience for a job or a certificate is good enough is known from evidence, and something is done about it. What is looked at is stated by the people record. It is held against nothing, because the experience a job or a certificate asks for is not written down yet. The evidence is stated by the training record. What was found is stated by the training record. Who judges is stated by the decision rights record. What is done about it is stated by the training record. It starts when a training plan is adopted or a certificate nears expiry. It reads the training record and people records. The human capital agent performs it. It writes the training record record."
export const e7_3_4_6_3: Element = {
  id: "7.3.4.6.3", level: 5, parent: E7_3_4_6,
  pcf_id: 20128,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: TrainingRecord, words: "a person's experience for a job or a certificate" }, {
    of: proposed({ record: People }, TEMPLATE_DRAFT),
    against: proposed({ none: "the experience a job or a certificate asks for is not written down yet" }, TEMPLATE_DRAFT),
    evidence: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    found: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingRecord, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
