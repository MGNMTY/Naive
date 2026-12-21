// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E9_3_4, E9_7, E9_7_4 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";
import { owed } from "../../../records/record-type.ts";

// APQC PCF 8.0, element 10761, name: "Manage debt and investment"
// APQC PCF 8.0, element 10761, definition: "Taking care of the organization's financial position. Manage its loans or debts from different sources and investments. Leverage the most profitable options to balance the financial position in the market."
export const e9_7_4: Element = {
  id: "9.7.4", level: 3, parent: E9_7,
  pcf_id: 10761,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_3_4,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 14079, name: "Establish investment policy"
// APQC PCF 8.0, element 14079, definition: "Developing and instituting principles that the organization ill use in making investments."
export const e9_7_4_1: Element = {
  id: "9.7.4.1", level: 4, parent: E9_7_4,
  pcf_id: 14079,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10908, name: "Manage financial intermediary relationships"
// APQC PCF 8.0, element 10908, definition: "Maintaining smooth relations with financial investment banks that help availing loans and services."
export const e9_7_4_2: Element = {
  id: "9.7.4.2", level: 4, parent: E9_7_4,
  pcf_id: 10908,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10909, name: "Manage liquidity"
// APQC PCF 8.0, element 10909, definition: "Managing and maintaining enough liquidity in form of cash and cash equivalents in the business to meet urgent and timely requirements"
export const e9_7_4_3: Element = {
  id: "9.7.4.3", level: 4, parent: E9_7_4,
  pcf_id: 10909,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet urgent", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10910, name: "Manage issuer exposure"
// APQC PCF 8.0, element 10910, definition: "Managing the exposure incurred by the issuer for providing credit to the borrower."
export const e9_7_4_4: Element = {
  id: "9.7.4.4", level: 4, parent: E9_7_4,
  pcf_id: 10910,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10911, name: "Process and oversee debt and investment transactions"
// APQC PCF 8.0, element 10911, definition: "Tracking loans taken and money invested in different options. Arrange and supervise loans from banks and individuals and investments in different available and profitable options."
export const e9_7_4_5: Element = {
  id: "9.7.4.5", level: 4, parent: E9_7_4,
  pcf_id: 10911,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10912, name: "Process and oversee foreign currency transactions"
// APQC PCF 8.0, element 10912, definition: "Arranging and supervising foreign exchange rate changes to avoid loss on foreign-currency transactions."
export const e9_7_4_6: Element = {
  id: "9.7.4.6", level: 4, parent: E9_7_4,
  pcf_id: 10912,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to avoid loss on foreign - currency transactions", DEFINITION_CUE, 1),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10913, name: "Produce debt and investment accounting transaction reports"
// APQC PCF 8.0, element 10913, definition: "Creating transactions report of loans and investments. Prepare and maintain records of loans and investment transactions."
export const e9_7_4_7: Element = {
  id: "9.7.4.7", level: 4, parent: E9_7_4,
  pcf_id: 10913,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 14210, name: "Process and oversee interest rate transactions"
// APQC PCF 8.0, element 14210, definition: "Supervising the interest paid or received by the organization. Arrange and supervise interest rate swap transactions to manage exposure to fluctuations in interest rates. Or attain a marginally lower rate of interest than could be gained through a swap."
export const e9_7_4_8: Element = {
  id: "9.7.4.8", level: 4, parent: E9_7_4,
  pcf_id: 14210,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":owed("a-swap", "role", "a phrase of APQC's definition, not a role", "a swap"),"place":"inside"}, DEFINITION_CUE, 0.8, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to manage exposure to fluctuations in interest rates", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
