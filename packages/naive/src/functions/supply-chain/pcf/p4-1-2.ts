// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e4_1_2: Element = {
  id: "4.1.2", level: 3, parent: "4.1",
  apqc: { pcf_id: 10222, name: "Manage demand for products", definition: "Forecasting demand for products using secondary research and customer feedback. Refine these forecasts. Inspect the approach used in creating forecasts, and determine its accuracy." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.38), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"3.3.3","kind":"input"},{"to":"3.3.8","kind":"input"},{"to":"3.4.3","kind":"input"},{"to":"4.1.3","kind":"input"},{"to":"4.1.4","kind":"input"},{"to":"13.8.10","kind":"input"},{"to":"1.2.7","kind":"input"},{"to":"4.1.1","kind":"input"},{"to":"4.2.2","kind":"input"},{"to":"2.3.3","kind":"input"},{"to":"3.2.3","kind":"input"},{"to":"3.3.1","kind":"input"},{"to":"9.1.2","kind":"input"},{"to":"1.3.1","kind":"input"},{"to":"2.1.1","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e4_1_2_1: Element = {
  id: "4.1.2.1", level: 4, parent: "4.1.2",
  apqc: { pcf_id: 10235, name: "Develop baseline demand forecasts", definition: "Identify the bedrock levels of market demand anticipated for the organization's products/services. Estimate future demand for product and services using historical data, analysis of the market environment and any externalities, etc. to create ex ante approximations. This includes operation planning." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to create ex ante approximations", DEFINITION_CUE, 0.7, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e4_1_2_2: Element = {
  id: "4.1.2.2", level: 4, parent: "4.1.2",
  apqc: { pcf_id: 10236, name: "Collaborate demand with customers", definition: "Working closely with the organization's customers to understand their drives and behavior, with the objective of estimating future demand. Reach out to customers through various means to understand their behavior patterns, usage elasticity, and degree of variability--and ultimately determine demand for each offering." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.33), content: proposed("collaborate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":"various means to understand their behavior patterns"}, DEFINITION_CUE, 0.92, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e4_1_2_3: Element = {
  id: "4.1.2.3", level: 4, parent: "4.1.2",
  apqc: { pcf_id: 10237, name: "Develop demand consensus forecast", definition: "Arriving at a consensus over the forecasted levels of demand for products/services. Consensus is achieved by juxtaposing decisions developed in the baseline forecast with those reached at by collaborating with customers. Enlist senior-level decision makers of the sales and marketing functions." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.45), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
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

export const e4_1_2_4: Element = {
  id: "4.1.2.4", level: 4, parent: "4.1.2",
  apqc: { pcf_id: 10238, name: "Determine available to promise", definition: "Identify the volume of products/services that may be committed for delivery to fulfill sales. Figure out the amount of stock available. Forecast its volumes." },
  verb: { generic: hole("not derived yet"), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["decision"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to promise", DEFINITION_CUE, 0.72, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e4_1_2_5: Element = {
  id: "4.1.2.5", level: 4, parent: "4.1.2",
  apqc: { pcf_id: 10239, name: "Monitor activity against demand forecast and revise forecast", definition: "Picking out any activity that deviates from the forecast, and adjusting it. Closely track and study the levels of demand as they emerge. Refine the consensus forecast as needed." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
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

export const e4_1_2_6: Element = {
  id: "4.1.2.6", level: 4, parent: "4.1.2",
  apqc: { pcf_id: 10240, name: "Evaluate and revise demand forecasting approach", definition: "Examining the methodology used to estimate future demand. Refine it in light of current market realities and demand." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to estimate future demand", DEFINITION_CUE, 0.71, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e4_1_2_7: Element = {
  id: "4.1.2.7", level: 4, parent: "4.1.2",
  apqc: { pcf_id: 10241, name: "Measure demand forecast accuracy", definition: "Calculating and inspecting the accuracy of demand forecasts. Use metrics to check the reliability of the forecasts created." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to check the reliability of the forecasts created", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
