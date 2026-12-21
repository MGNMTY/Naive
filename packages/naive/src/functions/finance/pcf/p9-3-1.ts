// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E3_5_6 } from "../../marketing-and-sales/pcf/handles.ts";
import { E4_2_4 } from "../../supply-chain/pcf/handles.ts";
import { E7_5_4 } from "../../human-capital/pcf/handles.ts";
import { E9_2_3, E9_2_4, E9_3, E9_3_1, E9_3_2, E9_3_3, E9_3_4, E9_4_2, E9_6_1, E9_6_2, E9_7_2, E9_10_2 } from "./handles.ts";
import { E10_2_1, E10_4_3 } from "../../assets/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 10747, name: "Manage financial policies and procedures"
// APQC PCF 8.0, element 10747, definition: "Creating procedures to perform general accounting and reporting. Follow the rules and regulations made for a particular process in the business. Publish accounting policies."
export const e9_3_1: Element = {
  id: "9.3.1", level: 3, parent: E9_3,
  pcf_id: 10747,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_3_3,"kind":"control"},{"to":E9_4_2,"kind":"control"},{"to":E9_6_1,"kind":"control"},{"to":E9_6_2,"kind":"control"},{"to":E9_7_2,"kind":"control"},{"to":E9_10_2,"kind":"control"},{"to":E7_5_4,"kind":"control"},{"to":E9_2_3,"kind":"control"},{"to":E9_2_4,"kind":"control"},{"to":E9_3_2,"kind":"control"},{"to":E9_3_4,"kind":"control"},{"to":E10_2_1,"kind":"control"},{"to":E10_4_3,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E4_2_4,"kind":"control"}], PAIRWISE_ARROWS, 0.98),
};

// APQC PCF 8.0, element 10815, name: "Negotiate service-level agreements"
// APQC PCF 8.0, element 10815, definition: "Agreeing upon terms and conditions. Negotiate an agreement between two or more parties, the customer and service providers. Specify scope, quality, and responsibilities."
export const e9_3_1_1: Element = {
  id: "9.3.1.1", level: 4, parent: E9_3_1,
  pcf_id: 10815,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("negotiate", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10816, name: "Establish accounting policies"
// APQC PCF 8.0, element 10816, definition: "Establishing policies and procedures to prepare financial statements, including methods, measurement systems, and procedures for providing disclosures."
export const e9_3_1_2: Element = {
  id: "9.3.1.2", level: 4, parent: E9_3_1,
  pcf_id: 10816,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20604, name: "Publish accounting policies"
// APQC PCF 8.0, element 20604, definition: "Creating a written copy of agreed-upon procedures for preparing financial statements, and making them available to the public."
export const e9_3_1_3: Element = {
  id: "9.3.1.3", level: 4, parent: E9_3_1,
  pcf_id: 20604,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("publish", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10817, name: "Set and enforce approval limits"
// APQC PCF 8.0, element 10817, definition: "Implementing parameters for accounting. Apply set conditions for any approval process."
export const e9_3_1_4: Element = {
  id: "9.3.1.4", level: 4, parent: E9_3_1,
  pcf_id: 10817,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("set", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10818, name: "Establish common financial systems"
// APQC PCF 8.0, element 10818, definition: "Establishing processes and procedures to exercise financial control and accountability. Record, verify, and report transactions that affect revenues, expenditures, assets, and liabilities."
export const e9_3_1_5: Element = {
  id: "9.3.1.5", level: 4, parent: E9_3_1,
  pcf_id: 10818,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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
