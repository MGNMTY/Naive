// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e9_1_4: Element = {
  id: "9.1.4", level: 3, parent: "9.1",
  apqc: { pcf_id: 10740, name: "Perform cost management", definition: "Deciding which expenses can be avoided to reduce some costs and increase revenues. Plan and control the organization's budget to forecast future expenditures." },
  verb: { generic: hole("not derived yet"), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to reduce some costs and increase revenues", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"4.2.4","kind":"control"},{"to":"9.6.3","kind":"control"},{"to":"9.6.2","kind":"control"},{"to":"4.1.6","kind":"control"},{"to":"9.6.1","kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

export const e9_1_4_1: Element = {
  id: "9.1.4.1", level: 4, parent: "9.1.4",
  apqc: { pcf_id: 10778, name: "Determine key cost drivers", definition: "Defining cost drivers for a particular activity." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.48), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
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

export const e9_1_4_2: Element = {
  id: "9.1.4.2", level: 4, parent: "9.1.4",
  apqc: { pcf_id: 10779, name: "Measure cost drivers", definition: "Calculating cost drivers." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.38), content: proposed("cost", NAME_PARSE, null, ["grounded"]) },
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

export const e9_1_4_3: Element = {
  id: "9.1.4.3", level: 4, parent: "9.1.4",
  apqc: { pcf_id: 10780, name: "Determine critical activities", definition: "Determine the activities that hinder the progress of finance activities. This requires the organization to determine those business activities carried out by the financial function of the organization and which are indispensable. This undertaking helps the organization triangulate those activities which are essential and where costs cannot be slashed." },
  verb: { generic: hole("not derived yet"), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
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

export const e9_1_4_4: Element = {
  id: "9.1.4.4", level: 4, parent: "9.1.4",
  apqc: { pcf_id: 10781, name: "Manage asset resource deployment and utilization", definition: "Distributing or allocating asset resources in different processes for optimal utilization." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.53), content: proposed("deploy", NAME_PARSE, null, ["grounded"]) },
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
