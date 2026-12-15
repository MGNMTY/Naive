// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS } from "../../metamodel/sources.ts";

export const e6_3: Element = {
  id: "6.3", level: 2, parent: "6.0",
  apqc: { pcf_id: 12658, name: "Service products after sales", definition: "Assigning post-sales policies and paying claims on purchased products. This is a process that is an administrative function focused on creating rules (claim codes). This group ensures that claims are valid and are processed quickly. As well as to quickly determine responsibility for claim settlement. Suggested KPIs" },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.46), content: proposed("service", NAME_PARSE, null, ["grounded"]) },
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
