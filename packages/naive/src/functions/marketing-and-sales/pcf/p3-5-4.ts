// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E3_3_5, E3_5, E3_5_4, E3_5_4_2 } from "./handles.ts";
import { E4_1_4, E4_3_1, E4_3_2, E4_4_3, E4_4_4 } from "../../supply-chain/pcf/handles.ts";
import { E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { E9_1_5, E9_2_3, E9_2_4, E9_3_2 } from "../../finance/pcf/handles.ts";
import { E13_7_3, E13_8_5, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { owed } from "../../../records/record-type.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 10185, name: "Manage sales orders"
// APQC PCF 8.0, element 10185, definition: "Taking, receiving, processing, and acknowledging new customer orders or amendments to outstanding customer orders. Monitoring status from order receipt to customer delivery/customer invoicing."
export const e3_5_4: Element = {
  id: "3.5.4", level: 3, parent: E3_5,
  pcf_id: 10185,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E4_3_2,"kind":"input"},{"to":E4_4_3,"kind":"input"},{"to":E4_4_4,"kind":"input"},{"to":E4_1_4,"kind":"input"},{"to":E4_3_1,"kind":"input"},{"to":E5_4_2,"kind":"input"},{"to":E5_4_3,"kind":"input"},{"to":E9_1_5,"kind":"input"},{"to":E9_2_3,"kind":"input"},{"to":E9_2_4,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E3_3_5,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};

// APQC PCF 8.0, element 10194, name: "Accept and validate sales orders"
// APQC PCF 8.0, element 10194, definition: "Receiving and confirming orders from customers. Verify that no extra expenses have to be disbursed on part of the organization for labor or inventory when processing the order."
export const e3_5_4_1: Element = {
  id: "3.5.4.1", level: 4, parent: E3_5_4,
  pcf_id: 10194,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("accept", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: owed("customers", "record-type", "a phrase of APQC's definition, not a record type", "customers"), "place":"inside"}], DEFINITION_CUE, 0.75, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10195, name: "Collect and maintain account information"
// APQC PCF 8.0, element 10195, definition: "Collecting and maintaining all account information. Collect information about the purchase, servicing, return, and/or commitment of any products/services on part of the organization to its customers. Bring together information from various organizational divisions, and update periodically."
export const e3_5_4_2: Element = {
  id: "3.5.4.2", level: 4, parent: E3_5_4,
  pcf_id: 10195,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("collect", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10201, name: "Administer key account details"
// APQC PCF 8.0, element 10201, definition: "Managing essential information of customer accounts."
export const e3_5_4_2_1: Element = {
  id: "3.5.4.2.1", level: 5, parent: E3_5_4_2,
  pcf_id: 10201,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.51), content: proposed("administer", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10202, name: "Retrieve full customer details"
// APQC PCF 8.0, element 10202, definition: "Obtaining detailed information about customers."
export const e3_5_4_2_2: Element = {
  id: "3.5.4.2.2", level: 5, parent: E3_5_4_2,
  pcf_id: 10202,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("retrieve", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10203, name: "Modify involved party details"
// APQC PCF 8.0, element 10203, definition: "Altering information about involved parties."
export const e3_5_4_2_3: Element = {
  id: "3.5.4.2.3", level: 5, parent: E3_5_4_2,
  pcf_id: 10203,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("involve", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10204, name: "Record address details"
// APQC PCF 8.0, element 10204, definition: "Documenting address information."
export const e3_5_4_2_4: Element = {
  id: "3.5.4.2.4", level: 5, parent: E3_5_4_2,
  pcf_id: 10204,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("record", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10205, name: "Record contact details"
// APQC PCF 8.0, element 10205, definition: "Documenting contact information."
export const e3_5_4_2_5: Element = {
  id: "3.5.4.2.5", level: 5, parent: E3_5_4_2,
  pcf_id: 10205,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("record", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10206, name: "Record key customer communication profile details"
// APQC PCF 8.0, element 10206, definition: "Providing information about important business rules regarding communicating with customers."
export const e3_5_4_2_6: Element = {
  id: "3.5.4.2.6", level: 5, parent: E3_5_4_2,
  pcf_id: 10206,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("record", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10207, name: "Review involved party information"
// APQC PCF 8.0, element 10207, definition: "Revising information about involved parties."
export const e3_5_4_2_7: Element = {
  id: "3.5.4.2.7", level: 5, parent: E3_5_4_2,
  pcf_id: 10207,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("involve", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10208, name: "Terminate involved party information"
// APQC PCF 8.0, element 10208, definition: "Dismissing information about involved parties."
export const e3_5_4_2_8: Element = {
  id: "3.5.4.2.8", level: 5, parent: E3_5_4_2,
  pcf_id: 10208,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("involve", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10196, name: "Determine availability"
// APQC PCF 8.0, element 10196, definition: "Ascertaining the volume or scale of products/services to provide to customers to fulfill sales orders. Check the finished products stored in warehouses, the production capacity, and (in the case of services) the processing speed, as well as work force availability."
export const e3_5_4_3: Element = {
  id: "3.5.4.3", level: 4, parent: E3_5_4,
  pcf_id: 10196,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null, ["grounded"]),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to fulfill sales orders", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10197, name: "Determine fulfillment process"
// APQC PCF 8.0, element 10197, definition: "Devising a blueprint for order fulfillment. Create a schematic flow encompassing all activities to deliver orders to the customers. Outline a procedure for satisfying these orders by answering questions about what needs to happen in sequence to realize an order."
export const e3_5_4_4: Element = {
  id: "3.5.4.4", level: 4, parent: E3_5_4,
  pcf_id: 10197,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to deliver orders to the customers", DEFINITION_CUE, 0.91, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10199, name: "Process back orders and updates"
// APQC PCF 8.0, element 10199, definition: "Processing any unfulfilled orders and updating the status of any orders that have been accepted and are being attended to. Deliver on any purchase orders that remain unserviced due to temporary unavailability of the product/service. Manage any updates to the sales orders. Revise their status in the order system."
export const e3_5_4_5: Element = {
  id: "3.5.4.5", level: 4, parent: E3_5_4,
  pcf_id: 10199,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 10200, name: "Handle sales order inquiries including post-order fulfillment transactions"
// APQC PCF 8.0, element 10200, definition: "Attending to any queries received from the customers, even after a sales order has been serviced. Deploy ad hoc personnel for managing these enquiries."
export const e3_5_4_6: Element = {
  id: "3.5.4.6", level: 4, parent: E3_5_4,
  pcf_id: 10200,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("handle", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 11518, name: "Provide product tracking"
// APQC PCF 8.0, element 11518, definition: "Providing visibility into the status and progress of products associated with customer orders to support order fulfillment, customer communication, and issue resolution."
export const e3_5_4_7: Element = {
  id: "3.5.4.7", level: 4, parent: E3_5_4,
  pcf_id: 11518,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.68), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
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
