// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS } from "../../metamodel/sources.ts";

export const e8_4: Element = {
  id: "8.4", level: 2, parent: "8.0",
  apqc: { pcf_id: 20765, name: "Manage information", definition: "Creating strategies to manage the organization's information and content. Outline the architecture for information. Administer information resources. Administer the management of data and content. Suggested KPIs" },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("informate", NAME_PARSE, null, ["grounded"]) },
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
