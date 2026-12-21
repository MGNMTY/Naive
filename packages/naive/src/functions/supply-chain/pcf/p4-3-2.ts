// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E3_5_6, E3_5_7, E3_5_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { E4_1_5, E4_3, E4_3_2, E4_3_2_5, E4_3_3, E4_3_4, E4_4_3, E4_4_4 } from "./handles.ts";
import { E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { E9_1_3, E9_11_3 } from "../../finance/pcf/handles.ts";
import { E10_4_3 } from "../../assets/pcf/handles.ts";
import { E13_3_2, E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";
import { owed } from "../../../records/record-type.ts";

// APQC PCF 8.0, element 10304, name: "Produce/Assemble product"
// APQC PCF 8.0, element 10304, definition: "Manufacturing the product. Convert the raw materials to develop consumer-ready products. Manage the raw materials to implement the detailed production schedule. Reproduce defectives to establish and remediate cause. Ensure production optimization and benchmark performance. Suggested KPIs"
export const e4_3_2: Element = {
  id: "4.3.2", level: 3, parent: E4_3,
  pcf_id: 10304,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.52), content: proposed("produce", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to establish and remediate cause", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: proposed([{"to":E3_5_6,"kind":"input"},{"to":E4_3_3,"kind":"input"},{"to":E4_3_4,"kind":"input"},{"to":E4_4_4,"kind":"input"},{"to":E5_4_3,"kind":"input"},{"to":E10_4_3,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E3_5_8,"kind":"input"},{"to":E4_4_3,"kind":"input"},{"to":E9_1_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E4_1_5,"kind":"input"},{"to":E9_11_3,"kind":"input"},{"to":E13_3_2,"kind":"input"},{"to":E3_5_7,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10310, name: "Manage raw material inventory"
// APQC PCF 8.0, element 10310, definition: "Administering the inventory of raw materials. Manage the total cost of all component parts in stock but not yet used. Manage the cost of the direct materials (i.e., materials incorporated into the final product) and indirect materials (i.e., materials not incorporated into the final product but consumed during the production process)."
export const e4_3_2_1: Element = {
  id: "4.3.2.1", level: 4, parent: E4_3_2,
  pcf_id: 10310,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10311, name: "Execute detailed line schedule"
// APQC PCF 8.0, element 10311, definition: "Creating and implementing the detailed line production schedule on the ground level."
export const e4_3_2_2: Element = {
  id: "4.3.2.2", level: 4, parent: E4_3_2,
  pcf_id: 10311,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("execute", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10319, name: "Report maintenance issues"
// APQC PCF 8.0, element 10319, definition: "Recording and reporting any deviations or issues in the maintenance schedule, in the performance to the production management team, and for unplanned maintenance."
export const e4_3_2_3: Element = {
  id: "4.3.2.3", level: 4, parent: E4_3_2,
  pcf_id: 10319,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10313, name: "Rerun defective items"
// APQC PCF 8.0, element 10313, definition: "Reproducing the items produced defectively. Assess the produced items by conducting quality and standardization tests in order to diagnose any discrepancies. Reproduce defective items."
export const e4_3_2_4: Element = {
  id: "4.3.2.4", level: 4, parent: E4_3_2,
  pcf_id: 10313,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("rerun", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("diagnose any discrepancies", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19566, name: "Monitor and optimize production process"
// APQC PCF 8.0, element 19566, definition: "Integrating different resources in the production process: material, personnel, equipment, robotics, etc. Includes automating and controlling the plant, performing advanced process control and real-time optimization. This activity also includes managing plant alarms and alerts."
export const e4_3_2_5: Element = {
  id: "4.3.2.5", level: 4, parent: E4_3_2,
  pcf_id: 19566,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 19567, name: "Automate and control plant"
// APQC PCF 8.0, element 19567, definition: "Creating and applying technology to monitor and control the production and delivery of products and services. Automation involves a broad range of technologies."
export const e4_3_2_5_1: Element = {
  id: "4.3.2.5.1", level: 5, parent: E4_3_2_5,
  pcf_id: 19567,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.61), content: proposed("automate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to monitor and control the production and delivery of products and services", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19568, name: "Perform advanced process control"
// APQC PCF 8.0, element 19568, definition: "Including a broad range of techniques and technologies implemented within industrial process control systems that are routinely reviewed, audited, and improved, advanced process controls typically address particular performance or economic improvement opportunities. An advanced set of process control measures can be used to reduce variation and identify primary improvement options. Results of analysis are fed back into process design for incorporation into production."
export const e4_3_2_5_2: Element = {
  id: "4.3.2.5.2", level: 5, parent: E4_3_2_5,
  pcf_id: 19568,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to reduce variation and identify primary improvement options", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19569, name: "Perform real-time optimization"
// APQC PCF 8.0, element 19569, definition: "Helping organizations increase performance and efficiency, real-time optimization is a category of closed-loop process control that aims at optimizing process performance in real time for systems. It is normally built upon model-based optimization systems and is usually large scale. Real- time optimization automatically detects errors, and can modify and eliminate both random and non-random errors, as well as analyze and monitor all systems involved."
export const e4_3_2_5_3: Element = {
  id: "4.3.2.5.3", level: 5, parent: E4_3_2_5,
  pcf_id: 19569,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("optimizate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":owed("model-based-optimization-systems", "role", "a phrase of APQC's definition, not a role", "model - based optimization systems"),"place":"inside"}, DEFINITION_CUE, 0.89),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19570, name: "Manage plant alarms and alerts"
// APQC PCF 8.0, element 19570, definition: "Applying human factors and instrumentation engineering and systems thinking to manage the design of an alarm or alert system to increase its usability. Typical challenges include having too many alarms in a plant, poorly designed alarms/alerts, improperly set alarm/alert points, unclear alarm/alert messages, etc. Poor alarm management is one of the leading causes of unplanned downtime."
export const e4_3_2_5_4: Element = {
  id: "4.3.2.5.4", level: 5, parent: E4_3_2_5,
  pcf_id: 19570,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.63), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to manage the design of an alarm or alert system to increase its usability", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10314, name: "Assess production performance"
// APQC PCF 8.0, element 10314, definition: "Analyzing and benchmarking the production process to judge its effectiveness and efficiency. Create production metrics to numerically calculate the performance of the production process."
export const e4_3_2_6: Element = {
  id: "4.3.2.6", level: 4, parent: E4_3_2,
  pcf_id: 10314,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to judge its effectiveness and efficiency", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
