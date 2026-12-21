// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_2_7, E1_3_1 } from "../../strategy/pcf/handles.ts";
import { E2_1_1, E2_3_3 } from "../../products/pcf/handles.ts";
import { E3_2_3, E3_3_1, E3_3_3, E3_3_8, E3_4_3 } from "../../marketing-and-sales/pcf/handles.ts";
import { E4_1, E4_1_1, E4_1_2, E4_1_3, E4_1_4, E4_2_2 } from "./handles.ts";
import { E9_1_2 } from "../../finance/pcf/handles.ts";
import { E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";
import { owed } from "../../../records/record-type.ts";

// APQC PCF 8.0, element 10222, name: "Manage demand for products"
// APQC PCF 8.0, element 10222, definition: "Forecasting demand for products using secondary research and customer feedback. Refine these forecasts. Inspect the approach used in creating forecasts, and determine its accuracy."
export const e4_1_2: Element = {
  id: "4.1.2", level: 3, parent: E4_1,
  pcf_id: 10222,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.38), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E3_3_3,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E3_4_3,"kind":"input"},{"to":E4_1_3,"kind":"input"},{"to":E4_1_4,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E4_1_1,"kind":"input"},{"to":E4_2_2,"kind":"input"},{"to":E2_3_3,"kind":"input"},{"to":E3_2_3,"kind":"input"},{"to":E3_3_1,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E2_1_1,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10235, name: "Develop baseline demand forecasts"
// APQC PCF 8.0, element 10235, definition: "Identify the bedrock levels of market demand anticipated for the organization's products/services. Estimate future demand for product and services using historical data, analysis of the market environment and any externalities, etc. to create ex ante approximations. This includes operation planning."
export const e4_1_2_1: Element = {
  id: "4.1.2.1", level: 4, parent: E4_1_2,
  pcf_id: 10235,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to create ex ante approximations", DEFINITION_CUE, 0.7, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10236, name: "Collaborate demand with customers"
// APQC PCF 8.0, element 10236, definition: "Working closely with the organization's customers to understand their drives and behavior, with the objective of estimating future demand. Reach out to customers through various means to understand their behavior patterns, usage elasticity, and degree of variability--and ultimately determine demand for each offering."
export const e4_1_2_2: Element = {
  id: "4.1.2.2", level: 4, parent: E4_1_2,
  pcf_id: 10236,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.33), content: proposed("collaborate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":owed("various-means-to-understand-their-behavior-patterns", "role", "a phrase of APQC's definition, not a role", "various means to understand their behavior patterns"),"place":"inside"}, DEFINITION_CUE, 0.92, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10237, name: "Develop demand consensus forecast"
// APQC PCF 8.0, element 10237, definition: "Arriving at a consensus over the forecasted levels of demand for products/services. Consensus is achieved by juxtaposing decisions developed in the baseline forecast with those reached at by collaborating with customers. Enlist senior-level decision makers of the sales and marketing functions."
export const e4_1_2_3: Element = {
  id: "4.1.2.3", level: 4, parent: E4_1_2,
  pcf_id: 10237,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.45), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10238, name: "Determine available to promise"
// APQC PCF 8.0, element 10238, definition: "Identify the volume of products/services that may be committed for delivery to fulfill sales. Figure out the amount of stock available. Forecast its volumes."
export const e4_1_2_4: Element = {
  id: "4.1.2.4", level: 4, parent: E4_1_2,
  pcf_id: 10238,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to promise", DEFINITION_CUE, 0.72, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10239, name: "Monitor activity against demand forecast and revise forecast"
// APQC PCF 8.0, element 10239, definition: "Picking out any activity that deviates from the forecast, and adjusting it. Closely track and study the levels of demand as they emerge. Refine the consensus forecast as needed."
export const e4_1_2_5: Element = {
  id: "4.1.2.5", level: 4, parent: E4_1_2,
  pcf_id: 10239,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10240, name: "Evaluate and revise demand forecasting approach"
// APQC PCF 8.0, element 10240, definition: "Examining the methodology used to estimate future demand. Refine it in light of current market realities and demand."
export const e4_1_2_6: Element = {
  id: "4.1.2.6", level: 4, parent: E4_1_2,
  pcf_id: 10240,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to estimate future demand", DEFINITION_CUE, 0.71, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10241, name: "Measure demand forecast accuracy"
// APQC PCF 8.0, element 10241, definition: "Calculating and inspecting the accuracy of demand forecasts. Use metrics to check the reliability of the forecasts created."
export const e4_1_2_7: Element = {
  id: "4.1.2.7", level: 4, parent: E4_1_2,
  pcf_id: 10241,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to check the reliability of the forecasts created", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
