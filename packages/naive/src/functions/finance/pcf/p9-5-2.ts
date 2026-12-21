// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E7_7_1, E7_7_7, E7_7_8 } from "../../human-capital/pcf/handles.ts";
import { E9_3_2, E9_3_4, E9_5, E9_5_2, E9_5_3 } from "./handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { owed } from "../../../records/record-type.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 10754, name: "Manage pay"
// APQC PCF 8.0, element 10754, definition: "Managing the total payments made in employees payroll, including bonuses and compensation."
export const e9_5_2: Element = {
  id: "9.5.2", level: 3, parent: E9_5,
  pcf_id: 10754,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_3_2,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E9_5_3,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10858, name: "Enter employee time worked into payroll system"
// APQC PCF 8.0, element 10858, definition: "Tracking the number of hours worked for the payroll system. Register the number of hours worked by an employee into the payroll system for the purpose of calculating salaries or wages."
export const e9_5_2_1: Element = {
  id: "9.5.2.1", level: 4, parent: E9_5_2,
  pcf_id: 10858,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.43), content: proposed("enter", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10859, name: "Maintain and administer employee earnings information"
// APQC PCF 8.0, element 10859, definition: "Tracking and oversee salary breakups of employees. This process requires the organization to manage and update information pertaining to the structure of every employee's salary. This would involve the updating any changes to the salary structures of the employees, in a central repository which can be accessed by pertinent departments."
export const e9_5_2_2: Element = {
  id: "9.5.2.2", level: 4, parent: E9_5_2,
  pcf_id: 10859,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.44), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10860, name: "Maintain and administer applicable deductions"
// APQC PCF 8.0, element 10860, definition: "Processing salary deductions for tax purposes. Keep and manage the details of every employee's salary deductions based on their expenses and investments during the year."
export const e9_5_2_3: Element = {
  id: "9.5.2.3", level: 4, parent: E9_5_2,
  pcf_id: 10860,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: owed("their-expenses", "record-type", "a phrase of APQC's definition, not a record type", "their expenses"), "place":"inside"}], DEFINITION_CUE, 0.97, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10861, name: "Monitor changes in tax status of employees"
// APQC PCF 8.0, element 10861, definition: "Tracking changes in the salary structure of employees for tax deductions."
export const e9_5_2_4: Element = {
  id: "9.5.2.4", level: 4, parent: E9_5_2,
  pcf_id: 10861,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.45), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10862, name: "Process and distribute payments"
// APQC PCF 8.0, element 10862, definition: "Processing and distributing salaries to all employees. Execute the payroll management function through the dispensation of employee salaries. Leverage a centralized database of all payroll expenses."
export const e9_5_2_5: Element = {
  id: "9.5.2.5", level: 4, parent: E9_5_2,
  pcf_id: 10862,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.55), content: proposed("pay", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10863, name: "Process and distribute manual checks"
// APQC PCF 8.0, element 10863, definition: "Handling incorrect/omitted salary payments."
export const e9_5_2_6: Element = {
  id: "9.5.2.6", level: 4, parent: E9_5_2,
  pcf_id: 10863,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.35), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10864, name: "Process period-end adjustments"
// APQC PCF 8.0, element 10864, definition: "Adjusting salary deductions for tax purposes at the end of the year."
export const e9_5_2_7: Element = {
  id: "9.5.2.7", level: 4, parent: E9_5_2,
  pcf_id: 10864,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("adjust", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10865, name: "Respond to employee payroll inquiries"
// APQC PCF 8.0, element 10865, definition: "Addressing salary-related queries raised by employees."
export const e9_5_2_8: Element = {
  id: "9.5.2.8", level: 4, parent: E9_5_2,
  pcf_id: 10865,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.42), content: proposed("respond", NAME_PARSE, null, ["grounded"]) },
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
