// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS } from "../../metamodel/sources.ts";

export const e12_2_1: Element = {
  id: "12.2.1", level: 3, parent: "12.2",
  apqc: { pcf_id: 11038, name: "Manage government relations", definition: "Persuading public and government policy at the local, regional, national, and global level (subject to government regulations)." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.57), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

export const e12_2_1_1: Element = {
  id: "12.2.1.1", level: 4, parent: "12.2.1",
  apqc: { pcf_id: 12869, name: "Assess relationships", definition: "Ascertaining how the business entity relates to all levels of government. Identify areas that needs further growth and resources to foster those relationships." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.48), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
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

export const e12_2_1_2: Element = {
  id: "12.2.1.2", level: 4, parent: "12.2.1",
  apqc: { pcf_id: 12870, name: "Appoint responsible executives", definition: "Assigning executive level resources to manage, grow, and drive relationships with government bodies." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("appoint", NAME_PARSE, null, ["grounded"]) },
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

export const e12_2_1_3: Element = {
  id: "12.2.1.3", level: 4, parent: "12.2.1",
  apqc: { pcf_id: 12871, name: "Monitor relationships", definition: "Analyzing current relationships with government bodies and entities." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.64), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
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

export const e12_2_1_4: Element = {
  id: "12.2.1.4", level: 4, parent: "12.2.1",
  apqc: { pcf_id: 12872, name: "Receive input from internal advisors", definition: "Garnering internal advice from an informal group in order to successfully maintain and advance relationships." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.4), content: proposed("receive", NAME_PARSE, null, ["grounded"]) },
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

export const e12_2_1_5: Element = {
  id: "12.2.1.5", level: 4, parent: "12.2.1",
  apqc: { pcf_id: 12873, name: "Receive input from external advisors", definition: "Garnering third party advice from an informal group in order to successfully maintain and advance relationships." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.35), content: proposed("receive", NAME_PARSE, null, ["grounded"]) },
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

export const e12_2_1_6: Element = {
  id: "12.2.1.6", level: 4, parent: "12.2.1",
  apqc: { pcf_id: 12874, name: "Liaise with authorities", definition: "Meeting with government heads and representatives." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("liaise", NAME_PARSE, null, ["grounded"]) },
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
