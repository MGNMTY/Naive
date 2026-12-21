// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E9_1_1, E9_1_2, E9_3_2, E9_3_4, E9_7, E9_7_2 } from "./handles.ts";
import { E13_7_3, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 10759, name: "Manage cash"
// APQC PCF 8.0, element 10759, definition: "Taking care of all cash-related activities in the business. Manage and reconcile cash positions. Manage cash equivalents. Process and oversee electronic fund transfers. Develop cash flow forecasts. Manage cash flows. Produce cash management accounting transactions and reports. Manage and oversee banking relationships. Analyze, negotiate, resolve, and confirm bank fees."
export const e9_7_2: Element = {
  id: "9.7.2", level: 3, parent: E9_7,
  pcf_id: 10759,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_3_2,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E9_1_1,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10893, name: "Manage and reconcile cash positions"
// APQC PCF 8.0, element 10893, definition: "Correcting cash differences in the books of accounts. Make optimum utilization of funds available in the business. Check for differences to rectify."
export const e9_7_2_1: Element = {
  id: "9.7.2.1", level: 4, parent: E9_7_2,
  pcf_id: 10893,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.59), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10894, name: "Manage cash equivalents"
// APQC PCF 8.0, element 10894, definition: "Taking care of all cash-related activities in the business. Utilize short-term assets that can be easily convertible into cash, such as marketable securities, commercial paper and short-term government bonds, and treasury bills."
export const e9_7_2_2: Element = {
  id: "9.7.2.2", level: 4, parent: E9_7_2,
  pcf_id: 10894,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10895, name: "Process and oversee electronic fund transfers (EFTs)"
// APQC PCF 8.0, element 10895, definition: "Supervising all online transactions."
export const e9_7_2_3: Element = {
  id: "9.7.2.3", level: 4, parent: E9_7_2,
  pcf_id: 10895,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10896, name: "Develop cash flow forecasts"
// APQC PCF 8.0, element 10896, definition: "Preparing forecasts for the cash generated or used by the organization."
export const e9_7_2_4: Element = {
  id: "9.7.2.4", level: 4, parent: E9_7_2,
  pcf_id: 10896,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10897, name: "Manage cash flows"
// APQC PCF 8.0, element 10897, definition: "Delaying the outflow of funds as long as possible, but encourage the inflow of as fast as possible."
export const e9_7_2_5: Element = {
  id: "9.7.2.5", level: 4, parent: E9_7_2,
  pcf_id: 10897,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10898, name: "Produce cash management accounting transactions and reports"
// APQC PCF 8.0, element 10898, definition: "Presenting reports on all cash-related activities. Collect and manage short-term investing activities. Prepare reports of all transactions done."
export const e9_7_2_6: Element = {
  id: "9.7.2.6", level: 4, parent: E9_7_2,
  pcf_id: 10898,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("produce", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10899, name: "Manage and oversee banking relationships"
// APQC PCF 8.0, element 10899, definition: "Maintaining and directing the course of relationships with banking partners."
export const e9_7_2_7: Element = {
  id: "9.7.2.7", level: 4, parent: E9_7_2,
  pcf_id: 10899,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10900, name: "Analyze, negotiate, resolve, and confirm bank fees"
// APQC PCF 8.0, element 10900, definition: "Studying and finalizing bank fees for services provided by banks. Negotiate and finalize nominal fees that bank charges for various services, such as requesting a deposit slip or counter check or certifying papers."
export const e9_7_2_8: Element = {
  id: "9.7.2.8", level: 4, parent: E9_7_2,
  pcf_id: 10900,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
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
