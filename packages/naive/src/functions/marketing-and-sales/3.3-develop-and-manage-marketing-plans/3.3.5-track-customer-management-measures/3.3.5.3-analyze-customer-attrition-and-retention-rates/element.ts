import { E3_3_5, E3_3_5_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerManagementMeasuresDecision, CustomerMeasures, CustomerMeasuresComputation, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10175, name: "Analyze customer attrition and retention rates"
// APQC PCF 8.0, element 10175, definition: "Calculating measures that capture the proportion of customers the organization is able to retain to those it is losing. Compute metrics such as the tendency to switch brands/providers and the proportion of return customers to comprehend the trends within the customer attrition and retention rates."
// Ours, printed from the slots below, name: "Analyze each metric of customer retention and loss"
// Ours, printed from the slots below, definition: "Analyze each metric of customer retention and loss, so that how customer retention and loss is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the customer management measures decision. What is measured is stated by the relationship record. It is worked out by customer measures, which activity 3.3.5.3 computes. The latest reading is customer measures, which activity 3.3.5.3 computes. Later readings are compared with nothing, because no record keeps the share of customers kept in an earlier period. The target, and the bands around it, are stated by the customer management measures decision. Who answers for it is stated by nothing, because no record names who answers for the customer figures. It starts when a period ends, an order changes state or a customer relationship changes state. It reads the relationship record. It is held to the customer management measures record. The marketing and sales agent performs it. It computes customer measures."
export const e3_3_5_3: Element = {
  id: "3.3.5.3", level: 4, parent: E3_3_5,
  pcf_id: 10175,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(MetricTemplate, { of: Relationship, words: "customer retention and loss" }, {
    question: proposed({ decision: CustomerManagementMeasuresDecision }, TEMPLATE_DRAFT),
    measured: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    calculation: proposed({ computed: CustomerMeasuresComputation, from: E3_3_5_3 }, TEMPLATE_DRAFT),
    latest: proposed({ computed: CustomerMeasuresComputation, from: E3_3_5_3 }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record keeps the share of customers kept in an earlier period" }, TEMPLATE_DRAFT),
    target: proposed({ decision: CustomerManagementMeasuresDecision }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for the customer figures" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerMeasures, type: "computed", place: "inside", by: CustomerMeasuresComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Relationship, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: CustomerManagementMeasuresDecision, source: E3_3_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
