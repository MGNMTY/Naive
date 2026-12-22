// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E5, E5_1, E5_1_2, E5_1_2_3, E5_2_3_6, E5_3_2, E5_3_4, E5_4_2, E5_4_3 } from "./handles.ts";
import { E13_1_4 } from "../../capabilities/pcf/handles.ts";
import { E6_2_2 } from "../../customer-service/pcf/handles.ts";
import { E8_7_3, E8_7_6, E8_7_8 } from "../../it/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ChangeTemplate, DesignTemplate, GoalTemplate, PolicyTemplate, ProcessTemplate, RequirementTemplate, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Mission } from "../../../records/types/mission.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { ServiceLevel } from "../../../records/types/service-level.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { ShiftSchedule } from "../../../records/types/shift-schedule.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { Timesheet } from "../../../records/types/timesheet.record.ts";
import { Values } from "../../../records/types/values.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const DeliveryReadinessComputation = owed("delivery-readiness", "computation", "a computation with no module yet");
const ResourceAvailabilityComputation = owed("resource-availability", "computation", "a computation with no module yet");
const ServicePerformanceComputation = owed("service-performance", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const CoverCapacityGapDecision = owed("cover-capacity-gap", "decision", "a decision kind with no module yet", "cover capacity gap");
const ServiceCatalogueDocument = owed("service-catalogue", "document-kind", "a document kind with no module yet", "service catalogue");
const CustomerContract = owed("customer-contract", "record-type", "the function views name it; its schema is not built");
const CustomerExperienceStrategy = owed("customer-experience-strategy", "record-type", "the function views name it; its schema is not built");
const ResourceAvailability = owed("resource-availability", "record-type", "a derived record type with no module yet");
const ServicePerformance = owed("service-performance", "record-type", "a derived record type with no module yet");
const ServiceSystem = owed("service-system", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const SupplierContract = owed("supplier-contract", "record-type", "the function views name it; its schema is not built");
const ListPriceRequest = owed("list-price", "request", "a request kind with no module yet", "list price");
const ServiceDeliveryAgent = owed("service-delivery-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const DeliveryDirectionDecided = owed("delivery-direction-decided", "trigger", "an event with no module yet", "the direction of service delivery is decided");
const ServiceProductLineAdded = owed("service-product-line-added", "trigger", "an event with no module yet", "a product line that sells a service is added");
const ShortfallCauseRecorded = owed("shortfall-cause-recorded", "trigger", "an event with no module yet", "the cause of a delivery shortfall is recorded");

// APQC PCF 8.0, element 20032, name: "Develop service delivery strategies"
// APQC PCF 8.0, element 20032, definition: "Constructing strategies that identify goals, policies, processes, and procedures in relation to service delivery. Review and validate strategies. Define the workplace layout and infrastructure."
// Ours, printed from the slots below, name: "Develop the strategy for delivering each service"
// Ours, printed from the slots below, definition: "Develop the strategy for delivering each service, so that the separate choices about delivering each service pull the same way. The goal it serves is stated by the goal record and the service level record. What stands in the way is stated by resource availability, which activity 5.1.2.3 computes and the service offer record. The approach chosen is stated by the service offer record. What it chooses not to do is stated by the service offer record. Why it should work is stated by the stakeholder profile record and the customer experience strategy record. Whether it works is seen from service performance, which process 5.3.4 computes. It is settled, and changed, only by the decision rights record. It starts when the direction of service delivery is decided, a product line that sells a service is added or the cause of a delivery shortfall is recorded. It reads the goal, stakeholder profile, customer experience strategy, product, supplier, people, team plan and service performance records. It is held to the function switch, decision rights, values and mission records. The service delivery agent performs it. It writes the service offer, service level and policy records. It raises a list price request. It computes resource availability. It compiles service catalogue."
export const e5_1_2: Element = {
  id: "5.1.2", level: 3, parent: E5_1,
  pcf_id: 20032,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: ServiceOffer, words: "delivering each service" }, {
    end: proposed([{ record: Goal }, { record: ServiceLevel }], TEMPLATE_DRAFT),
    obstacle: proposed([{ computed: ResourceAvailabilityComputation, from: E5_1_2_3 }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    approach: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: StakeholderProfile }, { record: CustomerExperienceStrategy }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ServicePerformanceComputation, from: E5_3_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceOffer, type: "stored", place: "inside" },
    { record: ServiceLevel, type: "stored", place: "inside" },
    { record: ResourceAvailability, type: "computed", place: "inside", by: ResourceAvailabilityComputation },
    { record: ServiceCatalogueDocument, type: "compiled", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: ListPriceRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: Product, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: ServicePerformance, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
    { ref: Values, source: E5 },
    { ref: Mission, source: E5 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: DeliveryDirectionDecided },
    { kind: "event", ref: ServiceProductLineAdded },
    { kind: "event", ref: ShortfallCauseRecorded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E8_7_3,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E6_2_2,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E13_1_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20033, name: "Define service delivery goals"
// APQC PCF 8.0, element 20033, definition: "Aligning organization practices to meet the needs of the customer by creating service delivery goals."
// Ours, printed from the slots below, name: "Define each goal for delivering services"
// Ours, printed from the slots below, definition: "Define each goal for delivering services, so that everyone working on delivering services can tell what is meant to become true, and whether it has. What is true once it is met is stated by the service level record. The figure that shows it is stated by the service level record. The date it is meant for is stated by the service level record. Who answers for it is stated by the service level record. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when the direction of service delivery is decided, a product line that sells a service is added or the cause of a delivery shortfall is recorded. It reads the goal, customer experience strategy and stakeholder profile records. It is held to the mission record. The service delivery agent performs it. It writes the service level record."
export const e5_1_2_1: Element = {
  id: "5.1.2.1", level: 4, parent: E5_1_2,
  pcf_id: 20033,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(GoalTemplate, { of: ServiceLevel, words: "delivering services" }, {
    true_when: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    measure: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    due: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    owner: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceLevel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Mission, source: E5_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet the needs of the customer by creating service delivery goals", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20034, name: "Define labor policies"
// APQC PCF 8.0, element 20034, definition: "Outlining labor policies for resources and ensuring that those policies meet the needs of the organization, the customer, and government regulations."
// Ours, printed from the slots below, name: "Define the policy on the hours and working conditions of people who deliver services"
// Ours, printed from the slots below, definition: "Define the policy on the hours and working conditions of people who deliver services, so that every case of the hours and working conditions of people who deliver services is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the timesheet record and the shift schedule record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the direction of service delivery is decided, a product line that sells a service is added or the cause of a delivery shortfall is recorded. It reads the people and team plan records. It is held to the values record. The service delivery agent performs it. It writes the policy record."
export const e5_1_2_2: Element = {
  id: "5.1.2.2", level: 4, parent: E5_1_2,
  pcf_id: 20034,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PolicyTemplate, { of: People, words: "the hours and working conditions of people who deliver services" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed([{ record: Timesheet }, { record: ShiftSchedule }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Values, source: E5_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20035, name: "Evaluate resource availability"
// APQC PCF 8.0, element 20035, definition: "Understanding the needs of the customer and providing the necessary resources to meet those requirements."
// Ours, printed from the slots below, name: "Make the assessment of the pool of people and suppliers for the services offered"
// Ours, printed from the slots below, definition: "Make the assessment of the pool of people and suppliers for the services offered, so that whether the pool of people and suppliers for the services offered is good enough is known from evidence, and something is done about it. What is looked at is stated by the people record, the team plan record and the supplier record. It is held against the service offer record. The evidence is stated by the people record, the team plan record and the supplier record. What was found is stated by resource availability, which activity 5.1.2.3 computes. Who judges is stated by nothing, because code works the figure out and no record names a person who judges it. What is done about it is stated by the cover capacity gap decision. It starts when the direction of service delivery is decided, a product line that sells a service is added or the cause of a delivery shortfall is recorded. It reads the service offer, people, team plan and supplier records. It is held to the function switch, decision rights, values and mission records. The service delivery agent performs it. It computes resource availability."
export const e5_1_2_3: Element = {
  id: "5.1.2.3", level: 4, parent: E5_1_2,
  pcf_id: 20035,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.51), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: People, words: "the pool of people and suppliers for the services offered" }, {
    of: proposed([{ record: People }, { record: TeamPlan }, { record: Supplier }], TEMPLATE_DRAFT),
    against: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: People }, { record: TeamPlan }, { record: Supplier }], TEMPLATE_DRAFT),
    found: proposed({ computed: ResourceAvailabilityComputation, from: E5_1_2_3 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works the figure out and no record names a person who judges it" }, TEMPLATE_DRAFT),
    next: proposed({ decision: CoverCapacityGapDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ResourceAvailability, type: "computed", place: "inside", by: ResourceAvailabilityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceOffer, place: "inside" },
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet those requirements", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20036, name: "Define service delivery network and supply constraints"
// APQC PCF 8.0, element 20036, definition: "Identifying and understanding the limitations imposed upon service delivery network and supply."
// Ours, printed from the slots below, name: "Define each requirement of a service within what its suppliers and places allow"
// Ours, printed from the slots below, definition: "Define each requirement of a service within what its suppliers and places allow, so that whoever makes a service within what its suppliers and places allow, and whoever checks it, mean the same thing by done. What must hold is stated by the service offer record. Where it comes from is stated by the supplier record and the supplier contract record. What must meet it is stated by the service offer record. By when it must hold is stated by nothing, because a limit on a service holds for as long as the service is offered. That it holds is shown by resource availability, which activity 5.1.2.3 computes. It is changed or dropped only by the decision rights record. It starts when the direction of service delivery is decided, a product line that sells a service is added or the cause of a delivery shortfall is recorded. It reads the service offer and supplier records. It is held to the function switch, decision rights, values and mission records. The service delivery agent performs it. It writes the service offer record."
export const e5_1_2_4: Element = {
  id: "5.1.2.4", level: 4, parent: E5_1_2,
  pcf_id: 20036,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.37), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: ServiceOffer, words: "a service within what its suppliers and places allow" }, {
    must_hold: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Supplier }, { record: SupplierContract }], TEMPLATE_DRAFT),
    met_by: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    due: proposed({ none: "a limit on a service holds for as long as the service is offered" }, TEMPLATE_DRAFT),
    check: proposed({ computed: ResourceAvailabilityComputation, from: E5_1_2_3 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceOffer, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceOffer, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20037, name: "Define service delivery process"
// APQC PCF 8.0, element 20037, definition: "Defanging policies and procedures that focus on meeting the needs and expectations of the customer within the working parameters of the organization."
// Ours, printed from the slots below, name: "Define the process for delivering a service"
// Ours, printed from the slots below, definition: "Define the process for delivering a service, so that delivering a service comes out the same way each time, whoever does the work. What starts it is stated by the customer contract record and the sales order record. What it takes in is stated by the service offer record. The steps are stated by the service offer record. The rules it is held to are stated by the service level record and the policy record. What comes out is stated by the service offer record. Whether it goes right is seen from service performance, which process 5.3.4 computes. Who answers for it is stated by nothing, because no record names who answers for the steps of a service. It starts when the service level record is written or the policy record is written. It reads the product, stakeholder profile, customer experience strategy, service level and policy records. It is held to the function switch, decision rights, values and mission records. The service delivery agent performs it. It writes the service offer record."
export const e5_1_2_5: Element = {
  id: "5.1.2.5", level: 4, parent: E5_1_2,
  pcf_id: 20037,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: ServiceOffer, words: "delivering a service" }, {
    start: proposed([{ record: CustomerContract }, { record: SalesOrder }], TEMPLATE_DRAFT),
    uses: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    steps: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    rules: proposed([{ record: ServiceLevel }, { record: Policy }], TEMPLATE_DRAFT),
    result: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    watched: proposed({ computed: ServicePerformanceComputation, from: E5_3_4 }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for the steps of a service" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceOffer, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: ServiceLevel, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20038, name: "Review and validate service delivery procedures"
// APQC PCF 8.0, element 20038, definition: "Revisioning service delivery procedures that fall short of performance parameters. Realign procedures with specified expectations in order to provide successful service delivery."
// Ours, printed from the slots below, name: "Make each change to a delivery procedure that falls short"
// Ours, printed from the slots below, definition: "Make each change to a delivery procedure that falls short, so that a delivery procedure that falls short is altered on purpose, and what depended on the old way still works. What is altered is stated by the service offer record. Why it is made is stated by service performance, which process 5.3.4 computes and the service level record. Whom and what it touches is stated by the service offer record and delivery readiness, which activity 5.2.3.6 computes. What could go wrong is stated by nothing, because no record says what could go wrong when a delivery procedure changes. How it is undone is stated by nothing, because no record says how a changed delivery procedure is put back. It is approved only by the decision rights record. That it took hold is shown by service performance, which process 5.3.4 computes. It starts when the service level record is written. It reads the service offer, service level and service performance records. It is held to the function switch, decision rights, values and mission records. The service delivery agent performs it. It writes the service offer record."
export const e5_1_2_6: Element = {
  id: "5.1.2.6", level: 4, parent: E5_1_2,
  pcf_id: 20038,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: ServiceOffer, words: "a delivery procedure that falls short" }, {
    from_to: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    reason: proposed([{ computed: ServicePerformanceComputation, from: E5_3_4 }, { record: ServiceLevel }], TEMPLATE_DRAFT),
    touches: proposed([{ record: ServiceOffer }, { computed: DeliveryReadinessComputation, from: E5_2_3_6 }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a delivery procedure changes" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a changed delivery procedure is put back" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: ServicePerformanceComputation, from: E5_3_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceOffer, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceOffer, place: "inside" },
    { record: ServiceLevel, place: "inside" },
    { record: ServicePerformance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20039, name: "Define service delivery workplace layout and infrastructure"
// APQC PCF 8.0, element 20039, definition: "Creating a workplace that best serves the needs of the organization and customer through strategic layout and infrastructure."
// Ours, printed from the slots below, name: "Draw up the design of the workplace and equipment behind each service"
// Ours, printed from the slots below, definition: "Draw up the design of the workplace and equipment behind each service, so that whoever makes the workplace and equipment behind each service knows what to make, and it does what it is for once made. What it must do is stated by the service offer record. Its parts, and how they fit, are stated by the service offer record. How it behaves in use is stated by nothing, because a service offer lists what the workplace needs and not how it works in use. What it must stay within is stated by the service offer record and the policy record. Why this was chosen is stated by nothing, because no record says why one layout was chosen over another. That it works is shown by the service system record. It is approved only by the decision rights record. It starts when the direction of service delivery is decided, a product line that sells a service is added or the cause of a delivery shortfall is recorded. It reads the service offer record. It is held to the function switch, decision rights, values and mission records. The service delivery agent performs it. It writes the service offer record."
export const e5_1_2_7: Element = {
  id: "5.1.2.7", level: 4, parent: E5_1_2,
  pcf_id: 20039,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ServiceOffer, words: "the workplace and equipment behind each service" }, {
    does: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    made_of: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    behaves: proposed({ none: "a service offer lists what the workplace needs and not how it works in use" }, TEMPLATE_DRAFT),
    limits: proposed([{ record: ServiceOffer }, { record: Policy }], TEMPLATE_DRAFT),
    why: proposed({ none: "no record says why one layout was chosen over another" }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: ServiceSystem }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceOffer, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ServiceOffer, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
