// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9_1, E9_1_3, E9_1_3_2, E9_1_3_3, E9_1_3_4, E9_1_3_5, E9_1_3_6, E9_1_4_2, E9_1_5_4, E9_3_2, E9_3_2_8, E9_3_4 } from "./handles.ts";
import { E13_7_3, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E12_3_1 } from "../../external-relationships/pcf/handles.ts";
import { E3_2_3, E3_3_3 } from "../../marketing-and-sales/pcf/handles.ts";
import { E4_3_2 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CostTemplate, LedgerAccountTemplate, MetricTemplate, PerformanceTemplate, ReportTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DocumentCatalog } from "../../../records/types/document-catalog.record.ts";
import { ElementOwners } from "../../../records/types/element-owners.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { OrgUnit } from "../../../records/types/org-unit.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { PriceList } from "../../../records/types/price-list.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { StockCount } from "../../../records/types/stock-count.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CostDriverMeasuresComputation = owed("cost-driver-measures", "computation", "a computation with no module yet");
const CostVarianceComputation = owed("cost-variance", "computation", "a computation with no module yet");
const ProfitabilityComputation = owed("profitability", "computation", "a computation with no module yet");
const TrialBalanceComputation = owed("trial-balance", "computation", "a computation with no module yet");
const ProfitabilityReportDocument = owed("profitability-report", "document-kind", "a document kind with no module yet", "profitability report");
const CostVariance = owed("cost-variance", "record-type", "a derived record type with no module yet");
const CustomerAccount = owed("customer-account", "record-type", "the function views name it; its schema is not built");
const Profitability = owed("profitability", "record-type", "a derived record type with no module yet");
const ChangeMixRequest = owed("change-mix", "request", "a request kind with no module yet", "change mix");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");

// APQC PCF 8.0, element 10739, name: "Perform cost accounting and control"
// APQC PCF 8.0, element 10739, definition: "Defining costs to be incurred and methods for optimum utilization. Determine the costs of products, processes, projects, etc. to compile in the financial statements, as well as to assist management in making decisions regarding planning and control. Control costs by managing and reducing business expenses."
// Ours, printed from the slots below, name: "Work out the cost of everything the business makes and sells"
// Ours, printed from the slots below, definition: "Work out the cost of everything the business makes and sells, so that the business knows what everything the business makes and sells really takes, and whether it is worth it. The amount is stated by profitability, which activity 9.1.3.4 computes. What makes it go up or down is stated by cost driver measures, which activity 9.1.4.2 computes and cost variance, which activity 9.1.3.5 computes. What it buys is stated by the product record and the service offer record. What it is charged to is stated by the ledger account record. What is done about it is stated by the profitability report record and a change mix request that activity 9.1.5.4 raises. It starts when a period ends. It reads the journal entry, ledger account, product, service offer, purchase order, budget and customer account records. The finance agent performs it. It writes the journal entry record. It computes profitability and cost variance. It compiles profitability report."
export const e9_1_3: Element = {
  id: "9.1.3", level: 3, parent: E9_1,
  pcf_id: 10739,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.55), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: Product, words: "everything the business makes and sells" }, {
    amount: proposed({ computed: ProfitabilityComputation, from: E9_1_3_4 }, TEMPLATE_DRAFT),
    cause: proposed([{ computed: CostDriverMeasuresComputation, from: E9_1_4_2 }, { computed: CostVarianceComputation, from: E9_1_3_5 }], TEMPLATE_DRAFT),
    buys: proposed([{ record: Product }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    charged_to: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    answer: proposed([{ record: ProfitabilityReportDocument }, { request: ChangeMixRequest, raised_by: E9_1_5_4 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Profitability, type: "computed", place: "inside", by: ProfitabilityComputation },
    { record: CostVariance, type: "computed", place: "inside", by: CostVarianceComputation },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: ProfitabilityReportDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Budget, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "schedule", ref: PeriodEnded }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to compile in the financial statements , as well as to assist management in making decisions regarding planning and control", DEFINITION_CUE, 0.99),
  arrows: proposed([{"to":E9_3_4,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E3_2_3,"kind":"input"},{"to":E4_3_2,"kind":"control"},{"to":E13_7_3,"kind":"input"},{"to":E3_3_3,"kind":"input"},{"to":E9_3_2,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10774, name: "Perform inventory accounting"
// APQC PCF 8.0, element 10774, definition: "Conducting accounting for assets, and finding reasons for changes (depreciation, obsolescence, deterioration, change in customer taste, increased demand, decreased market supply, etc.)."
// Ours, printed from the slots below, name: "Keep the accounts for stock bought, used up and written down"
// Ours, printed from the slots below, definition: "Keep the accounts for stock bought, used up and written down, so that what came in and went out for stock bought, used up and written down can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the stock count record and the purchase order record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record. It starts when a period ends. It reads the purchase order, product and ledger account records. The finance agent performs it. It writes the journal entry record."
export const e9_1_3_1: Element = {
  id: "9.1.3.1", level: 4, parent: E9_1_3,
  pcf_id: 10774,
  verb: { generic: proposed("preserve", TEMPLATE_DRAFT), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: InventoryItem, words: "stock bought, used up and written down" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: StockCount }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PurchaseOrder, place: "inside" },
    { record: Product, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 14057, name: "Perform profit center accounting"
// APQC PCF 8.0, element 14057, definition: "Determining the revenue, profits, and losses incurred by each unit within the organization that produces profit."
// Ours, printed from the slots below, name: "Work out each metric of each unit's profit"
// Ours, printed from the slots below, definition: "Work out each metric of each unit's profit, so that how each unit's profit is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record. It is worked out by the metric record. The latest reading is profitability, which activity 9.1.3.2 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the journal entry record is written. It reads the journal entry and ledger account records. The finance agent performs it. It computes profitability."
export const e9_1_3_2: Element = {
  id: "9.1.3.2", level: 4, parent: E9_1_3,
  pcf_id: 14057,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: OrgUnit, words: "each unit's profit" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed({ record: Metric }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: ProfitabilityComputation, from: E9_1_3_2 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Profitability, type: "computed", place: "inside", by: ProfitabilityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10775, name: "Perform cost of sales analysis"
// APQC PCF 8.0, element 10775, definition: "Studying expenses directly associated with product. Analyze the cost of sales, which is the cost of manufacturing products."
// Ours, printed from the slots below, name: "Work out the cost of all goods and services sold in a period"
// Ours, printed from the slots below, definition: "Work out the cost of all goods and services sold in a period, so that the business knows what all goods and services sold in a period really takes, and whether it is worth it. The amount is stated by profitability, which activity 9.1.3.3 computes. What makes it go up or down is stated by the product record, the service offer record and the journal entry record. What it buys is stated by the product record and the service offer record. What it is charged to is stated by the ledger account record. What is done about it is stated by the profitability report record. It starts when the journal entry record is written. It reads the journal entry, ledger account, product and service offer records. The finance agent performs it. It computes profitability."
export const e9_1_3_3: Element = {
  id: "9.1.3.3", level: 4, parent: E9_1_3,
  pcf_id: 10775,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.56), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: LedgerAccount, words: "all goods and services sold in a period" }, {
    amount: proposed({ computed: ProfitabilityComputation, from: E9_1_3_3 }, TEMPLATE_DRAFT),
    cause: proposed([{ record: Product }, { record: ServiceOffer }, { record: JournalEntry }], TEMPLATE_DRAFT),
    buys: proposed([{ record: Product }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    charged_to: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    answer: proposed({ record: ProfitabilityReportDocument }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Profitability, type: "computed", place: "inside", by: ProfitabilityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10776, name: "Perform product costing"
// APQC PCF 8.0, element 10776, definition: "Studying and finding out the relevant cost center for a product by studying every resource used in its making."
// Ours, printed from the slots below, name: "Work out the cost of making one product or delivering one service"
// Ours, printed from the slots below, definition: "Work out the cost of making one product or delivering one service, so that the business knows what making one product or delivering one service really takes, and whether it is worth it. The amount is stated by profitability, which activity 9.1.3.4 computes. What makes it go up or down is stated by the purchase order record and cost driver measures, which activity 9.1.4.2 computes. What it buys is stated by the product record, the service offer record and the purchase order record. What it is charged to is stated by the ledger account record. What is done about it is stated by the price list record and the profitability report record. It starts when the journal entry record is written. It reads the journal entry, ledger account, product, service offer and purchase order records. The finance agent performs it. It computes profitability."
export const e9_1_3_4: Element = {
  id: "9.1.3.4", level: 4, parent: E9_1_3,
  pcf_id: 10776,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.61), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: Product, words: "making one product or delivering one service" }, {
    amount: proposed({ computed: ProfitabilityComputation, from: E9_1_3_4 }, TEMPLATE_DRAFT),
    cause: proposed([{ record: PurchaseOrder }, { computed: CostDriverMeasuresComputation, from: E9_1_4_2 }], TEMPLATE_DRAFT),
    buys: proposed([{ record: Product }, { record: ServiceOffer }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    charged_to: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    answer: proposed([{ record: PriceList }, { record: ProfitabilityReportDocument }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Profitability, type: "computed", place: "inside", by: ProfitabilityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10777, name: "Perform variance analysis"
// APQC PCF 8.0, element 10777, definition: "Discovering the changes between forecasted and actual costing. Analyze actual and planned behavior by reviewing the amount of a variance on a trend line in order to maintain control over a business."
// Ours, printed from the slots below, name: "Explain the performance of actual costs against planned costs"
// Ours, printed from the slots below, definition: "Explain the performance of actual costs against planned costs, so that where actual costs against planned costs falls short is seen while there is still time to act. What was expected is stated by the budget record. What happened is stated by the journal entry record. How far apart the two are is cost variance, which activity 9.1.3.5 computes. Why they differ is stated by cost driver measures, which activity 9.1.4.2 computes. What is done about it is stated by the spend register record and the budget record. It starts when the journal entry record is written. It reads the budget, journal entry and ledger account records. The finance agent performs it. It computes cost variance."
export const e9_1_3_5: Element = {
  id: "9.1.3.5", level: 4, parent: E9_1_3,
  pcf_id: 10777,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.46), content: proposed("explain", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Budget, words: "actual costs against planned costs" }, {
    expected: proposed({ record: Budget }, TEMPLATE_DRAFT),
    happened: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    gap: proposed({ computed: CostVarianceComputation, from: E9_1_3_5 }, TEMPLATE_DRAFT),
    causes: proposed({ computed: CostDriverMeasuresComputation, from: E9_1_4_2 }, TEMPLATE_DRAFT),
    answer: proposed([{ record: SpendRegister }, { record: Budget }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CostVariance, type: "computed", place: "inside", by: CostVarianceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Budget, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11175, name: "Report on profitability"
// APQC PCF 8.0, element 11175, definition: "Making a report about revenues generated by the organization or business unit concerned. This process requires the organization to create a report which shows how business is generating profits. Profits are the part which is left after paying all expenses directly related to the generation of the revenue, such as producing a product, and other expenses related to conducting business activities."
// Ours, printed from the slots below, name: "Prepare the report on profit by product, customer and unit"
// Ours, printed from the slots below, definition: "Prepare the report on profit by product, customer and unit, so that its readers know how profit by product, customer and unit stands, and can trust the figures without asking again. Who reads it is stated by the document catalog record. What they decide with it is stated by the document catalog record and a change mix request that activity 9.1.5.4 raises. The period it covers is stated by the profitability report record. What it says is stated by the profitability report record. Its figures come from profitability, which activity 9.1.3.6 computes and the journal entry record. When it is due is stated by nothing, because no record says when the profitability report is due. Who stands behind it is stated by the element owners record. It starts when the journal entry record is written or the cost variance record is written. It reads the journal entry, cost variance, product, service offer and customer account records. The finance agent performs it. It computes profitability. It compiles profitability report."
export const e9_1_3_6: Element = {
  id: "9.1.3.6", level: 4, parent: E9_1_3,
  pcf_id: 11175,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: Product, words: "profit by product, customer and unit" }, {
    readers: proposed({ record: DocumentCatalog }, TEMPLATE_DRAFT),
    decides: proposed([{ record: DocumentCatalog }, { request: ChangeMixRequest, raised_by: E9_1_5_4 }], TEMPLATE_DRAFT),
    period: proposed({ record: ProfitabilityReportDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: ProfitabilityReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ computed: ProfitabilityComputation, from: E9_1_3_6 }, { record: JournalEntry }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record says when the profitability report is due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Profitability, type: "computed", place: "inside", by: ProfitabilityComputation },
    { record: ProfitabilityReportDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: CostVariance, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
