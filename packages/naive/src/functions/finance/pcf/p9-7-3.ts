// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e9_7_3: Element = {
  id: "9.7.3", level: 3, parent: "9.7",
  apqc: { pcf_id: 10760, name: "Manage in-house bank accounts", definition: "Managing financial services provided by an in-house bank structure in the corporation that is operating like a commercial bank." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.7.3","kind":"input"},{"to":"9.3.4","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e9_7_3_1: Element = {
  id: "9.7.3.1", level: 4, parent: "9.7.3",
  apqc: { pcf_id: 10901, name: "Manage in-house bank accounts for subsidiaries", definition: "Maintaining subsidiaries' company accounts opened with bank inside the corporation. Manage different financial services provided by in-house bank structure for parent companies' subsidiaries or branches." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

export const e9_7_3_2: Element = {
  id: "9.7.3.2", level: 4, parent: "9.7.3",
  apqc: { pcf_id: 10902, name: "Manage and facilitate inter-company borrowing transactions", definition: "Arranging loans for subsidiaries from in-house banks." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

export const e9_7_3_3: Element = {
  id: "9.7.3.3", level: 4, parent: "9.7.3",
  apqc: { pcf_id: 10903, name: "Manage centralized outgoing payments on behalf of subsidiaries", definition: "Handling payments made for subsidiaries by parent company." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("pay", NAME_PARSE, null, ["grounded"]) },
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

export const e9_7_3_4: Element = {
  id: "9.7.3.4", level: 4, parent: "9.7.3",
  apqc: { pcf_id: 10904, name: "Manage central incoming payments on behalf of subsidiaries", definition: "Handling payments received by parent company for subsidiaries." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("pay", NAME_PARSE, null, ["grounded"]) },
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

export const e9_7_3_5: Element = {
  id: "9.7.3.5", level: 4, parent: "9.7.3",
  apqc: { pcf_id: 10905, name: "Manage internal payments and netting transactions", definition: "Taking care of all business outflows and recording as whole. Manage making all payments for the organization and its units or subsidiaries. Track in books of accounts of parent company." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("pay", NAME_PARSE, null, ["grounded"]) },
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

export const e9_7_3_6: Element = {
  id: "9.7.3.6", level: 4, parent: "9.7.3",
  apqc: { pcf_id: 10906, name: "Calculate interest and fees for in-house bank accounts", definition: "Computing all expenses paid to and receivables collected over the organization's banking activity. Calculate all charges and receivables, towards interest, fees, and any other payments over its own bank accounts. Record transactions in the books of accounts." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.36), content: proposed("calculate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_7_3_7: Element = {
  id: "9.7.3.7", level: 4, parent: "9.7.3",
  apqc: { pcf_id: 10907, name: "Provide account statements for in-house bank accounts", definition: "Facilitating account statements for all in-house banking activity." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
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
