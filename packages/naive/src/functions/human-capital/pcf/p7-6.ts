// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E7 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 10413, name: "Redeploy and retire employees"
// APQC PCF 8.0, element 10413, definition: "Managing employee mobility and retirement. Manage the process of employee promotion and demotion. Administer separation, retirement, and leaves of absence. Outplace employees. Deploy personnel. Relocate employees in order to manage assignments. Suggested KPIs"
export const e7_6: Element = {
  id: "7.6", level: 2, parent: E7,
  pcf_id: 10413,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("redeploy", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("a process group's contract is computed from its processes and never written (B1)"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("a process group's contract is computed from its processes and never written (B1)"),
  controls: hole("a process group's contract is computed from its processes and never written (B1)"),
  mechanism: hole("a process group's contract is computed from its processes and never written (B1)"),
  trigger: hole("a process group's contract is computed from its processes and never written (B1)"),
  conditions: hole("not derived yet"),
  purpose: proposed("manage assignments", DEFINITION_CUE, 0.7, ["grounded"]),
  arrows: hole("not derived yet"),
};
