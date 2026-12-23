import { E3_4_1, E3_4_1_3, E3_4_1_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, SalesForecast, SalesForecastComputation } from "../../../../shared/owed.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 10137, name: "Analyze historical and planned promotions and events"
// APQC PCF 8.0, element 10137, definition: "Reviewing promotional activities' effect on the sales orders. Analyze all promotional events and campaigns that the organization has already employed or is planning to deploy."
// Ours, printed from the slots below, name: "Make the assessment of what a promotion adds to sales"
// Ours, printed from the slots below, definition: "Make the assessment of what a promotion adds to sales, so that whether what a promotion adds to sales is good enough is known from evidence, and something is done about it. What is looked at is stated by the campaign record. It is held against the sales order record. The evidence is stated by the campaign record and the sales order record. What was found is stated by sales forecast, which activity 3.4.1.4 computes. Who judges is stated by nothing, because code works the effect out and no person is named to judge it. What is done about it is stated by sales forecast, which activity 3.4.1.3 computes. It starts when a period starts or the pipeline changes past a line. It reads the campaign and sales order records. It is held to the rule that a forecast counts only opportunities whose buyer, criteria and pain are known. The marketing and sales agent performs it. It computes sales forecast."
export const e3_4_1_4: Element = {
  id: "3.4.1.4", level: 4, parent: E3_4_1,
  pcf_id: 10137,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Campaign, words: "what a promotion adds to sales" }, {
    of: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    against: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Campaign }, { record: SalesOrder }], TEMPLATE_DRAFT),
    found: proposed({ computed: SalesForecastComputation, from: E3_4_1_4 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works the effect out and no person is named to judge it" }, TEMPLATE_DRAFT),
    next: proposed({ computed: SalesForecastComputation, from: E3_4_1_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SalesForecast, type: "computed", place: "inside", by: SalesForecastComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Campaign, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
