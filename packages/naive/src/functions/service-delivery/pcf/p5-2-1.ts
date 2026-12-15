// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e5_2_1: Element = {
  id: "5.2.1", level: 3, parent: "5.2",
  apqc: { pcf_id: 20041, name: "Manage service delivery resource demand", definition: "Ensuring necessary resources are maintained through monitoring pipeline, developing forecasts, and collaborating with customers. Determine skills needed for service deliver and forecast customer orders. Monitor forecasted orders and modify if where needed. Measure forecast accuracy." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.7.3","kind":"input"},{"to":"5.2.2","kind":"input"},{"to":"7.1.2","kind":"input"},{"to":"7.7.8","kind":"input"},{"to":"3.3.3","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e5_2_1_1: Element = {
  id: "5.2.1.1", level: 4, parent: "5.2.1",
  apqc: { pcf_id: 20042, name: "Monitor pipeline", definition: "Tracking potential opportunities as they move through the various stages of the pipeline." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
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

export const e5_2_1_2: Element = {
  id: "5.2.1.2", level: 4, parent: "5.2.1",
  apqc: { pcf_id: 20043, name: "Develop baseline forecasts", definition: "Identifying the demand anticipated for the organization's services. Estimate future demand for services using historical data, analysis of the market environment, and external data." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed(["historical data"], DEFINITION_CUE, 1, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e5_2_1_3: Element = {
  id: "5.2.1.3", level: 4, parent: "5.2.1",
  apqc: { pcf_id: 20044, name: "Collaborate with customers", definition: "Providing a collaborative meeting in which to engage the customer to understand the scope of their needs and constructing solutions based on need and constraints." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("collaborate", NAME_PARSE, null, ["grounded"]) },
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

export const e5_2_1_4: Element = {
  id: "5.2.1.4", level: 4, parent: "5.2.1",
  apqc: { pcf_id: 20045, name: "Develop consensus forecast", definition: "Arriving at a consensus over the forecasted levels of demand for services by analyzing baseline forecasts and customer input." },
  verb: { generic: hole("not derived yet"), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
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

export const e5_2_1_5: Element = {
  id: "5.2.1.5", level: 4, parent: "5.2.1",
  apqc: { pcf_id: 20046, name: "Determine availability of skills to deliver on current and forecast customer orders", definition: "Identifying what skillset is necessary for the delivery of opportunities. Determine the forecast of customer orders based upon those skillsets and the resources available." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["decision"], VERB_CLASS, null),
  inputs: proposed(["those skillsets"], DEFINITION_CUE, 0.83, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to deliver on current and forecast customer orders", DEFINITION_CUE, 0.89, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e5_2_1_6: Element = {
  id: "5.2.1.6", level: 4, parent: "5.2.1",
  apqc: { pcf_id: 20047, name: "Monitor activity against forecast and revise forecast", definition: "Overseeing all activities necessary to deliver services to customer. Revise forecast to account for any issues that may arise. This could be changes in market trend, resource changes, etc." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to deliver services to customer", DEFINITION_CUE, 0.95, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e5_2_1_7: Element = {
  id: "5.2.1.7", level: 4, parent: "5.2.1",
  apqc: { pcf_id: 20048, name: "Evaluate and revise forecasting approach", definition: "Recognizing potential problems in the current forecast and making the necessary changes to align the forecast meet demand." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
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

export const e5_2_1_8: Element = {
  id: "5.2.1.8", level: 4, parent: "5.2.1",
  apqc: { pcf_id: 20049, name: "Measure forecast accuracy", definition: "Analyzing forecasting against actuals to determine accuracy. Modify forecasting to align with actual need." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to determine accuracy", DEFINITION_CUE, 0.99, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
