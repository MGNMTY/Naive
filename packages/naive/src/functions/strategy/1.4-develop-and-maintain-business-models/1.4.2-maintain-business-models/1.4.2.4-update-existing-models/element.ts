import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BusinessModelGovernanceDecision, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_4_2 } from "../../../handles.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { BusinessModel } from "../../../../../records/types/business-model.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ValidationFeedback } from "../../../../../records/types/validation-feedback.record.ts";

// APQC PCF 8.0, element 20954, name: "Update existing models"
// APQC PCF 8.0, element 20954, definition: "Modifying the business models that are presently in use in response to incoming feedback or changing markets to achieve the enterprise business goals."
// Ours, printed from the slots below, name: "Make each change to the business model"
// Ours, printed from the slots below, definition: "Make each change to the business model, so that the business model is altered on purpose, and what depended on the old way still works. What is altered is stated by the business model record. Why it is made is stated by the validation feedback record and the money summary record. Whom and what it touches is stated by the product record and the budget record. What could go wrong is stated by nothing, because no record says what a change to the business model could break. How it is undone is stated by nothing, because no record says how a change to the business model is undone. It is approved only by the business model governance decision. That it took hold is shown by the money summary record. It starts when feedback arrives or the business model review set by its maintenance parameters falls due. It reads the business model, validation feedback and money summary records. It is held to the business model governance record. The strategy agent performs it. It writes the business model record."
export const e1_4_2_4: Element = {
  id: "1.4.2.4", level: 4, parent: E1_4_2,
  pcf_id: 20954,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: BusinessModel, words: "the business model" }, {
    from_to: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    reason: proposed([{ record: ValidationFeedback }, { record: MoneySummary }], TEMPLATE_DRAFT),
    touches: proposed([{ record: Product }, { record: Budget }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what a change to the business model could break" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a change to the business model is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ decision: BusinessModelGovernanceDecision }, TEMPLATE_DRAFT),
    done: proposed({ record: MoneySummary }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BusinessModel, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: BusinessModelGovernanceDecision, source: E1_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("achieve the enterprise business goals", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
