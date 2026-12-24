import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { StrategyAgent } from "../../../../shared/owed.ts";
import { E1_4_2 } from "../../../handles.ts";
import { BusinessModel } from "../../../../../records/types/business-model.record.ts";
import { ValidationFeedback } from "../../../../../records/types/validation-feedback.record.ts";

// APQC PCF 8.0, element 20953, name: "Prioritize and manage incoming feedback"
// APQC PCF 8.0, element 20953, definition: "Evaluating the feedback regarding products, services, processes or resources. Determine which judgments are critical and mandate changes to the current business model to better deliver the desired value"
// Ours, printed from the slots below, name: "Rank and answer the feedback on the business model"
// Ours, printed from the slots below, definition: "Rank and answer the feedback on the business model, so that what people think of the business model changes what the business does next. Who gave it is stated by the validation feedback record. What it is about is stated by the validation feedback record. What they said is stated by the validation feedback record. What it adds up to is stated by the business model record. What was done with it is stated by the business model record. It starts when feedback arrives or the business model review set by its maintenance parameters falls due. It reads the business model and validation feedback records. It is held to the business model governance record. The strategy agent performs it. It writes the business model record."
export const e1_4_2_3: Element = {
  id: "1.4.2.3", level: 4, parent: E1_4_2,
  pcf_id: 20953,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("rank and answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: ValidationFeedback, words: "the business model" }, {
    from: proposed({ record: ValidationFeedback }, TEMPLATE_DRAFT),
    about: proposed({ record: ValidationFeedback }, TEMPLATE_DRAFT),
    says: proposed({ record: ValidationFeedback }, TEMPLATE_DRAFT),
    means: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    answer: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BusinessModel, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
