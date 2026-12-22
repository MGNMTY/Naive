// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_1_5, E13_3, E13_3_2, E13_3_2_1, E13_3_2_2, E13_3_3, E13_4_1, E13_4_4, E13_8_10, E13_8_11 } from "./handles.ts";
import { E12_3_2 } from "../../external-relationships/pcf/handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E1_3_7 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { QualityEvaluationComputation } from "../../metamodel/owed-computations.ts";
import { DispositionDecision } from "../../metamodel/owed-decisions.ts";
import { QualityEvaluation, QualityPlan } from "../../metamodel/owed-records.ts";
import { CapabilitiesAgent, Founder } from "../../metamodel/owed-roles.ts";
import { QualitySampleDue, ReleaseDeployed } from "../../metamodel/owed-triggers.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 17482, name: "Evaluate performance to requirements"
// APQC PCF 8.0, element 17482, definition: "Analyzing if the performance of the quality plan has achieved the estimated and desired requirements. Conduct tests against the quality plan. Assess the results of these tests."
export const e13_3_2: Element = {
  id: "13.3.2", level: 3, parent: E13_3,
  pcf_id: 17482,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: QualityEvaluation, type: "computed", place: "inside", by: QualityEvaluationComputation },
    { record: DispositionDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: QualityPlan, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: QualitySampleDue },
    { kind: "event", ref: ReleaseDeployed },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_1_5,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E1_3_7,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E13_3_3,"kind":"input"},{"to":E13_4_4,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E12_3_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 17483, name: "Test against quality plan"
// APQC PCF 8.0, element 17483, definition: "Examining the quality of organizational processes. Conduct tests. Collect information and data. Record the results of these tests. Determine the dispositions of the test results."
export const e13_3_2_1: Element = {
  id: "13.3.2.1", level: 4, parent: E13_3_2,
  pcf_id: 17483,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("test", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: QualityEvaluation, type: "computed", place: "inside", by: QualityEvaluationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: QualityPlan, source: E13_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 17484, name: "Conduct test and collect data"
// APQC PCF 8.0, element 17484, definition: "Evaluating quality performance through periodic or episodic testing against the established standards for quality characteristics. For periodic testing, design a schedule with sufficient time to make any required adjustments to the process or system to maintain the desired level of quality. For episodic testing, conduct a test whenever a known non-conformance or fault occurs, which results in outputs or outcomes known to be unsatisfactory to performance requirements."
export const e13_3_2_1_1: Element = {
  id: "13.3.2.1.1", level: 5, parent: E13_3_2_1,
  pcf_id: 17484,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.4), content: proposed("conduct", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: QualityEvaluation, type: "computed", place: "inside", by: QualityEvaluationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: QualityPlan, source: E13_3_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 17485, name: "Record result(s)"
// APQC PCF 8.0, element 17485, definition: "Maintaining and recording the results of Test against the quality plan [17483] electronically and in standard formats. Assign ownership to a designated function or role."
export const e13_3_2_1_2: Element = {
  id: "13.3.2.1.2", level: 5, parent: E13_3_2_1,
  pcf_id: 17485,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.69), content: proposed("record", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: QualityEvaluation, type: "computed", place: "inside", by: QualityEvaluationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 17486, name: "Determine disposition of result(s)"
// APQC PCF 8.0, element 17486, definition: "Deciding whether to take any additional actions based on the results of quality tests. Initiate a quarantine disposition and relocated inventory, scrap workflow item and scrap transaction, rework operation, net-able and nonnet-able items, and the activity list."
export const e13_3_2_1_3: Element = {
  id: "13.3.2.1.3", level: 5, parent: E13_3_2_1,
  pcf_id: 17486,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: QualityEvaluation, type: "computed", place: "inside", by: QualityEvaluationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: QualityEvaluation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: QualityPlan, source: E13_3_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 17487, name: "Assess results of tests"
// APQC PCF 8.0, element 17487, definition: "Assessing the significance of the sample. Summarize the results of the test. Recommend improvement actions. Decide what steps to take next."
export const e13_3_2_2: Element = {
  id: "13.3.2.2", level: 4, parent: E13_3_2,
  pcf_id: 17487,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: QualityEvaluation, type: "computed", place: "inside", by: QualityEvaluationComputation },
    { record: DispositionDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: QualityEvaluation, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: QualityPlan, source: E13_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 17488, name: "Assess sample significance"
// APQC PCF 8.0, element 17488, definition: "Assessing the significance of the sample chosen for the test in order to determine whether or not the sample is representative of the larger output or outcome. Determine if the sample meets or does not meet the requirements. Identify the conditions for acceptance, rejection, remediation, and prevention."
export const e13_3_2_2_1: Element = {
  id: "13.3.2.2.1", level: 5, parent: E13_3_2_2,
  pcf_id: 17488,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: QualityEvaluation, type: "computed", place: "inside", by: QualityEvaluationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityPlan, place: "inside" },
    { record: QualityEvaluation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: QualityPlan, source: E13_3_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 17489, name: "Summarize result(s)"
// APQC PCF 8.0, element 17489, definition: "Outlining the major facts and figures of the quality test results in order to provide insights and information. Use charts, tables, statistical test results, and written findings and conclusions in a summary of results."
export const e13_3_2_2_2: Element = {
  id: "13.3.2.2.2", level: 5, parent: E13_3_2_2,
  pcf_id: 17489,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.67), content: proposed("summarize", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: QualityEvaluation, type: "computed", place: "inside", by: QualityEvaluationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: QualityEvaluation, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("provide insights", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 17490, name: "Recommend actions"
// APQC PCF 8.0, element 17490, definition: "Recommending measures for improvement. Assess the summarized results to identify areas which can be improved. Suggest actions to management for improving the quality plan basis on the results of the tests."
export const e13_3_2_2_3: Element = {
  id: "13.3.2.2.3", level: 5, parent: E13_3_2_2,
  pcf_id: 17490,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.43), content: proposed("recommend", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: DispositionDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityEvaluation, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to identify areas which can be improved", DEFINITION_CUE, 0.91, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 17491, name: "Decide next steps"
// APQC PCF 8.0, element 17491, definition: "Selecting the subsequent actions that the organization can adopt for improving the enterprise quality. Select measures and recommended actions for managing the enterprise quality."
export const e13_3_2_2_4: Element = {
  id: "13.3.2.2.4", level: 5, parent: E13_3_2_2,
  pcf_id: 17491,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("decide", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: DispositionDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityEvaluation, place: "inside" },
    { record: DispositionDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: QualityPlan, source: E13_3_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
