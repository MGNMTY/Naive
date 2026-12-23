import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { LastMileQuality, LastMileQualityComputation, SupplyChainAgent } from "../../../../../shared/owed.ts";
import { E4_4_5_4, E4_4_5_4_4 } from "../../../../handles.ts";
import { Shipment } from "../../../../../../records/types/shipment.record.ts";
import { SupportCase } from "../../../../../../records/types/support-case.record.ts";
import { SurveyResponse } from "../../../../../../records/types/survey-response.record.ts";

// APQC PCF 8.0, element 21633, name: "Process customer feedback on last mile services delivered"
// APQC PCF 8.0, element 21633, definition: "Assessing and incorporating customer reviews/feedback into the service plan to ensure high quality of service."
// Ours, printed from the slots below, name: "Sum up and use the feedback on past door deliveries"
// Ours, printed from the slots below, definition: "Sum up and use the feedback on past door deliveries, so that what people think of past door deliveries changes what the business does next. Who gave it is stated by the support case record and the survey response record. What it is about is stated by the shipment record. What they said is stated by the support case record and the survey response record. What it adds up to is stated by last mile quality, which task 4.4.5.4.4 computes. What was done with it is stated by the support case record. It starts when the shipment record is written. It reads the support case record. It is held to the function switch record. The supply chain agent performs it. It computes last mile quality."
export const e4_4_5_4_4: Element = {
  id: "4.4.5.4.4", level: 5, parent: E4_4_5_4,
  pcf_id: 21633,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("sum up and use", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: Shipment, words: "past door deliveries" }, {
    from: proposed([{ record: SupportCase }, { record: SurveyResponse }], TEMPLATE_DRAFT),
    about: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    says: proposed([{ record: SupportCase }, { record: SurveyResponse }], TEMPLATE_DRAFT),
    means: proposed({ computed: LastMileQualityComputation, from: E4_4_5_4_4 }, TEMPLATE_DRAFT),
    answer: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LastMileQuality, type: "computed", place: "inside", by: LastMileQualityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SupportCase, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
