// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { E7_8_3 } from "../../human-capital/pcf/handles.ts";
import { E12_5_5 } from "../../external-relationships/pcf/handles.ts";
import { E13_6, E13_6_6, E13_6_7 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";
import { owed } from "../../../records/record-type.ts";

// APQC PCF 8.0, element 21679, name: "Deliver approved content"
// APQC PCF 8.0, element 21679, definition: "Delivering approved content to intended audiences through appropriate channels, repositories, or platforms in accordance with defined standards and controls."
export const e13_6_6: Element = {
  id: "13.6.6", level: 3, parent: E13_6,
  pcf_id: 21679,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.64), content: proposed("deliver", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":owed("appropriate-channels", "role", "a phrase of APQC's definition, not a role", "appropriate channels"),"place":"inside"}, DEFINITION_CUE, 0.84, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_6_7,"kind":"input"},{"to":E5_4_3,"kind":"input"},{"to":E7_8_3,"kind":"input"},{"to":E12_5_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 21680, name: "Assess and approve content"
// APQC PCF 8.0, element 21680, definition: "Reviewing content to confirm accuracy, quality, compliance, and readiness prior to approval for distribution or use."
export const e13_6_6_1: Element = {
  id: "13.6.6.1", level: 4, parent: E13_6_6,
  pcf_id: 21680,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21681, name: "Publish approved content"
// APQC PCF 8.0, element 21681, definition: "Publishing approved content to designated locations or channels to make it available to intended users."
export const e13_6_6_2: Element = {
  id: "13.6.6.2", level: 4, parent: E13_6_6,
  pcf_id: 21681,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.45), content: proposed("publish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to make it available to intended users", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21682, name: "Store approved content"
// APQC PCF 8.0, element 21682, definition: "Storing approved content in designated repositories to support controlled access, retrieval, and lifecycle management."
export const e13_6_6_3: Element = {
  id: "13.6.6.3", level: 4, parent: E13_6_6,
  pcf_id: 21682,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("store", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("support controlled access", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
