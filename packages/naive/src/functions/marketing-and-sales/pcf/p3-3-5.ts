// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E3, E3_2_3, E3_2_6, E3_2_7, E3_3, E3_3_5, E3_3_5_1, E3_3_5_2, E3_3_5_3, E3_3_5_4, E3_3_8 } from "./handles.ts";
import { E13_7_3, E13_8_3, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E6_1_5 } from "../../customer-service/pcf/handles.ts";
import { E2_1_1 } from "../../products/pcf/handles.ts";
import { E5_1_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_2_3, E1_2_7, E1_2_8, E1_3_1 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ChangeTemplate, MetricTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { MarketingPlan } from "../../../records/types/marketing-plan.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CustomerMeasuresComputation = owed("customer-measures", "computation", "a computation with no module yet");
const CustomerManagementMeasuresDecision = owed("customer-management-measures", "decision", "a decision kind with no module yet", "customer management measures");
const CustomerAccount = owed("customer-account", "record-type", "the function views name it; its schema is not built");
const CustomerMeasures = owed("customer-measures", "record-type", "a derived record type with no module yet");
const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CustomerRelationshipStateChanged = owed("customer-relationship-state-changed", "trigger", "an event with no module yet", "a customer relationship changes state");
const OrderStateChanged = owed("order-state-changed", "trigger", "an event with no module yet", "an order changes state");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");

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

// APQC PCF 8.0, element 10174, name: "Analyze customer revenue trend"
// APQC PCF 8.0, element 10174, definition: "Analyzing the revenue stream generated by the sale of the organization's products/services in order to identify trends therein. Examine data relating to the inflow of revenue from individual/groups of customers in order to identify patterns in the generation and sustenance of receivables. Conduct statistical analysis over the stream of revenue collected and the point of origin associated with each unit of sale through metrics such as the accounting rate of return, the GAAP revenue over a given period, and customer lifetime revenue."
// Ours, printed from the slots below, name: "Analyze each metric of the revenue each customer brings"
// Ours, printed from the slots below, definition: "Analyze each metric of the revenue each customer brings, so that how the revenue each customer brings is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the customer management measures decision. What is measured is stated by the sales order record. It is worked out by customer measures, which activity 3.3.5.2 computes. The latest reading is customer measures, which activity 3.3.5.2 computes. Later readings are compared with the sales order record. The target, and the bands around it, are stated by the customer management measures decision. Who answers for it is stated by nothing, because no record names who answers for the customer figures. It starts when a period ends, an order changes state or a customer relationship changes state. It reads the sales order record. It is held to the customer management measures record. The marketing and sales agent performs it. It computes customer measures."
export const e3_3_5_2: Element = {
  id: "3.3.5.2", level: 4, parent: E3_3_5,
  pcf_id: 10174,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.49), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(MetricTemplate, { of: SalesOrder, words: "the revenue each customer brings" }, {
    question: proposed({ decision: CustomerManagementMeasuresDecision }, TEMPLATE_DRAFT),
    measured: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    calculation: proposed({ computed: CustomerMeasuresComputation, from: E3_3_5_2 }, TEMPLATE_DRAFT),
    latest: proposed({ computed: CustomerMeasuresComputation, from: E3_3_5_2 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    target: proposed({ decision: CustomerManagementMeasuresDecision }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for the customer figures" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerMeasures, type: "computed", place: "inside", by: CustomerMeasuresComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SalesOrder, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: CustomerManagementMeasuresDecision, source: E3_3_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("identify trends therein", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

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

// APQC PCF 8.0, element 10177, name: "Revise customer strategies, objectives, and plans based on metrics"
// APQC PCF 8.0, element 10177, definition: "Reviewing and reappraising the strategies, objectives, and plans for all customer- centered processes. Revisit all customer-focused processes and activities--which relate to their acquisition, conversion, and retention--with the objective of revising them in light of customer analysis. Revise accordingly."
// Ours, printed from the slots below, name: "Make each change to how the business wins and keeps customers"
// Ours, printed from the slots below, definition: "Make each change to how the business wins and keeps customers, so that how the business wins and keeps customers is altered on purpose, and what depended on the old way still works. What is altered is stated by the marketing plan record and the customer account record. Why it is made is stated by customer measures, which activity 3.3.5.4 computes. Whom and what it touches is stated by the customer account record. What could go wrong is stated by nothing, because no record says what could go wrong when a customer plan changes. How it is undone is stated by nothing, because neither the marketing plan nor a customer account keeps an earlier version. It is approved only by the decision rights record. That it took hold is shown by customer measures, which activity 3.3.5.3 computes. It starts when the customer measures record is written. It reads the customer measures, marketing plan and customer account records. It is held to the customer management measures record. The marketing and sales agent performs it. It writes the marketing plan and customer account records."
export const e3_3_5_5: Element = {
  id: "3.3.5.5", level: 4, parent: E3_3_5,
  pcf_id: 10177,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: MarketingPlan, words: "how the business wins and keeps customers" }, {
    from_to: proposed([{ record: MarketingPlan }, { record: CustomerAccount }], TEMPLATE_DRAFT),
    reason: proposed({ computed: CustomerMeasuresComputation, from: E3_3_5_4 }, TEMPLATE_DRAFT),
    touches: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a customer plan changes" }, TEMPLATE_DRAFT),
    back: proposed({ none: "neither the marketing plan nor a customer account keeps an earlier version" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: CustomerMeasuresComputation, from: E3_3_5_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MarketingPlan, type: "stored", place: "inside" },
    { record: CustomerAccount, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerMeasures, place: "inside" },
    { record: MarketingPlan, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: CustomerManagementMeasuresDecision, source: E3_3_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
