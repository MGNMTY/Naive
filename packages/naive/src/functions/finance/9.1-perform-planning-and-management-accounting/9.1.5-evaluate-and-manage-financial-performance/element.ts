import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_8_10, E13_8_11 } from "../../../capabilities/handles.ts";
import { E12_1_3, E12_3_1 } from "../../../external-relationships/handles.ts";
import { E9_1, E9_1_3_6, E9_1_4_2, E9_1_5_1, E9_1_5_4 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ChangeMixRequest, CostDriverMeasures, CostDriverMeasuresComputation, CustomerAccount, FinanceAgent, FinancialPerformance, FinancialPerformanceComputation, PeriodEnded, Profitability, ProfitabilityComputation } from "../../../shared/owed.ts";
import { E1_3_7 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { BillOfMaterials } from "../../../../records/types/bill-of-materials.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { PayRun } from "../../../../records/types/pay-run.record.ts";
import { PriceList } from "../../../../records/types/price-list.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { ShiftSchedule } from "../../../../records/types/shift-schedule.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { Timesheet } from "../../../../records/types/timesheet.record.ts";
import { ValidationPricing } from "../../../../records/types/validation-pricing.record.ts";

const NewProductProposed = owed("new-product-proposed", "trigger", "an event with no module yet", "a new product is proposed");

// APQC PCF 8.0, element 10741, name: "Evaluate and manage financial performance"
// APQC PCF 8.0, element 10741, definition: "Checking and achieving predetermined financial targets and timelines. Assess and manage the profitability, feasibility, and consistency of a business or project. Study the revenues generated."
// Ours, printed from the slots below, name: "Judge the performance of the business in money terms"
// Ours, printed from the slots below, definition: "Judge the performance of the business in money terms, so that where the business in money terms falls short is seen while there is still time to act. What was expected is stated by the goal record and the budget record. What happened is stated by profitability, which activity 9.1.3.6 computes. How far apart the two are is financial performance, which activity 9.1.5.1 computes. Why they differ is stated by cost driver measures, which activity 9.1.4.2 computes. What is done about it is stated by a change mix request that activity 9.1.5.4 raises and the spend register record. It starts when a period ends or a new product is proposed. It reads the profitability, cost driver measures, opportunity, product, validation pricing, goal, service engagement, spend register, budget, customer account, journal entry, invoice, ledger account, timesheet, forecast, project, bill of materials, shift schedule, price list, metric, metric reading and pay run records. It is held to the decision rights record. The finance agent performs it. It writes the spend register and request records. It computes financial performance."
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
    { record: Request, type: "stored", place: "inside" },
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
    { record: JournalEntry, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: Timesheet, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Project, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: ShiftSchedule, place: "inside" },
    { record: PriceList, place: "inside" },
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: PayRun, place: "inside" },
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
