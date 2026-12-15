// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e9_2_3: Element = {
  id: "9.2.3", level: 3, parent: "9.2",
  apqc: { pcf_id: 10744, name: "Process accounts receivable (AR)", definition: "Processing payments due from customers. This includes all processing of funds received, whether by check or electronically. This does not include the generation of invoices." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("account", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"9.3.2","kind":"input"},{"to":"9.3.4","kind":"input"},{"to":"9.7.2","kind":"input"},{"to":"12.3.1","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"9.1.5","kind":"input"},{"to":"13.8.6","kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

export const e9_2_3_1: Element = {
  id: "9.2.3.1", level: 4, parent: "9.2.3",
  apqc: { pcf_id: 10799, name: "Establish AR policies", definition: "Creating rules and regulations to be followed in case of credit sales to customers. Create rules and procedures to follow at the time of sale (e.g., the allowable number of installments)." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

export const e9_2_3_2: Element = {
  id: "9.2.3.2", level: 4, parent: "9.2.3",
  apqc: { pcf_id: 10800, name: "Receive/Deposit customer payments", definition: "Collecting cash from customers. Deposit it into bank account. Make entries into the books of accounts." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.41), content: proposed("receive", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed(["customers"], DEFINITION_CUE, 0.8, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_2_3_3: Element = {
  id: "9.2.3.3", level: 4, parent: "9.2.3",
  apqc: { pcf_id: 10801, name: "Apply cash remittances", definition: "Checking and moving funds between countries for business activities, typically through authorized remittance agents." },
  verb: { generic: hole("not derived yet"), content: proposed("apply", NAME_PARSE, null, ["grounded"]) },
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

export const e9_2_3_4: Element = {
  id: "9.2.3.4", level: 4, parent: "9.2.3",
  apqc: { pcf_id: 10802, name: "Prepare AR reports", definition: "Preparing reports that detail balances due or what to collect from customers at a certain point in time." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_2_3_5: Element = {
  id: "9.2.3.5", level: 4, parent: "9.2.3",
  apqc: { pcf_id: 10803, name: "Post AR activity to the general ledger", definition: "Preparing the general ledger for account receivables from journals. Place all journal entries related to accounts receivables in the general ledger accounts of a business." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.5), content: proposed("post", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed(["journals"], DEFINITION_CUE, 0.99, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
