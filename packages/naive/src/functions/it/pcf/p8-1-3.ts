// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_1, E8_1_1_2, E8_1_3, E8_1_3_5, E8_1_5_2, E8_1_7_1 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CommunicationTemplate, DesignTemplate, InformationTemplate, MetricTemplate, PlanTemplate } from "../../metamodel/head-nouns.ts";
import { ArchitecturePrinciple } from "../../../records/types/architecture-principle.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ItCustomerCapabilityComputation = owed("it-customer-capability", "computation", "a computation with no module yet");
const ItDemandForecastComputation = owed("it-demand-forecast", "computation", "a computation with no module yet");
const ItServicePerformanceComputation = owed("it-service-performance", "computation", "a computation with no module yet");
const ItVisionDecision = owed("it-vision", "decision", "a decision kind with no module yet", "IT vision");
const ItServiceCatalogDocument = owed("it-service-catalog", "document-kind", "a document kind with no module yet", "IT service catalog");
const ItServiceLevel = owed("it-service-level", "record-type", "the function views name it; its schema is not built");
const CommunicateItServicesRequest = owed("communicate-it-services", "request", "a request kind with no module yet", "communicate IT services");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const ItServiceCatalogChanged = owed("it-service-catalog-changed", "trigger", "an event with no module yet", "the IT service catalog changes");
const ItServiceLevelChanged = owed("it-service-level-changed", "trigger", "an event with no module yet", "an IT service level changes");

// APQC PCF 8.0, element 20617, name: "Plan and communicate IT services"
// APQC PCF 8.0, element 20617, definition: "Create and design an organized and curated collection of all IT-related services that can be performed by, for, or within the organization. Maintain and convey information about deliverables, prices, contact points, and processes for requesting an information technology service."
// Ours, printed from the slots below, name: "Make the plan for the services IT offers the business's own people"
// Ours, printed from the slots below, definition: "Make the plan for the services IT offers the business's own people, so that those who work on the services IT offers the business's own people reach one result by a date, and each knows their part. The result it is meant to reach is stated by the goal record. The work that gets there is stated by the service record. Who does each part is stated by the service record and the team plan record. By when each part is done is stated by nothing, because the service record has no date for when a planned service is to start. The money and hours it may use are stated by the budget record and the spend register record. What it takes for granted is stated by it demand forecast, which activity 8.1.5.2 computes. Whether it is on course is seen from it service performance, which activity 8.1.7.1 computes. It is approved only by the decision rights record. Its other object is the communication about the IT service catalog, so that the people the IT service catalog matters to know what they need to know, in time to use it. Whom it is for is stated by the people record and the service record. What it says is stated by the IT service catalog record. In whose name it is sent is stated by nothing, because no record says in whose name IT writes to the business's own people. Where and when it reaches them is stated by a request to communicate IT services that activity 8.1.3.5 raises. What it changed is seen from it customer capability, which activity 8.1.1.2 computes. It goes out only once approved by the publication policy record. It starts when the IT service catalog changes or an IT service level changes. It reads the service, goal and team plan records. It is held to the publication policy record. The IT agent performs it. It writes the service and it service level records. It raises a request to communicate IT services. It compiles IT service catalog."
export const e8_1_3: Element = {
  id: "8.1.3", level: 3, parent: E8_1,
  pcf_id: 20617,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Service, words: "the services IT offers the business's own people" }, {
    result: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed({ record: Service }, TEMPLATE_DRAFT),
    who: proposed([{ record: Service }, { record: TeamPlan }], TEMPLATE_DRAFT),
    dates: proposed({ none: "the service record has no date for when a planned service is to start" }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Budget }, { record: SpendRegister }], TEMPLATE_DRAFT),
    assumptions: proposed({ computed: ItDemandForecastComputation, from: E8_1_5_2 }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(CommunicationTemplate, { of: ItServiceCatalogDocument, words: "the IT service catalog" }, {
      audience: proposed([{ record: People }, { record: Service }], TEMPLATE_DRAFT),
      message: proposed({ record: ItServiceCatalogDocument }, TEMPLATE_DRAFT),
      sender: proposed({ none: "no record says in whose name IT writes to the business's own people" }, TEMPLATE_DRAFT),
      channel: proposed({ request: CommunicateItServicesRequest, raised_by: E8_1_3_5 }, TEMPLATE_DRAFT),
      effect: proposed({ computed: ItCustomerCapabilityComputation, from: E8_1_1_2 }, TEMPLATE_DRAFT),
      approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Service, type: "stored", place: "inside" },
    { record: ItServiceLevel, type: "stored", place: "inside" },
    { record: ItServiceCatalogDocument, type: "compiled", place: "inside" },
    { record: CommunicateItServicesRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Goal, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ItServiceCatalogChanged },
    { kind: "event", ref: ItServiceLevelChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20618, name: "Manage IT customer expectations"
// APQC PCF 8.0, element 20618, definition: "Managing customer expectations of the existing IT environment while considering how it will affect the business."
// Ours, printed from the slots below, name: "Keep up the information about what people may expect from each IT service"
// Ours, printed from the slots below, definition: "Keep up the information about what people may expect from each IT service, so that anyone who may see it can rely on what is on record about what people may expect from each IT service. What it says is stated by the service record and the it service level record. Where it comes from is stated by the service record and the team plan record. What it is used for is stated by the IT service catalog record. That it is right is shown by it service performance, which activity 8.1.7.1 computes. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long an old promise of hours or support is kept. It starts when the IT service catalog changes or an IT service level changes. It reads the service and team plan records. It is held to the publication policy record. The IT agent performs it. It writes the service record."
export const e8_1_3_1: Element = {
  id: "8.1.3.1", level: 4, parent: E8_1_3,
  pcf_id: 20618,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Service, words: "what people may expect from each IT service" }, {
    holds: proposed([{ record: Service }, { record: ItServiceLevel }], TEMPLATE_DRAFT),
    source: proposed([{ record: Service }, { record: TeamPlan }], TEMPLATE_DRAFT),
    used_for: proposed({ record: ItServiceCatalogDocument }, TEMPLATE_DRAFT),
    correct: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long an old promise of hours or support is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Service, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20619, name: "Define future IT services"
// APQC PCF 8.0, element 20619, definition: "Defining the expected demand and usage of information technology services to meet organization's future business goals. Gather necessary information about the processes, resource requirements, and structures pertaining to planned business growth."
// Ours, printed from the slots below, name: "Draw up the design of the IT services the business will need next"
// Ours, printed from the slots below, definition: "Draw up the design of the IT services the business will need next, so that whoever makes the IT services the business will need next knows what to make, and it does what it is for once made. What it must do is stated by the service record. Its parts, and how they fit, are stated by the service record and the configuration item record. How it behaves in use is stated by the it service level record. What it must stay within is stated by the constraints record and the architecture principle record. Why this was chosen is stated by the goal record and the IT vision decision. That it works is shown by it service performance, which activity 8.1.7.1 computes. It is approved only by the decision rights record. It starts when the IT service catalog changes or an IT service level changes. It reads the service and goal records. It is held to the publication policy record. The IT agent performs it. It writes the service record."
export const e8_1_3_2: Element = {
  id: "8.1.3.2", level: 4, parent: E8_1_3,
  pcf_id: 20619,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: Service, words: "the IT services the business will need next" }, {
    does: proposed({ record: Service }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: Service }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    behaves: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Constraints }, { record: ArchitecturePrinciple }], TEMPLATE_DRAFT),
    why: proposed([{ record: Goal }, { decision: ItVisionDecision }], TEMPLATE_DRAFT),
    shown_by: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Service, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet organization 's future business goals", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20620, name: "Determine IT performance indicators"
// APQC PCF 8.0, element 20620, definition: "Determining IT KPIs crucial to the organization's success. Measure indicators such as IT costs as percentage of revenue, IT maintenance ratio, and system downtime in an effort to evaluate the performance of IT across the organization."
// Ours, printed from the slots below, name: "Choose each metric of an IT service"
// Ours, printed from the slots below, definition: "Choose each metric of an IT service, so that how an IT service is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the it service level record. It is worked out by the metric record. The latest reading is it service performance, which activity 8.1.7.1 computes. Later readings are compared with nothing, because no reading is marked as the one later readings are compared with. The target, and the bands around it, are stated by the it service level record. Who answers for it is stated by the it service level record. It starts when the service record is written. It reads the service and goal records. It is held to the publication policy record. The IT agent performs it. It writes the it service level record."
export const e8_1_3_3: Element = {
  id: "8.1.3.3", level: 4, parent: E8_1_3,
  pcf_id: 20620,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: ItServiceLevel, words: "an IT service" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no reading is marked as the one later readings are compared with" }, TEMPLATE_DRAFT),
    target: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    owner: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItServiceLevel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20621, name: "Create IT marketing messages"
// APQC PCF 8.0, element 20621, definition: "Developing concise statements that position the value proposition around the pressing concerns of the internal IT user base, thereby showing how the IT offerings are the right fit for a segment of IT customers."
// Ours, printed from the slots below, name: "Write the communication about the benefit of each IT service"
// Ours, printed from the slots below, definition: "Write the communication about the benefit of each IT service, so that the people the benefit of each IT service matters to know what they need to know, in time to use it. Whom it is for is stated by the service record. What it says is stated by the IT service catalog record. In whose name it is sent is stated by nothing, because no record says in whose name IT writes to the business's own people. Where and when it reaches them is stated by the publication policy record. What it changed is seen from it customer capability, which activity 8.1.1.2 computes. It goes out only once approved by the publication policy record. It starts when the service record is written or the it service level record is written. It reads the service and it service level records. It is held to the publication policy record. The IT agent performs it. It compiles IT service catalog."
export const e8_1_3_4: Element = {
  id: "8.1.3.4", level: 4, parent: E8_1_3,
  pcf_id: 20621,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: ItServiceCatalogDocument, words: "the benefit of each IT service" }, {
    audience: proposed({ record: Service }, TEMPLATE_DRAFT),
    message: proposed({ record: ItServiceCatalogDocument }, TEMPLATE_DRAFT),
    sender: proposed({ none: "no record says in whose name IT writes to the business's own people" }, TEMPLATE_DRAFT),
    channel: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    effect: proposed({ computed: ItCustomerCapabilityComputation, from: E8_1_1_2 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItServiceCatalogDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ItServiceLevel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E8_1_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20622, name: "Create IT service marketing plan"
// APQC PCF 8.0, element 20622, definition: "Creating a marketing strategy for IT offerings to customers. Plan processes for making budgets; identifying and developing media; and managing marketing content and promotional activities."
// Ours, printed from the slots below, name: "Make the plan for telling the team about the IT services"
// Ours, printed from the slots below, definition: "Make the plan for telling the team about the IT services, so that those who work on telling the team about the IT services reach one result by a date, and each knows their part. The result it is meant to reach is stated by a request to communicate IT services that activity 8.1.3.5 raises. The work that gets there is stated by a request to communicate IT services that activity 8.1.3.5 raises. Who does each part is stated by the team plan record. By when each part is done is stated by a request to communicate IT services that activity 8.1.3.5 raises. The money and hours it may use are stated by nothing, because no record sets money aside for telling the team. What it takes for granted is stated by nothing, because no record says which ways of reaching the team are really read. Whether it is on course is seen from nothing, because no record says who has read the message. It is approved only by the decision rights record. It starts when the IT service catalog record is written. It reads the IT service catalog and team plan records. It is held to the publication policy record. The IT agent performs it. It raises a request to communicate IT services."
export const e8_1_3_5: Element = {
  id: "8.1.3.5", level: 4, parent: E8_1_3,
  pcf_id: 20622,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: CommunicateItServicesRequest, words: "telling the team about the IT services" }, {
    result: proposed({ request: CommunicateItServicesRequest, raised_by: E8_1_3_5 }, TEMPLATE_DRAFT),
    work: proposed({ request: CommunicateItServicesRequest, raised_by: E8_1_3_5 }, TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    dates: proposed({ request: CommunicateItServicesRequest, raised_by: E8_1_3_5 }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record sets money aside for telling the team" }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says which ways of reaching the team are really read" }, TEMPLATE_DRAFT),
    progress: proposed({ none: "no record says who has read the message" }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CommunicateItServicesRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItServiceCatalogDocument, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
