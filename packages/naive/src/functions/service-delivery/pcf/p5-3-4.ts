// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E5_3 } from "./handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E13_1_5, E13_3_2, E13_3_3, E13_8_6, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 21638, name: "Assure service delivery system service"
// APQC PCF 8.0, element 21638, definition: "Monitoring and assuring service delivery system performance to maintain service quality, reliability, and compliance with defined service standards and expectations."
export const e5_3_4: Element = {
  id: "5.3.4", level: 3, parent: E5_3,
  pcf_id: 21638,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.6), content: proposed("assure", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to maintain service quality , reliability , and compliance with defined service standards and expectations", DEFINITION_CUE, 1),
  arrows: proposed([{"to":E13_1_5,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E13_3_3,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_3_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
