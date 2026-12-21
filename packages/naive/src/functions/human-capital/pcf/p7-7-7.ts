// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_1_3, E1_1_5, E1_2_5, E1_2_7 } from "../../strategy/pcf/handles.ts";
import { E5_2_2 } from "../../service-delivery/pcf/handles.ts";
import { E7_1_1, E7_1_2, E7_1_3, E7_7, E7_7_1, E7_7_7 } from "./handles.ts";
import { E13_7_3, E13_8_2, E13_8_3, E13_8_5, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { owed } from "../../../records/record-type.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 21441, name: "Develop workforce analytics"
// APQC PCF 8.0, element 21441, definition: "Understand, develop, and gather workforce data in support of stakeholder requirements."
export const e7_7_7: Element = {
  id: "7.7.7", level: 3, parent: E7_7,
  pcf_id: 21441,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E7_1_1,"kind":"input"},{"to":E7_1_2,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E1_2_5,"kind":"input"},{"to":E7_1_3,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_2,"kind":"input"},{"to":E13_8_3,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E1_1_3,"kind":"input"},{"to":E1_1_5,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E5_2_2,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};

// APQC PCF 8.0, element 21442, name: "Determine stakeholder requirements"
// APQC PCF 8.0, element 21442, definition: "Collect and manage requirements from various enterprise stakeholders about workforce analytics."
export const e7_7_7_1: Element = {
  id: "7.7.7.1", level: 4, parent: E7_7_7,
  pcf_id: 21442,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: owed("various-enterprise-stakeholders-about-workforce-analytics", "record-type", "a phrase of APQC's definition, not a record type", "various enterprise stakeholders about workforce analytics"), "place":"inside"}], DEFINITION_CUE, 0.8, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21443, name: "Identify research questions"
// APQC PCF 8.0, element 21443, definition: "Summarize stakeholder requirements into discrete research questions in support of workforce analytics."
export const e7_7_7_2: Element = {
  id: "7.7.7.2", level: 4, parent: E7_7_7,
  pcf_id: 21443,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.58), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 21444, name: "Select workforce analysis methodology"
// APQC PCF 8.0, element 21444, definition: "Consider stakeholder requirements, research questions, and organizations standards around research to select appropriate research methodology in support of workforce analytics."
export const e7_7_7_3: Element = {
  id: "7.7.7.3", level: 4, parent: E7_7_7,
  pcf_id: 21444,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("select", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to select appropriate research methodology in support of workforce analytics", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21445, name: "Identify workforce data sources"
// APQC PCF 8.0, element 21445, definition: "Identify appropriate data sources for workforce analytics data while considering organizational standards for data sources."
export const e7_7_7_4: Element = {
  id: "7.7.7.4", level: 4, parent: E7_7_7,
  pcf_id: 21445,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 21446, name: "Gather workforce data"
// APQC PCF 8.0, element 21446, definition: "Collect and procure, as needed, workforce data from internal and external data sources in support of workforce analytics."
export const e7_7_7_5: Element = {
  id: "7.7.7.5", level: 4, parent: E7_7_7,
  pcf_id: 21446,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("gather", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: owed("internal", "record-type", "a phrase of APQC's definition, not a record type", "internal"), "place":"inside"}], DEFINITION_CUE, 0.79, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
