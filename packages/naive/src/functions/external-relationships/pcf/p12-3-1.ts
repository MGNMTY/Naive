// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E9_1_1, E9_1_5 } from "../../finance/pcf/handles.ts";
import { E12_1_3, E12_3, E12_5_4, E12_5_5 } from "./handles.ts";
import { E13_1_4, E13_6_6, E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 11042, name: "Report financial results"
// APQC PCF 8.0, element 11042, definition: "Reporting financial results to management, and releasing results to the public. Report financial statements, including the income statement, balance sheet, and statement of cash flows."
export const e12_3_1: Element = {
  id: "12.3.1", level: 3, parent: E12_3,
  pcf_id: 11042,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_1_5,"kind":"input"},{"to":E12_1_3,"kind":"input"},{"to":E12_5_4,"kind":"input"},{"to":E12_5_5,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E9_1_1,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
