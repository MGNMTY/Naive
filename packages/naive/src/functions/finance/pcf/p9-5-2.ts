// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e9_5_2: Element = {
  id: "9.5.2", level: 3, parent: "9.5",
  apqc: { pcf_id: 10754, name: "Manage pay", definition: "Managing the total payments made in employees payroll, including bonuses and compensation." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"9.3.2","kind":"input"},{"to":"9.3.4","kind":"input"},{"to":"10.4.9","kind":"input"},{"to":"13.8.6","kind":"input"},{"to":"7.7.7","kind":"input"},{"to":"7.7.8","kind":"input"},{"to":"7.7.1","kind":"input"},{"to":"9.5.3","kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

export const e9_5_2_1: Element = {
  id: "9.5.2.1", level: 4, parent: "9.5.2",
  apqc: { pcf_id: 10858, name: "Enter employee time worked into payroll system", definition: "Tracking the number of hours worked for the payroll system. Register the number of hours worked by an employee into the payroll system for the purpose of calculating salaries or wages." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.43), content: proposed("enter", NAME_PARSE, null, ["grounded"]) },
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

export const e9_5_2_2: Element = {
  id: "9.5.2.2", level: 4, parent: "9.5.2",
  apqc: { pcf_id: 10859, name: "Maintain and administer employee earnings information", definition: "Tracking and oversee salary breakups of employees. This process requires the organization to manage and update information pertaining to the structure of every employee's salary. This would involve the updating any changes to the salary structures of the employees, in a central repository which can be accessed by pertinent departments." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.44), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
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

export const e9_5_2_3: Element = {
  id: "9.5.2.3", level: 4, parent: "9.5.2",
  apqc: { pcf_id: 10860, name: "Maintain and administer applicable deductions", definition: "Processing salary deductions for tax purposes. Keep and manage the details of every employee's salary deductions based on their expenses and investments during the year." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed(["their expenses"], DEFINITION_CUE, 0.97, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_5_2_4: Element = {
  id: "9.5.2.4", level: 4, parent: "9.5.2",
  apqc: { pcf_id: 10861, name: "Monitor changes in tax status of employees", definition: "Tracking changes in the salary structure of employees for tax deductions." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.45), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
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

export const e9_5_2_5: Element = {
  id: "9.5.2.5", level: 4, parent: "9.5.2",
  apqc: { pcf_id: 10862, name: "Process and distribute payments", definition: "Processing and distributing salaries to all employees. Execute the payroll management function through the dispensation of employee salaries. Leverage a centralized database of all payroll expenses." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.55), content: proposed("pay", NAME_PARSE, null, ["grounded"]) },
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

export const e9_5_2_6: Element = {
  id: "9.5.2.6", level: 4, parent: "9.5.2",
  apqc: { pcf_id: 10863, name: "Process and distribute manual checks", definition: "Handling incorrect/omitted salary payments." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.35), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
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

export const e9_5_2_7: Element = {
  id: "9.5.2.7", level: 4, parent: "9.5.2",
  apqc: { pcf_id: 10864, name: "Process period-end adjustments", definition: "Adjusting salary deductions for tax purposes at the end of the year." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("adjust", NAME_PARSE, null, ["grounded"]) },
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

export const e9_5_2_8: Element = {
  id: "9.5.2.8", level: 4, parent: "9.5.2",
  apqc: { pcf_id: 10865, name: "Respond to employee payroll inquiries", definition: "Addressing salary-related queries raised by employees." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.42), content: proposed("respond", NAME_PARSE, null, ["grounded"]) },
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
