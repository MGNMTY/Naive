// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e8_2_5: Element = {
  id: "8.2.5", level: 3, parent: "8.2",
  apqc: { pcf_id: 20682, name: "Control IT management system", definition: "Regulating the IT management system through performance measures, governance, analysis, and monitoring through a variety of analytic tools. Evaluate IT finances, resource, services, projects, and value for report out." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("control", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":"a variety of analytic tools"}, DEFINITION_CUE, 1, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.8.10","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e8_2_5_1: Element = {
  id: "8.2.5.1", level: 4, parent: "8.2.5",
  apqc: { pcf_id: 20683, name: "Determine IT performance measures", definition: "Determining measures for evaluating the performance of IT services in the organization. Establish key performance indicators, including the IT services performance index." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["decision"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_2_5_2: Element = {
  id: "8.2.5.2", level: 4, parent: "8.2.5",
  apqc: { pcf_id: 20684, name: "Define IT control points and assurance procedures governance model", definition: "Establishing a governance model with its own structure and functions from where full or partial control can be exercised over the entire IT management system. Specify evaluation and quality control procedures in the structure." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

export const e8_2_5_3: Element = {
  id: "8.2.5.3", level: 4, parent: "8.2.5",
  apqc: { pcf_id: 20685, name: "Monitor and analyze overall IT performance", definition: "Monitoring and analyzing information technology performance measures to ensure timely completion, and that quality assurance is met at all steps of IT services." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure timely completion", DEFINITION_CUE, 0.98, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_2_5_4: Element = {
  id: "8.2.5.4", level: 4, parent: "8.2.5",
  apqc: { pcf_id: 20686, name: "Monitor and analyze IT financial performance", definition: "Checking and analyzing predetermined financial targets and timelines of IT management system. Monitoring their profitability, feasibility, and consistency. Study the revenues generated." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.67), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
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

export const e8_2_5_5: Element = {
  id: "8.2.5.5", level: 4, parent: "8.2.5",
  apqc: { pcf_id: 20687, name: "Monitor and analyze IT value and benefits", definition: "Examining and analyzing the value and benefits of IT service management to ensure benefits outweigh incurred costs." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to ensure benefits", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_2_5_6: Element = {
  id: "8.2.5.6", level: 4, parent: "8.2.5",
  apqc: { pcf_id: 20688, name: "Optimize IT resource allocation", definition: "Create process to assign and manage IT assets that support organization's strategic goals." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.46), content: proposed("optimize", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to assign and manage IT assets that support organization 's strategic goals", DEFINITION_CUE, 0.8),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_2_5_7: Element = {
  id: "8.2.5.7", level: 4, parent: "8.2.5",
  apqc: { pcf_id: 20689, name: "Manage IT projects and services interdependencies", definition: "Manage capabilities required for the successful delivery of information technology projects, which, by extension, affect the success of the overall IT services." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

export const e8_2_5_8: Element = {
  id: "8.2.5.8", level: 4, parent: "8.2.5",
  apqc: { pcf_id: 20690, name: "Report IT service and project performance", definition: "Process of collecting, analyzing, and reporting information regarding the performance of IT services and projects." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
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

export const e8_2_5_9: Element = {
  id: "8.2.5.9", level: 4, parent: "8.2.5",
  apqc: { pcf_id: 20692, name: "Select, deploy, and operate IT performance analytics tools", definition: "Select, establish, and operate analytics tool to analyze data and extract actionable and commercially relevant information on IT performance to evaluate or increase performance." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.57), content: proposed("deploy", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to analyze data and extract actionable and commercially relevant information on IT performance to evaluate or increase performance", DEFINITION_CUE, 0.99, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
