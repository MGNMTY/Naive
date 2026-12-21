// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E3_3_3 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_2, E5_2_1, E5_2_2 } from "./handles.ts";
import { E7_1_2, E7_7_8 } from "../../human-capital/pcf/handles.ts";
import { E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { owed } from "../../../records/record-type.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 20041, name: "Manage service delivery resource demand"
// APQC PCF 8.0, element 20041, definition: "Ensuring necessary resources are maintained through monitoring pipeline, developing forecasts, and collaborating with customers. Determine skills needed for service deliver and forecast customer orders. Monitor forecasted orders and modify if where needed. Measure forecast accuracy."
export const e5_2_1: Element = {
  id: "5.2.1", level: 3, parent: E5_2,
  pcf_id: 20041,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E5_2_2,"kind":"input"},{"to":E7_1_2,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E3_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20042, name: "Monitor pipeline"
// APQC PCF 8.0, element 20042, definition: "Tracking potential opportunities as they move through the various stages of the pipeline."
export const e5_2_1_1: Element = {
  id: "5.2.1.1", level: 4, parent: E5_2_1,
  pcf_id: 20042,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20043, name: "Develop baseline forecasts"
// APQC PCF 8.0, element 20043, definition: "Identifying the demand anticipated for the organization's services. Estimate future demand for services using historical data, analysis of the market environment, and external data."
export const e5_2_1_2: Element = {
  id: "5.2.1.2", level: 4, parent: E5_2_1,
  pcf_id: 20043,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: owed("historical-data", "record-type", "a phrase of APQC's definition, not a record type", "historical data"), "place":"inside"}], DEFINITION_CUE, 1, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20044, name: "Collaborate with customers"
// APQC PCF 8.0, element 20044, definition: "Providing a collaborative meeting in which to engage the customer to understand the scope of their needs and constructing solutions based on need and constraints."
export const e5_2_1_3: Element = {
  id: "5.2.1.3", level: 4, parent: E5_2_1,
  pcf_id: 20044,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("collaborate", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20045, name: "Develop consensus forecast"
// APQC PCF 8.0, element 20045, definition: "Arriving at a consensus over the forecasted levels of demand for services by analyzing baseline forecasts and customer input."
export const e5_2_1_4: Element = {
  id: "5.2.1.4", level: 4, parent: E5_2_1,
  pcf_id: 20045,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20046, name: "Determine availability of skills to deliver on current and forecast customer orders"
// APQC PCF 8.0, element 20046, definition: "Identifying what skillset is necessary for the delivery of opportunities. Determine the forecast of customer orders based upon those skillsets and the resources available."
export const e5_2_1_5: Element = {
  id: "5.2.1.5", level: 4, parent: E5_2_1,
  pcf_id: 20046,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: owed("those-skillsets", "record-type", "a phrase of APQC's definition, not a record type", "those skillsets"), "place":"inside"}], DEFINITION_CUE, 0.83, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to deliver on current and forecast customer orders", DEFINITION_CUE, 0.89, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20047, name: "Monitor activity against forecast and revise forecast"
// APQC PCF 8.0, element 20047, definition: "Overseeing all activities necessary to deliver services to customer. Revise forecast to account for any issues that may arise. This could be changes in market trend, resource changes, etc."
export const e5_2_1_6: Element = {
  id: "5.2.1.6", level: 4, parent: E5_2_1,
  pcf_id: 20047,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to deliver services to customer", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20048, name: "Evaluate and revise forecasting approach"
// APQC PCF 8.0, element 20048, definition: "Recognizing potential problems in the current forecast and making the necessary changes to align the forecast meet demand."
export const e5_2_1_7: Element = {
  id: "5.2.1.7", level: 4, parent: E5_2_1,
  pcf_id: 20048,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20049, name: "Measure forecast accuracy"
// APQC PCF 8.0, element 20049, definition: "Analyzing forecasting against actuals to determine accuracy. Modify forecasting to align with actual need."
export const e5_2_1_8: Element = {
  id: "5.2.1.8", level: 4, parent: E5_2_1,
  pcf_id: 20049,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to determine accuracy", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};
