// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9_1, E9_1_3_6, E9_1_4_2, E9_1_5, E9_1_5_1, E9_1_5_2, E9_1_5_3, E9_1_5_4, E9_1_5_5, E9_1_5_6 } from "./handles.ts";
import { E13_8_10, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E12_1_3, E12_3_1 } from "../../external-relationships/pcf/handles.ts";
import { E1_3_7 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ChangeTemplate, CostTemplate, InvestmentPortfolio, MetricTemplate, PerformanceTemplate } from "../../metamodel/head-nouns.ts";
import { ActivityAssignments } from "../../../records/types/activity-assignments.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CostDriverMeasuresComputation = owed("cost-driver-measures", "computation", "a computation with no module yet");
const FinancialPerformanceComputation = owed("financial-performance", "computation", "a computation with no module yet");
const ProfitabilityComputation = owed("profitability", "computation", "a computation with no module yet");
const CostDriverMeasures = owed("cost-driver-measures", "record-type", "a derived record type with no module yet");
const CustomerAccount = owed("customer-account", "record-type", "the function views name it; its schema is not built");
const FinancialPerformance = owed("financial-performance", "record-type", "a derived record type with no module yet");
const Profitability = owed("profitability", "record-type", "a derived record type with no module yet");
const ChangeMixRequest = owed("change-mix", "request", "a request kind with no module yet", "change mix");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const NewProductProposed = owed("new-product-proposed", "trigger", "an event with no module yet", "a new product is proposed");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");

// APQC PCF 8.0, element 10741, name: "Evaluate and manage financial performance"
// APQC PCF 8.0, element 10741, definition: "Checking and achieving predetermined financial targets and timelines. Assess and manage the profitability, feasibility, and consistency of a business or project. Study the revenues generated."
// Ours, printed from the slots below, name: "Judge the performance of the business in money terms"
// Ours, printed from the slots below, definition: "Judge the performance of the business in money terms, so that where the business in money terms falls short is seen while there is still time to act. What was expected is stated by the goal record and the budget record. What happened is stated by profitability, which activity 9.1.3.6 computes. How far apart the two are is financial performance, which activity 9.1.5.1 computes. Why they differ is stated by cost driver measures, which activity 9.1.4.2 computes. What is done about it is stated by a change mix request that activity 9.1.5.4 raises and the spend register record. It starts when a period ends or a new product is proposed. It reads the profitability, cost driver measures, opportunity, product, validation pricing, goal, service engagement, spend register, budget and customer account records. It is held to the decision rights record. The finance agent performs it. It writes the spend register record. It raises a change mix request. It computes financial performance."
export const e9_1_5: Element = {
  id: "9.1.5", level: 3, parent: E9_1,
  pcf_id: 10741,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.63), content: proposed("judge", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: MoneySummary, words: "the business in money terms" }, {
    expected: proposed([{ record: Goal }, { record: Budget }], TEMPLATE_DRAFT),
    happened: proposed({ computed: ProfitabilityComputation, from: E9_1_3_6 }, TEMPLATE_DRAFT),
    gap: proposed({ computed: FinancialPerformanceComputation, from: E9_1_5_1 }, TEMPLATE_DRAFT),
    causes: proposed({ computed: CostDriverMeasuresComputation, from: E9_1_4_2 }, TEMPLATE_DRAFT),
    answer: proposed([{ request: ChangeMixRequest, raised_by: E9_1_5_4 }, { record: SpendRegister }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FinancialPerformance, type: "computed", place: "inside", by: FinancialPerformanceComputation },
    { record: SpendRegister, type: "stored", place: "inside" },
    { record: ChangeMixRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Profitability, place: "inside" },
    { record: CostDriverMeasures, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: Product, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: Goal, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Budget, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "event", ref: NewProductProposed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E12_1_3,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E1_3_7,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10782, name: "Assess customer and product profitability"
// APQC PCF 8.0, element 10782, definition: "Studying product demand and targeted customer preferences. Study customers' demands or preferences after deducting the cost of delivering the final product."
// Ours, printed from the slots below, name: "Make the assessment of the profit each customer and each product brings"
// Ours, printed from the slots below, definition: "Make the assessment of the profit each customer and each product brings, so that whether the profit each customer and each product brings is good enough is known from evidence, and something is done about it. What is looked at is stated by the customer account record and the product record. It is held against the goal record. The evidence is stated by profitability, which activity 9.1.3.6 computes and the service engagement record. What was found is stated by financial performance, which activity 9.1.5.1 computes. Who judges is stated by the activity assignments record. What is done about it is stated by a change mix request that activity 9.1.5.4 raises. It starts when a period ends or a new product is proposed. It reads the profitability, customer account, product and service engagement records. It is held to the decision rights record. The finance agent performs it. It computes financial performance."
export const e9_1_5_1: Element = {
  id: "9.1.5.1", level: 4, parent: E9_1_5,
  pcf_id: 10782,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: CustomerAccount, words: "the profit each customer and each product brings" }, {
    of: proposed([{ record: CustomerAccount }, { record: Product }], TEMPLATE_DRAFT),
    against: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: ProfitabilityComputation, from: E9_1_3_6 }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    found: proposed({ computed: FinancialPerformanceComputation, from: E9_1_5_1 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ request: ChangeMixRequest, raised_by: E9_1_5_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialPerformance, type: "computed", place: "inside", by: FinancialPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Profitability, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10783, name: "Evaluate new products"
// APQC PCF 8.0, element 10783, definition: "Checking demand about a specific product by a customer segment. Conduct a detailed study--or research a customer behavior or preference for a product--in order to determine its production and profitability in a specific market."
// Ours, printed from the slots below, name: "Make the assessment of the money a new product is likely to make"
// Ours, printed from the slots below, definition: "Make the assessment of the money a new product is likely to make, so that whether the money a new product is likely to make is good enough is known from evidence, and something is done about it. What is looked at is stated by the product record. It is held against the goal record. The evidence is stated by the opportunity record and the validation pricing record. What was found is stated by financial performance, which activity 9.1.5.2 computes. Who judges is stated by the activity assignments record. What is done about it is stated by nothing, because no decision on a new product names this figure as its ground. It starts when a period ends or a new product is proposed. It reads the product, opportunity and validation pricing records. It is held to the decision rights record. The finance agent performs it. It computes financial performance."
export const e9_1_5_2: Element = {
  id: "9.1.5.2", level: 4, parent: E9_1_5,
  pcf_id: 10783,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Product, words: "the money a new product is likely to make" }, {
    of: proposed({ record: Product }, TEMPLATE_DRAFT),
    against: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Opportunity }, { record: ValidationPricing }], TEMPLATE_DRAFT),
    found: proposed({ computed: FinancialPerformanceComputation, from: E9_1_5_2 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ none: "no decision on a new product names this figure as its ground" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialPerformance, type: "computed", place: "inside", by: FinancialPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: ValidationPricing, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("determine its production", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10784, name: "Perform life cycle costing"
// APQC PCF 8.0, element 10784, definition: "Determining the cost of delivering an end product at different stages of production. Study the total life cycle of a product/process to determine how much revenue and production cost will be incurred at every stage in order to make strategic decisions."
// Ours, printed from the slots below, name: "Work out the cost of each product over its whole life"
// Ours, printed from the slots below, definition: "Work out the cost of each product over its whole life, so that the business knows what each product over its whole life really takes, and whether it is worth it. The amount is stated by financial performance, which activity 9.1.5.3 computes. What makes it go up or down is stated by cost driver measures, which activity 9.1.4.2 computes and the product record. What it buys is stated by the product record. What it is charged to is stated by the ledger account record. What is done about it is stated by a change mix request that activity 9.1.5.4 raises. It starts when a period ends or a new product is proposed. It reads the profitability, cost driver measures and product records. It is held to the decision rights record. The finance agent performs it. It computes financial performance."
export const e9_1_5_3: Element = {
  id: "9.1.5.3", level: 4, parent: E9_1_5,
  pcf_id: 10784,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: Product, words: "each product over its whole life" }, {
    amount: proposed({ computed: FinancialPerformanceComputation, from: E9_1_5_3 }, TEMPLATE_DRAFT),
    cause: proposed([{ computed: CostDriverMeasuresComputation, from: E9_1_4_2 }, { record: Product }], TEMPLATE_DRAFT),
    buys: proposed({ record: Product }, TEMPLATE_DRAFT),
    charged_to: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    answer: proposed({ request: ChangeMixRequest, raised_by: E9_1_5_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialPerformance, type: "computed", place: "inside", by: FinancialPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Profitability, place: "inside" },
    { record: CostDriverMeasures, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10785, name: "Optimize customer and product mix"
// APQC PCF 8.0, element 10785, definition: "Creating the best fit between a product and the end user. Maximize the customer base by providing different products in the market."
// Ours, printed from the slots below, name: "Improve the portfolio of products and customers"
// Ours, printed from the slots below, definition: "Improve the portfolio of products and customers, so that money and time go to the products and customers that serve the business best, and stop going to the rest. What is in it is stated by the product record and the customer account record. Each is judged by financial performance, which activity 9.1.5.1 computes and profitability, which activity 9.1.3.6 computes. How much each one gets is stated by the budget record. How the whole is balanced is stated by a change mix request that activity 9.1.5.4 raises. What leaves it, and why, is stated by a change mix request that activity 9.1.5.4 raises. Who decides is stated by the decision rights record. It starts when the financial performance record is written. It reads the financial performance, profitability, product and customer account records. It is held to the decision rights record. The finance agent performs it. It raises a change mix request."
export const e9_1_5_4: Element = {
  id: "9.1.5.4", level: 4, parent: E9_1_5,
  pcf_id: 10785,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.64), content: proposed("improve", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InvestmentPortfolio, { of: Product, words: "products and customers" }, {
    members: proposed([{ record: Product }, { record: CustomerAccount }], TEMPLATE_DRAFT),
    judged_by: proposed([{ computed: FinancialPerformanceComputation, from: E9_1_5_1 }, { computed: ProfitabilityComputation, from: E9_1_3_6 }], TEMPLATE_DRAFT),
    share: proposed({ record: Budget }, TEMPLATE_DRAFT),
    balance: proposed({ request: ChangeMixRequest, raised_by: E9_1_5_4 }, TEMPLATE_DRAFT),
    dropped: proposed({ request: ChangeMixRequest, raised_by: E9_1_5_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeMixRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialPerformance, place: "inside" },
    { record: Profitability, place: "inside" },
    { record: Product, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10786, name: "Track performance of new-customer and product strategies"
// APQC PCF 8.0, element 10786, definition: "Observing the behavior of a new set of customers for different products. Prepare strategies to improve sales and profits."
// Ours, printed from the slots below, name: "Follow the performance of each plan for new customers or new products"
// Ours, printed from the slots below, definition: "Follow the performance of each plan for new customers or new products, so that where each plan for new customers or new products falls short is seen while there is still time to act. What was expected is stated by the goal record. What happened is stated by the opportunity record and the customer account record. How far apart the two are is financial performance, which activity 9.1.5.5 computes. Why they differ is stated by the opportunity record. What is done about it is stated by a change mix request that activity 9.1.5.4 raises. It starts when a period ends or a new product is proposed. It reads the goal, product, opportunity and customer account records. It is held to the decision rights record. The finance agent performs it. It computes financial performance."
export const e9_1_5_5: Element = {
  id: "9.1.5.5", level: 4, parent: E9_1_5,
  pcf_id: 10786,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.41), content: proposed("follow", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Goal, words: "each plan for new customers or new products" }, {
    expected: proposed({ record: Goal }, TEMPLATE_DRAFT),
    happened: proposed([{ record: Opportunity }, { record: CustomerAccount }], TEMPLATE_DRAFT),
    gap: proposed({ computed: FinancialPerformanceComputation, from: E9_1_5_5 }, TEMPLATE_DRAFT),
    causes: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    answer: proposed({ request: ChangeMixRequest, raised_by: E9_1_5_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialPerformance, type: "computed", place: "inside", by: FinancialPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10787, name: "Prepare activity-based performance measures"
// APQC PCF 8.0, element 10787, definition: "Evaluating performance based on different sets of activities created by management to measure performance."
// Ours, printed from the slots below, name: "Prepare each metric of each kind of work"
// Ours, printed from the slots below, definition: "Prepare each metric of each kind of work, so that how each kind of work is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the service engagement record and cost driver measures, which activity 9.1.4.2 computes. It is worked out by the metric record. The latest reading is financial performance, which activity 9.1.5.6 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when a period ends or a new product is proposed. It reads the cost driver measures and service engagement records. It is held to the decision rights record. The finance agent performs it. It computes financial performance."
export const e9_1_5_6: Element = {
  id: "9.1.5.6", level: 4, parent: E9_1_5,
  pcf_id: 10787,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(MetricTemplate, { of: ServiceEngagement, words: "each kind of work" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: ServiceEngagement }, { computed: CostDriverMeasuresComputation, from: E9_1_4_2 }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: FinancialPerformanceComputation, from: E9_1_5_6 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialPerformance, type: "computed", place: "inside", by: FinancialPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CostDriverMeasures, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10788, name: "Manage continuous cost improvement"
// APQC PCF 8.0, element 10788, definition: "Conducting activities to improve cost distribution regularly. Follow or adopt different ways of reducing costs."
// Ours, printed from the slots below, name: "Make each change to a paid service that costs too much"
// Ours, printed from the slots below, definition: "Make each change to a paid service that costs too much, so that a paid service that costs too much is altered on purpose, and what depended on the old way still works. What is altered is stated by the spend register record. Why it is made is stated by cost driver measures, which activity 9.1.4.2 computes and the budget record. Whom and what it touches is stated by the spend register record and the connection record. What could go wrong is stated by the connection record. How it is undone is stated by nothing, because no record says how a cancelled service is taken up again. It is approved only by the decision rights record. That it took hold is shown by the spend register record. It starts when a period ends or a new product is proposed. It reads the spend register, budget and cost driver measures records. It is held to the decision rights record. The founder performs it. It writes the spend register record."
export const e9_1_5_7: Element = {
  id: "9.1.5.7", level: 4, parent: E9_1_5,
  pcf_id: 10788,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: SpendRegister, words: "a paid service that costs too much" }, {
    from_to: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    reason: proposed([{ computed: CostDriverMeasuresComputation, from: E9_1_4_2 }, { record: Budget }], TEMPLATE_DRAFT),
    touches: proposed([{ record: SpendRegister }, { record: Connection }], TEMPLATE_DRAFT),
    risk: proposed({ record: Connection }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a cancelled service is taken up again" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SpendRegister, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SpendRegister, place: "inside" },
    { record: Budget, place: "inside" },
    { record: CostDriverMeasures, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E9_1_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to improve cost distribution regularly", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
