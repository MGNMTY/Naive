import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_1_5, E13_8_10, E13_8_11 } from "../../../capabilities/handles.ts";
import { E6_5, E6_5_4_2 } from "../../handles.ts";
import { E9_1_2, E9_3_4 } from "../../../finance/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_3_6 } from "../../../risk-and-compliance/handles.ts";
import { CustomerServiceAgent, PeriodEnded, WarrantyChangeDecision, WarrantyPerformance, WarrantyPerformanceComputation, WarrantyPolicy, WarrantyReportDocument } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";
import { SurveyResponse } from "../../../../records/types/survey-response.record.ts";
import { Survey } from "../../../../records/types/survey.record.ts";

const WarrantyClaimFailedFraudRule = owed("warranty-claim-failed-fraud-rule", "trigger", "an event with no module yet", "a warranty claim fails a fraud rule");

// APQC PCF 8.0, element 12672, name: "Evaluate and manage warranty performance"
// APQC PCF 8.0, element 12672, definition: "Assessing the cost and effectiveness of warranties."
// Ours, printed from the slots below, name: "Evaluate the performance of the warranty cover the business gives"
// Ours, printed from the slots below, definition: "Evaluate the performance of the warranty cover the business gives, so that where the warranty cover the business gives falls short is seen while there is still time to act. What was expected is stated by the warranty policy record and the support policy record. What happened is stated by the support case record and warranty performance, which activity 6.5.4.2 computes. How far apart the two are is warranty performance, which activity 6.5.4.2 computes. Why they differ is stated by the support case record. What is done about it is stated by the warranty change decision. It starts when a period ends or a warranty claim fails a fraud rule. It reads the support case, survey response, product, supplier, decision record, sales order and metric records. It is held to the decision rights record. The customer service agent performs it. It writes the survey, survey response, support case, metric reading and decision record records. It records the warranty change decision. It computes warranty performance. It compiles warranty report."
export const e6_5_4: Element = {
  id: "6.5.4", level: 3, parent: E6_5,
  pcf_id: 12672,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.55), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: WarrantyPolicy, words: "the warranty cover the business gives" }, {
    expected: proposed([{ record: WarrantyPolicy }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    happened: proposed([{ record: SupportCase }, { computed: WarrantyPerformanceComputation, from: E6_5_4_2 }], TEMPLATE_DRAFT),
    gap: proposed({ computed: WarrantyPerformanceComputation, from: E6_5_4_2 }, TEMPLATE_DRAFT),
    causes: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    answer: proposed({ decision: WarrantyChangeDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
    { record: WarrantyPerformance, type: "computed", place: "inside", by: WarrantyPerformanceComputation },
    { record: WarrantyReportDocument, type: "compiled", place: "inside" },
    { record: WarrantyChangeDecision, type: "stored", place: "inside" },
    { record: SupportCase, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SurveyResponse, place: "inside" },
    { record: Product, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: DecisionRecord, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Metric, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "event", ref: WarrantyClaimFailedFraudRule },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_10,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E11_3_6,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
