// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e9_5_1: Element = {
  id: "9.5.1", level: 3, parent: "9.5",
  apqc: { pcf_id: 10753, name: "Report time", definition: "Recording the reporting time of employees on-site. Track working days, salary calculations, holidays taken, number of hours spend in the office, billing hours, etc." },
  verb: { generic: hole("not derived yet"), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"7.5.4","kind":"input"},{"to":"7.7.4","kind":"input"},{"to":"7.7.7","kind":"input"},{"to":"7.7.8","kind":"input"},{"to":"9.5.2","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"13.8.5","kind":"input"},{"to":"13.8.6","kind":"input"},{"to":"7.1.2","kind":"input"},{"to":"7.7.1","kind":"input"},{"to":"7.7.5","kind":"input"},{"to":"9.1.3","kind":"input"},{"to":"13.1.4","kind":"input"},{"to":"12.4.4","kind":"input"},{"to":"13.8.10","kind":"input"}], PAIRWISE_ARROWS, 0.98),
};

export const e9_5_1_1: Element = {
  id: "9.5.1.1", level: 4, parent: "9.5.1",
  apqc: { pcf_id: 10853, name: "Establish policies and procedures", definition: "Developing policies and procedures for the HR function to calculate compensation." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

export const e9_5_1_2: Element = {
  id: "9.5.1.2", level: 4, parent: "9.5.1",
  apqc: { pcf_id: 10854, name: "Collect and record employee time worked", definition: "Tracking billing hours of each employee on daily basis." },
  verb: { generic: hole("not derived yet"), content: proposed("work", NAME_PARSE, null, ["grounded"]) },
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

export const e9_5_1_3: Element = {
  id: "9.5.1.3", level: 4, parent: "9.5.1",
  apqc: { pcf_id: 10855, name: "Analyze and report paid and unpaid leave", definition: "Tracking leaves allowed and taken by employees." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.61), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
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

export const e9_5_1_4: Element = {
  id: "9.5.1.4", level: 4, parent: "9.5.1",
  apqc: { pcf_id: 10856, name: "Monitor regular, overtime, and other hours", definition: "Observing the number of hours worked by an employees on daily basis. Track the number of hours worked by an employee, as well as the number of hours worked beyond normal working hour's according to company standards." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.5), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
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

export const e9_5_1_5: Element = {
  id: "9.5.1.5", level: 4, parent: "9.5.1",
  apqc: { pcf_id: 10857, name: "Analyze and report employee utilization", definition: "Monitoring the number of productive hours for employees." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.53), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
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
