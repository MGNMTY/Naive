// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_3_1, E1_3_7 } from "../../strategy/pcf/handles.ts";
import { E4_1_1, E4_1_8 } from "../../supply-chain/pcf/handles.ts";
import { E5_1_1, E5_1_2 } from "../../service-delivery/pcf/handles.ts";
import { E8_2_5 } from "../../it/pcf/handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E13_1_5, E13_3_2, E13_4_1, E13_4_4, E13_7, E13_7_1, E13_7_3, E13_8_10, E13_8_11 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 20147, name: "Evaluate performance"
// APQC PCF 8.0, element 20147, definition: "Assessing process data, measures, and trends in an effort to evaluate process performance and identify possible improvements."
export const e13_7_3: Element = {
  id: "13.7.3", level: 3, parent: E13_7,
  pcf_id: 20147,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E1_3_7,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E4_1_1,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E4_1_8,"kind":"input"},{"to":E5_1_1,"kind":"input"},{"to":E8_2_5,"kind":"input"},{"to":E13_3_2,"kind":"input"},{"to":E13_4_4,"kind":"input"},{"to":E13_7_1,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10270, name: "Establish performance indicators (measures)"
// APQC PCF 8.0, element 10270, definition: "Designing key measures that analyze and interpret how effectively the business is achieving its objectives."
export const e13_7_3_1: Element = {
  id: "13.7.3.1", level: 4, parent: E13_7_3,
  pcf_id: 10270,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10271, name: "Establish monitoring frequency"
// APQC PCF 8.0, element 10271, definition: "Deciding on the appropriate amount of supervisions that are needed to effectively assess the performance of business plans."
export const e13_7_3_2: Element = {
  id: "13.7.3.2", level: 4, parent: E13_7_3,
  pcf_id: 10271,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20148, name: "Collect performance data"
// APQC PCF 8.0, element 20148, definition: "Consolidating acquired metrics and trends. Provide data that can be benchmarked against historical data."
export const e13_7_3_3: Element = {
  id: "13.7.3.3", level: 4, parent: E13_7_3,
  pcf_id: 20148,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("collect", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10272, name: "Calculate performance measures"
// APQC PCF 8.0, element 10272, definition: "Measuring the performance of process planning. Quantify the performance, record results of the performance tests, and report them to the appropriate authority."
export const e13_7_3_4: Element = {
  id: "13.7.3.4", level: 4, parent: E13_7_3,
  pcf_id: 10272,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.47), content: proposed("calculate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10273, name: "Identify performance trends"
// APQC PCF 8.0, element 10273, definition: "Recognizing the trends in performance. Carefully and strategically assess the results in order to effectively spot the trends."
export const e13_7_3_5: Element = {
  id: "13.7.3.5", level: 4, parent: E13_7_3,
  pcf_id: 10273,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.65), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("effectively spot the trends", DEFINITION_CUE, 0.71, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10274, name: "Analyze performance"
// APQC PCF 8.0, element 10274, definition: "Evaluating the gaps between achieved and benchmarked performance. Analyze how performance differs from the optimal or expected performance."
export const e13_7_3_6: Element = {
  id: "13.7.3.6", level: 4, parent: E13_7_3,
  pcf_id: 10274,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10275, name: "Prepare performance reports"
// APQC PCF 8.0, element 10275, definition: "Creating reports that systematically record and represent the performance planning. Construct a detailed report specifying the performance, and include indicators such as the performance gaps, performance trends, and analysis."
export const e13_7_3_7: Element = {
  id: "13.7.3.7", level: 4, parent: E13_7_3,
  pcf_id: 10275,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10276, name: "Develop performance improvement plan"
// APQC PCF 8.0, element 10276, definition: "Using performance indicators to report, analyze, and create a detailed performance improvement plan to bridge the performance gaps."
export const e13_7_3_8: Element = {
  id: "13.7.3.8", level: 4, parent: E13_7_3,
  pcf_id: 10276,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
