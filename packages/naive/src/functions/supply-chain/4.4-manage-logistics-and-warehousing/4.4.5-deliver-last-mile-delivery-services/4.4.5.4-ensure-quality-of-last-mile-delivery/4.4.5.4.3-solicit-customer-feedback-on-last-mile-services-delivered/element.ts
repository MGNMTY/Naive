import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { Founder, LastMileQuality, LastMileQualityComputation } from "../../../../../shared/owed.ts";
import { E4_4_5_4, E4_4_5_4_3 } from "../../../../handles.ts";
import { Shipment } from "../../../../../../records/types/shipment.record.ts";
import { SurveyResponse } from "../../../../../../records/types/survey-response.record.ts";

// APQC PCF 8.0, element 21632, name: "Solicit customer feedback on last mile services delivered"
// APQC PCF 8.0, element 21632, definition: "Obtaining and procuring customer reviews or feedback on the services delivered. Design a customer feedback form, or communicate with the customer through the phone or online."
// Ours, printed from the slots below, name: "Ask for the feedback on door deliveries just made"
// Ours, printed from the slots below, definition: "Ask for the feedback on door deliveries just made, so that what people think of door deliveries just made changes what the business does next. Who gave it is stated by the survey response record. What it is about is stated by the shipment record. What they said is stated by the survey response record. What it adds up to is stated by last mile quality, which task 4.4.5.4.3 computes. What was done with it is stated by nothing, because no record says what was done with an answer about a delivery. It starts when the shipment record is written. It reads the shipment record. It is held to the function switch record. The founder performs it. It computes last mile quality."
export const e4_4_5_4_3: Element = {
  id: "4.4.5.4.3", level: 5, parent: E4_4_5_4,
  pcf_id: 21632,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: Shipment, words: "door deliveries just made" }, {
    from: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    about: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    says: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    means: proposed({ computed: LastMileQualityComputation, from: E4_4_5_4_3 }, TEMPLATE_DRAFT),
    answer: proposed({ none: "no record says what was done with an answer about a delivery" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LastMileQuality, type: "computed", place: "inside", by: LastMileQualityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Shipment, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
