// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6_5, E6_5_4, E6_5_4_2 } from "./handles.ts";
import { E13_1_5, E13_8_10, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E9_1_2, E9_3_4 } from "../../finance/pcf/handles.ts";
import { E11_3_6 } from "../../risk-and-compliance/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ChangeTemplate, FeedbackTemplate, IssueTemplate, MetricTemplate, PerformanceTemplate, ReportTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FraudCase } from "../../../records/types/fraud-case.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { SurveyResponse } from "../../../records/types/survey-response.record.ts";
import { Survey } from "../../../records/types/survey.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const WarrantyPerformanceComputation = owed("warranty-performance", "computation", "a computation with no module yet");
const ApproveOrRejectClaimDecision = owed("approve-or-reject-claim", "decision", "a decision kind with no module yet", "approve or reject claim");
const WarrantyChangeDecision = owed("warranty-change", "decision", "a decision kind with no module yet", "warranty change");
const WarrantyReportDocument = owed("warranty-report", "document-kind", "a document kind with no module yet", "warranty report");
const WarrantyPerformance = owed("warranty-performance", "record-type", "a derived record type with no module yet");
const WarrantyPolicy = owed("warranty-policy", "record-type", "the function views name it; its schema is not built");
const CustomerServiceAgent = owed("customer-service-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");
const WarrantyClaimFailedFraudRule = owed("warranty-claim-failed-fraud-rule", "trigger", "an event with no module yet", "a warranty claim fails a fraud rule");

// APQC PCF 8.0, element 12672, name: "Evaluate and manage warranty performance"
// APQC PCF 8.0, element 12672, definition: "Assessing the cost and effectiveness of warranties."
// Ours, printed from the slots below, name: "Evaluate the performance of the warranty cover the business gives"
// Ours, printed from the slots below, definition: "Evaluate the performance of the warranty cover the business gives, so that where the warranty cover the business gives falls short is seen while there is still time to act. What was expected is stated by the warranty policy record and the support policy record. What happened is stated by the support case record and warranty performance, which activity 6.5.4.2 computes. How far apart the two are is warranty performance, which activity 6.5.4.2 computes. Why they differ is stated by the support case record. What is done about it is stated by the warranty change decision. It starts when a period ends or a warranty claim fails a fraud rule. It reads the support case, survey response, product and supplier records. It is held to the decision rights record. The customer service agent performs it. It writes the survey, survey response and support case records. It records the warranty change decision. It computes warranty performance. It compiles warranty report."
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
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SurveyResponse, place: "inside" },
    { record: Product, place: "inside" },
    { record: Supplier, place: "inside" },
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

// APQC PCF 8.0, element 20118, name: "Measure customer satisfaction with warranty handling and resolution"
// APQC PCF 8.0, element 20118, definition: "Evaluating how satisfied customers are with how product warranties are managed and resolved."
// Ours, printed from the slots below, name: "Ask for the feedback on the handling of a customer's warranty claim"
// Ours, printed from the slots below, definition: "Ask for the feedback on the handling of a customer's warranty claim, so that what people think of the handling of a customer's warranty claim changes what the business does next. Who gave it is stated by the survey response record. What it is about is stated by the survey record. What they said is stated by the survey response record. What it adds up to is stated by warranty performance, which activity 6.5.4.2 computes. What was done with it is stated by the warranty change decision. It starts when a period ends or a warranty claim fails a fraud rule. It reads the support case record. It is held to the decision rights record. The customer service agent performs it. It writes the survey and survey response records."
export const e6_5_4_1: Element = {
  id: "6.5.4.1", level: 4, parent: E6_5_4,
  pcf_id: 20118,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: SupportCase, words: "the handling of a customer's warranty claim" }, {
    from: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    about: proposed({ record: Survey }, TEMPLATE_DRAFT),
    says: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    means: proposed({ computed: WarrantyPerformanceComputation, from: E6_5_4_2 }, TEMPLATE_DRAFT),
    answer: proposed({ decision: WarrantyChangeDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SupportCase, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12676, name: "Monitor and report on warranty management metrics"
// APQC PCF 8.0, element 12676, definition: "Comparing warranties by using applicable metrics to see how they are handled and resolved. Develop and submit reports that summarize significant conclusions."
// Ours, printed from the slots below, name: "Make the report on the cost of warranties and the claims behind it"
// Ours, printed from the slots below, definition: "Make the report on the cost of warranties and the claims behind it, so that its readers know how the cost of warranties and the claims behind it stands, and can trust the figures without asking again. Who reads it is stated by nothing, because no record names who reads the warranty report. What they decide with it is stated by the warranty change decision. The period it covers is stated by the warranty report record. What it says is stated by the warranty report record. Its figures come from warranty performance, which activity 6.5.4.2 computes and the support case record. When it is due is stated by nothing, because no record sets a date for the warranty report. Who stands behind it is stated by nothing, because no record says who stands behind the warranty report. Its other object is each metric of the handling of warranty claims, so that how the handling of warranty claims is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the support case record and the supplier record. It is worked out by the metric record. The latest reading is warranty performance, which activity 6.5.4.2 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the survey response record is written. It reads the support case, survey response, product and supplier records. It is held to the decision rights record. The customer service agent performs it. It computes warranty performance. It compiles warranty report."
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
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SurveyResponse, place: "inside" },
    { record: Product, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20119, name: "Identify improvement opportunities"
// APQC PCF 8.0, element 20119, definition: "Determining how warranties and warranty management can be made better and more efficient."
// Ours, printed from the slots below, name: "Propose each change to the way warranties work for customers"
// Ours, printed from the slots below, definition: "Propose each change to the way warranties work for customers, so that the way warranties work for customers is altered on purpose, and what depended on the old way still works. What is altered is stated by the warranty change decision. Why it is made is stated by warranty performance, which activity 6.5.4.2 computes and the survey response record. Whom and what it touches is stated by the warranty policy record and the support policy record. What could go wrong is stated by nothing, because no record says what a change to the warranty terms could upset. How it is undone is stated by nothing, because no record says how a change to the warranty terms is undone. It is approved only by the decision rights record. That it took hold is shown by warranty performance, which activity 6.5.4.2 computes. It starts when the warranty performance record is written or the survey response record is written. It reads the warranty performance, survey response and support case records. It is held to the decision rights record. The founder performs it. It records the warranty change decision."
export const e6_5_4_3: Element = {
  id: "6.5.4.3", level: 4, parent: E6_5_4,
  pcf_id: 20119,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.62), content: proposed("propose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: WarrantyChangeDecision, words: "the way warranties work for customers" }, {
    from_to: proposed({ decision: WarrantyChangeDecision }, TEMPLATE_DRAFT),
    reason: proposed([{ computed: WarrantyPerformanceComputation, from: E6_5_4_2 }, { record: SurveyResponse }], TEMPLATE_DRAFT),
    touches: proposed([{ record: WarrantyPolicy }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what a change to the warranty terms could upset" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a change to the warranty terms is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: WarrantyPerformanceComputation, from: E6_5_4_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WarrantyChangeDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WarrantyPerformance, place: "inside" },
    { record: SurveyResponse, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E6_5_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12674, name: "Identify opportunities to eliminate warranty waste"
// APQC PCF 8.0, element 12674, definition: "Finding ways to phase out unused or seldom used warranties."
// Ours, printed from the slots below, name: "Propose each change to any warranty that customers seldom use"
// Ours, printed from the slots below, definition: "Propose each change to any warranty that customers seldom use, so that any warranty that customers seldom use is altered on purpose, and what depended on the old way still works. What is altered is stated by the warranty change decision. Why it is made is stated by warranty performance, which activity 6.5.4.2 computes and the support case record. Whom and what it touches is stated by the product record, the warranty policy record and the support policy record. What could go wrong is stated by nothing, because no record says what dropping a warranty could upset. How it is undone is stated by nothing, because no record says how a dropped warranty is brought back. It is approved only by the decision rights record. That it took hold is shown by warranty performance, which activity 6.5.4.2 computes. It starts when the warranty performance record is written. It reads the warranty performance, support case and product records. It is held to the decision rights record. The founder performs it. It records the warranty change decision."
export const e6_5_4_4: Element = {
  id: "6.5.4.4", level: 4, parent: E6_5_4,
  pcf_id: 12674,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.47), content: proposed("propose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: WarrantyChangeDecision, words: "any warranty that customers seldom use" }, {
    from_to: proposed({ decision: WarrantyChangeDecision }, TEMPLATE_DRAFT),
    reason: proposed([{ computed: WarrantyPerformanceComputation, from: E6_5_4_2 }, { record: SupportCase }], TEMPLATE_DRAFT),
    touches: proposed([{ record: Product }, { record: WarrantyPolicy }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what dropping a warranty could upset" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a dropped warranty is brought back" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: WarrantyPerformanceComputation, from: E6_5_4_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WarrantyChangeDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WarrantyPerformance, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E6_5_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20120, name: "Investigate fraudulent claims"
// APQC PCF 8.0, element 20120, definition: "Reviewing and assessing claims that contain deliberately incorrect information or that have been submitted with the goal to deceive the system."
// Ours, printed from the slots below, name: "Investigate each issue with a warranty claim that may be false"
// Ours, printed from the slots below, definition: "Investigate each issue with a warranty claim that may be false, so that what has gone wrong with a warranty claim that may be false is put right, and does not come back. What went wrong is stated by the support case record. Whom it harms, and how badly, is stated by the fraud case record. Why it happened is stated by the support case record. What puts it right is stated by the approve or reject claim decision and the fraud case record. Who answers for it is stated by the decision rights record. That it is over is shown by the support case record. It starts when a period ends or a warranty claim fails a fraud rule. It reads the support case and product records. It is held to the decision rights record. The customer service agent performs it. It writes the support case record."
export const e6_5_4_5: Element = {
  id: "6.5.4.5", level: 4, parent: E6_5_4,
  pcf_id: 20120,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("investigate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: SupportCase, words: "a warranty claim that may be false" }, {
    what: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    harmed: proposed({ record: FraudCase }, TEMPLATE_DRAFT),
    cause: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    fix: proposed([{ decision: ApproveOrRejectClaimDecision }, { record: FraudCase }], TEMPLATE_DRAFT),
    owner: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E6_5_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
