// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE } from "../../metamodel/sources.ts";

export const e13_5_4: Element = {
  id: "13.5.4", level: 3, parent: "13.5",
  apqc: { pcf_id: 20969, name: "Evolve and sustain KM capabilities", definition: "Developing resources for improved knowledge management and knowledge engineering. Suggested KPIs" },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.55), content: proposed("evolve", NAME_PARSE, null, ["grounded"]) },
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

export const e13_5_4_1: Element = {
  id: "13.5.4.1", level: 4, parent: "13.5.4",
  apqc: { pcf_id: 11113, name: "Enhance/Modify existing KM approaches", definition: "Leveraging KM evaluations and identified gap to enhance existing approaches." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("modify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to enhance existing approaches", DEFINITION_CUE, 0.92, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e13_5_4_2: Element = {
  id: "13.5.4.2", level: 4, parent: "13.5.4",
  apqc: { pcf_id: 20970, name: "Sustain awareness and engagement", definition: "Developing awareness about available knowledge bases and promoting their use to maximize their impact." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.38), content: proposed("sustain", NAME_PARSE, null, ["grounded"]) },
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

export const e13_5_4_3: Element = {
  id: "13.5.4.3", level: 4, parent: "13.5.4",
  apqc: { pcf_id: 20971, name: "Expand KM infrastructure to meet demand", definition: "Augmenting available resources to better leverage the offerings of the organization to serve existing clients and to expand the client base." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("expand", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet demand", DEFINITION_CUE, 0.97, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
