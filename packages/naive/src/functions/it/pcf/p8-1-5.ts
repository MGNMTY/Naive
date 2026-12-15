// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e8_1_5: Element = {
  id: "8.1.5", level: 3, parent: "8.1",
  apqc: { pcf_id: 20632, name: "Develop and manage IT service levels", definition: "Establishing and maintaining service levels for the provision of IT services and solutions. Design and maintain the IT services and solution catalogue, as well as service level agreements. Evaluate the performance of IT service level agreements. Communicate the results to the management." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.59), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"5.3.3","kind":"control"},{"to":"5.4.2","kind":"control"}], PAIRWISE_ARROWS, 0.97),
};

export const e8_1_5_1: Element = {
  id: "8.1.5.1", level: 4, parent: "8.1.5",
  apqc: { pcf_id: 20633, name: "Understand IT service requirements", definition: "Understand requirements related to information technology services considering enterprise-level effects and understand potential achievements in the business environment." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.51), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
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

export const e8_1_5_2: Element = {
  id: "8.1.5.2", level: 4, parent: "8.1.5",
  apqc: { pcf_id: 20634, name: "Forecast IT service demand", definition: "Forecasting demand for IT services using current business growth, research, and customer feedback. Refine these forecasts, inspect the approach used in creating forecasts, and determine its accuracy." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("forecast", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed(["current business growth"], DEFINITION_CUE, 1, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_1_5_3: Element = {
  id: "8.1.5.3", level: 4, parent: "8.1.5",
  apqc: { pcf_id: 20635, name: "Maintain IT services catalog", definition: "Maintain information about IT deliverables, prices, contact points, and processes for requesting a service." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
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

export const e8_1_5_4: Element = {
  id: "8.1.5.4", level: 4, parent: "8.1.5",
  apqc: { pcf_id: 20636, name: "Define service level agreement", definition: "Designing and maintaining commitment of service by performance evaluation of IT services and communicate the results to the management." },
  verb: { generic: hole("not derived yet"), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

export const e8_1_5_5: Element = {
  id: "8.1.5.5", level: 4, parent: "8.1.5",
  apqc: { pcf_id: 20637, name: "Maintain IT customer contracts", definition: "Maintaining and documenting commitment of service to staff for information technology contracts including providing software or hardware solution through communication channels like phone, email, and on-site services." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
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

export const e8_1_5_6: Element = {
  id: "8.1.5.6", level: 4, parent: "8.1.5",
  apqc: { pcf_id: 20638, name: "Negotiate and establish service level agreements", definition: "Establish a service level agreement, which is a negotiated agreement designed to create a common understanding about services, priorities, and responsibilities." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("negotiate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to create a common understanding about services , priorities , and responsibilities", DEFINITION_CUE, 0.99),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_1_5_7: Element = {
  id: "8.1.5.7", level: 4, parent: "8.1.5",
  apqc: { pcf_id: 20640, name: "Develop and maintain improvement processes", definition: "Conveying the improvement opportunities for the business and level of IT services. Leverage the results obtained from the performance metrics of the business and IT service levels to identify and recognize any opportunities that would improve or enhance the efficiency of the business and IT service-level structure. Communicate these opportunities to management in order for the improvements to take effect." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed(["the performance metrics of the business"], DEFINITION_CUE, 0.98, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to identify and recognize any opportunities that would improve or enhance the efficiency of the business and IT service - level structure", DEFINITION_CUE, 0.78),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
