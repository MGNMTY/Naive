// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e9_6_1: Element = {
  id: "9.6.1", level: 3, parent: "9.6",
  apqc: { pcf_id: 10756, name: "Process accounts payable (AP)", definition: "Processing payments of operating expenses and other supplier charges. This includes the development of policies and procedures around processing of accounts payable and all operations. This process is often supported by key technology enablers." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.54), content: proposed("account", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"9.3.2","kind":"input"},{"to":"9.3.4","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"12.3.1","kind":"input"},{"to":"9.1.5","kind":"input"},{"to":"13.8.6","kind":"input"},{"to":"9.7.2","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e9_6_1_1: Element = {
  id: "9.6.1.1", level: 4, parent: "9.6.1",
  apqc: { pcf_id: 10869, name: "Verify AP pay file with purchase order vendor master file", definition: "Matching records of bills to be paid with accounts. Check accounts payable entries with vendor's account for every payment made." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("verify", NAME_PARSE, null, ["grounded"]) },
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

export const e9_6_1_2: Element = {
  id: "9.6.1.2", level: 4, parent: "9.6.1",
  apqc: { pcf_id: 10870, name: "Maintain/Manage electronic commerce", definition: "Tracking all online transactions." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.64), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

export const e9_6_1_3: Element = {
  id: "9.6.1.3", level: 4, parent: "9.6.1",
  apqc: { pcf_id: 10871, name: "Audit invoices and key data in AP system", definition: "Monitoring and evaluating bills registered in accounts books. Check all invoices. Maintain records." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.49), content: proposed("audit", NAME_PARSE, null, ["grounded"]) },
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

export const e9_6_1_4: Element = {
  id: "9.6.1.4", level: 4, parent: "9.6.1",
  apqc: { pcf_id: 10872, name: "Approve payments", definition: "Processing payments for products/services." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.56), content: proposed("approve", NAME_PARSE, null, ["grounded"]) },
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

export const e9_6_1_5: Element = {
  id: "9.6.1.5", level: 4, parent: "9.6.1",
  apqc: { pcf_id: 10873, name: "Process financial accruals and reversals", definition: "Handling transactions for accruals and reversals. Record transactions in the books of accounts on an accrual basis (irrespective of the actual cash flow) and reversals basis (cancel out the adjusting entries) for balancing accounts." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.55), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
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

export const e9_6_1_6: Element = {
  id: "9.6.1.6", level: 4, parent: "9.6.1",
  apqc: { pcf_id: 10874, name: "Process payables taxes", definition: "Filing the amount of taxes that a company owes as of the balance sheet date. Prepare tax returns, including the income tax filing for an individual or business entity from earnings." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("payable", NAME_PARSE, null, ["grounded"]) },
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

export const e9_6_1_7: Element = {
  id: "9.6.1.7", level: 4, parent: "9.6.1",
  apqc: { pcf_id: 10875, name: "Research/Resolve payable exceptions", definition: "Resolving any atypical or inconsistent situation concerning payments to be made by the organization. Address any exceptional case of accounts payable on an ad hoc basis, by seeking counsel or carrying out any necessary research." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("resolve", NAME_PARSE, null, ["grounded"]) },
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

export const e9_6_1_8: Element = {
  id: "9.6.1.8", level: 4, parent: "9.6.1",
  apqc: { pcf_id: 10876, name: "Process payments", definition: "Making payments for products/services on due dates (payment cycle) decided by parties involved." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.44), content: proposed("pay", NAME_PARSE, null, ["grounded"]) },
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

export const e9_6_1_9: Element = {
  id: "9.6.1.9", level: 4, parent: "9.6.1",
  apqc: { pcf_id: 10877, name: "Respond to AP inquiries", definition: "Clarifying or address queries relating to the particulars of AP such as date, discounts, amount, and installments. Coordinate with concerned parties about the fulfillment of bills payable." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("respond", NAME_PARSE, null, ["grounded"]) },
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

export const e9_6_1_10: Element = {
  id: "9.6.1.10", level: 4, parent: "9.6.1",
  apqc: { pcf_id: 10878, name: "Retain records", definition: "Keeping bills of every transaction for future reference." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("retain", NAME_PARSE, null, ["grounded"]) },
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

export const e9_6_1_11: Element = {
  id: "9.6.1.11", level: 4, parent: "9.6.1",
  apqc: { pcf_id: 10879, name: "Adjust accounting records", definition: "Rectifying for alterations occurred in accounts while recording." },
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
