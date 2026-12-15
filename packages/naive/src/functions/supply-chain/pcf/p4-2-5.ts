// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e4_2_5: Element = {
  id: "4.2.5", level: 3, parent: "4.2",
  apqc: { pcf_id: 10280, name: "Manage suppliers", definition: "Collecting and analyzing new information in order to track and rate suppliers through a supplier information management system." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.26), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":"a supplier information management system"}, DEFINITION_CUE, 1, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("track", DEFINITION_CUE, 0.88, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"4.2.3","kind":"input"},{"to":"13.8.10","kind":"input"},{"to":"4.2.1","kind":"input"},{"to":"4.2.2","kind":"input"},{"to":"4.1.1","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"13.8.5","kind":"input"},{"to":"13.8.6","kind":"input"},{"to":"11.1.2","kind":"input"},{"to":"11.4.5","kind":"input"},{"to":"12.4.4","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e4_2_5_1: Element = {
  id: "4.2.5.1", level: 4, parent: "4.2.5",
  apqc: { pcf_id: 10299, name: "Monitor/Manage supplier information", definition: "Examining procurement and vendor performance. Report delivery timing and the quality of the materials procured through different vendors." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("informate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed(["different vendors"], DEFINITION_CUE, 0.72, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e4_2_5_2: Element = {
  id: "4.2.5.2", level: 4, parent: "4.2.5",
  apqc: { pcf_id: 10300, name: "Prepare/Analyze procurement and supplier performance", definition: "Assisting the production and inventory processes through the information and reports created. Use the information and metrics of the procurement and vendor performance to enhance or improve the production process." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.64), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to enhance or improve the production process", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e4_2_5_3: Element = {
  id: "4.2.5.3", level: 4, parent: "4.2.5",
  apqc: { pcf_id: 10301, name: "Support inventory and production processes", definition: "Support inventory and production processes by analyzing impact of procurement decisions and collaborating to constantly improve. (For example, perhaps minimum order requirements could be negotiated to be lower, to reduce excessive inventory and make production more flexible.)" },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("support", NAME_PARSE, null, ["grounded"]) },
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

export const e4_2_5_4: Element = {
  id: "4.2.5.4", level: 4, parent: "4.2.5",
  apqc: { pcf_id: 10302, name: "Monitor quality of product delivered", definition: "Track the performance of the suppliers on product quality. Use this information to further improve sourcing and supplier performance." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.67), content: proposed("deliver", NAME_PARSE, null, ["grounded"]) },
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
