import { E6_5_4, E6_5_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerServiceAgent, WarrantyChangeDecision, WarrantyPerformanceComputation } from "../../../../shared/owed.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SurveyResponse } from "../../../../../records/types/survey-response.record.ts";
import { Survey } from "../../../../../records/types/survey.record.ts";

// APQC PCF 8.0, element 20118, name: "Measure customer satisfaction with warranty handling and resolution"
// APQC PCF 8.0, element 20118, definition: "Evaluating how satisfied customers are with how product warranties are managed and resolved."
// Ours, printed from the slots below, name: "Ask for the feedback on the handling of a customer's warranty claim"
// Ours, printed from the slots below, definition: "Ask for the feedback on the handling of a customer's warranty claim, so that what people think of the handling of a customer's warranty claim changes what the business does next. Who gave it is stated by the survey response record. What it is about is stated by the survey record. What they said is stated by the survey response record. What it adds up to is stated by warranty performance, which activity 6.5.4.2 computes. What was done with it is stated by the warranty change decision. It starts when a period ends or a warranty claim fails a fraud rule. It reads the support case record. It is held to the decision rights record. The customer service agent performs it. It writes the survey and survey response records."
export const e6_5_4_1: Element = {
  id: "6.5.4.1", level: 4, parent: E6_5_4,
  pcf_id: 20118,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: SupportCase, words: "the handling of a customer's warranty claim" }, {
    from: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    about: proposed({ record: Survey }, TEMPLATE_DRAFT),
    says: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    means: proposed({ computed: WarrantyPerformanceComputation, from: E6_5_4_2 }, TEMPLATE_DRAFT),
    answer: proposed({ decision: WarrantyChangeDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SupportCase, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
