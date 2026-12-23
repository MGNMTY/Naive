import { E7_3_4_6 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { RelationshipTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { Founder } from "../../../../../shared/owed.ts";
import { Obligation } from "../../../../../../records/types/obligation.record.ts";
import { Party } from "../../../../../../records/types/party.record.ts";
import { TrainingRecord } from "../../../../../../records/types/training-record.record.ts";

// APQC PCF 8.0, element 20126, name: "Liaise with external certification authorities"
// APQC PCF 8.0, element 20126, definition: "Coordinating with third party certification authorities to provide training and certifications for necessary skills."
// Ours, printed from the slots below, name: "Keep up the relationship with the bodies that certify people's skills"
// Ours, printed from the slots below, definition: "Keep up the relationship with the bodies that certify people's skills, so that the bodies that certify people's skills and the business both keep getting what they stay for. The other side is stated by the party record. What the business gets from it is stated by the training record. What the business owes them is stated by nothing, because no record says what the business owes a certifying body. Who speaks to them, and how often, is stated by nothing, because no record says who speaks to a certifying body. What has passed between them is stated by the training record. How it stands now is seen from nothing, because no record says how things stand with a certifying body. It starts when a training plan is adopted or a certificate nears expiry. It reads the obligation record. The founder performs it. It writes the training record record."
export const e7_3_4_6_1: Element = {
  id: "7.3.4.6.1", level: 5, parent: E7_3_4_6,
  pcf_id: 20126,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Party, words: "the bodies that certify people's skills" }, {
    party: proposed({ record: Party }, TEMPLATE_DRAFT),
    gives: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    owed: proposed({ none: "no record says what the business owes a certifying body" }, TEMPLATE_DRAFT),
    contact: proposed({ none: "no record says who speaks to a certifying body" }, TEMPLATE_DRAFT),
    history: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    health: proposed({ none: "no record says how things stand with a certifying body" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Obligation, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to provide training and certifications for necessary skills", DEFINITION_CUE, 0.91, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
