import { E6_3_4_4, E6_3_4_4_4 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CustomerServiceAgent, ServiceQuality, ServiceQualityComputation } from "../../../../../shared/owed.ts";
import { SupportCase } from "../../../../../../records/types/support-case.record.ts";
import { SurveyResponse } from "../../../../../../records/types/survey-response.record.ts";
import { Survey } from "../../../../../../records/types/survey.record.ts";

// APQC PCF 8.0, element 10337, name: "Process customer feedback on services delivered"
// APQC PCF 8.0, element 10337, definition: "Assessing and incorporating customer reviews/feedback into the service plan to ensure high quality of service."
// Ours, printed from the slots below, name: "Analyze the feedback on all the service done over a period"
// Ours, printed from the slots below, definition: "Analyze the feedback on all the service done over a period, so that what people think of all the service done over a period changes what the business does next. Who gave it is stated by the survey response record. What it is about is stated by the survey record. What they said is stated by the survey response record. What it adds up to is stated by service quality, which task 6.3.4.4.4 computes. What was done with it is stated by nothing, because no record says what was done with an opinion on finished service. It starts when the survey response record is written. It reads the survey response and support case records. It is held to the support policy and decision rights records. The customer service agent performs it. It computes service quality."
export const e6_3_4_4_4: Element = {
  id: "6.3.4.4.4", level: 5, parent: E6_3_4_4,
  pcf_id: 10337,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("analyze", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: SupportCase, words: "all the service done over a period" }, {
    from: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    about: proposed({ record: Survey }, TEMPLATE_DRAFT),
    says: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    means: proposed({ computed: ServiceQualityComputation, from: E6_3_4_4_4 }, TEMPLATE_DRAFT),
    answer: proposed({ none: "no record says what was done with an opinion on finished service" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceQuality, type: "computed", place: "inside", by: ServiceQualityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SurveyResponse, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
