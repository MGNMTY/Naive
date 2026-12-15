// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e9_6_3: Element = {
  id: "9.6.3", level: 3, parent: "9.6",
  apqc: { pcf_id: 20929, name: "Manage corporate credit cards", definition: "Handling and authoring credit cards to business entities or for corporate purchases." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.44), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"9.3.4","kind":"input"},{"to":"9.3.2","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e9_6_3_1: Element = {
  id: "9.6.3.1", level: 4, parent: "9.6.3",
  apqc: { pcf_id: 20930, name: "Establish corporate credit card policies and approval limits", definition: "Developing procedures for using company credit cards. Set or approve credit limits." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

export const e9_6_3_2: Element = {
  id: "9.6.3.2", level: 4, parent: "9.6.3",
  apqc: { pcf_id: 20931, name: "Process corporate credit card requests", definition: "Handling applications credit card applications for business expenses." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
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

export const e9_6_3_3: Element = {
  id: "9.6.3.3", level: 4, parent: "9.6.3",
  apqc: { pcf_id: 20932, name: "Order corporate credit cards", definition: "Obtaining credit cards for business-related expenses." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("order", NAME_PARSE, null, ["grounded"]) },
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

export const e9_6_3_4: Element = {
  id: "9.6.3.4", level: 4, parent: "9.6.3",
  apqc: { pcf_id: 20933, name: "Manage corporate credit card accounts", definition: "Handling credit card accounts of business customers." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

export const e9_6_3_5: Element = {
  id: "9.6.3.5", level: 4, parent: "9.6.3",
  apqc: { pcf_id: 20934, name: "Approve/Change credit limits", definition: "Authorizing changes to the available credit advances." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.53), content: proposed("approve", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["decision"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_6_3_6: Element = {
  id: "9.6.3.6", level: 4, parent: "9.6.3",
  apqc: { pcf_id: 20935, name: "Cancel/Deactivate credit card", definition: "Blocking an existing credit card to disable all future transactions." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.5), content: proposed("cancel", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to disable all future transactions", DEFINITION_CUE, 0.86, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
