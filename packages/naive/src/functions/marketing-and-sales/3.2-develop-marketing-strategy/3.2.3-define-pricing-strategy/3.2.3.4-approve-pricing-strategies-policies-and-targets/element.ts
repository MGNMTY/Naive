import { E3_2_3, E3_2_3_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, PricingAnalysis, PricingAnalysisComputation, PricingStrategyDecision } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 10125, name: "Approve pricing strategies/policies and targets"
// APQC PCF 8.0, element 10125, definition: "Confirming the strategy and specifications developed for pricing the organization's products/services. Approve pricing guidelines by vetting the soundness of the methodology and the guidelines' alignment with the value proposition."
// Ours, printed from the slots below, name: "Approve the decision about how the business prices"
// Ours, printed from the slots below, definition: "Approve the decision about how the business prices, so that the choice about how the business prices is made once, by the one who may make it, for reasons that can be read later. The question is stated by the pricing strategy decision. What could be chosen is stated by the pricing strategy decision. The options are judged by the goal record and the value proposition record. What is known about each option is stated by pricing analysis, which activity 3.2.3.1 computes. Who may decide is stated by the decision rights record. What follows from it is stated by the price list record. It starts when the pricing analysis record is written. It reads the pricing strategy and pricing analysis records. It is held to the decision rights record. The founder performs it. It records the pricing strategy decision."
export const e3_2_3_4: Element = {
  id: "3.2.3.4", level: 4, parent: E3_2_3,
  pcf_id: 10125,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("approve", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(DecisionTemplate, { of: PricingStrategyDecision, words: "how the business prices" }, {
    question: proposed({ decision: PricingStrategyDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: PricingStrategyDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Goal }, { record: ValueProposition }], TEMPLATE_DRAFT),
    evidence: proposed({ computed: PricingAnalysisComputation, from: E3_2_3_1 }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: PriceList }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: PricingStrategyDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DecisionRecord, place: "inside" },
    { record: PricingStrategyDecision, place: "inside" },
    { record: PricingAnalysis, place: "inside" },
    { record: PriceList, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: ValueProposition, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
