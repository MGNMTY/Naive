// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_1_5, E13_4_1, E13_7, E13_7_1, E13_7_2, E13_8_6, E13_8_10, E13_8_11 } from "./handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E5_1_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_2_2, E1_2_3, E1_2_6, E1_2_7, E1_3_1, E1_3_3, E1_3_7 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { PublicSourcesOnlyControl } from "../../metamodel/owed-controls.ts";
import { BenchmarkSourcesDecision } from "../../metamodel/owed-decisions.ts";
import { ChangeRequest } from "../../metamodel/owed-requests.ts";
import { CapabilitiesAgent, Founder } from "../../metamodel/owed-roles.ts";
import { BenchmarkReviewDue, MeasureReachedYearOfReadings } from "../../metamodel/owed-triggers.ts";
import { BenchmarkComparison } from "../../../records/types/benchmark-comparison.record.ts";
import { IndustryAnatomy } from "../../../records/types/industry-anatomy.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";

// APQC PCF 8.0, element 11072, name: "Benchmark performance"
// APQC PCF 8.0, element 11072, definition: "Comparing organizational performance internally or externally with other organizations."
export const e13_7_2: Element = {
  id: "13.7.2", level: 3, parent: E13_7,
  pcf_id: 11072,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("benchmark", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: BenchmarkComparison, type: "stored", place: "inside" },
    { record: BenchmarkSourcesDecision, type: "stored", place: "inside" },
    { record: ChangeRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicSourcesOnlyControl, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: MeasureReachedYearOfReadings },
    { kind: "schedule", ref: BenchmarkReviewDue },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E1_2_3,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_7,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_7_1,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E1_2_6,"kind":"input"},{"to":E1_3_3,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 11083, name: "Conduct performance assessments"
// APQC PCF 8.0, element 11083, definition: "Measuring, researching, and recording the performance of people, processes, mechanisms, or other areas of the business that the organization wants to benchmark or track."
export const e13_7_2_1: Element = {
  id: "13.7.2.1", level: 4, parent: E13_7_2,
  pcf_id: 11083,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.41), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BenchmarkComparison, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to benchmark or track", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11084, name: "Develop benchmarking capabilities"
// APQC PCF 8.0, element 11084, definition: "Improving an organization's ability to compare its performance internally or externally and maintaining benchmarking relationships with other organizations. Train staff in benchmarking. Develop technological solutions or other materials to aid benchmarking efforts. Consult with external entities to gain knowledge or tools to help benchmark."
export const e13_7_2_2: Element = {
  id: "13.7.2.2", level: 4, parent: E13_7_2,
  pcf_id: 11084,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.67), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BenchmarkSourcesDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicSourcesOnlyControl, source: E13_7_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11085, name: "Conduct internal and external benchmarking"
// APQC PCF 8.0, element 11085, definition: "Benchmarking internal processes and against external competitors."
export const e13_7_2_3: Element = {
  id: "13.7.2.3", level: 4, parent: E13_7_2,
  pcf_id: 11085,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.43), content: proposed("benchmark", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BenchmarkComparison, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: BenchmarkSourcesDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicSourcesOnlyControl, source: E13_7_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11087, name: "Conduct gap analysis"
// APQC PCF 8.0, element 11087, definition: "Examining performance against benchmarked organizations or entities. Determine how much performance needs to change to meet expectations. Reach strategic goals."
export const e13_7_2_4: Element = {
  id: "13.7.2.4", level: 4, parent: E13_7_2,
  pcf_id: 11087,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.55), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BenchmarkComparison, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: BenchmarkComparison, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet expectations", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11088, name: "Establish need for change"
// APQC PCF 8.0, element 11088, definition: "Establishing a need for changing the performance of the organization. Make use of the gap analysis results in order to define the need for change."
export const e13_7_2_5: Element = {
  id: "13.7.2.5", level: 4, parent: E13_7_2,
  pcf_id: 11088,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.68), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: BenchmarkComparison, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
