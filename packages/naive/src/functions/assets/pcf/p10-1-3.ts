// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e10_1_3: Element = {
  id: "10.1.3", level: 3, parent: "10.1",
  apqc: { pcf_id: 10944, name: "Provide workspace and facilities", definition: "Managing the provision of the workspace and its assets. Arrange an office space with all assets (tables, chairs, computers, admin staff, etc.) according to requirements." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.66), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"1.3.5","kind":"mechanism"},{"to":"2.3.1","kind":"mechanism"},{"to":"4.3.2","kind":"mechanism"},{"to":"5.3.3","kind":"mechanism"},{"to":"5.4.2","kind":"mechanism"},{"to":"8.5.5","kind":"mechanism"},{"to":"2.2.1","kind":"mechanism"},{"to":"3.5.6","kind":"mechanism"},{"to":"4.3.1","kind":"mechanism"},{"to":"5.3.2","kind":"mechanism"},{"to":"8.3.7","kind":"mechanism"},{"to":"8.7.6","kind":"mechanism"},{"to":"8.7.8","kind":"mechanism"},{"to":"11.4.3","kind":"mechanism"},{"to":"13.5.4","kind":"mechanism"}], PAIRWISE_ARROWS, 0.99),
};

export const e10_1_3_1: Element = {
  id: "10.1.3.1", level: 4, parent: "10.1.3",
  apqc: { pcf_id: 10963, name: "Acquire workspace and facilities", definition: "Attaining the office space with all assets (tables, chairs, computers, admin staff, etc.) according to requirements." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.5), content: proposed("acquire", NAME_PARSE, null, ["grounded"]) },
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

export const e10_1_3_2: Element = {
  id: "10.1.3.2", level: 4, parent: "10.1.3",
  apqc: { pcf_id: 10964, name: "Change fit/form/function of workspace and facilities", definition: "Modifying the formation of the workspace and its assets. Make necessary changes in an office space with all assets (tables, chairs, computers, admin staff, interior designing, etc.) according to requirements." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("change", NAME_PARSE, null, ["grounded"]) },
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
