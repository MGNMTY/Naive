import { E3_3_5, E3_3_5_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerManagementMeasuresDecision, CustomerMeasures, CustomerMeasuresComputation, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10173, name: "Determine customer lifetime value"
// APQC PCF 8.0, element 10173, definition: "Estimating customer loyalty and the average contribution made by them to revenues, over their lifespan. Use metrics to quantify the commitment of customers to the offerings of the organization, such as measures of tendency to switch brands/providers, number/proportion of return customers, and the number of customers using multiple substitutable offerings."
// Ours, printed from the slots below, name: "Work out each metric of a customer's worth over all the years they buy"
// Ours, printed from the slots below, definition: "Work out each metric of a customer's worth over all the years they buy, so that how a customer's worth over all the years they buy is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the customer management measures decision. What is measured is stated by the sales order record and the relationship record. It is worked out by customer measures, which activity 3.3.5.1 computes. The latest reading is customer measures, which activity 3.3.5.1 computes. Later readings are compared with nothing, because no record keeps what a customer was thought to be worth before. The target, and the bands around it, are stated by the customer management measures decision. Who answers for it is stated by nothing, because no record names who answers for the customer figures. It starts when a period ends, an order changes state or a customer relationship changes state. It reads the sales order, relationship and money summary records. It is held to the customer management measures record. The marketing and sales agent performs it. It computes customer measures."
export const e3_3_5_1: Element = {
  id: "3.3.5.1", level: 4, parent: E3_3_5,
  pcf_id: 10173,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.53), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: CustomerAccount, words: "a customer's worth over all the years they buy" }, {
    question: proposed({ decision: CustomerManagementMeasuresDecision }, TEMPLATE_DRAFT),
    measured: proposed([{ record: SalesOrder }, { record: Relationship }], TEMPLATE_DRAFT),
    calculation: proposed({ computed: CustomerMeasuresComputation, from: E3_3_5_1 }, TEMPLATE_DRAFT),
    latest: proposed({ computed: CustomerMeasuresComputation, from: E3_3_5_1 }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record keeps what a customer was thought to be worth before" }, TEMPLATE_DRAFT),
    target: proposed({ decision: CustomerManagementMeasuresDecision }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for the customer figures" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerMeasures, type: "computed", place: "inside", by: CustomerMeasuresComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: CustomerManagementMeasuresDecision, source: E3_3_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
