// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e5_4_2: Element = {
  id: "5.4.2", level: 3, parent: "5.4",
  apqc: { pcf_id: 20069, name: "Execute service delivery", definition: "Carrying out service delivery to the customer by creating and deploying the necessary solution. Analyze need and create a solution. Validate the solution and make changes if needed. Obtain approval to build/buy solution and then deploy solution to customer." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("deliver", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.6.7","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"13.6.6","kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

export const e5_4_2_1: Element = {
  id: "5.4.2.1", level: 4, parent: "5.4.2",
  apqc: { pcf_id: 20070, name: "Analyze environment and customer needs", definition: "Understanding the needs of the customer and providing the necessary resources to meet those requirements within the scope of the organization." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.32), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: proposed([{"ref":"meet those requirements within the scope of the organization","source":"APQC definition"}], DEFINITION_CUE, 0.74, ["grounded"]),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e5_4_2_2: Element = {
  id: "5.4.2.2", level: 4, parent: "5.4.2",
  apqc: { pcf_id: 20071, name: "Define solution", definition: "Creating a plan of action to provide service delivery to the customer through a possible solution. This solution should be in response to a collaborative effort made by the organization and the customer to meet service delivery needs." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet service delivery needs", DEFINITION_CUE, 0.99, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e5_4_2_3: Element = {
  id: "5.4.2.3", level: 4, parent: "5.4.2",
  apqc: { pcf_id: 20072, name: "Validate solution", definition: "Validating that the proposed solution is feasible and provides the needed services for the customer." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("validate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e5_4_2_4: Element = {
  id: "5.4.2.4", level: 4, parent: "5.4.2",
  apqc: { pcf_id: 20073, name: "Identify changes", definition: "Realizing issues within the original drafted solution and providing changes to correct those issues." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to correct those issues", DEFINITION_CUE, 0.98, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e5_4_2_5: Element = {
  id: "5.4.2.5", level: 4, parent: "5.4.2",
  apqc: { pcf_id: 20074, name: "Obtain approval to proceed", definition: "Gaining approval from all avenues to proceed with providing solutions for service delivery." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("obtain", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e5_4_2_6: Element = {
  id: "5.4.2.6", level: 4, parent: "5.4.2",
  apqc: { pcf_id: 20075, name: "Make build/buy solution", definition: "Constructing or purchasing solutions necessary to provide service delivery." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("make", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e5_4_2_7: Element = {
  id: "5.4.2.7", level: 4, parent: "5.4.2",
  apqc: { pcf_id: 20076, name: "Deploy solution", definition: "Providing the customer with promised services and solutions." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.44), content: proposed("deploy", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
