import { E6_3_4_4, E6_3_4_4_4 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CustomerServiceAgent, ServiceQualityComputation } from "../../../../../shared/owed.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { SupportCase } from "../../../../../../records/types/support-case.record.ts";
import { SurveyResponse } from "../../../../../../records/types/survey-response.record.ts";
import { Survey } from "../../../../../../records/types/survey.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10336, name: "Solicit customer feedback on services delivered"
// APQC PCF 8.0, element 10336, definition: "Obtaining and procuring customer reviews or feedback on the services delivered. Design a customer feedback form, or communicate with the customer through the phone or online."
// Ours, printed from the slots below, name: "Ask for the feedback on service just done on a product"
// Ours, printed from the slots below, definition: "Ask for the feedback on service just done on a product, so that what people think of service just done on a product changes what the business does next. Who gave it is stated by the survey response record. What it is about is stated by the survey record. What they said is stated by the survey response record. What it adds up to is stated by service quality, which task 6.3.4.4.4 computes. What was done with it is stated by nothing, because no record says what was done with an opinion on finished service. It starts when the support case record is written. It reads the support case and relationship records. It is held to the support policy and decision rights records. The customer service agent performs it. It writes the survey and survey response records."
export const e6_3_4_4_3: Element = {
  id: "6.3.4.4.3", level: 5, parent: E6_3_4_4,
  pcf_id: 10336,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: SupportCase, words: "service just done on a product" }, {
    from: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    about: proposed({ record: Survey }, TEMPLATE_DRAFT),
    says: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    means: proposed({ computed: ServiceQualityComputation, from: E6_3_4_4_4 }, TEMPLATE_DRAFT),
    answer: proposed({ none: "no record says what was done with an opinion on finished service" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
