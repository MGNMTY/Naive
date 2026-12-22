// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E5 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 20026, name: "Establish service delivery governance and strategies"
// APQC PCF 8.0, element 20026, definition: "Creating rules and regulations for service delivery to the customer. Establish a system to manage performance, delivery, and direction of service delivery. Engage with the customer for satisfaction feedback. Define goals, policies, processes, and workplace layout and infrastructure as a part of the service delivery strategy."
export const e5_1: Element = {
  id: "5.1", level: 2, parent: E5,
  pcf_id: 20026,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("a process group's contract is computed from its processes and never written (B1)"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("a process group's contract is computed from its processes and never written (B1)"),
  controls: hole("a process group's contract is computed from its processes and never written (B1)"),
  mechanism: hole("a process group's contract is computed from its processes and never written (B1)"),
  trigger: hole("a process group's contract is computed from its processes and never written (B1)"),
  conditions: hole("not derived yet"),
  purpose: proposed("to manage performance , delivery , and direction of service delivery", DEFINITION_CUE, 0.73),
  arrows: hole("not derived yet"),
};
