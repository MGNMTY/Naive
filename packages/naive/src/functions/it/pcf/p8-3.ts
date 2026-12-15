// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE } from "../../metamodel/sources.ts";

export const e8_3: Element = {
  id: "8.3", level: 2, parent: "8.0",
  apqc: { pcf_id: 20706, name: "Develop and manage IT resilience and risk", definition: "Develop and include the processes required to rapidly adapt and respond to any internal or external opportunity, demand, disruption, or threat to IT and cybersecurity. Build a dynamic, strategic, and integrated approach to managing IT and cyber risks, compliance obligations, and resilience, while ensuring alignment with global standards and frameworks. Suggested KPIs" },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.51), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to rapidly adapt and respond to any internal or external opportunity , demand , disruption , or threat to IT and cybersecurity", DEFINITION_CUE, 0.97),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
