// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e13_7_3: Element = {
  id: "13.7.3", level: 3, parent: "13.7",
  apqc: { pcf_id: 20147, name: "Evaluate performance", definition: "Assessing process data, measures, and trends in an effort to evaluate process performance and identify possible improvements." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"1.3.7","kind":"input"},{"to":"11.3.1","kind":"input"},{"to":"13.1.5","kind":"input"},{"to":"13.4.1","kind":"input"},{"to":"13.8.11","kind":"input"},{"to":"13.8.10","kind":"input"},{"to":"1.3.1","kind":"input"},{"to":"4.1.1","kind":"input"},{"to":"5.1.2","kind":"input"},{"to":"4.1.8","kind":"input"},{"to":"5.1.1","kind":"input"},{"to":"8.2.5","kind":"input"},{"to":"13.3.2","kind":"input"},{"to":"13.4.4","kind":"input"},{"to":"13.7.1","kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

export const e13_7_3_1: Element = {
  id: "13.7.3.1", level: 4, parent: "13.7.3",
  apqc: { pcf_id: 10270, name: "Establish performance indicators (measures)", definition: "Designing key measures that analyze and interpret how effectively the business is achieving its objectives." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e13_7_3_2: Element = {
  id: "13.7.3.2", level: 4, parent: "13.7.3",
  apqc: { pcf_id: 10271, name: "Establish monitoring frequency", definition: "Deciding on the appropriate amount of supervisions that are needed to effectively assess the performance of business plans." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e13_7_3_3: Element = {
  id: "13.7.3.3", level: 4, parent: "13.7.3",
  apqc: { pcf_id: 20148, name: "Collect performance data", definition: "Consolidating acquired metrics and trends. Provide data that can be benchmarked against historical data." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("collect", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e13_7_3_4: Element = {
  id: "13.7.3.4", level: 4, parent: "13.7.3",
  apqc: { pcf_id: 10272, name: "Calculate performance measures", definition: "Measuring the performance of process planning. Quantify the performance, record results of the performance tests, and report them to the appropriate authority." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.47), content: proposed("calculate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e13_7_3_5: Element = {
  id: "13.7.3.5", level: 4, parent: "13.7.3",
  apqc: { pcf_id: 10273, name: "Identify performance trends", definition: "Recognizing the trends in performance. Carefully and strategically assess the results in order to effectively spot the trends." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.65), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("effectively spot the trends", DEFINITION_CUE, 0.71, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e13_7_3_6: Element = {
  id: "13.7.3.6", level: 4, parent: "13.7.3",
  apqc: { pcf_id: 10274, name: "Analyze performance", definition: "Evaluating the gaps between achieved and benchmarked performance. Analyze how performance differs from the optimal or expected performance." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e13_7_3_7: Element = {
  id: "13.7.3.7", level: 4, parent: "13.7.3",
  apqc: { pcf_id: 10275, name: "Prepare performance reports", definition: "Creating reports that systematically record and represent the performance planning. Construct a detailed report specifying the performance, and include indicators such as the performance gaps, performance trends, and analysis." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e13_7_3_8: Element = {
  id: "13.7.3.8", level: 4, parent: "13.7.3",
  apqc: { pcf_id: 10276, name: "Develop performance improvement plan", definition: "Using performance indicators to report, analyze, and create a detailed performance improvement plan to bridge the performance gaps." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
