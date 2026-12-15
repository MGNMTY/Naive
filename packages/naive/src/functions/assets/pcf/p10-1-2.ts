// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e10_1_2: Element = {
  id: "10.1.2", level: 3, parent: "10.1",
  apqc: { pcf_id: 10943, name: "Plan facility", definition: "Recognizing the needs of facility users in order to construct a project proposal that meets those needs." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"9.4.1","kind":"input"},{"to":"10.2.1","kind":"input"},{"to":"13.2.3","kind":"input"},{"to":"13.8.2","kind":"input"},{"to":"1.3.3","kind":"input"},{"to":"9.1.2","kind":"input"},{"to":"10.2.2","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e10_1_2_1: Element = {
  id: "10.1.2.1", level: 4, parent: "10.1.2",
  apqc: { pcf_id: 10958, name: "Design facility", definition: "Preparing and analyzing different designs for a facility in order to finalize which design will be the most suitable option." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("finalize which design will be the most suitable option", DEFINITION_CUE, 0.9, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e10_1_2_2: Element = {
  id: "10.1.2.2", level: 4, parent: "10.1.2",
  apqc: { pcf_id: 10959, name: "Analyze budget", definition: "Evaluating the feasibility of budgets prepared for the construction of facilities." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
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

export const e10_1_2_3: Element = {
  id: "10.1.2.3", level: 4, parent: "10.1.2",
  apqc: { pcf_id: 10960, name: "Select property", definition: "Assessing and choosing the appropriate property. Analyze the property requirements. Review the available property options. Finalize the most suitable option." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("select", NAME_PARSE, null, ["grounded"]) },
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

export const e10_1_2_4: Element = {
  id: "10.1.2.4", level: 4, parent: "10.1.2",
  apqc: { pcf_id: 10961, name: "Negotiate terms for facility", definition: "Discussing the terms and conditions of facilities to be occupied according to the business requirements and availability of budgets." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.41), content: proposed("negotiate", NAME_PARSE, null, ["grounded"]) },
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

export const e10_1_2_5: Element = {
  id: "10.1.2.5", level: 4, parent: "10.1.2",
  apqc: { pcf_id: 10962, name: "Manage construction or modification to building", definition: "Constructing the buildings. Manage renovations according to requirements and demands." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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
