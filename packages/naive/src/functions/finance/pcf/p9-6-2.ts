// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e9_6_2: Element = {
  id: "9.6.2", level: 3, parent: "9.6",
  apqc: { pcf_id: 10757, name: "Process expense reimbursements", definition: "Processing reimbursements to employees for the expenses incurred during the course of business. Approve and process advancements and reimbursements for employee expenses on the organization's behalf. Capture and report relevant tax data and manage personal accounts." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.55), content: proposed("reimburse", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"9.3.2","kind":"input"},{"to":"9.3.4","kind":"input"},{"to":"9.7.2","kind":"input"},{"to":"10.4.9","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"7.7.1","kind":"input"},{"to":"13.8.6","kind":"input"},{"to":"11.2.2","kind":"input"},{"to":"13.8.5","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e9_6_2_1: Element = {
  id: "9.6.2.1", level: 4, parent: "9.6.2",
  apqc: { pcf_id: 10880, name: "Establish and communicate expense reimbursement policies and approval limits", definition: "Explaining policies and procedures related to reimbursements requests by employees. Set policies regarding reimbursement process and amount limits etc. Inform employees." },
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

export const e9_6_2_2: Element = {
  id: "9.6.2.2", level: 4, parent: "9.6.2",
  apqc: { pcf_id: 10881, name: "Capture and report relevant tax data", definition: "Collecting and reporting all pertinent information regarding the taxes paid by the organization's employees." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.46), content: proposed("capture", NAME_PARSE, null, ["grounded"]) },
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

export const e9_6_2_3: Element = {
  id: "9.6.2.3", level: 4, parent: "9.6.2",
  apqc: { pcf_id: 10882, name: "Approve reimbursements and advances", definition: "Permitting expense reimbursement requests from employees." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("approve", NAME_PARSE, null, ["grounded"]) },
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

export const e9_6_2_4: Element = {
  id: "9.6.2.4", level: 4, parent: "9.6.2",
  apqc: { pcf_id: 10883, name: "Process reimbursements and advances", definition: "Paying for expense reimbursement requests from employees. (Follow Approve reimbursements and advances [10882] according to policies and conditions.)" },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.39), content: proposed("reimburse", NAME_PARSE, null, ["grounded"]) },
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

export const e9_6_2_5: Element = {
  id: "9.6.2.5", level: 4, parent: "9.6.2",
  apqc: { pcf_id: 10884, name: "Manage personnel accounts", definition: "Maintaining accounts of individuals who are connected with business." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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
