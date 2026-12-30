import { E3_3_5, E3_3_5_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerManagementMeasuresDecision, CustomerMeasures, CustomerMeasuresComputation, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10176, name: "Analyze customer metrics"
// APQC PCF 8.0, element 10176, definition: "Studying all measures of the customer's behavior and conduct toward the organization's offerings in order to glean insight and identify patterns into their decision making. Closely examine all categories of data sets over a customer base. Analyze data points related to customer loyalty, retention, value, conversion, level of satisfaction, attrition, etc. Flesh out measures for an all- encompassing analysis that provides a macro-level picture of the customer's behavior and mindset related to the organization's products/services."
// Ours, printed from the slots below, name: "Analyze each metric of customer behavior and satisfaction"
// Ours, printed from the slots below, definition: "Analyze each metric of customer behavior and satisfaction, so that how customer behavior and satisfaction is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the customer management measures decision. What is measured is stated by the customer account record, the support case record and the product market fit record. It is worked out by customer measures, which activity 3.3.5.4 computes. The latest reading is customer measures, which activity 3.3.5.4 computes. Later readings are compared with nothing, because no record keeps earlier readings of behavior and satisfaction. The target, and the bands around it, are stated by the customer management measures decision. Who answers for it is stated by nothing, because no record names who answers for the customer figures. It starts when a period ends, an order changes state or a customer relationship changes state. It reads the customer account, support case and product market fit records. It is held to the customer management measures record. The marketing and sales agent performs it. It computes customer measures."
export const e3_3_5_4: Element = {
  id: "3.3.5.4", level: 4, parent: E3_3_5,
  pcf_id: 10176,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.38), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(MetricTemplate, { of: CustomerAccount, words: "customer behavior and satisfaction" }, {
    question: proposed({ decision: CustomerManagementMeasuresDecision }, TEMPLATE_DRAFT),
    measured: proposed([{ record: CustomerAccount }, { record: SupportCase }, { record: ProductMarketFit }], TEMPLATE_DRAFT),
    calculation: proposed({ computed: CustomerMeasuresComputation, from: E3_3_5_4 }, TEMPLATE_DRAFT),
    latest: proposed({ computed: CustomerMeasuresComputation, from: E3_3_5_4 }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record keeps earlier readings of behavior and satisfaction" }, TEMPLATE_DRAFT),
    target: proposed({ decision: CustomerManagementMeasuresDecision }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for the customer figures" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerMeasures, type: "computed", place: "inside", by: CustomerMeasuresComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: CustomerManagementMeasuresDecision, source: E3_3_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("glean insight", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
