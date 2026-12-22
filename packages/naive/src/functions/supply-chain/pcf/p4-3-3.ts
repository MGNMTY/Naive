// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4, E4_3, E4_3_3, E4_3_3_5, E4_3_3_6, E4_3_4 } from "./handles.ts";
import { E13_1_4, E13_1_5, E13_3_2, E13_3_3, E13_4_4, E13_7_3, E13_8_3, E13_8_5, E13_8_6, E13_8_10, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E12_4_4 } from "../../external-relationships/pcf/handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, InformationTemplate, InventoryTemplate, IssueTemplate, MetricTemplate } from "../../metamodel/head-nouns.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Inspection } from "../../../records/types/inspection.record.ts";
import { Lot } from "../../../records/types/lot.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { ProductionOrder } from "../../../records/types/production-order.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const NonconformanceTrendComputation = owed("nonconformance-trend", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const NoResultReportedFromEquipmentPastItsCalibrationDateControl = owed("no-result-reported-from-equipment-past-its-calibration-date", "control", "a rule the function views name, with no module yet", "rule that no result is reported from equipment past its calibration date");
const NonconformanceTrend = owed("nonconformance-trend", "record-type", "a derived record type with no module yet");
const QualityStandard = owed("quality-standard", "record-type", "the function views name it; its schema is not built");
const CorrectiveActionRequest = owed("corrective-action", "request", "a request kind with no module yet", "corrective action");
const SupplyChainAgent = owed("supply-chain-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CalibrationDue = owed("calibration-due", "trigger", "a schedule with no module yet", "a calibration falls due");
const InboundDeliveryReceivedForInspection = owed("inbound-delivery-received-for-inspection", "trigger", "an event with no module yet", "an inbound delivery is received where a quality standard asks for incoming inspection");
const LotProduced = owed("lot-produced", "trigger", "an event with no module yet", "a lot is produced");

// APQC PCF 8.0, element 10369, name: "Perform quality testing"
// APQC PCF 8.0, element 10369, definition: "Executing tests to evaluate the quality of the products manufactured. Calibrate the test equipment. Conduct the actual tests. Record the results and outcomes of the quality test conducted."
// Ours, printed from the slots below, name: "Run the assessment of the quality of what is bought and made"
// Ours, printed from the slots below, definition: "Run the assessment of the quality of what is bought and made, so that whether the quality of what is bought and made is good enough is known from evidence, and something is done about it. What is looked at is stated by the lot record and the shipment record. It is held against the quality standard record. The evidence is stated by the inspection record. What was found is stated by the inspection record. Who judges is stated by the inspection record. What is done about it is stated by the lot record and a corrective action request that activity 4.3.3.6 raises. It starts when a lot is produced, an inbound delivery is received where a quality standard asks for incoming inspection or a calibration falls due. It reads the quality standard, lot, production order, shipment, fixed asset and support case records. It is held to the function switch record and the rule that no result is reported from equipment past its calibration date. The supply chain agent performs it. It writes the inspection and lot records. It raises a corrective action request. It computes nonconformance trend."
export const e4_3_3: Element = {
  id: "4.3.3", level: 3, parent: E4_3,
  pcf_id: 10369,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.51), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Lot, words: "the quality of what is bought and made" }, {
    of: proposed([{ record: Lot }, { record: Shipment }], TEMPLATE_DRAFT),
    against: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    found: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    by: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    next: proposed([{ record: Lot }, { request: CorrectiveActionRequest, raised_by: E4_3_3_6 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Inspection, type: "stored", place: "inside" },
    { record: Lot, type: "stored", place: "inside" },
    { record: NonconformanceTrend, type: "computed", place: "inside", by: NonconformanceTrendComputation },
    { record: CorrectiveActionRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: QualityStandard, place: "inside" },
    { record: Lot, place: "inside" },
    { record: ProductionOrder, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: NoResultReportedFromEquipmentPastItsCalibrationDateControl, source: E4 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: LotProduced },
    { kind: "event", ref: InboundDeliveryReceivedForInspection },
    { kind: "schedule", ref: CalibrationDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to evaluate the quality of the products", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E13_8_6,"kind":"input"},{"to":E4_3_4,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_3_2,"kind":"input"},{"to":E13_3_3,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_4_4,"kind":"input"},{"to":E13_8_3,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E12_4_4,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_1_4,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10318, name: "Calibrate test equipment"
// APQC PCF 8.0, element 10318, definition: "Regulating the equipment used for performing quality tests. Assess correspondence between the quality testing equipment and the desired quality standards. Ensure the calibration standard is more accurate than the instrument being tested."
// Ours, printed from the slots below, name: "Make the assessment of the accuracy of each testing instrument"
// Ours, printed from the slots below, definition: "Make the assessment of the accuracy of each testing instrument, so that whether the accuracy of each testing instrument is good enough is known from evidence, and something is done about it. What is looked at is stated by the fixed asset record. It is held against the quality standard record and the inspection record. The evidence is stated by the inspection record. What was found is stated by the inspection record. Who judges is stated by the inspection record. What is done about it is stated by the inspection record. It starts when a lot is produced, an inbound delivery is received where a quality standard asks for incoming inspection or a calibration falls due. It reads the fixed asset, quality standard and inspection records. It is held to the function switch record and the rule that no result is reported from equipment past its calibration date. The supply chain agent performs it. It writes the inspection record."
export const e4_3_3_1: Element = {
  id: "4.3.3.1", level: 4, parent: E4_3_3,
  pcf_id: 10318,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: FixedAsset, words: "the accuracy of each testing instrument" }, {
    of: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    against: proposed([{ record: QualityStandard }, { record: Inspection }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    found: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    by: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    next: proposed({ record: Inspection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Inspection, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: QualityStandard, place: "inside" },
    { record: Inspection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10374, name: "Perform testing using the standard testing procedure"
// APQC PCF 8.0, element 10374, definition: "Performing testing using calibrated equipment and in consent with the standard testing procedure, including testing time."
// Ours, printed from the slots below, name: "Make the assessment of each lot or delivery put to the standard test"
// Ours, printed from the slots below, definition: "Make the assessment of each lot or delivery put to the standard test, so that whether each lot or delivery put to the standard test is good enough is known from evidence, and something is done about it. What is looked at is stated by the lot record and the shipment record. It is held against the quality standard record. The evidence is stated by the inspection record. What was found is stated by the inspection record. Who judges is stated by the inspection record. What is done about it is stated by the lot record. It starts when a lot is produced, an inbound delivery is received where a quality standard asks for incoming inspection or a calibration falls due. It reads the quality standard, lot, production order, shipment and inspection records. It is held to the rule that no result is reported from equipment past its calibration date. The supply chain agent performs it. It writes the inspection record."
export const e4_3_3_2: Element = {
  id: "4.3.3.2", level: 4, parent: E4_3_3,
  pcf_id: 10374,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Lot, words: "each lot or delivery put to the standard test" }, {
    of: proposed([{ record: Lot }, { record: Shipment }], TEMPLATE_DRAFT),
    against: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    found: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    by: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    next: proposed({ record: Lot }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Inspection, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityStandard, place: "inside" },
    { record: Lot, place: "inside" },
    { record: ProductionOrder, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: Inspection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: NoResultReportedFromEquipmentPastItsCalibrationDateControl, source: E4_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20956, name: "Manage quality samples"
// APQC PCF 8.0, element 20956, definition: "Selecting a set of elements from a product lot to draw conclusions or make inferences about the quality of the product lot from which the sample is drawn. Sampling is frequently used because gathering data on every product produced by a company is often impossible, impractical, or too costly to collect."
// Ours, printed from the slots below, name: "Take and keep the inventory of sample stock to test each lot with"
// Ours, printed from the slots below, definition: "Take and keep the inventory of sample stock to test each lot with, so that there is enough sample stock to test each lot with when it is needed, and no money sits in what is not. What is held, and how much, is stated by the inspection record. Its place is stated by nothing, because no record says where a sample is kept. What comes in and goes out is stated by the inspection record. When more is ordered is stated by the quality standard record. What it is worth is stated by nothing, because no record puts a worth on units taken as samples. That the count is right is shown by the inspection record. It starts when a lot is produced, an inbound delivery is received where a quality standard asks for incoming inspection or a calibration falls due. It reads the quality standard and lot records. It is held to the function switch record and the rule that no result is reported from equipment past its calibration date. The supply chain agent performs it. It writes the inspection record."
export const e4_3_3_3: Element = {
  id: "4.3.3.3", level: 4, parent: E4_3_3,
  pcf_id: 20956,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("take and keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InventoryTemplate, { of: Inspection, words: "sample stock to test each lot with" }, {
    what: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    where: proposed({ none: "no record says where a sample is kept" }, TEMPLATE_DRAFT),
    moves: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    reorder: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    worth: proposed({ none: "no record puts a worth on units taken as samples" }, TEMPLATE_DRAFT),
    checked: proposed({ record: Inspection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Inspection, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityStandard, place: "inside" },
    { record: Lot, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("a product lot to draw conclusions", DEFINITION_CUE, 0.79, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10375, name: "Record test results"
// APQC PCF 8.0, element 10375, definition: "Documenting the results and outcomes of the quality tests. Track the performance of the production process. Record/Document it to evaluate the qualitative efficiency of the production process. Use electronic devices and software in order to ensure effectiveness in recording the results and outcomes of the test."
// Ours, printed from the slots below, name: "Record the information about how each lot did in its tests"
// Ours, printed from the slots below, definition: "Record the information about how each lot did in its tests, so that anyone who may see it can rely on what is on record about how each lot did in its tests. What it says is stated by the inspection record and the lot record. Where it comes from is stated by the inspection record. What it is used for is stated by the lot record and nonconformance trend, which activity 4.3.3.5 computes. That it is right is shown by the inspection record. Who may see and change it is stated by the permission record. How long it is kept is stated by the obligation record. It starts when a lot is produced, an inbound delivery is received where a quality standard asks for incoming inspection or a calibration falls due. It reads the inspection, lot and quality standard records. It is held to the rule that no result is reported from equipment past its calibration date. The supply chain agent performs it. It writes the inspection and lot records."
export const e4_3_3_4: Element = {
  id: "4.3.3.4", level: 4, parent: E4_3_3,
  pcf_id: 10375,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("record", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: Inspection, words: "how each lot did in its tests" }, {
    holds: proposed([{ record: Inspection }, { record: Lot }], TEMPLATE_DRAFT),
    source: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    used_for: proposed([{ record: Lot }, { computed: NonconformanceTrendComputation, from: E4_3_3_5 }], TEMPLATE_DRAFT),
    correct: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Inspection, type: "stored", place: "inside" },
    { record: Lot, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Inspection, place: "inside" },
    { record: Lot, place: "inside" },
    { record: QualityStandard, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: NoResultReportedFromEquipmentPastItsCalibrationDateControl, source: E4_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12045, name: "Track and analyze non-conformance trends"
// APQC PCF 8.0, element 12045, definition: "Managing and monitoring the occurrences of problems with a process or product. It is important that nonconformance occurrences are tracked in a standardized way so the data can easily be reviewed to assess the impact of the problem. Ongoing analysis of trends in nonconformance gives an organization the ability to make process changes to reduce the incidence and cost of nonconformances."
// Ours, printed from the slots below, name: "Track each metric of the rate of failed tests and reported faults"
// Ours, printed from the slots below, definition: "Track each metric of the rate of failed tests and reported faults, so that how the rate of failed tests and reported faults is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the inspection record and the support case record. It is worked out by nonconformance trend, which activity 4.3.3.5 computes. The latest reading is nonconformance trend, which activity 4.3.3.5 computes. Later readings are compared with nothing, because no record fixes the reading a trend is compared with. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the inspection record is written. It reads the inspection and support case records. It is held to the function switch record and the rule that no result is reported from equipment past its calibration date. The supply chain agent performs it. It computes nonconformance trend."
export const e4_3_3_5: Element = {
  id: "4.3.3.5", level: 4, parent: E4_3_3,
  pcf_id: 12045,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("track", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(MetricTemplate, { of: Inspection, words: "the rate of failed tests and reported faults" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: Inspection }, { record: SupportCase }], TEMPLATE_DRAFT),
    calculation: proposed({ computed: NonconformanceTrendComputation, from: E4_3_3_5 }, TEMPLATE_DRAFT),
    latest: proposed({ computed: NonconformanceTrendComputation, from: E4_3_3_5 }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record fixes the reading a trend is compared with" }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: NonconformanceTrend, type: "computed", place: "inside", by: NonconformanceTrendComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Inspection, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to assess the impact of the problem", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 12046, name: "Perform root cause analysis"
// APQC PCF 8.0, element 12046, definition: "Using a technique that helps people answer the question of why a problem occurred in the first place. It seeks to identify the origin of a problem using a specific set of steps, with associated tools, to find the primary cause of the problem to determine what happened, why, and how to reduce the likelihood that it will happen again."
// Ours, printed from the slots below, name: "Diagnose each issue with a product that keeps failing its tests or its customers"
// Ours, printed from the slots below, definition: "Diagnose each issue with a product that keeps failing its tests or its customers, so that what has gone wrong with a product that keeps failing its tests or its customers is put right, and does not come back. What went wrong is stated by nonconformance trend, which activity 4.3.3.5 computes. Whom it harms, and how badly, is stated by the lot record and the support case record. Why it happened is stated by a corrective action request that activity 4.3.3.6 raises. What puts it right is stated by the corrective action record. Who answers for it is stated by the corrective action record. That it is over is shown by the corrective action record. It starts when the nonconformance trend record is written, the inspection record is written or the lot record is written. It reads the nonconformance trend, inspection, lot, production order and support case records. It is held to the function switch record and the rule that no result is reported from equipment past its calibration date. The supply chain agent performs it. It raises a corrective action request."
export const e4_3_3_6: Element = {
  id: "4.3.3.6", level: 4, parent: E4_3_3,
  pcf_id: 12046,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.46), content: proposed("diagnose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: Lot, words: "a product that keeps failing its tests or its customers" }, {
    what: proposed({ computed: NonconformanceTrendComputation, from: E4_3_3_5 }, TEMPLATE_DRAFT),
    harmed: proposed([{ record: Lot }, { record: SupportCase }], TEMPLATE_DRAFT),
    cause: proposed({ request: CorrectiveActionRequest, raised_by: E4_3_3_6 }, TEMPLATE_DRAFT),
    fix: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    owner: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CorrectiveActionRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: NonconformanceTrend, place: "inside" },
    { record: Inspection, place: "inside" },
    { record: Lot, place: "inside" },
    { record: ProductionOrder, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to find the primary cause of the problem to determine what happened , why , and how to reduce the likelihood that it will happen again", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
