import { E6_5_4, E6_5_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate, ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerServiceAgent, WarrantyChangeDecision, WarrantyPerformance, WarrantyPerformanceComputation, WarrantyReportDocument } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SurveyResponse } from "../../../../../records/types/survey-response.record.ts";

// APQC PCF 8.0, element 12676, name: "Monitor and report on warranty management metrics"
// APQC PCF 8.0, element 12676, definition: "Comparing warranties by using applicable metrics to see how they are handled and resolved. Develop and submit reports that summarize significant conclusions."
// Ours, printed from the slots below, name: "Make the report on the cost of warranties and the claims behind it"
// Ours, printed from the slots below, definition: "Make the report on the cost of warranties and the claims behind it, so that its readers know how the cost of warranties and the claims behind it stands, and can trust the figures without asking again. Who reads it is stated by nothing, because no record names who reads the warranty report. What they decide with it is stated by the warranty change decision. The period it covers is stated by the warranty report record. What it says is stated by the warranty report record. Its figures come from warranty performance, which activity 6.5.4.2 computes and the support case record. When it is due is stated by nothing, because no record sets a date for the warranty report. Who stands behind it is stated by nothing, because no record says who stands behind the warranty report. Its other object is each metric of the handling of warranty claims, so that how the handling of warranty claims is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the support case record and the supplier record. It is worked out by the metric record. The latest reading is warranty performance, which activity 6.5.4.2 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the survey response record is written. It reads the support case, survey response, product, supplier, decision record, sales order and metric records. It is held to the decision rights record. The customer service agent performs it. It writes the metric reading record. It computes warranty performance. It compiles warranty report."
export const e6_5_4_2: Element = {
  id: "6.5.4.2", level: 4, parent: E6_5_4,
  pcf_id: 12676,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: WarrantyReportDocument, words: "the cost of warranties and the claims behind it" }, {
    readers: proposed({ none: "no record names who reads the warranty report" }, TEMPLATE_DRAFT),
    decides: proposed({ decision: WarrantyChangeDecision }, TEMPLATE_DRAFT),
    period: proposed({ record: WarrantyReportDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: WarrantyReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ computed: WarrantyPerformanceComputation, from: E6_5_4_2 }, { record: SupportCase }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record sets a date for the warranty report" }, TEMPLATE_DRAFT),
    signed_by: proposed({ none: "no record says who stands behind the warranty report" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(MetricTemplate, { of: SupportCase, words: "the handling of warranty claims" }, {
      question: proposed({ record: Metric }, TEMPLATE_DRAFT),
      measured: proposed([{ record: SupportCase }, { record: Supplier }], TEMPLATE_DRAFT),
      calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
      latest: proposed({ computed: WarrantyPerformanceComputation, from: E6_5_4_2 }, TEMPLATE_DRAFT),
      baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
      target: proposed({ record: Metric }, TEMPLATE_DRAFT),
      owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WarrantyPerformance, type: "computed", place: "inside", by: WarrantyPerformanceComputation },
    { record: WarrantyReportDocument, type: "compiled", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SurveyResponse, place: "inside" },
    { record: Product, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: DecisionRecord, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Metric, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
