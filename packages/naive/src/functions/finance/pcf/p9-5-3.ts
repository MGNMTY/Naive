// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e9_5_3: Element = {
  id: "9.5.3", level: 3, parent: "9.5",
  apqc: { pcf_id: 10755, name: "Manage and process payroll taxes", definition: "Deducting and paying taxes from employees' salaries." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"9.3.2","kind":"input"},{"to":"9.3.4","kind":"input"},{"to":"10.4.9","kind":"input"},{"to":"7.7.1","kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

export const e9_5_3_1: Element = {
  id: "9.5.3.1", level: 4, parent: "9.5.3",
  apqc: { pcf_id: 14075, name: "Develop tax plan", definition: "Devising a method to minimize payroll tax liability by means of allowances, deductions, exclusions or exemptions." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":"allowances"}, DEFINITION_CUE, 0.88, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_5_3_2: Element = {
  id: "9.5.3.2", level: 4, parent: "9.5.3",
  apqc: { pcf_id: 14076, name: "Manage tax plan", definition: "Overseeing maintaining the reduction of payroll taxes [14075]." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

export const e9_5_3_3: Element = {
  id: "9.5.3.3", level: 4, parent: "9.5.3",
  apqc: { pcf_id: 10866, name: "Calculate and pay applicable payroll taxes", definition: "Paying tax according to appropriate deductions made from salaries. Calculate and pay the tax liabilities according to the salaries and tax regulations of employees with the help of certified chartered accountants." },
  verb: { generic: hole("not derived yet"), content: proposed("calculate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed(["salaries"], DEFINITION_CUE, 1, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_5_3_4: Element = {
  id: "9.5.3.4", level: 4, parent: "9.5.3",
  apqc: { pcf_id: 10867, name: "Produce and distribute employee annual tax statements", definition: "Providing tax deductions statements created by certified chartered accountants to every employee for their reference or refunds." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("produce", NAME_PARSE, null, ["grounded"]) },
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

export const e9_5_3_5: Element = {
  id: "9.5.3.5", level: 4, parent: "9.5.3",
  apqc: { pcf_id: 10868, name: "File regulatory payroll tax forms", definition: "Filling taxes and highlighting different sources of income and expenditures made." },
  verb: { generic: hole("not derived yet"), content: proposed("file", NAME_PARSE, null, ["grounded"]) },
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
