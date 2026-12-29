import { E13_7_3, E13_8_10, E13_8_3, E13_8_6 } from "../../../capabilities/handles.ts";
import { E6_1_5 } from "../../../customer-service/handles.ts";
import { E3, E3_2_3, E3_2_6, E3_2_7, E3_3, E3_3_5_1, E3_3_5_2, E3_3_5_3, E3_3_5_4, E3_3_8 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { MetricTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_1_1 } from "../../../products/handles.ts";
import { E5_1_2 } from "../../../service-delivery/handles.ts";
import { CustomerManagementMeasuresDecision, CustomerMeasures, CustomerMeasuresComputation, MarketingAndSalesAgent, PeriodEnded } from "../../../shared/owed.ts";
import { E1_2_3, E1_2_7, E1_2_8, E1_3_1 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { CustomerAccount } from "../../../../records/types/customer-account.record.ts";
import { MarketingPlan } from "../../../../records/types/marketing-plan.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");
const OrderStateChanged = owed("order-state-changed", "trigger", "an event with no module yet", "an order changes state");
const CustomerRelationshipStateChanged = owed("customer-relationship-state-changed", "trigger", "an event with no module yet", "a customer relationship changes state");

// APQC PCF 8.0, element 10153, name: "Track customer management measures"
// APQC PCF 8.0, element 10153, definition: "Collating all customer-centered metrics. The objective is to create a big-picture view of the customers' mindset and their behavior pertaining to the organization's offerings."
// Ours, printed from the slots below, name: "Track each metric of the customer base"
// Ours, printed from the slots below, definition: "Track each metric of the customer base, so that how the customer base is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the customer management measures decision. What is measured is stated by the sales order record, the relationship record and the support case record. It is worked out by customer measures, which activity 3.3.5.4 computes. The latest reading is customer measures, which activity 3.3.5.1 computes, customer measures, which activity 3.3.5.2 computes, customer measures, which activity 3.3.5.3 computes and customer measures, which activity 3.3.5.4 computes. Later readings are compared with nothing, because no record keeps the customer figures of an earlier period. The target, and the bands around it, are stated by the customer management measures decision. Who answers for it is stated by nothing, because no record names who answers for the customer figures. It starts when a period ends, an order changes state or a customer relationship changes state. It reads the sales order, relationship, customer account, support case, product market fit and money summary records. It is held to the customer management measures record. The marketing and sales agent performs it. It writes the marketing plan and customer account records. It computes customer measures."
export const e3_3_5: Element = {
  id: "3.3.5", level: 3, parent: E3_3,
  pcf_id: 10153,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("track", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(MetricTemplate, { of: CustomerAccount, words: "the customer base" }, {
    question: proposed({ decision: CustomerManagementMeasuresDecision }, TEMPLATE_DRAFT),
    measured: proposed([{ record: SalesOrder }, { record: Relationship }, { record: SupportCase }], TEMPLATE_DRAFT),
    calculation: proposed({ computed: CustomerMeasuresComputation, from: E3_3_5_4 }, TEMPLATE_DRAFT),
    latest: proposed([{ computed: CustomerMeasuresComputation, from: E3_3_5_1 }, { computed: CustomerMeasuresComputation, from: E3_3_5_2 }, { computed: CustomerMeasuresComputation, from: E3_3_5_3 }, { computed: CustomerMeasuresComputation, from: E3_3_5_4 }], TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record keeps the customer figures of an earlier period" }, TEMPLATE_DRAFT),
    target: proposed({ decision: CustomerManagementMeasuresDecision }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for the customer figures" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CustomerMeasures, type: "computed", place: "inside", by: CustomerMeasuresComputation },
    { record: MarketingPlan, type: "stored", place: "inside" },
    { record: CustomerAccount, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: CustomerManagementMeasuresDecision, source: E3 }], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "event", ref: OrderStateChanged },
    { kind: "event", ref: CustomerRelationshipStateChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to create a big - picture view of the customers ' mindset and their behavior pertaining to the organization 's offerings", DEFINITION_CUE, 0.99),
  arrows: proposed([{"to":E1_2_8,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E3_2_3,"kind":"input"},{"to":E3_2_6,"kind":"input"},{"to":E3_2_7,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E6_1_5,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_3,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E1_2_3,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};
