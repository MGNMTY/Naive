// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6, E6_3, E6_3_4, E6_3_4_1, E6_3_4_2, E6_3_4_2_1, E6_3_4_3, E6_3_4_4, E6_3_4_4_4 } from "./handles.ts";
import { E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { E5_2_1, E5_2_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, FeedbackTemplate, InformationTemplate, IssueTemplate, OrderTemplate, PlanTemplate, ProcessTemplate, RequestTemplate, RequirementTemplate, ResourceTemplate, ScheduleTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { SurveyResponse } from "../../../records/types/survey-response.record.ts";
import { Survey } from "../../../records/types/survey.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ServiceQualityComputation = owed("service-quality", "computation", "a computation with no module yet");
const AccessAndRetentionDecision = owed("access-and-retention", "decision", "a decision kind with no module yet", "access and retention");
const ServiceScheduleDocument = owed("service-schedule", "document-kind", "a document kind with no module yet", "service schedule");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const ServiceQuality = owed("service-quality", "record-type", "a derived record type with no module yet");
const ServiceResourcesRequest = owed("service-resources", "request", "a request kind with no module yet", "service resources");
const CustomerServiceAgent = owed("customer-service-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ProductServiceRequested = owed("product-service-requested", "trigger", "a request with no module yet", "a customer asks for service on a product");

// APQC PCF 8.0, element 10218, name: "Service products"
// APQC PCF 8.0, element 10218, definition: "Validating specific service requirements for individual customers. Determine and schedule resource to fulfill these requirements. Provide service to specific individual customers. Ensure the quality of service delivery. Suggested KPI"
// Ours, printed from the slots below, name: "Run the process for servicing a product for a customer who asks"
// Ours, printed from the slots below, definition: "Run the process for servicing a product for a customer who asks, so that servicing a product for a customer who asks comes out the same way each time, whoever does the work. What starts it is stated by the support case record. What it takes in is stated by the product record, the service offer record, the service engagement record and the team plan record. The steps are stated by the support policy record and the process record. The rules it is held to are stated by the support policy record and the decision rights record. What comes out is stated by the support case record and the service schedule record. Whether it goes right is seen from service quality, which task 6.3.4.4.4 computes. Who answers for it is stated by the process record. It starts when a customer asks for service on a product. It reads the support policy, product, service offer, service engagement, team plan and relationship records. It is held to the support policy and decision rights records. The customer service agent performs it. It writes the support case, survey and survey response records. It raises a service resources request. It computes service quality. It compiles service schedule."
export const e6_3_4: Element = {
  id: "6.3.4", level: 3, parent: E6_3,
  pcf_id: 10218,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Product, words: "servicing a product for a customer who asks" }, {
    start: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Product }, { record: ServiceOffer }, { record: ServiceEngagement }, { record: TeamPlan }], TEMPLATE_DRAFT),
    steps: proposed([{ record: SupportPolicy }, { record: Process }], TEMPLATE_DRAFT),
    rules: proposed([{ record: SupportPolicy }, { record: DecisionRights }], TEMPLATE_DRAFT),
    result: proposed([{ record: SupportCase }, { record: ServiceScheduleDocument }], TEMPLATE_DRAFT),
    watched: proposed({ computed: ServiceQualityComputation, from: E6_3_4_4_4 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: ServiceScheduleDocument, type: "compiled", place: "inside" },
    { record: ServiceQuality, type: "computed", place: "inside", by: ServiceQualityComputation },
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
    { record: ServiceResourcesRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: SupportPolicy, source: E6 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "request", ref: ProductServiceRequested }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to fulfill these requirements", DEFINITION_CUE, 0.89, ["grounded"]),
  arrows: proposed([{"to":E5_2_1,"kind":"input"},{"to":E5_2_2,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 10320, name: "Confirm specific service requirements for individual customer"
// APQC PCF 8.0, element 10320, definition: "Acquiring or soliciting information about specific service requirements for individual customers through the customer service function. Obtain information about customer specific requests, process these requests, and create customer profiles to generate a service order."
// Ours, printed from the slots below, name: "Confirm each requirement of the service one customer needs"
// Ours, printed from the slots below, definition: "Confirm each requirement of the service one customer needs, so that whoever makes the service one customer needs, and whoever checks it, mean the same thing by done. What must hold is stated by the support case record. Where it comes from is stated by the support case record and the relationship record. What must meet it is stated by the service offer record. By when it must hold is stated by the support policy record. That it holds is shown by the support case record and the survey response record. It is changed or dropped by nothing, because no record says who may change what a customer asked for. It starts when a customer asks for service on a product. It reads the support case, support policy, product, service offer and relationship records. It is held to the support policy record. The customer service agent performs it. It writes the support case record."
export const e6_3_4_1: Element = {
  id: "6.3.4.1", level: 4, parent: E6_3_4,
  pcf_id: 10320,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("confirm", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: SupportCase, words: "the service one customer needs" }, {
    must_hold: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: SupportCase }, { record: Relationship }], TEMPLATE_DRAFT),
    met_by: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    due: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    check: proposed([{ record: SupportCase }, { record: SurveyResponse }], TEMPLATE_DRAFT),
    changed_by: proposed({ none: "no record says who may change what a customer asked for" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupportPolicy, source: E6_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10324, name: "Process customer request"
// APQC PCF 8.0, element 10324, definition: "Soliciting or acquiring information using various sources such as databases, customer interactions, and customer request forms. Hand them further up the hierarchy to deal with them. Categorize the user's request, determining if the request is supportable and prioritizing the request."
// Ours, printed from the slots below, name: "Sort each request for service on a product"
// Ours, printed from the slots below, definition: "Sort each request for service on a product, so that whoever asks for service on a product gets a fair answer in time. Who asks is stated by the support case record. What is asked is stated by the support case record. What entitles them to it is stated by the support policy record and the service offer record. Who may answer it is stated by the support policy record. By when it is answered is stated by the support policy record. The answer, and why, is stated by the support case record. It starts when a customer asks for service on a product. It reads the support policy, product and service offer records. It is held to the support policy record. The customer service agent performs it. It writes the support case record."
export const e6_3_4_1_1: Element = {
  id: "6.3.4.1.1", level: 5, parent: E6_3_4_1,
  pcf_id: 10324,
  verb: { generic: proposed("separate", TEMPLATE_DRAFT), content: proposed("sort", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: SupportCase, words: "service on a product" }, {
    asker: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    asked: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: SupportPolicy }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    due: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answer: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupportPolicy, source: E6_3_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10325, name: "Create customer profile"
// APQC PCF 8.0, element 10325, definition: "Documenting the individual customer service requirements solicited, along with personal information of the customers, in order to generate customized profiles that hasten the delivery process."
// Ours, printed from the slots below, name: "Write the information about a customer and the service they need"
// Ours, printed from the slots below, definition: "Write the information about a customer and the service they need, so that anyone who may see it can rely on what is on record about a customer and the service they need. What it says is stated by the support case record. Where it comes from is stated by the support case record and the relationship record. What it is used for is stated by the support case record and the service schedule record. That it is right is shown by the relationship record. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when a customer asks for service on a product. It reads the support case and relationship records. It is held to the support policy record. The customer service agent performs it. It writes the support case record."
export const e6_3_4_1_2: Element = {
  id: "6.3.4.1.2", level: 5, parent: E6_3_4_1,
  pcf_id: 10325,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Relationship, words: "a customer and the service they need" }, {
    holds: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    source: proposed([{ record: SupportCase }, { record: Relationship }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: SupportCase }, { record: ServiceScheduleDocument }], TEMPLATE_DRAFT),
    correct: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("generate customized profiles that hasten the delivery process", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10326, name: "Generate service order"
// APQC PCF 8.0, element 10326, definition: "Designing a short-term agreement between the service provider and customer. One-time services are ordered by the service recipient and resource-related billing is performed upon completion. Use the service order to document service and customer service work."
// Ours, printed from the slots below, name: "Write each order for service on a customer's product"
// Ours, printed from the slots below, definition: "Write each order for service on a customer's product, so that what was ordered of service on a customer's product arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the support case record. What is ordered, and how much, is stated by the support case record and the service offer record. What it costs is stated by the service offer record. Where and by when it arrives is stated by the service schedule record. Its progress is stated by the support case record. What happens when it is late, wrong or sent back is stated by the support policy record. It starts when a customer asks for service on a product. It reads the support case, product and service offer records. It is held to the support policy record. The customer service agent performs it. It writes the support case record."
export const e6_3_4_1_3: Element = {
  id: "6.3.4.1.3", level: 5, parent: E6_3_4_1,
  pcf_id: 10326,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: SupportCase, words: "service on a customer's product" }, {
    parties: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    items: proposed([{ record: SupportCase }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    price: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    delivery: proposed({ record: ServiceScheduleDocument }, TEMPLATE_DRAFT),
    state: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    short: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to document service and customer service work", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10321, name: "Identify and schedule resources to meet service requirements"
// APQC PCF 8.0, element 10321, definition: "Determining and scheduling the resources required to fulfill customer service requirements. Create a detailed schedule about the service orders and development of these service orders."
// Ours, printed from the slots below, name: "Line up the resources for servicing customers' products"
// Ours, printed from the slots below, definition: "Line up the resources for servicing customers' products, so that the work of servicing customers' products is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the support case record and the product record. What is there is stated by the team plan record, the service engagement record and the inventory item record. When it is needed is stated by the service schedule record. Where it comes from is stated by a service resources request that task 6.3.4.2.1 raises. What it costs is stated by nothing, because the request for people and parts carries no cost. What happens when there is not enough is stated by nothing, because no record says what happens to a service order when people or parts run out. It starts when the support case record is written. It reads the support case, product, team plan and service engagement records. It is held to the support policy and decision rights records. The customer service agent performs it. It raises a service resources request. It compiles service schedule."
export const e6_3_4_2: Element = {
  id: "6.3.4.2", level: 4, parent: E6_3_4,
  pcf_id: 10321,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("line up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: ServiceScheduleDocument, words: "servicing customers' products" }, {
    what: proposed([{ record: SupportCase }, { record: Product }], TEMPLATE_DRAFT),
    have: proposed([{ record: TeamPlan }, { record: ServiceEngagement }, { record: InventoryItem }], TEMPLATE_DRAFT),
    when: proposed({ record: ServiceScheduleDocument }, TEMPLATE_DRAFT),
    from: proposed({ request: ServiceResourcesRequest, raised_by: E6_3_4_2_1 }, TEMPLATE_DRAFT),
    cost: proposed({ none: "the request for people and parts carries no cost" }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what happens to a service order when people or parts run out" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceScheduleDocument, type: "compiled", place: "inside" },
    { record: ServiceResourcesRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_3_4 },
    { ref: DecisionRights, source: E6_3_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to fulfill customer service requirements", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10327, name: "Create resourcing plan and schedule"
// APQC PCF 8.0, element 10327, definition: "Developing a plan for sourcing and deploying the resources required to fulfill customer service needs. Document a detailed summary of all types of resources (equipment, finance, personnel, time, etc.) required to complete customer service requests and procure these resources. Identify and assess various sources in order to effectively create a resourcing plan."
// Ours, printed from the slots below, name: "Make the plan for getting the people and parts for service orders"
// Ours, printed from the slots below, definition: "Make the plan for getting the people and parts for service orders, so that those who work on getting the people and parts for service orders reach one result by a date, and each knows their part. The result it is meant to reach is stated by the support case record. The work that gets there is stated by the service schedule record. Who does each part is stated by the team plan record and the service schedule record. By when each part is done is stated by the service schedule record. The money and hours it may use are stated by nothing, because the plan holds people and parts and no money or hours it may use. What it takes for granted is stated by nothing, because the plan does not write down what it takes for granted. Whether it is on course is seen from a service resources request that task 6.3.4.2.1 raises. It is approved only by the decision rights record. Its other object is the schedule for the people and parts on service orders, so that everyone and everything the people and parts on service orders needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the service schedule record. When each item starts and ends is stated by the service schedule record. Who and what each item needs is stated by the team plan record and the product record. What must come before what is stated by the service schedule record. What gives way when two collide is stated by the support case record. An item is moved by nothing, because no record says who may move a person or a part. It starts when the support case record is written. It reads the support case, product and team plan records. It is held to the decision rights record. The customer service agent performs it. It raises a service resources request. It compiles service schedule."
export const e6_3_4_2_1: Element = {
  id: "6.3.4.2.1", level: 5, parent: E6_3_4_2,
  pcf_id: 10327,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ServiceScheduleDocument, words: "getting the people and parts for service orders" }, {
    result: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    work: proposed({ record: ServiceScheduleDocument }, TEMPLATE_DRAFT),
    who: proposed([{ record: TeamPlan }, { record: ServiceScheduleDocument }], TEMPLATE_DRAFT),
    dates: proposed({ record: ServiceScheduleDocument }, TEMPLATE_DRAFT),
    cost: proposed({ none: "the plan holds people and parts and no money or hours it may use" }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "the plan does not write down what it takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ request: ServiceResourcesRequest, raised_by: E6_3_4_2_1 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ScheduleTemplate, { of: TeamPlan, words: "the people and parts on service orders" }, {
      items: proposed({ record: ServiceScheduleDocument }, TEMPLATE_DRAFT),
      times: proposed({ record: ServiceScheduleDocument }, TEMPLATE_DRAFT),
      uses: proposed([{ record: TeamPlan }, { record: Product }], TEMPLATE_DRAFT),
      order: proposed({ record: ServiceScheduleDocument }, TEMPLATE_DRAFT),
      clash: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
      changed_by: proposed({ none: "no record says who may move a person or a part" }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceScheduleDocument, type: "compiled", place: "inside" },
    { record: ServiceResourcesRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E6_3_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to fulfill customer service needs", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10328, name: "Create service order fulfillment schedule"
// APQC PCF 8.0, element 10328, definition: "Designing a detailed summary of customer service order requirements, along with information concerning the timing and duration for these services. Categorize the customer needs. Monitor the services delivered."
// Ours, printed from the slots below, name: "Draw up the schedule for service orders over the coming weeks"
// Ours, printed from the slots below, definition: "Draw up the schedule for service orders over the coming weeks, so that everyone and everything service orders over the coming weeks needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the support case record and the service schedule record. When each item starts and ends is stated by the service schedule record. Who and what each item needs is stated by the service schedule record and the team plan record. What must come before what is stated by the service schedule record. What gives way when two collide is stated by the support case record. An item is moved by nothing, because no record says who may move a service order. It starts when the support case record is written. It reads the support case, team plan and service engagement records. It is held to the support policy record. The customer service agent performs it. It compiles service schedule."
export const e6_3_4_2_2: Element = {
  id: "6.3.4.2.2", level: 5, parent: E6_3_4_2,
  pcf_id: 10328,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: SupportCase, words: "service orders over the coming weeks" }, {
    items: proposed([{ record: SupportCase }, { record: ServiceScheduleDocument }], TEMPLATE_DRAFT),
    times: proposed({ record: ServiceScheduleDocument }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ServiceScheduleDocument }, { record: TeamPlan }], TEMPLATE_DRAFT),
    order: proposed({ record: ServiceScheduleDocument }, TEMPLATE_DRAFT),
    clash: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    changed_by: proposed({ none: "no record says who may move a service order" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceScheduleDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupportPolicy, source: E6_3_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10322, name: "Provide service to specific customers"
// APQC PCF 8.0, element 10322, definition: "Dispatching resources for managing and fulfilling daily service requirements. Manage the progress of order fulfillment. Complete order blocks."
// Ours, printed from the slots below, name: "Carry out each order for service that a customer has agreed to"
// Ours, printed from the slots below, definition: "Carry out each order for service that a customer has agreed to, so that what was ordered of service that a customer has agreed to arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the support case record. What is ordered, and how much, is stated by the support case record. What it costs is stated by the service offer record. Where and by when it arrives is stated by the service schedule record. Its progress is stated by the support case record. What happens when it is late, wrong or sent back is stated by the support policy record. It starts when the service schedule record is written. It reads the support case, service schedule, product and service engagement records. It is held to the support policy and decision rights records. The customer service agent performs it. It writes the support case record."
export const e6_3_4_3: Element = {
  id: "6.3.4.3", level: 4, parent: E6_3_4,
  pcf_id: 10322,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: SupportCase, words: "service that a customer has agreed to" }, {
    parties: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    items: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    price: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    delivery: proposed({ record: ServiceScheduleDocument }, TEMPLATE_DRAFT),
    state: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    short: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: ServiceScheduleDocument, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10330, name: "Organize daily service order fulfillment schedule"
// APQC PCF 8.0, element 10330, definition: "Laying out a daily plan of specific service orders that need to be fulfilled. Document and systematically order these activities to ensure high effectiveness and efficiency."
// Ours, printed from the slots below, name: "Set the schedule for the service orders of one day"
// Ours, printed from the slots below, definition: "Set the schedule for the service orders of one day, so that everyone and everything the service orders of one day needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the service schedule record and the support case record. When each item starts and ends is stated by the service schedule record. Who and what each item needs is stated by the service schedule record. What must come before what is stated by the service schedule record. What gives way when two collide is stated by the support case record. An item is moved by nothing, because no record says who may move an order within the day. It starts when the service schedule record is written. It reads the support case and service schedule records. It is held to the support policy and decision rights records. The customer service agent performs it. It writes the support case record."
export const e6_3_4_3_1: Element = {
  id: "6.3.4.3.1", level: 5, parent: E6_3_4_3,
  pcf_id: 10330,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: ServiceScheduleDocument, words: "the service orders of one day" }, {
    items: proposed([{ record: ServiceScheduleDocument }, { record: SupportCase }], TEMPLATE_DRAFT),
    times: proposed({ record: ServiceScheduleDocument }, TEMPLATE_DRAFT),
    uses: proposed({ record: ServiceScheduleDocument }, TEMPLATE_DRAFT),
    order: proposed({ record: ServiceScheduleDocument }, TEMPLATE_DRAFT),
    clash: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    changed_by: proposed({ none: "no record says who may move an order within the day" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: ServiceScheduleDocument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10331, name: "Execute product repair"
// APQC PCF 8.0, element 10331, definition: "Dispatching and delivering the resources needed for the specific service requirements from the source/warehouse. Manage the dispatch, transportation, and delivery of the services."
// Ours, printed from the slots below, name: "Repair each issue with a customer's product that is due for repair"
// Ours, printed from the slots below, definition: "Repair each issue with a customer's product that is due for repair, so that what has gone wrong with a customer's product that is due for repair is put right, and does not come back. What went wrong is stated by the support case record. Whom it harms, and how badly, is stated by the support case record. Why it happened is stated by the support case record. What puts it right is stated by the support case record and the service schedule record. Who answers for it is stated by the service schedule record. That it is over is shown by the support case record. It starts when the service schedule record is written. It reads the support case, service schedule and product records. It is held to the support policy and decision rights records. The customer service agent performs it. It writes the support case record."
export const e6_3_4_3_2: Element = {
  id: "6.3.4.3.2", level: 5, parent: E6_3_4_3,
  pcf_id: 10331,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("repair", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: Product, words: "a customer's product that is due for repair" }, {
    what: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    harmed: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    cause: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    fix: proposed([{ record: SupportCase }, { record: ServiceScheduleDocument }], TEMPLATE_DRAFT),
    owner: proposed({ record: ServiceScheduleDocument }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: ServiceScheduleDocument, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10332, name: "Manage service order fulfillment"
// APQC PCF 8.0, element 10332, definition: "Handling and managing orders fulfilled, along with the orders are not or partially fulfilled to track the order fulfillment progress. Use electronic devices such as trackers and GPS in order track and ensure delivery of the orders."
// Ours, printed from the slots below, name: "Follow each order for service that is under way"
// Ours, printed from the slots below, definition: "Follow each order for service that is under way, so that what was ordered of service that is under way arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the support case record and the service engagement record. What is ordered, and how much, is stated by the support case record. What it costs is stated by the service offer record. Where and by when it arrives is stated by the service schedule record. Its progress is stated by the support case record. What happens when it is late, wrong or sent back is stated by the support policy record. It starts when the service schedule record is written. It reads the support case, service schedule and service engagement records. It is held to the support policy and decision rights records. The customer service agent performs it. It writes the support case record."
export const e6_3_4_3_3: Element = {
  id: "6.3.4.3.3", level: 5, parent: E6_3_4_3,
  pcf_id: 10332,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("follow", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: SupportCase, words: "service that is under way" }, {
    parties: proposed([{ record: SupportCase }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    items: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    price: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    delivery: proposed({ record: ServiceScheduleDocument }, TEMPLATE_DRAFT),
    state: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    short: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: ServiceScheduleDocument, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to track the order fulfillment progress", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10323, name: "Ensure quality of service"
// APQC PCF 8.0, element 10323, definition: "Guaranteeing the quality of service provided to customers. Identify the successful and unsuccessful orders along with the service failures. Collect customer feedback. Process the feedback to ensure the quality of service in the future."
// Ours, printed from the slots below, name: "Make the assessment of the service done on customers' products"
// Ours, printed from the slots below, definition: "Make the assessment of the service done on customers' products, so that whether the service done on customers' products is good enough is known from evidence, and something is done about it. What is looked at is stated by the support case record. It is held against the support policy record and the service offer record. The evidence is stated by the support case record and the survey response record. What was found is stated by service quality, which task 6.3.4.4.4 computes. Who judges is stated by nothing, because code works the quality out and nobody is named to judge it. What is done about it is stated by nothing, because no record says what follows when service falls short. It starts when the support case record is written. It reads the support case, survey response and relationship records. It is held to the support policy and decision rights records. The customer service agent performs it. It writes the survey and survey response records. It computes service quality."
export const e6_3_4_4: Element = {
  id: "6.3.4.4", level: 4, parent: E6_3_4,
  pcf_id: 10323,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.49), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: SupportCase, words: "the service done on customers' products" }, {
    of: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    against: proposed([{ record: SupportPolicy }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: SupportCase }, { record: SurveyResponse }], TEMPLATE_DRAFT),
    found: proposed({ computed: ServiceQualityComputation, from: E6_3_4_4_4 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works the quality out and nobody is named to judge it" }, TEMPLATE_DRAFT),
    next: proposed({ none: "no record says what follows when service falls short" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceQuality, type: "computed", place: "inside", by: ServiceQualityComputation },
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SurveyResponse, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure the quality of service in the future", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10334, name: "Identify completed service orders for feedback"
// APQC PCF 8.0, element 10334, definition: "Determining the service orders that have been successfully delivered. Identify the service orders completed and delivered to the customer. Leverage communication systems to ensure coordination with the customers in order to avoid mishaps."
// Ours, printed from the slots below, name: "Identify each order for service that is finished and ready for the customer's opinion"
// Ours, printed from the slots below, definition: "Identify each order for service that is finished and ready for the customer's opinion, so that what was ordered of service that is finished and ready for the customer's opinion arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the support case record. What is ordered, and how much, is stated by the support case record. What it costs is stated by the service offer record. Where and by when it arrives is stated by the service schedule record and the support case record. Its progress is stated by the support case record. What happens when it is late, wrong or sent back is stated by the support policy record. It starts when the support case record is written. It reads the support case record. It is held to the support policy and decision rights records. The customer service agent performs it. It computes service quality."
export const e6_3_4_4_1: Element = {
  id: "6.3.4.4.1", level: 5, parent: E6_3_4_4,
  pcf_id: 10334,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(OrderTemplate, { of: SupportCase, words: "service that is finished and ready for the customer's opinion" }, {
    parties: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    items: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    price: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    delivery: proposed([{ record: ServiceScheduleDocument }, { record: SupportCase }], TEMPLATE_DRAFT),
    state: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    short: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceQuality, type: "computed", place: "inside", by: ServiceQualityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SupportCase, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10335, name: "Identify incomplete service orders and service failures"
// APQC PCF 8.0, element 10335, definition: "Determining orders which have not been completed or delivered. Identify the service orders that are partially or entirely incomplete, as well as the orders that have not been delivered to the customer. Use techniques such as project trackers to recognize the progress of the service orders."
// Ours, printed from the slots below, name: "Identify each issue with service that failed or was never finished"
// Ours, printed from the slots below, definition: "Identify each issue with service that failed or was never finished, so that what has gone wrong with service that failed or was never finished is put right, and does not come back. What went wrong is stated by the support case record and the service schedule record. Whom it harms, and how badly, is stated by the support case record. Why it happened is stated by the support case record. What puts it right is stated by the support policy record. Who answers for it is stated by the service schedule record. That it is over is shown by the support case record. It starts when the support case record is written. It reads the support case record. It is held to the support policy and decision rights records. The customer service agent performs it. It computes service quality."
export const e6_3_4_4_2: Element = {
  id: "6.3.4.4.2", level: 5, parent: E6_3_4_4,
  pcf_id: 10335,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: SupportCase, words: "service that failed or was never finished" }, {
    what: proposed([{ record: SupportCase }, { record: ServiceScheduleDocument }], TEMPLATE_DRAFT),
    harmed: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    cause: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    fix: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    owner: proposed({ record: ServiceScheduleDocument }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceQuality, type: "computed", place: "inside", by: ServiceQualityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SupportCase, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10336, name: "Solicit customer feedback on services delivered"
// APQC PCF 8.0, element 10336, definition: "Obtaining and procuring customer reviews or feedback on the services delivered. Design a customer feedback form, or communicate with the customer through the phone or online."
// Ours, printed from the slots below, name: "Ask for the feedback on service just done on a product"
// Ours, printed from the slots below, definition: "Ask for the feedback on service just done on a product, so that what people think of service just done on a product changes what the business does next. Who gave it is stated by the survey response record. What it is about is stated by the survey record. What they said is stated by the survey response record. What it adds up to is stated by service quality, which task 6.3.4.4.4 computes. What was done with it is stated by nothing, because no record says what was done with an opinion on finished service. It starts when the support case record is written. It reads the support case and relationship records. It is held to the support policy and decision rights records. The customer service agent performs it. It writes the survey and survey response records."
export const e6_3_4_4_3: Element = {
  id: "6.3.4.4.3", level: 5, parent: E6_3_4_4,
  pcf_id: 10336,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: SupportCase, words: "service just done on a product" }, {
    from: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    about: proposed({ record: Survey }, TEMPLATE_DRAFT),
    says: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    means: proposed({ computed: ServiceQualityComputation, from: E6_3_4_4_4 }, TEMPLATE_DRAFT),
    answer: proposed({ none: "no record says what was done with an opinion on finished service" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10337, name: "Process customer feedback on services delivered"
// APQC PCF 8.0, element 10337, definition: "Assessing and incorporating customer reviews/feedback into the service plan to ensure high quality of service."
// Ours, printed from the slots below, name: "Analyze the feedback on all the service done over a period"
// Ours, printed from the slots below, definition: "Analyze the feedback on all the service done over a period, so that what people think of all the service done over a period changes what the business does next. Who gave it is stated by the survey response record. What it is about is stated by the survey record. What they said is stated by the survey response record. What it adds up to is stated by service quality, which task 6.3.4.4.4 computes. What was done with it is stated by nothing, because no record says what was done with an opinion on finished service. It starts when the survey response record is written. It reads the survey response and support case records. It is held to the support policy and decision rights records. The customer service agent performs it. It computes service quality."
export const e6_3_4_4_4: Element = {
  id: "6.3.4.4.4", level: 5, parent: E6_3_4_4,
  pcf_id: 10337,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("analyze", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: SupportCase, words: "all the service done over a period" }, {
    from: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    about: proposed({ record: Survey }, TEMPLATE_DRAFT),
    says: proposed({ record: SurveyResponse }, TEMPLATE_DRAFT),
    means: proposed({ computed: ServiceQualityComputation, from: E6_3_4_4_4 }, TEMPLATE_DRAFT),
    answer: proposed({ none: "no record says what was done with an opinion on finished service" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceQuality, type: "computed", place: "inside", by: ServiceQualityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SurveyResponse, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
