import { E3_2_7, E3_2_7_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerMeasures, LoyaltyPerformance, LoyaltyPerformanceComputation, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { LoyaltyProgram } from "../../../../../records/types/loyalty-program.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { SurveyResponse } from "../../../../../records/types/survey-response.record.ts";

// APQC PCF 8.0, element 16633, name: "Monitor customer loyalty program benefits to the enterprise and the customer"
// APQC PCF 8.0, element 16633, definition: "Surveying and tracking the benefits of customer loyalty programs both for the company and for customers. Compare with comparable loyalty programs instituted in competitor companies. Propose changes as needed to keep up with market trends."
// Ours, printed from the slots below, name: "Track the performance of the loyalty program"
// Ours, printed from the slots below, definition: "Track the performance of the loyalty program, so that where the loyalty program falls short is seen while there is still time to act. What was expected is stated by the loyalty program record. What happened is stated by the customer account record and the sales order record. How far apart the two are is loyalty performance, which activity 3.2.7.4 computes. Why they differ is stated by nothing, because no record says why members use the program more or less than planned. What is done about it is stated by the loyalty program record. It starts when the loyalty program record is written or the customer account record is written. It reads the loyalty program, customer account, sales order, customer measures, money summary and survey response records. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It writes the decision record and ranking records. It computes loyalty performance."
export const e3_2_7_4: Element = {
  id: "3.2.7.4", level: 4, parent: E3_2_7,
  pcf_id: 16633,
  verb: { generic: proposed("preserve", TEMPLATE_DRAFT), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: LoyaltyProgram, words: "the loyalty program" }, {
    expected: proposed({ record: LoyaltyProgram }, TEMPLATE_DRAFT),
    happened: proposed([{ record: CustomerAccount }, { record: SalesOrder }], TEMPLATE_DRAFT),
    gap: proposed({ computed: LoyaltyPerformanceComputation, from: E3_2_7_4 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why members use the program more or less than planned" }, TEMPLATE_DRAFT),
    answer: proposed({ record: LoyaltyProgram }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: LoyaltyPerformance, type: "computed", place: "inside", by: LoyaltyPerformanceComputation },
    { record: Ranking, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored", "computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LoyaltyProgram, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: CustomerMeasures, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: SurveyResponse, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to keep up with market trends", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
