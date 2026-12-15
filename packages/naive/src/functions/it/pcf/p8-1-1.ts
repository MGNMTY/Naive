// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e8_1_1: Element = {
  id: "8.1.1", level: 3, parent: "8.1",
  apqc: { pcf_id: 20609, name: "Understand IT customer needs", definition: "Assessing the customer communities along with current IT operational capabilities and usage." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.5), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"1.2.8","kind":"input"},{"to":"2.3.1","kind":"input"},{"to":"5.1.2","kind":"input"},{"to":"5.3.1","kind":"input"},{"to":"6.1.5","kind":"input"},{"to":"8.1.5","kind":"input"},{"to":"8.2.4","kind":"input"},{"to":"8.5.1","kind":"input"},{"to":"8.5.3","kind":"input"},{"to":"8.6.1","kind":"input"},{"to":"8.6.2","kind":"input"},{"to":"8.7.1","kind":"input"},{"to":"8.7.2","kind":"input"},{"to":"8.7.5","kind":"input"},{"to":"1.2.2","kind":"input"}], PAIRWISE_ARROWS, 0.99),
};

export const e8_1_1_1: Element = {
  id: "8.1.1.1", level: 4, parent: "8.1.1",
  apqc: { pcf_id: 20610, name: "Understand IT customer communities", definition: "Interacting with IT customers to understand the IT needs through a collaborative community through involvement, connection, and informed communication." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.39), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":"a collaborative community through involvement"}, DEFINITION_CUE, 0.95, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_1_1_2: Element = {
  id: "8.1.1.2", level: 4, parent: "8.1.1",
  apqc: { pcf_id: 20611, name: "Assess IT customer operational capabilities", definition: "Evaluate the ability of the group of staff dependent on information technology, to align resources and critical processes according to organizational vision being able to deliver effectively and efficiently." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.59), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
