// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_3_7 } from "../../strategy/pcf/handles.ts";
import { E3_2, E3_2_5 } from "./handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E13_4_1, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";
import { owed } from "../../../records/record-type.ts";

// APQC PCF 8.0, element 20006, name: "Analyze and manage channel performance"
// APQC PCF 8.0, element 20006, definition: "Monitoring marketing and distribution efforts of all channels individually and as a network. Re-distribute or add resources to channels that perform better than expected. Purge or consolidate under-performing channels, and find more promising replacements."
export const e3_2_5: Element = {
  id: "3.2.5", level: 3, parent: E3_2,
  pcf_id: 20006,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E1_3_7,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_8_10,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 16573, name: "Establish channel-specific measures and targets"
// APQC PCF 8.0, element 16573, definition: "Determining measurable parameters to be used for comparing the performance of different marketing channels. Decide on benchmarks and values for optimum or desired performance."
export const e3_2_5_1: Element = {
  id: "3.2.5.1", level: 4, parent: E3_2_5,
  pcf_id: 16573,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.69), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to be used for comparing the performance of different marketing channels", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16574, name: "Monitor and report performance"
// APQC PCF 8.0, element 16574, definition: "Tracking trends and changes in performance inside individual marketing channels and in channels collectively. Summarize and document results. Alert relevant parties about significant or unexpected deviations from expected behaviors."
export const e3_2_5_2: Element = {
  id: "3.2.5.2", level: 4, parent: E3_2_5,
  pcf_id: 16574,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.59), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: proposed([{"ref":owed("expected-behaviors", "control", "a phrase of APQC's definition, not a control", "expected behaviors"),"source":"APQC definition"}], DEFINITION_CUE, 0.83, ["grounded"]),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16575, name: "Monitor and report events influencing factors"
// APQC PCF 8.0, element 16575, definition: "Analyzing the factors and circumstances that influence desired outcomes. Communicate core findings to relevant parties."
export const e3_2_5_3: Element = {
  id: "3.2.5.3", level: 4, parent: E3_2_5,
  pcf_id: 16575,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.65), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 16500, name: "Analyze channel performance"
// APQC PCF 8.0, element 16500, definition: "Conducting an analysis to review channel performance with respect to chosen metrics, benchmarks and performance targets [16573]. Compare to past performance and forecasts for the channel."
export const e3_2_5_4: Element = {
  id: "3.2.5.4", level: 4, parent: E3_2_5,
  pcf_id: 16500,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 16501, name: "Develop plan for channel improvements"
// APQC PCF 8.0, element 16501, definition: "Devising a course of action to be taken to improve under-performing channels and to promote or expand channels that surpass expectations."
export const e3_2_5_5: Element = {
  id: "3.2.5.5", level: 4, parent: E3_2_5,
  pcf_id: 16501,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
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
