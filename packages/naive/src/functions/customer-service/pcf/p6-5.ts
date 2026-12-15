// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE } from "../../metamodel/sources.ts";

export const e6_5: Element = {
  id: "6.5", level: 2, parent: "6.0",
  apqc: { pcf_id: 20595, name: "Evaluate customer service operations and customer satisfaction", definition: "Calculating and assessing the operational activities of the customer service function. Evaluation is achieved through the customer requests/inquiries handling process, the customer complaint handling process, and product and services quality. Examine activities to ensure high levels of customer service." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure high levels of customer service", DEFINITION_CUE, 0.99, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
