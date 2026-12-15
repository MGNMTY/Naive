// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e5_3_4: Element = {
  id: "5.3.4", level: 3, parent: "5.3",
  apqc: { pcf_id: 21638, name: "Assure service delivery system service", definition: "Monitoring and assuring service delivery system performance to maintain service quality, reliability, and compliance with defined service standards and expectations." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.6), content: proposed("assure", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to maintain service quality , reliability , and compliance with defined service standards and expectations", DEFINITION_CUE, 1),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.1.5","kind":"input"},{"to":"11.3.1","kind":"input"},{"to":"13.3.3","kind":"input"},{"to":"13.8.11","kind":"input"},{"to":"13.8.6","kind":"input"},{"to":"13.3.2","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
