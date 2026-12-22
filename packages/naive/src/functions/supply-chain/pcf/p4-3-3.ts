// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4, E4_3, E4_3_3, E4_3_4 } from "./handles.ts";
import { E13_1_4, E13_1_5, E13_3_2, E13_3_3, E13_4_4, E13_7_3, E13_8_3, E13_8_5, E13_8_6, E13_8_10, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E12_4_4 } from "../../external-relationships/pcf/handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { NonconformanceTrendComputation } from "../../metamodel/owed-computations.ts";
import { FunctionSwitchControl, NoResultReportedFromEquipmentPastItsCalibrationDateControl } from "../../metamodel/owed-controls.ts";
import { NonconformanceTrend, QualityStandard } from "../../metamodel/owed-records.ts";
import { CorrectiveActionRequest } from "../../metamodel/owed-requests.ts";
import { SupplyChainAgent } from "../../metamodel/owed-roles.ts";
import { CalibrationDue, InboundDeliveryReceivedForInspection, LotProduced } from "../../metamodel/owed-triggers.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Inspection } from "../../../records/types/inspection.record.ts";
import { Lot } from "../../../records/types/lot.record.ts";
import { ProductionOrder } from "../../../records/types/production-order.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 10369, name: "Perform quality testing"
// APQC PCF 8.0, element 10369, definition: "Executing tests to evaluate the quality of the products manufactured. Calibrate the test equipment. Conduct the actual tests. Record the results and outcomes of the quality test conducted."
export const e4_3_3: Element = {
  id: "4.3.3", level: 3, parent: E4_3,
  pcf_id: 10369,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.51), content: proposed("test", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: proposed("to evaluate the quality of the products", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E13_8_6,"kind":"input"},{"to":E4_3_4,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_3_2,"kind":"input"},{"to":E13_3_3,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_4_4,"kind":"input"},{"to":E13_8_3,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E12_4_4,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_1_4,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10318, name: "Calibrate test equipment"
// APQC PCF 8.0, element 10318, definition: "Regulating the equipment used for performing quality tests. Assess correspondence between the quality testing equipment and the desired quality standards. Ensure the calibration standard is more accurate than the instrument being tested."
export const e4_3_3_1: Element = {
  id: "4.3.3.1", level: 4, parent: E4_3_3,
  pcf_id: 10318,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("calibrate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Inspection, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: QualityStandard, place: "inside" },
    { record: Inspection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10374, name: "Perform testing using the standard testing procedure"
// APQC PCF 8.0, element 10374, definition: "Performing testing using calibrated equipment and in consent with the standard testing procedure, including testing time."
export const e4_3_3_2: Element = {
  id: "4.3.3.2", level: 4, parent: E4_3_3,
  pcf_id: 10374,
  verb: { generic: hole("not derived yet"), content: proposed("test", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20956, name: "Manage quality samples"
// APQC PCF 8.0, element 20956, definition: "Selecting a set of elements from a product lot to draw conclusions or make inferences about the quality of the product lot from which the sample is drawn. Sampling is frequently used because gathering data on every product produced by a company is often impossible, impractical, or too costly to collect."
export const e4_3_3_3: Element = {
  id: "4.3.3.3", level: 4, parent: E4_3_3,
  pcf_id: 20956,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Inspection, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityStandard, place: "inside" },
    { record: Lot, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("a product lot to draw conclusions", DEFINITION_CUE, 0.79, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10375, name: "Record test results"
// APQC PCF 8.0, element 10375, definition: "Documenting the results and outcomes of the quality tests. Track the performance of the production process. Record/Document it to evaluate the qualitative efficiency of the production process. Use electronic devices and software in order to ensure effectiveness in recording the results and outcomes of the test."
export const e4_3_3_4: Element = {
  id: "4.3.3.4", level: 4, parent: E4_3_3,
  pcf_id: 10375,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("record", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 12045, name: "Track and analyze non-conformance trends"
// APQC PCF 8.0, element 12045, definition: "Managing and monitoring the occurrences of problems with a process or product. It is important that nonconformance occurrences are tracked in a standardized way so the data can easily be reviewed to assess the impact of the problem. Ongoing analysis of trends in nonconformance gives an organization the ability to make process changes to reduce the incidence and cost of nonconformances."
export const e4_3_3_5: Element = {
  id: "4.3.3.5", level: 4, parent: E4_3_3,
  pcf_id: 12045,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("track", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: NonconformanceTrend, type: "computed", place: "inside", by: NonconformanceTrendComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Inspection, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to assess the impact of the problem", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 12046, name: "Perform root cause analysis"
// APQC PCF 8.0, element 12046, definition: "Using a technique that helps people answer the question of why a problem occurred in the first place. It seeks to identify the origin of a problem using a specific set of steps, with associated tools, to find the primary cause of the problem to determine what happened, why, and how to reduce the likelihood that it will happen again."
export const e4_3_3_6: Element = {
  id: "4.3.3.6", level: 4, parent: E4_3_3,
  pcf_id: 12046,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.46), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CorrectiveActionRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: NonconformanceTrend, place: "inside" },
    { record: Inspection, place: "inside" },
    { record: Lot, place: "inside" },
    { record: ProductionOrder, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to find the primary cause of the problem to determine what happened , why , and how to reduce the likelihood that it will happen again", DEFINITION_CUE, 1),
  arrows: hole("not derived yet"),
};
