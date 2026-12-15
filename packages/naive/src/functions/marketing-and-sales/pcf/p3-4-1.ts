// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e3_4_1: Element = {
  id: "3.4.1", level: 3, parent: "3.4",
  apqc: { pcf_id: 10129, name: "Develop sales forecast", definition: "Developing a sales forecast for the organization's portfolio of offerings, bearing in mind the effect of promotional events, and fine-tuning these in the context of the new forecast. Estimate the future demand for the organization's products/services by analyzing historical information and any promotional activity." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"3.3.3","kind":"input"},{"to":"3.4.3","kind":"input"},{"to":"1.2.7","kind":"input"},{"to":"3.3.8","kind":"input"},{"to":"9.1.2","kind":"input"},{"to":"4.1.3","kind":"input"},{"to":"13.8.10","kind":"input"},{"to":"3.3.2","kind":"input"},{"to":"5.2.2","kind":"input"},{"to":"9.1.1","kind":"input"},{"to":"5.2.1","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e3_4_1_1: Element = {
  id: "3.4.1.1", level: 4, parent: "3.4.1",
  apqc: { pcf_id: 10134, name: "Gather current and historic order information", definition: "Gathering all information about sales orders into an index. Create a directory of all sales orders, whether open or those which have been fulfilled. Track what product/service was ordered, the quantity ordered, who ordered it, the delivery date, the shipping method, the unit price and line total, payment terms, and any discount applied." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.57), content: proposed("gather", NAME_PARSE, null, ["grounded"]) },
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

export const e3_4_1_2: Element = {
  id: "3.4.1.2", level: 4, parent: "3.4.1",
  apqc: { pcf_id: 10135, name: "Analyze sales trends and patterns", definition: "Analyzing sales order data to identify patterns in order to capitalize on emerging trends in the industry or the economy. Closely examine the directory of sales orders. Discern any patterns from this index, which is representative of the demand for the organization's offerings. Identify trends among the various segments of the organization's customer base to create forecasts. Glean patterns from this analysis, including the triangulation of segments that are showing the most growth in demand or those that represent the highest decline revenue, industry-wide trends such as decline/boost in overall demand, and any unusual trends that lie outside of the organization's expectations." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.55), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("capitalize on emerging trends in the industry", DEFINITION_CUE, 0.99, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e3_4_1_3: Element = {
  id: "3.4.1.3", level: 4, parent: "3.4.1",
  apqc: { pcf_id: 10136, name: "Generate sales forecast", definition: "Calculating the future demand for the organization's products/services. Use the trends and patterns identified in the sales data to estimate future demand. Use forecast to prepare for future customer demand and to recalibrate the strategic course of functions and business units." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("generate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to estimate future demand", DEFINITION_CUE, 0.83, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e3_4_1_4: Element = {
  id: "3.4.1.4", level: 4, parent: "3.4.1",
  apqc: { pcf_id: 10137, name: "Analyze historical and planned promotions and events", definition: "Reviewing promotional activities' effect on the sales orders. Analyze all promotional events and campaigns that the organization has already employed or is planning to deploy." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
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
