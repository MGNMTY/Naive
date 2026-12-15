// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e9_8_3: Element = {
  id: "9.8.3", level: 3, parent: "9.8",
  apqc: { pcf_id: 10764, name: "Report on internal controls compliance", definition: "Reporting on internal controls compliance to the appropriate authority, including IT regulations and pertinent data." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.8.6","kind":"input"},{"to":"8.3.3","kind":"input"},{"to":"11.2.2","kind":"input"},{"to":"12.4.4","kind":"input"},{"to":"13.6.6","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"8.3.1","kind":"input"},{"to":"11.1.2","kind":"input"},{"to":"13.8.11","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e9_8_3_1: Element = {
  id: "9.8.3.1", level: 4, parent: "9.8.3",
  apqc: { pcf_id: 10923, name: "Report to external auditors", definition: "Reporting to external auditors. This process requires the organization to report to external auditors about the regulations for any critical data that the organization is holding." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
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

export const e9_8_3_2: Element = {
  id: "9.8.3.2", level: 4, parent: "9.8.3",
  apqc: { pcf_id: 10924, name: "Report to regulators, share-/debt-holders, securities exchanges, etc.", definition: "Reporting to regulators, shareholders, debt holders, securities exchanges, etc. about IT regulations and pertinent data." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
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

export const e9_8_3_3: Element = {
  id: "9.8.3.3", level: 4, parent: "9.8.3",
  apqc: { pcf_id: 10925, name: "Report to third parties", definition: "Reporting to suppliers, customers, and partners that are doing business with the company about IT regulations and pertinent data." },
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
  arrows: hole("not derived yet"),
};

export const e9_8_3_4: Element = {
  id: "9.8.3.4", level: 4, parent: "9.8.3",
  apqc: { pcf_id: 10926, name: "Report to internal management", definition: "Reporting to internal management (all employees, directors, and management) about IT regulations and pertinent data." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.55), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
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
