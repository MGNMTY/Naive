// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e9_7_1: Element = {
  id: "9.7.1", level: 3, parent: "9.7",
  apqc: { pcf_id: 10758, name: "Manage treasury policies and procedures", definition: "Managing rules and regulations for investments in trading in bonds, currencies, financial derivatives, etc. Establish policies and procedures for investments made. Optimize liquidity in treasury operations." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.54), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"9.7.2","kind":"control"},{"to":"9.7.4","kind":"control"},{"to":"9.7.5","kind":"control"},{"to":"9.10.2","kind":"control"},{"to":"9.10.3","kind":"control"},{"to":"10.4.3","kind":"control"},{"to":"9.11.4","kind":"control"},{"to":"10.2.2","kind":"control"},{"to":"13.2.1","kind":"control"},{"to":"12.4.9","kind":"control"},{"to":"1.3.5","kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

export const e9_7_1_1: Element = {
  id: "9.7.1.1", level: 4, parent: "9.7.1",
  apqc: { pcf_id: 10885, name: "Establish scope and governance of treasury operations", definition: "Selecting opportunities and the authoritative body for investments in trading in bonds, currencies, financial derivatives, etc." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

export const e9_7_1_2: Element = {
  id: "9.7.1.2", level: 4, parent: "9.7.1",
  apqc: { pcf_id: 10886, name: "Establish and publish treasury policies", definition: "Creating and providing investment regulations for the organization. Establish policies and procedures for investments to optimize liquidity in treasury operations. Create a written copy of it." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("for investments to optimize liquidity in treasury operations", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_1_3: Element = {
  id: "9.7.1.3", level: 4, parent: "9.7.1",
  apqc: { pcf_id: 10887, name: "Develop treasury procedures", definition: "Making processes for investing. Create steps for investments in bonds, currencies, and financial derivatives in order to optimize company's liquidity, invest excess cash, and reduce its financial risks." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("optimize company 's liquidity", DEFINITION_CUE, 1),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_1_4: Element = {
  id: "9.7.1.4", level: 4, parent: "9.7.1",
  apqc: { pcf_id: 10888, name: "Monitor treasury procedures", definition: "Checking treasury processes in order to optimize company's liquidity, invest excess cash, and reduce its financial risks." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.69), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("optimize company 's liquidity", DEFINITION_CUE, 1),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_1_5: Element = {
  id: "9.7.1.5", level: 4, parent: "9.7.1",
  apqc: { pcf_id: 10889, name: "Audit treasury procedures", definition: "Auditing the treasury function." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.45), content: proposed("audit", NAME_PARSE, null, ["grounded"]) },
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

export const e9_7_1_6: Element = {
  id: "9.7.1.6", level: 4, parent: "9.7.1",
  apqc: { pcf_id: 10890, name: "Revise treasury procedures", definition: "Reassessing all treasury procedures based on audit findings." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("revise", NAME_PARSE, null, ["grounded"]) },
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

export const e9_7_1_7: Element = {
  id: "9.7.1.7", level: 4, parent: "9.7.1",
  apqc: { pcf_id: 10891, name: "Develop and confirm internal controls for treasury", definition: "Creating and managing the internal control systems for investments in bonds, currencies, and financial derivatives to verify procedures." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to verify procedures", DEFINITION_CUE, 0.99, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_1_8: Element = {
  id: "9.7.1.8", level: 4, parent: "9.7.1",
  apqc: { pcf_id: 10892, name: "Define treasury security requirements", definition: "Describing the need of treasury security requirements for controlling access, reliability of information, accountability, and availability of information in the organization." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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
