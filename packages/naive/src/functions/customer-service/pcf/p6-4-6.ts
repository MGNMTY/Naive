// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e6_4_6: Element = {
  id: "6.4.6", level: 3, parent: "6.4",
  apqc: { pcf_id: 20116, name: "Manage recall termination", definition: "Ending product recalls, communicating to the public and filing reports." },
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("terminate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"6.4.4","kind":"input"},{"to":"10.4.9","kind":"input"},{"to":"13.7.3","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
