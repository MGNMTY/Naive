// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e10_4_6: Element = {
  id: "10.4.6", level: 3, parent: "10.4",
  apqc: { pcf_id: 21580, name: "Track parts", definition: "Tracking the disposition of all parts from end-of-life assets. Tracking should provide an audit trail to include source, rational for disposition, and destination." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.54), content: proposed("track", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed([{"record_type":"end - of - life assets","place":"inside"}], DEFINITION_CUE, 0.8),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":"13.8.6","kind":"input"},{"to":"11.2.2","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"12.4.4","kind":"input"},{"to":"13.8.5","kind":"input"},{"to":"13.10.2","kind":"input"},{"to":"12.3.2","kind":"input"},{"to":"13.8.10","kind":"input"},{"to":"10.4.11","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
