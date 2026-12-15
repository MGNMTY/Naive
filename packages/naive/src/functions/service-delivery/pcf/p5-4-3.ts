// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e5_4_3: Element = {
  id: "5.4.3", level: 3, parent: "5.4",
  apqc: { pcf_id: 20077, name: "Complete service delivery", definition: "Implementing final steps to complete service delivery to the customer. Evaluate success through project review, complete finance activities, and confirm delivery. Release resources and manage completion by harvesting knowledge and systems by archiving records." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.63), content: proposed("complete", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to complete service delivery to the customer", DEFINITION_CUE, 0.86, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.5.3","kind":"input"},{"to":"13.5.4","kind":"input"},{"to":"13.6.4","kind":"input"},{"to":"13.1.5","kind":"input"},{"to":"13.6.7","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e5_4_3_1: Element = {
  id: "5.4.3.1", level: 4, parent: "5.4.3",
  apqc: { pcf_id: 20078, name: "Conduct service delivery/project review and evaluate success", definition: "Reviewing the entire service delivery process to evaluate the success of the project from beginning to end." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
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

export const e5_4_3_2: Element = {
  id: "5.4.3.2", level: 4, parent: "5.4.3",
  apqc: { pcf_id: 20079, name: "Complete/finalize financial management activities", definition: "Ensuring all payments are received and all activates therein are completed." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.46), content: proposed("complete", NAME_PARSE, null, ["grounded"]) },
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

export const e5_4_3_3: Element = {
  id: "5.4.3.3", level: 4, parent: "5.4.3",
  apqc: { pcf_id: 20080, name: "Confirm delivery according to contract terms", definition: "Confirming that the organization has satisfied all terms of the delivery contract set forth in collaboration between the organization and customer." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("confirm", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: proposed([{"ref":"contract terms","source":"APQC definition"}], DEFINITION_CUE, 0.98, ["grounded"]),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e5_4_3_4: Element = {
  id: "5.4.3.4", level: 4, parent: "5.4.3",
  apqc: { pcf_id: 20081, name: "Release resources", definition: "Discharging leveraged resources from service delivery commitments upon completion. Returning resources to the resource pool." },
  verb: { generic: hole("not derived yet"), content: proposed("release", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: proposed({"kind":"event","ref":"completion"}, DEFINITION_CUE, 0.97, ["grounded"]),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e5_4_3_5: Element = {
  id: "5.4.3.5", level: 4, parent: "5.4.3",
  apqc: { pcf_id: 20082, name: "Manage service delivery completion", definition: "Ensuring that all aspects of the service delivery process are completed both internally and externally." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

export const e5_4_3_6: Element = {
  id: "5.4.3.6", level: 4, parent: "5.4.3",
  apqc: { pcf_id: 20083, name: "Harvest knowledge", definition: "Garnering feedback from all avenues to collect a knowledge base concerning services rendered." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.61), content: proposed("harvest", NAME_PARSE, null, ["grounded"]) },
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

export const e5_4_3_7: Element = {
  id: "5.4.3.7", level: 4, parent: "5.4.3",
  apqc: { pcf_id: 20084, name: "Archive records and update systems", definition: "Completing and archiving all records associated with requested services. Update all necessary systems to reflect those changes." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.54), content: proposed("archive", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to reflect those changes", DEFINITION_CUE, 0.88, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
