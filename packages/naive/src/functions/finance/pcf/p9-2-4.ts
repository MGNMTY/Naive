// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e9_2_4: Element = {
  id: "9.2.4", level: 3, parent: "9.2",
  apqc: { pcf_id: 10745, name: "Manage and process collections", definition: "Posting entries to respective accounts, and preparing accounts for receivables. Manage the cash collected by the business from its debtors. Record it in the books of accounts to provide clear information about the availability of the cash." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.38), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to provide clear information about the availability of the cash", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"9.3.4","kind":"input"},{"to":"9.3.2","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"9.1.5","kind":"input"},{"to":"13.8.6","kind":"input"},{"to":"12.3.1","kind":"input"},{"to":"13.8.5","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e9_2_4_1: Element = {
  id: "9.2.4.1", level: 4, parent: "9.2.4",
  apqc: { pcf_id: 10804, name: "Establish policies for delinquent accounts", definition: "Creating a process to follow in case of a failed payment by account holders. Create rules and regulations for the account holder who has failed to make at least the minimum monthly payment by the due date." },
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

export const e9_2_4_2: Element = {
  id: "9.2.4.2", level: 4, parent: "9.2.4",
  apqc: { pcf_id: 10805, name: "Analyze delinquent account balances", definition: "Examining balance statements of accountholders who failed to make required payments. Study or review the account details of customers' past payments when preparing negotiations policies." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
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

export const e9_2_4_3: Element = {
  id: "9.2.4.3", level: 4, parent: "9.2.4",
  apqc: { pcf_id: 10806, name: "Correspond/Negotiate with delinquent accounts", definition: "Determine ways for customers in default to repay debts (e.g., allowing more time or discounts)." },
  verb: { generic: hole("not derived yet"), content: proposed("correspond", NAME_PARSE, null, ["grounded"]) },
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

export const e9_2_4_4: Element = {
  id: "9.2.4.4", level: 4, parent: "9.2.4",
  apqc: { pcf_id: 10807, name: "Discuss account resolution with internal parties", definition: "Determining rules for handling accounts. Discuss and plan with internal parties (department heads, managers, and senior management) about rules to follow in coming months." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.51), content: proposed("discuss", NAME_PARSE, null, ["grounded"]) },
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

export const e9_2_4_5: Element = {
  id: "9.2.4.5", level: 4, parent: "9.2.4",
  apqc: { pcf_id: 10808, name: "Process adjustments/write off balances", definition: "Maintaining reserves for write-offs and adjustments. Adjust or write off certain expenses and losses." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("write", NAME_PARSE, null, ["grounded"]) },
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

export const e9_2_4_6: Element = {
  id: "9.2.4.6", level: 4, parent: "9.2.4",
  apqc: { pcf_id: 14007, name: "Perform recovery workout", definition: "Renegotiating the terms of a loan agreement in order to recoup money from a default account." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed(["a default account"], DEFINITION_CUE, 0.84, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("recoup money from a default account", DEFINITION_CUE, 0.96, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_2_4_7: Element = {
  id: "9.2.4.7", level: 4, parent: "9.2.4",
  apqc: { pcf_id: 14008, name: "Manage default accounts", definition: "Managing accounts that have not met the requirements agreed upon to pay off outstanding debts." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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
