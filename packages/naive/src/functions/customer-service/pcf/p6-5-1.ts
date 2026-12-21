// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_2_7, E1_2_8, E1_3_1, E1_3_7 } from "../../strategy/pcf/handles.ts";
import { E3_1_1, E3_3_5 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_1_2 } from "../../service-delivery/pcf/handles.ts";
import { E6_5, E6_5_1 } from "./handles.ts";
import { E8_7_2 } from "../../it/pcf/handles.ts";
import { E13_1_4, E13_1_5, E13_4_1, E13_4_4, E13_8_6, E13_8_10, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { owed } from "../../../records/record-type.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 10401, name: "Measure customer satisfaction with customer problems, requests, and inquiries handling"
// APQC PCF 8.0, element 10401, definition: "Calculating satisfaction levels of customers by effectively evaluating the process of handling requests/inquiries of customers. Effectively calculate the performance of customer-requests/inquiries handling and resolution. Obtain information regarding requests/inquiries handling and resolution through customer feedback. Use it to explore new ideas and opportunities for enhanced customer requests/inquiries handling and resolution process."
export const e6_5_1: Element = {
  id: "6.5.1", level: 3, parent: E6_5,
  pcf_id: 10401,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed([{ record: owed("customer-feedback", "record-type", "a phrase of APQC's definition, not a record type", "customer feedback"), "place":"inside"}], DEFINITION_CUE, 0.93, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to explore new ideas and opportunities for enhanced customer requests / inquiries handling and resolution process", DEFINITION_CUE, 1),
  arrows: proposed([{"to":E1_2_8,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E3_3_5,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E8_7_2,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_4_4,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_7,"kind":"input"},{"to":E3_1_1,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 11687, name: "Solicit customer feedback on customer service experience"
// APQC PCF 8.0, element 11687, definition: "Creating an avenue for which the customer can provide feedback on their experience with how their inquiry, problem, or request was handled."
export const e6_5_1_1: Element = {
  id: "6.5.1.1", level: 4, parent: E6_5_1,
  pcf_id: 11687,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("solicit", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 11688, name: "Analyze customer service data and identify improvement opportunities"
// APQC PCF 8.0, element 11688, definition: "Reviewing customer service feedback to identify areas in which improvements can be made. Engage with management to discuss issues."
export const e6_5_1_2: Element = {
  id: "6.5.1.2", level: 4, parent: E6_5_1,
  pcf_id: 11688,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.46), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to identify areas in which improvements can be made", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 18126, name: "Provide customer feedback to product management on customer service experience"
// APQC PCF 8.0, element 18126, definition: "Handing over data to management to analyze common issues in regards to customer service."
export const e6_5_1_3: Element = {
  id: "6.5.1.3", level: 4, parent: E6_5_1,
  pcf_id: 18126,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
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
