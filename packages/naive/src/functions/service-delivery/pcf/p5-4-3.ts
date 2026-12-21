// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E5_4, E5_4_3 } from "./handles.ts";
import { E13_1_5, E13_5_3, E13_5_4, E13_6_4, E13_6_7 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";
import { owed } from "../../../records/record-type.ts";

// APQC PCF 8.0, element 20077, name: "Complete service delivery"
// APQC PCF 8.0, element 20077, definition: "Implementing final steps to complete service delivery to the customer. Evaluate success through project review, complete finance activities, and confirm delivery. Release resources and manage completion by harvesting knowledge and systems by archiving records."
export const e5_4_3: Element = {
  id: "5.4.3", level: 3, parent: E5_4,
  pcf_id: 20077,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.63), content: proposed("complete", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to complete service delivery to the customer", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: proposed([{"to":E13_5_3,"kind":"input"},{"to":E13_5_4,"kind":"input"},{"to":E13_6_4,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_6_7,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20078, name: "Conduct service delivery/project review and evaluate success"
// APQC PCF 8.0, element 20078, definition: "Reviewing the entire service delivery process to evaluate the success of the project from beginning to end."
export const e5_4_3_1: Element = {
  id: "5.4.3.1", level: 4, parent: E5_4_3,
  pcf_id: 20078,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20079, name: "Complete/finalize financial management activities"
// APQC PCF 8.0, element 20079, definition: "Ensuring all payments are received and all activates therein are completed."
export const e5_4_3_2: Element = {
  id: "5.4.3.2", level: 4, parent: E5_4_3,
  pcf_id: 20079,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.46), content: proposed("complete", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20080, name: "Confirm delivery according to contract terms"
// APQC PCF 8.0, element 20080, definition: "Confirming that the organization has satisfied all terms of the delivery contract set forth in collaboration between the organization and customer."
export const e5_4_3_3: Element = {
  id: "5.4.3.3", level: 4, parent: E5_4_3,
  pcf_id: 20080,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("confirm", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: proposed([{"ref":owed("contract-terms", "control", "a phrase of APQC's definition, not a control", "contract terms"),"source":"APQC definition"}], DEFINITION_CUE, 0.98, ["grounded"]),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20081, name: "Release resources"
// APQC PCF 8.0, element 20081, definition: "Discharging leveraged resources from service delivery commitments upon completion. Returning resources to the resource pool."
export const e5_4_3_4: Element = {
  id: "5.4.3.4", level: 4, parent: E5_4_3,
  pcf_id: 20081,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("release", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: proposed({"kind":"event","ref":owed("completion", "trigger", "a phrase of APQC's definition, not a trigger", "completion")}, DEFINITION_CUE, 0.97, ["grounded"]),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20082, name: "Manage service delivery completion"
// APQC PCF 8.0, element 20082, definition: "Ensuring that all aspects of the service delivery process are completed both internally and externally."
export const e5_4_3_5: Element = {
  id: "5.4.3.5", level: 4, parent: E5_4_3,
  pcf_id: 20082,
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
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20083, name: "Harvest knowledge"
// APQC PCF 8.0, element 20083, definition: "Garnering feedback from all avenues to collect a knowledge base concerning services rendered."
export const e5_4_3_6: Element = {
  id: "5.4.3.6", level: 4, parent: E5_4_3,
  pcf_id: 20083,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.61), content: proposed("harvest", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 20084, name: "Archive records and update systems"
// APQC PCF 8.0, element 20084, definition: "Completing and archiving all records associated with requested services. Update all necessary systems to reflect those changes."
export const e5_4_3_7: Element = {
  id: "5.4.3.7", level: 4, parent: E5_4_3,
  pcf_id: 20084,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.54), content: proposed("archive", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to reflect those changes", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: hole("not derived yet"),
};
