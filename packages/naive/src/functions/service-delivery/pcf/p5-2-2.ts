// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E5_2, E5_2_1_2, E5_2_1_5, E5_2_2, E5_2_2_1, E5_2_2_2, E5_2_2_4, E5_2_2_5, E5_2_2_6 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ClassificationTemplate, DecisionTemplate, PlanTemplate, RequestTemplate, ResourceTemplate, SupplierTemplate } from "../../metamodel/head-nouns.ts";
import { Activity } from "../../../records/types/activity.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { ShiftSchedule } from "../../../records/types/shift-schedule.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ResourcePlanComputation = owed("resource-plan", "computation", "a computation with no module yet");
const ServiceDemandComputation = owed("service-demand", "computation", "a computation with no module yet");
const SkillGapComputation = owed("skill-gap", "computation", "a computation with no module yet");
const SupplierPerformanceComputation = owed("supplier-performance", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const AgreedDemandDecision = owed("agreed-demand", "decision", "a decision kind with no module yet", "agreed demand");
const CoverCapacityGapDecision = owed("cover-capacity-gap", "decision", "a decision kind with no module yet", "cover capacity gap");
const ResourcePlan = owed("resource-plan", "record-type", "a derived record type with no module yet");
const ServiceDemand = owed("service-demand", "record-type", "a derived record type with no module yet");
const ServiceSystem = owed("service-system", "record-type", "the function views name it; its schema is not built");
const SkillGap = owed("skill-gap", "record-type", "a derived record type with no module yet");
const SupplierContract = owed("supplier-contract", "record-type", "the function views name it; its schema is not built");
const SkillsTaxonomyRequest = owed("skills-taxonomy", "request", "a request kind with no module yet", "skills taxonomy");
const StaffingAndShiftsRequest = owed("staffing-and-shifts", "request", "a request kind with no module yet", "staffing and shifts");
const SubcontractRequest = owed("subcontract", "request", "a request kind with no module yet", "subcontract");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ServiceDeliveryAgent = owed("service-delivery-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ServiceDemandChanged = owed("service-demand-changed", "trigger", "an event with no module yet", "the service demand changes");
const ServiceEngagementAssignmentsChanged = owed("service-engagement-assignments-changed", "trigger", "an event with no module yet", "the assignments of a service engagement change");
const WeeklyReviewDue = owed("weekly-review-due", "trigger", "a schedule with no module yet", "the weekly review falls due");

// APQC PCF 8.0, element 20050, name: "Create and manage resource plan"
// APQC PCF 8.0, element 20050, definition: "Identifying the need for and creating a resource plan. Understand resource demand and align with capacity, skills, and capabilities. Enlist suppliers and partners to supplement needed skills and capabilities. Monitor and manage capabilities and skills with an eye on critical resources and supplier capacity."
// Ours, printed from the slots below, name: "Keep the plan for covering all delivery work with people and suppliers"
// Ours, printed from the slots below, definition: "Keep the plan for covering all delivery work with people and suppliers, so that those who work on covering all delivery work with people and suppliers reach one result by a date, and each knows their part. The result it is meant to reach is stated by the agreed demand decision. The work that gets there is stated by service demand, which activity 5.2.1.2 computes and the service engagement record. Who does each part is stated by resource plan, which activity 5.2.2.2 computes and the cover capacity gap decision. By when each part is done is stated by resource plan, which activity 5.2.2.2 computes. The money and hours it may use are stated by the budget record. What it takes for granted is stated by service demand, which activity 5.2.1.2 computes and skill gap, which activity 5.2.1.5 computes. Whether it is on course is seen from resource plan, which activity 5.2.2.6 computes. It is approved only by the decision rights record. It starts when the service demand changes, the assignments of a service engagement change or the weekly review falls due. It reads the service demand, skill gap, service engagement, service system, people, team plan, shift schedule, activity, supplier and budget records. It is held to the function switch and decision rights records. The service delivery agent performs it. It records the cover capacity gap decision. It raises a staffing and shifts request, a subcontract request and a skills taxonomy request. It computes resource plan."
export const e5_2_2: Element = {
  id: "5.2.2", level: 3, parent: E5_2,
  pcf_id: 20050,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ServiceEngagement, words: "covering all delivery work with people and suppliers" }, {
    result: proposed({ decision: AgreedDemandDecision }, TEMPLATE_DRAFT),
    work: proposed([{ computed: ServiceDemandComputation, from: E5_2_1_2 }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    who: proposed([{ computed: ResourcePlanComputation, from: E5_2_2_2 }, { decision: CoverCapacityGapDecision }], TEMPLATE_DRAFT),
    dates: proposed({ computed: ResourcePlanComputation, from: E5_2_2_2 }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    assumptions: proposed([{ computed: ServiceDemandComputation, from: E5_2_1_2 }, { computed: SkillGapComputation, from: E5_2_1_5 }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ResourcePlanComputation, from: E5_2_2_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ResourcePlan, type: "computed", place: "inside", by: ResourcePlanComputation },
    { record: CoverCapacityGapDecision, type: "stored", place: "inside" },
    { record: StaffingAndShiftsRequest, type: "stored", place: "inside" },
    { record: SubcontractRequest, type: "stored", place: "inside" },
    { record: SkillsTaxonomyRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ServiceDemand, place: "inside" },
    { record: SkillGap, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceSystem, place: "inside" },
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: ShiftSchedule, place: "inside" },
    { record: Activity, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ServiceDemandChanged },
    { kind: "event", ref: ServiceEngagementAssignmentsChanged },
    { kind: "schedule", ref: WeeklyReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20051, name: "Define and manage skills taxonomy"
// APQC PCF 8.0, element 20051, definition: "Analyzing the skills needed to perform services to be delivered. Classify and organize these skills requirements."
// Ours, printed from the slots below, name: "Define the classification of skills that the services offered call for"
// Ours, printed from the slots below, definition: "Define the classification of skills that the services offered call for, so that two people put the same skills that the services offered call for in the same group. The groups are stated by the skill record. Which group is part of which is stated by nothing, because a skill record names no wider skill that it is part of. What puts a thing in a group is stated by the skill record. Who relies on it is stated by the service offer record and skill gap, which activity 5.2.1.5 computes. It is changed only by a skills taxonomy request that activity 5.2.2.1 raises and the decision rights record. It starts when the service demand changes, the assignments of a service engagement change or the weekly review falls due. It reads the skill gap record. It is held to the function switch and decision rights records. The service delivery agent performs it. It raises a skills taxonomy request."
export const e5_2_2_1: Element = {
  id: "5.2.2.1", level: 4, parent: E5_2_2,
  pcf_id: 20051,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ClassificationTemplate, { of: Skill, words: "skills that the services offered call for" }, {
    groups: proposed({ record: Skill }, TEMPLATE_DRAFT),
    order: proposed({ none: "a skill record names no wider skill that it is part of" }, TEMPLATE_DRAFT),
    test: proposed({ record: Skill }, TEMPLATE_DRAFT),
    used_by: proposed([{ record: ServiceOffer }, { computed: SkillGapComputation, from: E5_2_1_5 }], TEMPLATE_DRAFT),
    changed_by: proposed([{ request: SkillsTaxonomyRequest, raised_by: E5_2_2_1 }, { record: DecisionRights }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SkillsTaxonomyRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SkillGap, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20052, name: "Create resource plan"
// APQC PCF 8.0, element 20052, definition: "Creating a plan to ensure that all resources are available to carry out services required for the customer. This can include physical resources and personnel."
// Ours, printed from the slots below, name: "Create the plan for the next weeks of delivery work"
// Ours, printed from the slots below, definition: "Create the plan for the next weeks of delivery work, so that those who work on the next weeks of delivery work reach one result by a date, and each knows their part. The result it is meant to reach is stated by the service engagement record. The work that gets there is stated by service demand, which activity 5.2.1.2 computes and the service engagement record. Who does each part is stated by the people record, the team plan record, the shift schedule record and the supplier record. By when each part is done is stated by resource plan, which activity 5.2.2.2 computes. The money and hours it may use are stated by nothing, because the week by week plan counts hours and capacity and no money. What it takes for granted is stated by service demand, which activity 5.2.1.2 computes and the service system record. Whether it is on course is seen from resource plan, which activity 5.2.2.6 computes. It is approved by nothing, because code works the plan out and a person decides only the gaps in it. It starts when the service demand changes, the assignments of a service engagement change or the weekly review falls due. It reads the service demand, service engagement, service system, people, team plan, shift schedule, activity and supplier records. It is held to the function switch and decision rights records. The service delivery agent performs it. It computes resource plan."
export const e5_2_2_2: Element = {
  id: "5.2.2.2", level: 4, parent: E5_2_2,
  pcf_id: 20052,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: ServiceEngagement, words: "the next weeks of delivery work" }, {
    result: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    work: proposed([{ computed: ServiceDemandComputation, from: E5_2_1_2 }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    who: proposed([{ record: People }, { record: TeamPlan }, { record: ShiftSchedule }, { record: Supplier }], TEMPLATE_DRAFT),
    dates: proposed({ computed: ResourcePlanComputation, from: E5_2_2_2 }, TEMPLATE_DRAFT),
    cost: proposed({ none: "the week by week plan counts hours and capacity and no money" }, TEMPLATE_DRAFT),
    assumptions: proposed([{ computed: ServiceDemandComputation, from: E5_2_1_2 }, { record: ServiceSystem }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ResourcePlanComputation, from: E5_2_2_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ none: "code works the plan out and a person decides only the gaps in it" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ResourcePlan, type: "computed", place: "inside", by: ResourcePlanComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceDemand, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceSystem, place: "inside" },
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: ShiftSchedule, place: "inside" },
    { record: Activity, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure that all resources are available to carry out services required for the customer", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20053, name: "Match resource demand with capacity, skills, and capabilities"
// APQC PCF 8.0, element 20053, definition: "Matching demand with skills and capability. Enlisting suppliers and partners to help with demand when needed."
// Ours, printed from the slots below, name: "Make the decision about how to cover delivery work the team has no time or skills for"
// Ours, printed from the slots below, definition: "Make the decision about how to cover delivery work the team has no time or skills for, so that the choice about how to cover delivery work the team has no time or skills for is made once, by the one who may make it, for reasons that can be read later. The question is stated by the cover capacity gap decision. What could be chosen is stated by the cover capacity gap decision. The options are judged by the budget record. What is known about each option is stated by resource plan, which activity 5.2.2.2 computes, service demand, which activity 5.2.1.2 computes and skill gap, which activity 5.2.1.5 computes. Who may decide is stated by the decision rights record. What follows from it is stated by a staffing and shifts request that activity 5.2.2.6 raises and a subcontract request that activity 5.2.2.4 raises. It starts when the service demand changes, the assignments of a service engagement change or the weekly review falls due. It reads the resource plan, service demand, skill gap and budget records. It is held to the decision rights record. The founder performs it. It records the cover capacity gap decision. It computes resource plan."
export const e5_2_2_3: Element = {
  id: "5.2.2.3", level: 4, parent: E5_2_2,
  pcf_id: 20053,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.58), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: People, words: "how to cover delivery work the team has no time or skills for" }, {
    question: proposed({ decision: CoverCapacityGapDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: CoverCapacityGapDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Budget }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: ResourcePlanComputation, from: E5_2_2_2 }, { computed: ServiceDemandComputation, from: E5_2_1_2 }, { computed: SkillGapComputation, from: E5_2_1_5 }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ request: StaffingAndShiftsRequest, raised_by: E5_2_2_6 }, { request: SubcontractRequest, raised_by: E5_2_2_4 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ResourcePlan, type: "computed", place: "inside", by: ResourcePlanComputation },
    { record: CoverCapacityGapDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ResourcePlan, place: "inside" },
    { record: ServiceDemand, place: "inside" },
    { record: SkillGap, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20054, name: "Collaborate with suppliers and partners to supplement skills and capabilities"
// APQC PCF 8.0, element 20054, definition: "Understanding organizational need to enlist suppliers to provide resources for gaps in skills and capabilities. Identify where additional skills are needed and collaborate with third parties to fill those demands."
// Ours, printed from the slots below, name: "Raise each request for outside help with skills the team lacks"
// Ours, printed from the slots below, definition: "Raise each request for outside help with skills the team lacks, so that whoever asks for outside help with skills the team lacks gets a fair answer in time. Who asks is stated by a subcontract request that activity 5.2.2.4 raises. What is asked is stated by a subcontract request that activity 5.2.2.4 raises and skill gap, which activity 5.2.1.5 computes. What entitles them to it is stated by the cover capacity gap decision. Who may answer it is stated by the decision rights record. By when it is answered is stated by a subcontract request that activity 5.2.2.4 raises. The answer, and why, is stated by a subcontract request that activity 5.2.2.4 raises and the supplier contract record. It starts when the cover capacity gap decision is taken. It reads the cover capacity gap, skill gap and supplier records. It is held to the function switch and decision rights records. The service delivery agent performs it. It raises a subcontract request."
export const e5_2_2_4: Element = {
  id: "5.2.2.4", level: 4, parent: E5_2_2,
  pcf_id: 20054,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Supplier, words: "outside help with skills the team lacks" }, {
    asker: proposed({ request: SubcontractRequest, raised_by: E5_2_2_4 }, TEMPLATE_DRAFT),
    asked: proposed([{ request: SubcontractRequest, raised_by: E5_2_2_4 }, { computed: SkillGapComputation, from: E5_2_1_5 }], TEMPLATE_DRAFT),
    entitled: proposed({ decision: CoverCapacityGapDecision }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ request: SubcontractRequest, raised_by: E5_2_2_4 }, TEMPLATE_DRAFT),
    answer: proposed([{ request: SubcontractRequest, raised_by: E5_2_2_4 }, { record: SupplierContract }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SubcontractRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CoverCapacityGapDecision, place: "inside" },
    { record: SkillGap, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to supplement skills and capabilities", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20055, name: "Identify critical resources and supplier capacity"
// APQC PCF 8.0, element 20055, definition: "Realizing critical resources required to perform and carry out customer needs. Engage with suppliers to fulfill those needs, if necessary. Identify supplier threshold for performing those needs."
// Ours, printed from the slots below, name: "Identify the resources for services that would stop without them"
// Ours, printed from the slots below, definition: "Identify the resources for services that would stop without them, so that the work of services that would stop without them is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the service system record and resource plan, which activity 5.2.2.5 computes. What is there is stated by the service system record and the supplier record. When it is needed is stated by service demand, which activity 5.2.1.2 computes. Where it comes from is stated by the supplier record, the fixed asset record and the lease record. What it costs is stated by the supplier contract record and the lease record. What happens when there is not enough is stated by the cover capacity gap decision. Its other object is each supplier of critical parts and skills, so that the business can count on where critical parts and skills comes from, and on what it pays for it. The person or organization is stated by the supplier record. What it supplies is stated by the supplier record. On what terms is stated by the supplier contract record. How well it does is seen from supplier performance, which activity 4.2.5.2 computes. How far the business relies on it is stated by the supplier record. Who could replace it is stated by the supplier record. It starts when the service demand changes, the assignments of a service engagement change or the weekly review falls due. It reads the service demand, service system and supplier records. It is held to the function switch and decision rights records. The service delivery agent performs it. It computes resource plan."
export const e5_2_2_5: Element = {
  id: "5.2.2.5", level: 4, parent: E5_2_2,
  pcf_id: 20055,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.62), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ResourceTemplate, { of: ServiceSystem, words: "services that would stop without them" }, {
    what: proposed([{ record: ServiceSystem }, { computed: ResourcePlanComputation, from: E5_2_2_5 }], TEMPLATE_DRAFT),
    have: proposed([{ record: ServiceSystem }, { record: Supplier }], TEMPLATE_DRAFT),
    when: proposed({ computed: ServiceDemandComputation, from: E5_2_1_2 }, TEMPLATE_DRAFT),
    from: proposed([{ record: Supplier }, { record: FixedAsset }, { record: Lease }], TEMPLATE_DRAFT),
    cost: proposed([{ record: SupplierContract }, { record: Lease }], TEMPLATE_DRAFT),
    short: proposed({ decision: CoverCapacityGapDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(SupplierTemplate, { of: Supplier, words: "critical parts and skills" }, {
      who: proposed({ record: Supplier }, TEMPLATE_DRAFT),
      supplies: proposed({ record: Supplier }, TEMPLATE_DRAFT),
      terms: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
      does: proposed({ computed: SupplierPerformanceComputation }, TEMPLATE_DRAFT),
      relied_on: proposed({ record: Supplier }, TEMPLATE_DRAFT),
      instead: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: ResourcePlan, type: "computed", place: "inside", by: ResourcePlanComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceDemand, place: "inside" },
    { record: ServiceSystem, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to perform and carry out customer needs", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20056, name: "Monitor and manage resource capacity and availability"
// APQC PCF 8.0, element 20056, definition: "Directing and managing workforce needs. Ensure that resources are at full capacity. Monitor that all resources are able to skilled in their respective rolls. Make sure that necessary resources are available to provide the needed services."
// Ours, printed from the slots below, name: "Monitor the resources for each planned week of delivery"
// Ours, printed from the slots below, definition: "Monitor the resources for each planned week of delivery, so that the work of each planned week of delivery is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by resource plan, which activity 5.2.2.2 computes. What is there is stated by the people record, the team plan record, the shift schedule record and the activity record. When it is needed is stated by resource plan, which activity 5.2.2.2 computes. Where it comes from is stated by the cover capacity gap decision and the shift schedule record. What it costs is stated by the budget record. What happens when there is not enough is stated by a staffing and shifts request that activity 5.2.2.6 raises. It starts when the cover capacity gap decision is taken. It reads the resource plan, cover capacity gap, people, team plan, shift schedule and activity records. It is held to the function switch and decision rights records. The service delivery agent performs it. It raises a staffing and shifts request. It computes resource plan."
export const e5_2_2_6: Element = {
  id: "5.2.2.6", level: 4, parent: E5_2_2,
  pcf_id: 20056,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ResourceTemplate, { of: ServiceEngagement, words: "each planned week of delivery" }, {
    what: proposed({ computed: ResourcePlanComputation, from: E5_2_2_2 }, TEMPLATE_DRAFT),
    have: proposed([{ record: People }, { record: TeamPlan }, { record: ShiftSchedule }, { record: Activity }], TEMPLATE_DRAFT),
    when: proposed({ computed: ResourcePlanComputation, from: E5_2_2_2 }, TEMPLATE_DRAFT),
    from: proposed([{ decision: CoverCapacityGapDecision }, { record: ShiftSchedule }], TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    short: proposed({ request: StaffingAndShiftsRequest, raised_by: E5_2_2_6 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ResourcePlan, type: "computed", place: "inside", by: ResourcePlanComputation },
    { record: StaffingAndShiftsRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ResourcePlan, place: "inside" },
    { record: CoverCapacityGapDecision, place: "inside" },
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: ShiftSchedule, place: "inside" },
    { record: Activity, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
