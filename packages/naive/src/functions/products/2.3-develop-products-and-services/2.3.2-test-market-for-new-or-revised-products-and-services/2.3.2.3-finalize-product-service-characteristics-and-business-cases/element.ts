import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_2 } from "../../../handles.ts";
import { ContinueChangeOrStopDecision, PreRegistrationBeforeResultsControl, ProductsAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MarketStudy } from "../../../../../records/types/market-study.record.ts";
import { PreRegistration } from "../../../../../records/types/pre-registration.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { ValidationFeedback } from "../../../../../records/types/validation-feedback.record.ts";
import { ValidationInterview } from "../../../../../records/types/validation-interview.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";

const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10095, name: "Finalize product/service characteristics and business cases"
// APQC PCF 8.0, element 10095, definition: "Finalizing the characteristics of new products/services by appropriately weighing feedback from prospective customers against a cost-benefit analysis in order to produce a profitable business proposition. Refine the attributes of the newly developed products/services, in light of the feedback and insights collected during Conduct customer tests and interviews [10094]. Revisit the high-level business case to justify the resources assigned to the product/service project against the anticipated benefits."
// Ours, printed from the slots below, name: "Make the decision about what a tested product will be and whether to go on with it"
// Ours, printed from the slots below, definition: "Make the decision about what a tested product will be and whether to go on with it, so that the choice about what a tested product will be and whether to go on with it is made once, by the one who may make it, for reasons that can be read later. The question is stated by the continue, change or stop decision. What could be chosen is stated by the continue, change or stop decision. The options are judged by the pre registration record and the goal record. What is known about each option is stated by the validation feedback record, the validation pricing record and the product market fit record. Who may decide is stated by the decision rights record. What follows from it is stated by the product capability record. It starts when a capability has a working prototype. It reads the product capability, validation interview, validation feedback, validation pricing, market study and product market fit records. It is held to the pre-registration rule and decision rights records. The products agent performs it. It writes the product capability record. It records the continue, change or stop decision."
export const e2_3_2_3: Element = {
  id: "2.3.2.3", level: 4, parent: E2_3_2,
  pcf_id: 10095,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.53), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ProductCapability, words: "what a tested product will be and whether to go on with it" }, {
    question: proposed({ decision: ContinueChangeOrStopDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: ContinueChangeOrStopDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: PreRegistration }, { record: Goal }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: ValidationFeedback }, { record: ValidationPricing }, { record: ProductMarketFit }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductCapability, type: "stored", place: "inside" },
    { record: ContinueChangeOrStopDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: MarketStudy, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PreRegistrationBeforeResultsControl, source: E2_3_2 },
    { ref: DecisionRights, source: E2_3_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to justify the resources assigned to the product / service project against the anticipated benefits", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};
