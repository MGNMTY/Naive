// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e13_7_2: Element = {
  id: "13.7.2", level: 3, parent: "13.7",
  apqc: { pcf_id: 11072, name: "Benchmark performance", definition: "Comparing organizational performance internally or externally with other organizations." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("benchmark", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"1.2.3","kind":"input"},{"to":"1.2.7","kind":"input"},{"to":"1.3.7","kind":"input"},{"to":"13.8.10","kind":"input"},{"to":"1.3.1","kind":"input"},{"to":"5.1.2","kind":"input"},{"to":"11.3.1","kind":"input"},{"to":"13.1.5","kind":"input"},{"to":"13.4.1","kind":"input"},{"to":"13.7.1","kind":"input"},{"to":"13.8.11","kind":"input"},{"to":"1.2.2","kind":"input"},{"to":"1.2.6","kind":"input"},{"to":"1.3.3","kind":"input"},{"to":"13.8.6","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e13_7_2_1: Element = {
  id: "13.7.2.1", level: 4, parent: "13.7.2",
  apqc: { pcf_id: 11083, name: "Conduct performance assessments", definition: "Measuring, researching, and recording the performance of people, processes, mechanisms, or other areas of the business that the organization wants to benchmark or track." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.41), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to benchmark or track", DEFINITION_CUE, 0.98, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e13_7_2_2: Element = {
  id: "13.7.2.2", level: 4, parent: "13.7.2",
  apqc: { pcf_id: 11084, name: "Develop benchmarking capabilities", definition: "Improving an organization's ability to compare its performance internally or externally and maintaining benchmarking relationships with other organizations. Train staff in benchmarking. Develop technological solutions or other materials to aid benchmarking efforts. Consult with external entities to gain knowledge or tools to help benchmark." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.67), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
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

export const e13_7_2_3: Element = {
  id: "13.7.2.3", level: 4, parent: "13.7.2",
  apqc: { pcf_id: 11085, name: "Conduct internal and external benchmarking", definition: "Benchmarking internal processes and against external competitors." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.43), content: proposed("benchmark", NAME_PARSE, null, ["grounded"]) },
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

export const e13_7_2_4: Element = {
  id: "13.7.2.4", level: 4, parent: "13.7.2",
  apqc: { pcf_id: 11087, name: "Conduct gap analysis", definition: "Examining performance against benchmarked organizations or entities. Determine how much performance needs to change to meet expectations. Reach strategic goals." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.55), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet expectations", DEFINITION_CUE, 0.95, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e13_7_2_5: Element = {
  id: "13.7.2.5", level: 4, parent: "13.7.2",
  apqc: { pcf_id: 11088, name: "Establish need for change", definition: "Establishing a need for changing the performance of the organization. Make use of the gap analysis results in order to define the need for change." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.68), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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
