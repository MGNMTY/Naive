// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_2_3, E1_2_7, E1_4_1 } from "../../strategy/pcf/handles.ts";
import { E3_1_2, E3_2, E3_2_1, E3_2_2, E3_2_3, E3_3_8 } from "./handles.ts";
import { owed } from "../../../records/record-type.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 11168, name: "Define offering and customer value proposition"
// APQC PCF 8.0, element 11168, definition: "Refine the attributes of organizational offerings to define their value proposition for the customer. Clearly define the suite of offerings in terms of the value delivered from the perspective of what the customer desires. Validate the benefits delivered to the customers against target market segments, using techniques such as minimum viable product. Position brands for the respective products/services, in line with their unique value proposition and aligned with customers’ needs."
export const e3_2_1: Element = {
  id: "3.2.1", level: 3, parent: E3_2,
  pcf_id: 11168,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.62), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":owed("techniques-such-as-minimum-viable-product", "role", "a phrase of APQC's definition, not a role", "techniques such as minimum viable product"),"place":"inside"}, DEFINITION_CUE, 0.96, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to define their value proposition for the customer", DEFINITION_CUE, 0.91, ["grounded"]),
  arrows: proposed([{"to":E1_4_1,"kind":"input"},{"to":E3_2_2,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E3_2_3,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E3_1_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 11169, name: "Define offering and positioning"
// APQC PCF 8.0, element 11169, definition: "Defining problem(s) that the organization's products/services solve for the customers, thereby determining how they are positioned in the market. Refine the product/service concepts from the perspective of customers. Succinctly outline the problem the organization's offerings solves for the customers, making a case for why the customer should buy a product or use a service. Define the offering's unique value."
export const e3_2_1_1: Element = {
  id: "3.2.1.1", level: 4, parent: E3_2_1,
  pcf_id: 11169,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 11170, name: "Develop value proposition including brand positioning for target segments"
// APQC PCF 8.0, element 11170, definition: "Boosting the attractiveness of products/services to the targeted customers and creating a unique brand projection around these features. Identify and enhance those product/service features that reinforce the attractiveness of these offerings, for these segments of customers. Underscore the perceived value delivered to the customers by clearly specifying the relevance and desirability of these products/services. Once it has been clarified how the organization's offerings meet the customer's expectations or deliver specific benefits, position the brands around these benefits."
export const e3_2_1_2: Element = {
  id: "3.2.1.2", level: 4, parent: E3_2_1,
  pcf_id: 11170,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 11171, name: "Validate value proposition with target segments"
// APQC PCF 8.0, element 11171, definition: "Validating the desirability of the perceived value delivered by the organization's offerings, to the targeted customer segment. Substantiate the value of the benefits accrued to the customers through the organization's offerings. Justify the value proposition in light of the targeted segments by gathering feedback (using teaser demonstrations, surveys, interviews, primary research studies, and customer case studies). Corroborate the benefits of the organization's offerings."
export const e3_2_1_3: Element = {
  id: "3.2.1.3", level: 4, parent: E3_2_1,
  pcf_id: 11171,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("validate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: owed("the-organization-s-offerings", "record-type", "a phrase of APQC's definition, not a record type", "the organization 's offerings"), "place":"inside"}], DEFINITION_CUE, 0.89),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
