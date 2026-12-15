// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e7_5_4: Element = {
  id: "7.5.4", level: 3, parent: "7.5",
  apqc: { pcf_id: 10497, name: "Administer payroll", definition: "Managing the sum of all financial records of salaries for an employee, including wages, bonuses, and deductions. Use a payroll management system to deal with the financial aspects of employees' salaries, allowances, deductions, gross pay, net pay, etc. Generate pay slips for a specific period." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("administer", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"7.7.8","kind":"input"},{"to":"9.3.2","kind":"input"},{"to":"9.3.4","kind":"input"},{"to":"10.4.9","kind":"input"},{"to":"7.7.1","kind":"input"},{"to":"13.8.6","kind":"input"},{"to":"7.7.7","kind":"input"},{"to":"9.5.3","kind":"input"},{"to":"9.1.5","kind":"input"},{"to":"12.4.4","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
