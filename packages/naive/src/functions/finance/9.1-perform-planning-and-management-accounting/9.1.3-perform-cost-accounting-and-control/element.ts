import { E13_7_3, E13_8_10, E13_8_6 } from "../../../capabilities/handles.ts";
import { E12_3_1 } from "../../../external-relationships/handles.ts";
import { E9_1, E9_1_3_4, E9_1_3_5, E9_1_4_2, E9_1_5_4, E9_3_2, E9_3_4 } from "../../handles.ts";
import { E3_2_3, E3_3_3 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { CostTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ChangeMixRequest, CostDriverMeasuresComputation, CostVariance, CostVarianceComputation, FinanceAgent, PeriodEnded, Profitability, ProfitabilityComputation, ProfitabilityReportDocument } from "../../../shared/owed.ts";
import { CustomerAccount } from "../../../../records/types/customer-account.record.ts";
import { E4_3_2 } from "../../../supply-chain/handles.ts";
import { BillOfMaterials } from "../../../../records/types/bill-of-materials.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { FinancialStatement } from "../../../../records/types/financial-statement.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { ProductionOrder } from "../../../../records/types/production-order.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { VarianceExplanation } from "../../../../records/types/variance-explanation.record.ts";

// APQC PCF 8.0, element 10739, name: "Perform cost accounting and control"
// APQC PCF 8.0, element 10739, definition: "Defining costs to be incurred and methods for optimum utilization. Determine the costs of products, processes, projects, etc. to compile in the financial statements, as well as to assist management in making decisions regarding planning and control. Control costs by managing and reducing business expenses."
// Ours, printed from the slots below, name: "Work out the cost of everything the business makes and sells"
// Ours, printed from the slots below, definition: "Work out the cost of everything the business makes and sells, so that the business knows what everything the business makes and sells really takes, and whether it is worth it. The amount is stated by profitability, which activity 9.1.3.4 computes. What makes it go up or down is stated by cost driver measures, which activity 9.1.4.2 computes and cost variance, which activity 9.1.3.5 computes. What it buys is stated by the product record and the service offer record. What it is charged to is stated by the ledger account record. What is done about it is stated by the profitability report record and a change mix request that activity 9.1.5.4 raises. It starts when a period ends. It reads the journal entry, ledger account, product, service offer, purchase order, budget, customer account, org unit, metric reading, invoice, bill of materials, production order, policy and financial statement records. The finance agent performs it. It writes the journal entry and variance explanation records. It computes profitability and cost variance. It compiles profitability report."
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
    { record: VarianceExplanation, type: "stored", place: "inside" },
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
    { record: OrgUnit, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: ProductionOrder, place: "inside" },
    { record: Policy, place: "inside" },
    { record: FinancialStatement, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "schedule", ref: PeriodEnded }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to compile in the financial statements , as well as to assist management in making decisions regarding planning and control", DEFINITION_CUE, 0.99),
  arrows: proposed([{"to":E9_3_4,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E3_2_3,"kind":"input"},{"to":E4_3_2,"kind":"control"},{"to":E13_7_3,"kind":"input"},{"to":E3_3_3,"kind":"input"},{"to":E9_3_2,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
