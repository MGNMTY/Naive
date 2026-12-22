// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4_4, E4_4_5, E4_4_5_1, E4_4_5_2, E4_4_5_2_1, E4_4_5_3, E4_4_5_4, E4_4_5_4_1, E4_4_5_4_2, E4_4_5_4_3, E4_4_5_4_4 } from "./handles.ts";
import { E13_1_4, E13_3_2, E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { E7_7_7 } from "../../human-capital/pcf/handles.ts";
import { E5_2_1 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { FeedbackTemplate, InformationTemplate, IssueTemplate, OrderTemplate, PerformanceTemplate, PlanTemplate, ProcessTemplate, RequestTemplate, RequirementTemplate, ResourceTemplate, ScheduleTemplate } from "../../metamodel/head-nouns.ts";
import { Customer } from "../../../records/types/customer.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { ShiftSchedule } from "../../../records/types/shift-schedule.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SurveyResponse } from "../../../records/types/survey-response.record.ts";
import { Survey } from "../../../records/types/survey.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const LastMileQualityComputation = owed("last-mile-quality", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const AccessAndRetentionDecision = owed("access-and-retention", "decision", "a decision kind with no module yet", "access and retention");
const LastMileQuality = owed("last-mile-quality", "record-type", "a derived record type with no module yet");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const ShiftScheduleRequest = owed("shift-schedule", "request", "a request kind with no module yet", "shift schedule");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const SupplyChainAgent = owed("supply-chain-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const LastMileDeliveryNeeded = owed("last-mile-delivery-needed", "trigger", "an event with no module yet", "an outbound shipment needs last mile delivery");

// APQC PCF 8.0, element 21617, name: "Deliver last mile delivery services"
// APQC PCF 8.0, element 21617, definition: "Validating specific service requirements for individual customers. Determine and schedule resource to fulfill these requirements. Provide service to specific individual customers. Ensure the quality of service delivery."
// Ours, printed from the slots below, name: "Run the process for a door delivery from request to feedback"
// Ours, printed from the slots below, definition: "Run the process for a door delivery from request to feedback, so that a door delivery from request to feedback comes out the same way each time, whoever does the work. What starts it is stated by the sales order record. What it takes in is stated by the supplier record and the shift schedule record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the shipment record. Whether it goes right is seen from last mile quality, which activity 4.4.5.4 computes. Who answers for it is stated by the process record. It starts when an outbound shipment needs last mile delivery. It reads the sales order, support case, supplier and relationship records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record. It raises a shift schedule request. It computes last mile quality."
export const e4_4_5: Element = {
  id: "4.4.5", level: 3, parent: E4_4,
  pcf_id: 21617,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Shipment, words: "a door delivery from request to feedback" }, {
    start: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Supplier }, { record: ShiftSchedule }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    result: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    watched: proposed({ computed: LastMileQualityComputation, from: E4_4_5_4 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Shipment, type: "stored", place: "inside" },
    { record: LastMileQuality, type: "computed", place: "inside", by: LastMileQualityComputation },
    { record: ShiftScheduleRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: FunctionSwitchControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: LastMileDeliveryNeeded }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to fulfill these requirements", DEFINITION_CUE, 0.9, ["grounded"]),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E5_2_1,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E13_3_2,"kind":"input"},{"to":E13_1_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 21618, name: "Confirm specific last mile delivery service requirements for individual customer"
// APQC PCF 8.0, element 21618, definition: "Acquiring or soliciting information about specific service requirements for individual customers through the customer service function. Obtain information about customer specific requests, process these requests, and create customer profiles to generate a service order."
// Ours, printed from the slots below, name: "Confirm each requirement of a delivery to one customer's door"
// Ours, printed from the slots below, definition: "Confirm each requirement of a delivery to one customer's door, so that whoever makes a delivery to one customer's door, and whoever checks it, mean the same thing by done. What must hold is stated by the shipment record. Where it comes from is stated by the sales order record and the relationship record. What must meet it is stated by the shipment record. By when it must hold is stated by the shipment record. That it holds is shown by the shipment record. It is changed or dropped by nothing, because no record says who may change what a customer asked for. It starts when an outbound shipment needs last mile delivery. It reads the shipment, sales order and relationship records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_5_1: Element = {
  id: "4.4.5.1", level: 4, parent: E4_4_5,
  pcf_id: 21618,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("confirm", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: Shipment, words: "a delivery to one customer's door" }, {
    must_hold: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: SalesOrder }, { record: Relationship }], TEMPLATE_DRAFT),
    met_by: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    due: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    check: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    changed_by: proposed({ none: "no record says who may change what a customer asked for" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21619, name: "Process customer request"
// APQC PCF 8.0, element 21619, definition: "Soliciting or acquiring information using various sources such as databases, customer interactions, and customer request forms. Hand them further up the hierarchy to deal with them. Categorize the user's request, determining if the request is supportable and prioritizing the request."
// Ours, printed from the slots below, name: "Answer each request for a particular time, place or way of delivery"
// Ours, printed from the slots below, definition: "Answer each request for a particular time, place or way of delivery, so that whoever asks for a particular time, place or way of delivery gets a fair answer in time. Who asks is stated by the sales order record. What is asked is stated by the sales order record. What entitles them to it is stated by the sales order record and the policy record. Who may answer it is stated by nothing, because no record says who answers a customer's delivery request. By when it is answered is stated by the sales order record. The answer, and why, is stated by the shipment record. It starts when an outbound shipment needs last mile delivery. It reads the sales order and relationship records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_5_1_1: Element = {
  id: "4.4.5.1.1", level: 5, parent: E4_4_5_1,
  pcf_id: 21619,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.42), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Customer, words: "a particular time, place or way of delivery" }, {
    asker: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    asked: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: SalesOrder }, { record: Policy }], TEMPLATE_DRAFT),
    answered_by: proposed({ none: "no record says who answers a customer's delivery request" }, TEMPLATE_DRAFT),
    due: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    answer: proposed({ record: Shipment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21620, name: "Create customer profile"
// APQC PCF 8.0, element 21620, definition: "Documenting the individual customer service requirements solicited, along with personal information of the customers, in order to generate customized profiles that hasten the delivery process."
// Ours, printed from the slots below, name: "Record the information about how each customer wants goods brought to the door"
// Ours, printed from the slots below, definition: "Record the information about how each customer wants goods brought to the door, so that anyone who may see it can rely on what is on record about how each customer wants goods brought to the door. What it says is stated by the shipment record. Where it comes from is stated by the relationship record and the sales order record. What it is used for is stated by the shipment record. That it is right is shown by nothing, because no record shows that the customer confirmed it. Who may see and change it is stated by the permission record. How long it is kept is stated by the access and retention decision. It starts when an outbound shipment needs last mile delivery. It reads the relationship record. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_5_1_2: Element = {
  id: "4.4.5.1.2", level: 5, parent: E4_4_5_1,
  pcf_id: 21620,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("record", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Customer, words: "how each customer wants goods brought to the door" }, {
    holds: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    source: proposed([{ record: Relationship }, { record: SalesOrder }], TEMPLATE_DRAFT),
    used_for: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no record shows that the customer confirmed it" }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Relationship, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("generate customized profiles that hasten the delivery process", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21621, name: "Generate last mile delivery order"
// APQC PCF 8.0, element 21621, definition: "Designing a short-term agreement between the service provider and customer. One-time services are ordered by the service recipient and resource-related billing is performed upon completion. Use the service order to document service and customer service work."
// Ours, printed from the slots below, name: "Write each order for one delivery to a customer's door"
// Ours, printed from the slots below, definition: "Write each order for one delivery to a customer's door, so that what was ordered of one delivery to a customer's door arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the sales order record and the shipment record. What is ordered, and how much, is stated by the shipment record. What it costs is stated by the shipment record. Where and by when it arrives is stated by the shipment record. Its progress is stated by the shipment record. What happens when it is late, wrong or sent back is stated by the support case record. It starts when an outbound shipment needs last mile delivery. It reads the shipment and sales order records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_5_1_3: Element = {
  id: "4.4.5.1.3", level: 5, parent: E4_4_5_1,
  pcf_id: 21621,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: Shipment, words: "one delivery to a customer's door" }, {
    parties: proposed([{ record: SalesOrder }, { record: Shipment }], TEMPLATE_DRAFT),
    items: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    price: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    delivery: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    state: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    short: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to document service and customer service work", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21622, name: "Identify and schedule resources to meet last mile delivery requirements"
// APQC PCF 8.0, element 21622, definition: "Determining and scheduling the resources required to fulfill customer service requirements. Create a detailed schedule about the service orders and development of these service orders."
// Ours, printed from the slots below, name: "Find and book the resources for bringing goods to customers' doors"
// Ours, printed from the slots below, definition: "Find and book the resources for bringing goods to customers' doors, so that the work of bringing goods to customers' doors is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the shipment record. What is there is stated by the shift schedule record and the supplier record. When it is needed is stated by the shipment record. Where it comes from is stated by the shift schedule record and the supplier record. What it costs is stated by the shipment record. What happens when there is not enough is stated by a shift schedule request that task 4.4.5.2.1 raises. It starts when an outbound shipment needs last mile delivery. It reads the shipment and supplier records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record. It raises a shift schedule request."
export const e4_4_5_2: Element = {
  id: "4.4.5.2", level: 4, parent: E4_4_5,
  pcf_id: 21622,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("find and book", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: Shipment, words: "bringing goods to customers' doors" }, {
    what: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    have: proposed([{ record: ShiftSchedule }, { record: Supplier }], TEMPLATE_DRAFT),
    when: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    from: proposed([{ record: ShiftSchedule }, { record: Supplier }], TEMPLATE_DRAFT),
    cost: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    short: proposed({ request: ShiftScheduleRequest, raised_by: E4_4_5_2_1 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Shipment, type: "stored", place: "inside" },
    { record: ShiftScheduleRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to fulfill customer service requirements", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21623, name: "Create resourcing plan and schedule"
// APQC PCF 8.0, element 21623, definition: "Developing a plan for sourcing and deploying the resources required to fulfill customer service needs. Document a detailed summary of all types of resources (equipment, finance, personnel, time, etc.) required to complete customer service requests and procure these resources. Identify and assess various sources in order to effectively create a resourcing plan."
// Ours, printed from the slots below, name: "Draw up the plan for giving each door delivery a driver or a courier"
// Ours, printed from the slots below, definition: "Draw up the plan for giving each door delivery a driver or a courier, so that those who work on giving each door delivery a driver or a courier reach one result by a date, and each knows their part. The result it is meant to reach is stated by the shipment record. The work that gets there is stated by the shipment record. Who does each part is stated by the shift schedule record and the shipment record. By when each part is done is stated by the shipment record. The money and hours it may use are stated by the shipment record. What it takes for granted is stated by nothing, because no record says what the plan for drivers and couriers takes for granted. Whether it is on course is seen from the shift schedule record. It is approved only by the decision rights record. Its other object is the schedule for each driver's shift, so that everyone and everything each driver's shift needs is there at the right time, and nothing is booked twice. What is scheduled is stated by a shift schedule request that task 4.4.5.2.1 raises. When each item starts and ends is stated by the shift schedule record. Who and what each item needs is stated by the shift schedule record. What must come before what is stated by nothing, because no record says which shift must come before another. What gives way when two collide is stated by the shift schedule record. An item is moved only by the shift schedule record. It starts when an outbound shipment needs last mile delivery. It reads the shipment and supplier records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record. It raises a shift schedule request."
export const e4_4_5_2_1: Element = {
  id: "4.4.5.2.1", level: 5, parent: E4_4_5_2,
  pcf_id: 21623,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ShiftSchedule, words: "giving each door delivery a driver or a courier" }, {
    result: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    work: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    who: proposed([{ record: ShiftSchedule }, { record: Shipment }], TEMPLATE_DRAFT),
    dates: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    cost: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the plan for drivers and couriers takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: ShiftSchedule }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ScheduleTemplate, { of: ShiftSchedule, words: "each driver's shift" }, {
      items: proposed({ request: ShiftScheduleRequest, raised_by: E4_4_5_2_1 }, TEMPLATE_DRAFT),
      times: proposed({ record: ShiftSchedule }, TEMPLATE_DRAFT),
      uses: proposed({ record: ShiftSchedule }, TEMPLATE_DRAFT),
      order: proposed({ none: "no record says which shift must come before another" }, TEMPLATE_DRAFT),
      clash: proposed({ record: ShiftSchedule }, TEMPLATE_DRAFT),
      changed_by: proposed({ record: ShiftSchedule }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Shipment, type: "stored", place: "inside" },
    { record: ShiftScheduleRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to fulfill customer service needs", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21624, name: "Create last mile delivery service order fulfillment schedule"
// APQC PCF 8.0, element 21624, definition: "Designing a detailed summary of customer service order requirements, along with information concerning the timing and duration for these services. Categorize the customer needs. Monitor the services delivered."
// Ours, printed from the slots below, name: "Set the schedule for each door delivery in the days ahead"
// Ours, printed from the slots below, definition: "Set the schedule for each door delivery in the days ahead, so that everyone and everything each door delivery in the days ahead needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the shipment record. When each item starts and ends is stated by the shipment record. Who and what each item needs is stated by the shipment record. What must come before what is stated by nothing, because no record says which delivery must come before another. What gives way when two collide is stated by nothing, because no record says which delivery waits when two need the same driver. An item is moved only by the permission record. It starts when an outbound shipment needs last mile delivery. It reads the shipment record. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_5_2_2: Element = {
  id: "4.4.5.2.2", level: 5, parent: E4_4_5_2,
  pcf_id: 21624,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: Shipment, words: "each door delivery in the days ahead" }, {
    items: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    times: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    uses: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    order: proposed({ none: "no record says which delivery must come before another" }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which delivery waits when two need the same driver" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Shipment, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21625, name: "Provide last mile delivery service to specific customers"
// APQC PCF 8.0, element 21625, definition: "Dispatching resources for managing and fulfilling daily service requirements. Manage the progress of order fulfillment. Complete order blocks."
// Ours, printed from the slots below, name: "Run the process for making the door deliveries that are booked"
// Ours, printed from the slots below, definition: "Run the process for making the door deliveries that are booked, so that making the door deliveries that are booked comes out the same way each time, whoever does the work. What starts it is stated by the shipment record. What it takes in is stated by the shipment record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the shipment record. Whether it goes right is seen from last mile quality, which activity 4.4.5.4 computes. Who answers for it is stated by the process record. It starts when an outbound shipment needs last mile delivery. It reads the shipment record. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_5_3: Element = {
  id: "4.4.5.3", level: 4, parent: E4_4_5,
  pcf_id: 21625,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Shipment, words: "making the door deliveries that are booked" }, {
    start: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    uses: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    result: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    watched: proposed({ computed: LastMileQualityComputation, from: E4_4_5_4 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Shipment, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21626, name: "Organize daily last mile delivery order fulfillment schedule"
// APQC PCF 8.0, element 21626, definition: "Laying out a daily plan of specific service orders that need to be fulfilled. Document and systematically order these activities to ensure high effectiveness and efficiency."
// Ours, printed from the slots below, name: "Arrange the schedule for each door delivery due today"
// Ours, printed from the slots below, definition: "Arrange the schedule for each door delivery due today, so that everyone and everything each door delivery due today needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the shipment record. When each item starts and ends is stated by the shipment record. Who and what each item needs is stated by the shipment record. What must come before what is stated by nothing, because no record says which stop of the day comes first. What gives way when two collide is stated by nothing, because no record says which stop waits when the day runs late. An item is moved only by the permission record. It starts when an outbound shipment needs last mile delivery. It reads the shipment record. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_5_3_1: Element = {
  id: "4.4.5.3.1", level: 5, parent: E4_4_5_3,
  pcf_id: 21626,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("arrange", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: Shipment, words: "each door delivery due today" }, {
    items: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    times: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    uses: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    order: proposed({ none: "no record says which stop of the day comes first" }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which stop waits when the day runs late" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Shipment, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21627, name: "Execute product delivery"
// APQC PCF 8.0, element 21627, definition: "Dispatching and delivering the resources needed for the specific service requirements from the source/warehouse. Manage the dispatch, transportation, and delivery of the services."
// Ours, printed from the slots below, name: "Run the process for taking goods to the door and handing them over"
// Ours, printed from the slots below, definition: "Run the process for taking goods to the door and handing them over, so that taking goods to the door and handing them over comes out the same way each time, whoever does the work. What starts it is stated by the shipment record. What it takes in is stated by the shipment record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the shipment record. Whether it goes right is seen from the shipment record. Who answers for it is stated by the shipment record. It starts when an outbound shipment needs last mile delivery. It reads the shipment record. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_5_3_2: Element = {
  id: "4.4.5.3.2", level: 5, parent: E4_4_5_3,
  pcf_id: 21627,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Shipment, words: "taking goods to the door and handing them over" }, {
    start: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    uses: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    result: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    watched: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    owner: proposed({ record: Shipment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Shipment, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21628, name: "Manage last mile delivery order fulfillment"
// APQC PCF 8.0, element 21628, definition: "Handling and managing orders fulfilled, along with the orders are not or partially fulfilled to track the order fulfillment progress. Use electronic devices such as trackers and GPS in order track and ensure delivery of the orders."
// Ours, printed from the slots below, name: "Follow each order for a door delivery that is under way"
// Ours, printed from the slots below, definition: "Follow each order for a door delivery that is under way, so that what was ordered of a door delivery that is under way arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the sales order record and the shipment record. What is ordered, and how much, is stated by the shipment record. What it costs is stated by the shipment record. Where and by when it arrives is stated by the shipment record. Its progress is stated by the shipment record. What happens when it is late, wrong or sent back is stated by the support case record. It starts when an outbound shipment needs last mile delivery. It reads the shipment record. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_5_3_3: Element = {
  id: "4.4.5.3.3", level: 5, parent: E4_4_5_3,
  pcf_id: 21628,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("follow", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: Shipment, words: "a door delivery that is under way" }, {
    parties: proposed([{ record: SalesOrder }, { record: Shipment }], TEMPLATE_DRAFT),
    items: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    price: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    delivery: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    state: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    short: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Shipment, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to track the order fulfillment progress", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21629, name: "Ensure quality of last mile delivery"
// APQC PCF 8.0, element 21629, definition: "Guaranteeing the quality of service provided to customers. Identify the successful and unsuccessful orders along with the service failures. Collect customer feedback. Process the feedback to ensure the quality of service in the future."
// Ours, printed from the slots below, name: "Watch and improve the performance of each door delivery"
// Ours, printed from the slots below, definition: "Watch and improve the performance of each door delivery, so that where each door delivery falls short is seen while there is still time to act. What was expected is stated by the shipment record and the policy record. What happened is stated by the shipment record. How far apart the two are is last mile quality, which activity 4.4.5.4 computes. Why they differ is stated by the support case record. What is done about it is stated by nothing, because the design works out the figure and records no change made because of it. It starts when the shipment record is written. It reads the shipment and support case records. It is held to the function switch record. The supply chain agent performs it. It computes last mile quality."
export const e4_4_5_4: Element = {
  id: "4.4.5.4", level: 4, parent: E4_4_5,
  pcf_id: 21629,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.58), content: proposed("watch and improve", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Shipment, words: "each door delivery" }, {
    expected: proposed([{ record: Shipment }, { record: Policy }], TEMPLATE_DRAFT),
    happened: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    gap: proposed({ computed: LastMileQualityComputation, from: E4_4_5_4 }, TEMPLATE_DRAFT),
    causes: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    answer: proposed({ none: "the design works out the figure and records no change made because of it" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LastMileQuality, type: "computed", place: "inside", by: LastMileQualityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure the quality of service in the future", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21630, name: "Identify completed last mile delivery orders for feedback"
// APQC PCF 8.0, element 21630, definition: "Determining the service orders that have been successfully delivered. Identify the service orders completed and delivered to the customer. Leverage communication systems to ensure coordination with the customers in order to avoid mishaps."
// Ours, printed from the slots below, name: "List the information about the door deliveries that are done and can be asked about"
// Ours, printed from the slots below, definition: "List the information about the door deliveries that are done and can be asked about, so that anyone who may see it can rely on what is on record about the door deliveries that are done and can be asked about. What it says is stated by last mile quality, which task 4.4.5.4.1 computes. Where it comes from is stated by the shipment record. What it is used for is stated by the survey record. That it is right is shown by the shipment record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because it is worked out each time it is read and never kept. It starts when the shipment record is written. It reads the shipment record. It is held to the function switch record. The supply chain agent performs it. It computes last mile quality."
export const e4_4_5_4_1: Element = {
  id: "4.4.5.4.1", level: 5, parent: E4_4_5_4,
  pcf_id: 21630,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("list", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Shipment, words: "the door deliveries that are done and can be asked about" }, {
    holds: proposed({ computed: LastMileQualityComputation, from: E4_4_5_4_1 }, TEMPLATE_DRAFT),
    source: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    used_for: proposed({ record: Survey }, TEMPLATE_DRAFT),
    correct: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "it is worked out each time it is read and never kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LastMileQuality, type: "computed", place: "inside", by: LastMileQualityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Shipment, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21631, name: "Identify incomplete last mile delivery orders and last mile delivery service failures"
// APQC PCF 8.0, element 21631, definition: "Determining orders which have not been completed or delivered. Identify the service orders that are partially or entirely incomplete, as well as the orders that have not been delivered to the customer. Use techniques such as project trackers to recognize the progress of the service orders."
// Ours, printed from the slots below, name: "Find each issue with a door delivery that failed or was left unfinished"
// Ours, printed from the slots below, definition: "Find each issue with a door delivery that failed or was left unfinished, so that what has gone wrong with a door delivery that failed or was left unfinished is put right, and does not come back. What went wrong is stated by the shipment record and last mile quality, which task 4.4.5.4.2 computes. Whom it harms, and how badly, is stated by the shipment record and the support case record. Why it happened is stated by the support case record. What puts it right is stated by the support case record. Who answers for it is stated by nothing, because no record says who answers for a door delivery that failed. That it is over is shown by the support case record. It starts when the shipment record is written. It reads the shipment and support case records. It is held to the function switch record. The supply chain agent performs it. It computes last mile quality."
export const e4_4_5_4_2: Element = {
  id: "4.4.5.4.2", level: 5, parent: E4_4_5_4,
  pcf_id: 21631,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: Shipment, words: "a door delivery that failed or was left unfinished" }, {
    what: proposed([{ record: Shipment }, { computed: LastMileQualityComputation, from: E4_4_5_4_2 }], TEMPLATE_DRAFT),
    harmed: proposed([{ record: Shipment }, { record: SupportCase }], TEMPLATE_DRAFT),
    cause: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    fix: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record says who answers for a door delivery that failed" }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LastMileQuality, type: "computed", place: "inside", by: LastMileQualityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21632, name: "Solicit customer feedback on last mile services delivered"
// APQC PCF 8.0, element 21632, definition: "Obtaining and procuring customer reviews or feedback on the services delivered. Design a customer feedback form, or communicate with the customer through the phone or online."
// Ours, printed from the slots below, name: "Ask for the feedback on door deliveries just made"
// Ours, printed from the slots below, definition: "Ask for the feedback on door deliveries just made, so that what people think of door deliveries just made changes what the business does next. Who gave it is stated by the survey response record. What it is about is stated by the shipment record. What they said is stated by the survey response record. What it adds up to is stated by last mile quality, which task 4.4.5.4.3 computes. What was done with it is stated by nothing, because no record says what was done with an answer about a delivery. It starts when the shipment record is written. It reads the shipment record. It is held to the function switch record. The founder performs it. It computes last mile quality."
export const e4_4_5_4_3: Element = {
  id: "4.4.5.4.3", level: 5, parent: E4_4_5_4,
  pcf_id: 21632,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: Shipment, words: "door deliveries just made" }, {
    from: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    about: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    says: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    means: proposed({ computed: LastMileQualityComputation, from: E4_4_5_4_3 }, TEMPLATE_DRAFT),
    answer: proposed({ none: "no record says what was done with an answer about a delivery" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LastMileQuality, type: "computed", place: "inside", by: LastMileQualityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Shipment, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21633, name: "Process customer feedback on last mile services delivered"
// APQC PCF 8.0, element 21633, definition: "Assessing and incorporating customer reviews/feedback into the service plan to ensure high quality of service."
// Ours, printed from the slots below, name: "Sum up and use the feedback on past door deliveries"
// Ours, printed from the slots below, definition: "Sum up and use the feedback on past door deliveries, so that what people think of past door deliveries changes what the business does next. Who gave it is stated by the support case record and the survey response record. What it is about is stated by the shipment record. What they said is stated by the support case record and the survey response record. What it adds up to is stated by last mile quality, which task 4.4.5.4.4 computes. What was done with it is stated by the support case record. It starts when the shipment record is written. It reads the support case record. It is held to the function switch record. The supply chain agent performs it. It computes last mile quality."
export const e4_4_5_4_4: Element = {
  id: "4.4.5.4.4", level: 5, parent: E4_4_5_4,
  pcf_id: 21633,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("sum up and use", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: Shipment, words: "past door deliveries" }, {
    from: proposed([{ record: SupportCase }, { record: SurveyResponse }], TEMPLATE_DRAFT),
    about: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    says: proposed([{ record: SupportCase }, { record: SurveyResponse }], TEMPLATE_DRAFT),
    means: proposed({ computed: LastMileQualityComputation, from: E4_4_5_4_4 }, TEMPLATE_DRAFT),
    answer: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LastMileQuality, type: "computed", place: "inside", by: LastMileQualityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SupportCase, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
