import { E3_3_6, E3_3_6_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerInsight, CustomerInsightComputation, FixOrFeatureRequest, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { ValidationFeedback } from "../../../../../records/types/validation-feedback.record.ts";

// APQC PCF 8.0, element 16617, name: "Monitor effectiveness of personalized offers and adjust offers accordingly"
// APQC PCF 8.0, element 16617, definition: "Analyzing how well the targeted offers perform to see whether they result in an increased conversion rate. Reanalyze the purchase patterns or modify those business rules that are produce effective recommendations."
// Ours, printed from the slots below, name: "Watch the performance of each offer fitted to one customer"
// Ours, printed from the slots below, definition: "Watch the performance of each offer fitted to one customer, so that where each offer fitted to one customer falls short is seen while there is still time to act. What was expected is stated by nothing, because no record says how many customers a fitted offer was meant to win. What happened is stated by the sales order record and the interaction record. How far apart the two are is customer insight, which activity 3.3.6.5 computes. Why they differ is stated by the support case record and the validation feedback record. What is done about it is stated by the price list record and a request to fix or feature that activity 3.3.6.5 raises. It starts when the price list record is written or the interaction record is written. It reads the price list, sales order, interaction, support case and validation feedback records. It is held to the publication policy and consent records. The marketing and sales agent performs it. It writes the decision record and request records. It raises a request to fix or feature. It computes customer insight."
export const e3_3_6_5: Element = {
  id: "3.3.6.5", level: 4, parent: E3_3_6,
  pcf_id: 16617,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: PriceList, words: "each offer fitted to one customer" }, {
    expected: proposed({ none: "no record says how many customers a fitted offer was meant to win" }, TEMPLATE_DRAFT),
    happened: proposed([{ record: SalesOrder }, { record: Interaction }], TEMPLATE_DRAFT),
    gap: proposed({ computed: CustomerInsightComputation, from: E3_3_6_5 }, TEMPLATE_DRAFT),
    causes: proposed([{ record: SupportCase }, { record: ValidationFeedback }], TEMPLATE_DRAFT),
    answer: proposed([{ record: PriceList }, { request: FixOrFeatureRequest, raised_by: E3_3_6_5 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CustomerInsight, type: "computed", place: "inside", by: CustomerInsightComputation },
    { record: FixOrFeatureRequest, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PriceList, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Interaction, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to see whether they result in an increased conversion rate", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
