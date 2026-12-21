// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_3_5 } from "../../strategy/pcf/handles.ts";
import { E4_1, E4_1_6, E4_4_3, E4_4_4, E4_4_5 } from "./handles.ts";
import { E5_3_2, E5_3_3, E5_3_4, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { E10_1_4, E10_4_8 } from "../../assets/pcf/handles.ts";
import { E13_1_4, E13_4_3 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 10226, name: "Establish distribution planning constraints"
// APQC PCF 8.0, element 10226, definition: "Instituting the constraints for planning of distribution process. Create a plan that specifies every element in the distribution process from the blueprint of the distribution centers to how and when the inventory would reach the distribution centers."
export const e4_1_6: Element = {
  id: "4.1.6", level: 3, parent: E4_1,
  pcf_id: 10226,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E4_4_3,"kind":"control"},{"to":E10_1_4,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E13_1_4,"kind":"control"},{"to":E4_4_4,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E10_4_8,"kind":"control"},{"to":E13_4_3,"kind":"control"},{"to":E1_3_5,"kind":"control"},{"to":E4_4_5,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10267, name: "Establish distribution center layout constraints"
// APQC PCF 8.0, element 10267, definition: "Instituting the constraints for creating a layout for distribution center. Consider factors such as the number of customers, demand forecasting, product groups, condition of product conservation, warehousing, and transportation management."
export const e4_1_6_1: Element = {
  id: "4.1.6.1", level: 4, parent: E4_1_6,
  pcf_id: 10267,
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

// APQC PCF 8.0, element 10268, name: "Establish inventory management constraints"
// APQC PCF 8.0, element 10268, definition: "Determining any problems that might be faced while managing inventory. Identify problems and possible issues in managing the warehousing of the raw materials, spares, and other items of inventory. Take stock of inventory needs, and determine the exact quantity of the inventory needed in the near future."
export const e4_1_6_2: Element = {
  id: "4.1.6.2", level: 4, parent: E4_1_6,
  pcf_id: 10268,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.56), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10269, name: "Establish transportation management constraints"
// APQC PCF 8.0, element 10269, definition: "Identifying any potential constraints while deciding on the dispatch and delivery plan from the source to the various distribution centers. Decide how the inventory will be transported , which and how many transportation means to use, what route to take, etc."
export const e4_1_6_3: Element = {
  id: "4.1.6.3", level: 4, parent: E4_1_6,
  pcf_id: 10269,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.62), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 19558, name: "Establish storage management constraints"
// APQC PCF 8.0, element 19558, definition: "Determining potential constraints for physical storage and retrieval of components or products in a storage facility within a certain timeframe. Consider factors such as the building shape, height, capacity, door locations, lift equipment, automation, etc."
export const e4_1_6_4: Element = {
  id: "4.1.6.4", level: 4, parent: E4_1_6,
  pcf_id: 19558,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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
