import { E3_1_1_1 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ForecastTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ConsentLimitsControl, MarketingAndSalesAgent, StakeholderProfile } from "../../../../../shared/owed.ts";
import { MarketStudy } from "../../../../../../records/types/market-study.record.ts";
import { SalesOrder } from "../../../../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 21424, name: "Predict customer purchasing behavior"
// APQC PCF 8.0, element 21424, definition: "Using customer segmentation tools to examine past customer behavior to predict future purchasing patterns."
// Ours, printed from the slots below, name: "Make the forecast of customer purchases"
// Ours, printed from the slots below, definition: "Make the forecast of customer purchases, so that the business prepares for the customer purchases it is likely to see, and learns how far off it was. What is expected is stated by the market study record. The period it is for is stated by the market study record. It is worked out from the sales order record and the stakeholder profile record. What it takes for granted is stated by the market study record. The certainty is stated by the market study record. How far off it turned out is seen from nothing, because no record compares the purchases predicted with the orders that came. It starts when the customer stakeholder profile is approved or a study's review date falls due. It reads the market study, stakeholder profile and sales order records. It is held to the consent rule record. The marketing and sales agent performs it. It writes the market study record."
export const e3_1_1_1_2: Element = {
  id: "3.1.1.1.2", level: 5, parent: E3_1_1_1,
  pcf_id: 21424,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.51), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ForecastTemplate, { of: SalesOrder, words: "customer purchases" }, {
    figure: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    horizon: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    basis: proposed([{ record: SalesOrder }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    assumes: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    sure: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    error: proposed({ none: "no record compares the purchases predicted with the orders that came" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketStudy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MarketStudy, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ConsentLimitsControl, source: E3_1_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
