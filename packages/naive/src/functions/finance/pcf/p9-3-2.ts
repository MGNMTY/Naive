// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e9_3_2: Element = {
  id: "9.3.2", level: 3, parent: "9.3",
  apqc: { pcf_id: 10748, name: "Perform general accounting", definition: "Applying basic principles, concepts, and accounting practices in recording and preparing final accounts, and using accounting information in management." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.58), content: proposed("account", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"9.1.5","kind":"input"},{"to":"9.3.4","kind":"input"},{"to":"12.3.1","kind":"input"},{"to":"9.1.1","kind":"input"},{"to":"9.1.2","kind":"input"},{"to":"9.1.4","kind":"input"},{"to":"9.7.4","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"13.8.6","kind":"input"},{"to":"9.9.2","kind":"input"},{"to":"11.4.4","kind":"input"},{"to":"13.1.4","kind":"input"},{"to":"1.2.7","kind":"input"},{"to":"13.8.10","kind":"input"},{"to":"8.4.4","kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

export const e9_3_2_1: Element = {
  id: "9.3.2.1", level: 4, parent: "9.3.2",
  apqc: { pcf_id: 10819, name: "Maintain chart of accounts", definition: "Preparing trial balance account from general ledgers. List all accounts used in the general ledger. Alter accounts according to business requirements." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.54), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed(["general ledgers"], DEFINITION_CUE, 0.98, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_3_2_2: Element = {
  id: "9.3.2.2", level: 4, parent: "9.3.2",
  apqc: { pcf_id: 10820, name: "Process journal entries", definition: "Making ledger and trial balance accounts from journal entries. This process requires the organization to record every transaction into accounts done by business. It is a base documents for preparing final accounts of company." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed(["journal entries"], DEFINITION_CUE, 1, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_3_2_3: Element = {
  id: "9.3.2.3", level: 4, parent: "9.3.2",
  apqc: { pcf_id: 10821, name: "Process allocations", definition: "Allocating funds across functions. Apportion funds in line with the budgets created. Formalize allocations in centralized internal records." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("allocate", NAME_PARSE, null, ["grounded"]) },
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

export const e9_3_2_4: Element = {
  id: "9.3.2.4", level: 4, parent: "9.3.2",
  apqc: { pcf_id: 10822, name: "Process period end adjustments", definition: "Updating journal entries to adjust the balance of income and expenses at the end of an accounting period." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("adjust", NAME_PARSE, null, ["grounded"]) },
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

export const e9_3_2_5: Element = {
  id: "9.3.2.5", level: 4, parent: "9.3.2",
  apqc: { pcf_id: 10823, name: "Post and reconcile intercompany transactions", definition: "Checking accounts separately for a parent and subsidiary company. Manage relationship between a parent company and subsidiaries. Document intercompany transactions in separate financial statements." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.55), content: proposed("post", NAME_PARSE, null, ["grounded"]) },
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

export const e9_3_2_6: Element = {
  id: "9.3.2.6", level: 4, parent: "9.3.2",
  apqc: { pcf_id: 10824, name: "Reconcile general ledger accounts", definition: "Reviewing general ledger accounts for a parent and subsidiaries companies. Validate the integrity of account balances on the company's general ledger of accounts. Review and compare general ledger accounts balances with source documents to ensure that balances match." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("reconcile", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure that balances match", DEFINITION_CUE, 0.99, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_3_2_7: Element = {
  id: "9.3.2.7", level: 4, parent: "9.3.2",
  apqc: { pcf_id: 10825, name: "Perform consolidations and process eliminations", definition: "Aggregating different processes in the business. Eliminate discontinued processes." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("consolidate", NAME_PARSE, null, ["grounded"]) },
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

export const e9_3_2_8: Element = {
  id: "9.3.2.8", level: 4, parent: "9.3.2",
  apqc: { pcf_id: 10826, name: "Prepare trial balance", definition: "Balancing debit and credit balances of trial balance to preparing final accounts. Calculate the total debits and credits in company's accounts. Correspond the sum of all debits with the sum of all credits. Adjust entries as appropriate." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.45), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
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

export const e9_3_2_9: Element = {
  id: "9.3.2.9", level: 4, parent: "9.3.2",
  apqc: { pcf_id: 10827, name: "Prepare and post management adjustments", definition: "Accounting for changes due to country-level policy changes. Record adjustments made by management in the accounts." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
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
