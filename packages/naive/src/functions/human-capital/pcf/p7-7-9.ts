// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e7_7_9: Element = {
  id: "7.7.9", level: 3, parent: "7.7",
  apqc: { pcf_id: 10530, name: "Manage/Collect employee suggestions and perform employee research", definition: "Procuring and handling suggestions from employees, and performing research on employees. Manage and analyze the programs that help the organization to tap into employee ideas for improving the organization's processes and/or products. Use surveys, focus groups, and other data-gathering methods to find out the attitudes, opinions, and feelings of members of an organization." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{"record_type":"employees","place":"inside"}], DEFINITION_CUE, 0.77, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":"13.8.6","kind":"input"},{"to":"7.7.8","kind":"input"},{"to":"13.1.5","kind":"input"},{"to":"13.8.5","kind":"input"},{"to":"13.8.10","kind":"input"},{"to":"2.2.2","kind":"input"},{"to":"2.2.3","kind":"input"},{"to":"7.7.7","kind":"input"},{"to":"13.4.1","kind":"input"},{"to":"1.3.1","kind":"input"},{"to":"7.1.1","kind":"input"},{"to":"7.1.2","kind":"input"},{"to":"7.1.3","kind":"input"},{"to":"7.7.1","kind":"input"},{"to":"13.4.2","kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
