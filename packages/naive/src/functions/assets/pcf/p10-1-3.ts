// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_3_5 } from "../../strategy/pcf/handles.ts";
import { E2_2_1, E2_3_1 } from "../../products/pcf/handles.ts";
import { E3_5_6 } from "../../marketing-and-sales/pcf/handles.ts";
import { E4_3_1, E4_3_2 } from "../../supply-chain/pcf/handles.ts";
import { E5_3_2, E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E8_3_7, E8_5_5, E8_7_6, E8_7_8 } from "../../it/pcf/handles.ts";
import { E10_1, E10_1_3 } from "./handles.ts";
import { E11_4_3 } from "../../risk-and-compliance/pcf/handles.ts";
import { E13_5_4 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 10944, name: "Provide workspace and facilities"
// APQC PCF 8.0, element 10944, definition: "Managing the provision of the workspace and its assets. Arrange an office space with all assets (tables, chairs, computers, admin staff, etc.) according to requirements."
export const e10_1_3: Element = {
  id: "10.1.3", level: 3, parent: E10_1,
  pcf_id: 10944,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.66), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E1_3_5,"kind":"mechanism"},{"to":E2_3_1,"kind":"mechanism"},{"to":E4_3_2,"kind":"mechanism"},{"to":E5_3_3,"kind":"mechanism"},{"to":E5_4_2,"kind":"mechanism"},{"to":E8_5_5,"kind":"mechanism"},{"to":E2_2_1,"kind":"mechanism"},{"to":E3_5_6,"kind":"mechanism"},{"to":E4_3_1,"kind":"mechanism"},{"to":E5_3_2,"kind":"mechanism"},{"to":E8_3_7,"kind":"mechanism"},{"to":E8_7_6,"kind":"mechanism"},{"to":E8_7_8,"kind":"mechanism"},{"to":E11_4_3,"kind":"mechanism"},{"to":E13_5_4,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.99),
};

// APQC PCF 8.0, element 10963, name: "Acquire workspace and facilities"
// APQC PCF 8.0, element 10963, definition: "Attaining the office space with all assets (tables, chairs, computers, admin staff, etc.) according to requirements."
export const e10_1_3_1: Element = {
  id: "10.1.3.1", level: 4, parent: E10_1_3,
  pcf_id: 10963,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.5), content: proposed("acquire", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10964, name: "Change fit/form/function of workspace and facilities"
// APQC PCF 8.0, element 10964, definition: "Modifying the formation of the workspace and its assets. Make necessary changes in an office space with all assets (tables, chairs, computers, admin staff, interior designing, etc.) according to requirements."
export const e10_1_3_2: Element = {
  id: "10.1.3.2", level: 4, parent: E10_1_3,
  pcf_id: 10964,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("change", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
