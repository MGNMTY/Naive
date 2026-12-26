import { E3_2_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, PricingAnalysis, PricingStrategyDecision } from "../../../../shared/owed.ts";
import { BusinessModel } from "../../../../../records/types/business-model.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";

// APQC PCF 8.0, element 10124, name: "Establish guidelines for applying pricing and discounting of products/services"
// APQC PCF 8.0, element 10124, definition: "Creating a framework that allows for a uniform methodology while determining the price of individual offerings. Devise a blueprint for establishing the pricing of specific products/services. Create guidelines that factor in the cost of production/servicing, price sensitivity, product lifecycle, and the price of competing/substitute products."
// Ours, printed from the slots below, name: "Set the policy on prices and discounts"
// Ours, printed from the slots below, definition: "Set the policy on prices and discounts, so that every case of prices and discounts is decided the same way, without asking each time. The rules are stated by the pricing strategy decision and the price list record. Whom and what they bind is stated by the price list record and the quote record. The figures it fixes are stated by the price list record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the quote record. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the pricing decision has no date on which it is read again. It starts when the pricing analysis record is written. It reads the pricing analysis, business model and segment records. It is held to the decision rights record. The marketing and sales agent performs it. It records the pricing strategy decision."
export const e3_2_3_2: Element = {
  id: "3.2.3.2", level: 4, parent: E3_2_3,
  pcf_id: 10124,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: PriceList, words: "prices and discounts" }, {
    rules: proposed([{ decision: PricingStrategyDecision }, { record: PriceList }], TEMPLATE_DRAFT),
    binds: proposed([{ record: PriceList }, { record: Quote }], TEMPLATE_DRAFT),
    limits: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ record: Quote }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the pricing decision has no date on which it is read again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: PricingStrategyDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PricingAnalysis, place: "inside" },
    { record: BusinessModel, place: "inside" },
    { record: Segment, place: "inside" },
    { record: ValidationPricing, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
