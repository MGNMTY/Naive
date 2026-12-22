// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3, E3_3_5, E3_5, E3_5_4, E3_5_4_2 } from "./handles.ts";
import { E13_7_3, E13_8_5, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E9_1_5, E9_2_3, E9_2_4, E9_3_2 } from "../../finance/pcf/handles.ts";
import { E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { E4_1_4, E4_3_1, E4_3_2, E4_4_3, E4_4_4 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { AvailabilityComputation } from "../../metamodel/owed-computations.ts";
import { OnlyAPersonAcceptsAnOrderOrCommitsARelationshipControl } from "../../metamodel/owed-controls.ts";
import { Availability, CustomerAccount, CustomerContract, Relationship } from "../../metamodel/owed-records.ts";
import { FulfilOrderRequest } from "../../metamodel/owed-requests.ts";
import { Founder, MarketingAndSalesAgent } from "../../metamodel/owed-roles.ts";
import { OrderPlacedDirectly, QuoteAccepted } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Quote } from "../../../records/types/quote.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";

// APQC PCF 8.0, element 10185, name: "Manage sales orders"
// APQC PCF 8.0, element 10185, definition: "Taking, receiving, processing, and acknowledging new customer orders or amendments to outstanding customer orders. Monitoring status from order receipt to customer delivery/customer invoicing."
export const e3_5_4: Element = {
  id: "3.5.4", level: 3, parent: E3_5,
  pcf_id: 10185,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: SalesOrder, type: "stored", place: "inside" },
    { record: CustomerAccount, type: "stored", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
    { record: Interaction, type: "stored", place: "inside" },
    { record: Availability, type: "computed", place: "inside", by: AvailabilityComputation },
    { record: FulfilOrderRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Quote, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: CustomerContract, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: OnlyAPersonAcceptsAnOrderOrCommitsARelationshipControl, source: E3 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: QuoteAccepted },
    { kind: "event", ref: OrderPlacedDirectly },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E4_3_2,"kind":"input"},{"to":E4_4_3,"kind":"input"},{"to":E4_4_4,"kind":"input"},{"to":E4_1_4,"kind":"input"},{"to":E4_3_1,"kind":"input"},{"to":E5_4_2,"kind":"input"},{"to":E5_4_3,"kind":"input"},{"to":E9_1_5,"kind":"input"},{"to":E9_2_3,"kind":"input"},{"to":E9_2_4,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E3_3_5,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};

// APQC PCF 8.0, element 10194, name: "Accept and validate sales orders"
// APQC PCF 8.0, element 10194, definition: "Receiving and confirming orders from customers. Verify that no extra expenses have to be disbursed on part of the organization for labor or inventory when processing the order."
export const e3_5_4_1: Element = {
  id: "3.5.4.1", level: 4, parent: E3_5_4,
  pcf_id: 10194,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("accept", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: SalesOrder, type: "stored", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Quote, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: CustomerContract, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E3_5_4 },
    { ref: OnlyAPersonAcceptsAnOrderOrCommitsARelationshipControl, source: E3_5_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10195, name: "Collect and maintain account information"
// APQC PCF 8.0, element 10195, definition: "Collecting and maintaining all account information. Collect information about the purchase, servicing, return, and/or commitment of any products/services on part of the organization to its customers. Bring together information from various organizational divisions, and update periodically."
export const e3_5_4_2: Element = {
  id: "3.5.4.2", level: 4, parent: E3_5_4,
  pcf_id: 10195,
  verb: { generic: hole("not derived yet"), content: proposed("collect", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: CustomerContract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10201, name: "Administer key account details"
// APQC PCF 8.0, element 10201, definition: "Managing essential information of customer accounts."
export const e3_5_4_2_1: Element = {
  id: "3.5.4.2.1", level: 5, parent: E3_5_4_2,
  pcf_id: 10201,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.51), content: proposed("administer", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: CustomerContract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10202, name: "Retrieve full customer details"
// APQC PCF 8.0, element 10202, definition: "Obtaining detailed information about customers."
export const e3_5_4_2_2: Element = {
  id: "3.5.4.2.2", level: 5, parent: E3_5_4_2,
  pcf_id: 10202,
  verb: { generic: hole("not derived yet"), content: proposed("retrieve", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10203, name: "Modify involved party details"
// APQC PCF 8.0, element 10203, definition: "Altering information about involved parties."
export const e3_5_4_2_3: Element = {
  id: "3.5.4.2.3", level: 5, parent: E3_5_4_2,
  pcf_id: 10203,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("involve", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10204, name: "Record address details"
// APQC PCF 8.0, element 10204, definition: "Documenting address information."
export const e3_5_4_2_4: Element = {
  id: "3.5.4.2.4", level: 5, parent: E3_5_4_2,
  pcf_id: 10204,
  verb: { generic: hole("not derived yet"), content: proposed("record", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10205, name: "Record contact details"
// APQC PCF 8.0, element 10205, definition: "Documenting contact information."
export const e3_5_4_2_5: Element = {
  id: "3.5.4.2.5", level: 5, parent: E3_5_4_2,
  pcf_id: 10205,
  verb: { generic: hole("not derived yet"), content: proposed("record", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10206, name: "Record key customer communication profile details"
// APQC PCF 8.0, element 10206, definition: "Providing information about important business rules regarding communicating with customers."
export const e3_5_4_2_6: Element = {
  id: "3.5.4.2.6", level: 5, parent: E3_5_4_2,
  pcf_id: 10206,
  verb: { generic: hole("not derived yet"), content: proposed("record", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10207, name: "Review involved party information"
// APQC PCF 8.0, element 10207, definition: "Revising information about involved parties."
export const e3_5_4_2_7: Element = {
  id: "3.5.4.2.7", level: 5, parent: E3_5_4_2,
  pcf_id: 10207,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("involve", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10208, name: "Terminate involved party information"
// APQC PCF 8.0, element 10208, definition: "Dismissing information about involved parties."
export const e3_5_4_2_8: Element = {
  id: "3.5.4.2.8", level: 5, parent: E3_5_4_2,
  pcf_id: 10208,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("involve", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10196, name: "Determine availability"
// APQC PCF 8.0, element 10196, definition: "Ascertaining the volume or scale of products/services to provide to customers to fulfill sales orders. Check the finished products stored in warehouses, the production capacity, and (in the case of services) the processing speed, as well as work force availability."
export const e3_5_4_3: Element = {
  id: "3.5.4.3", level: 4, parent: E3_5_4,
  pcf_id: 10196,
  verb: { generic: hole("not derived yet"), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Availability, type: "computed", place: "inside", by: AvailabilityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to fulfill sales orders", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10197, name: "Determine fulfillment process"
// APQC PCF 8.0, element 10197, definition: "Devising a blueprint for order fulfillment. Create a schematic flow encompassing all activities to deliver orders to the customers. Outline a procedure for satisfying these orders by answering questions about what needs to happen in sequence to realize an order."
export const e3_5_4_4: Element = {
  id: "3.5.4.4", level: 4, parent: E3_5_4,
  pcf_id: 10197,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: FulfilOrderRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: Availability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to deliver orders to the customers", DEFINITION_CUE, 0.91, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10199, name: "Process back orders and updates"
// APQC PCF 8.0, element 10199, definition: "Processing any unfulfilled orders and updating the status of any orders that have been accepted and are being attended to. Deliver on any purchase orders that remain unserviced due to temporary unavailability of the product/service. Manage any updates to the sales orders. Revise their status in the order system."
export const e3_5_4_5: Element = {
  id: "3.5.4.5", level: 4, parent: E3_5_4,
  pcf_id: 10199,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SalesOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: Availability, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10200, name: "Handle sales order inquiries including post-order fulfillment transactions"
// APQC PCF 8.0, element 10200, definition: "Attending to any queries received from the customers, even after a sales order has been serviced. Deploy ad hoc personnel for managing these enquiries."
export const e3_5_4_6: Element = {
  id: "3.5.4.6", level: 4, parent: E3_5_4,
  pcf_id: 10200,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("handle", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Interaction, type: "stored", place: "inside" },
    { record: SalesOrder, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: Interaction, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: CustomerContract, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_5_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11518, name: "Provide product tracking"
// APQC PCF 8.0, element 11518, definition: "Providing visibility into the status and progress of products associated with customer orders to support order fulfillment, customer communication, and issue resolution."
export const e3_5_4_7: Element = {
  id: "3.5.4.7", level: 4, parent: E3_5_4,
  pcf_id: 11518,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.68), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SalesOrder, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: FulfilOrderRequest, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
