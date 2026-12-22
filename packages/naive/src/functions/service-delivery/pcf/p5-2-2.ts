// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E5_2, E5_2_2 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ResourcePlanComputation } from "../../metamodel/owed-computations.ts";
import { FunctionSwitchControl } from "../../metamodel/owed-controls.ts";
import { CoverCapacityGapDecision } from "../../metamodel/owed-decisions.ts";
import { ResourcePlan, ServiceDemand, ServiceSystem, SkillGap } from "../../metamodel/owed-records.ts";
import { SkillsTaxonomyRequest, StaffingAndShiftsRequest, SubcontractRequest } from "../../metamodel/owed-requests.ts";
import { Founder, ServiceDeliveryAgent } from "../../metamodel/owed-roles.ts";
import { ServiceDemandChanged, ServiceEngagementAssignmentsChanged, WeeklyReviewDue } from "../../metamodel/owed-triggers.ts";
import { Activity } from "../../../records/types/activity.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import { ShiftSchedule } from "../../../records/types/shift-schedule.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20050, name: "Create and manage resource plan"
// APQC PCF 8.0, element 20050, definition: "Identifying the need for and creating a resource plan. Understand resource demand and align with capacity, skills, and capabilities. Enlist suppliers and partners to supplement needed skills and capabilities. Monitor and manage capabilities and skills with an eye on critical resources and supplier capacity."
export const e5_2_2: Element = {
  id: "5.2.2", level: 3, parent: E5_2,
  pcf_id: 20050,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20051, name: "Define and manage skills taxonomy"
// APQC PCF 8.0, element 20051, definition: "Analyzing the skills needed to perform services to be delivered. Classify and organize these skills requirements."
export const e5_2_2_1: Element = {
  id: "5.2.2.1", level: 4, parent: E5_2_2,
  pcf_id: 20051,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SkillsTaxonomyRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SkillGap, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20052, name: "Create resource plan"
// APQC PCF 8.0, element 20052, definition: "Creating a plan to ensure that all resources are available to carry out services required for the customer. This can include physical resources and personnel."
export const e5_2_2_2: Element = {
  id: "5.2.2.2", level: 4, parent: E5_2_2,
  pcf_id: 20052,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure that all resources are available to carry out services required for the customer", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20053, name: "Match resource demand with capacity, skills, and capabilities"
// APQC PCF 8.0, element 20053, definition: "Matching demand with skills and capability. Enlisting suppliers and partners to help with demand when needed."
export const e5_2_2_3: Element = {
  id: "5.2.2.3", level: 4, parent: E5_2_2,
  pcf_id: 20053,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.58), content: proposed("match", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20054, name: "Collaborate with suppliers and partners to supplement skills and capabilities"
// APQC PCF 8.0, element 20054, definition: "Understanding organizational need to enlist suppliers to provide resources for gaps in skills and capabilities. Identify where additional skills are needed and collaborate with third parties to fill those demands."
export const e5_2_2_4: Element = {
  id: "5.2.2.4", level: 4, parent: E5_2_2,
  pcf_id: 20054,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("collaborate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SubcontractRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CoverCapacityGapDecision, place: "inside" },
    { record: SkillGap, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to supplement skills and capabilities", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20055, name: "Identify critical resources and supplier capacity"
// APQC PCF 8.0, element 20055, definition: "Realizing critical resources required to perform and carry out customer needs. Engage with suppliers to fulfill those needs, if necessary. Identify supplier threshold for performing those needs."
export const e5_2_2_5: Element = {
  id: "5.2.2.5", level: 4, parent: E5_2_2,
  pcf_id: 20055,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.62), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ResourcePlan, type: "computed", place: "inside", by: ResourcePlanComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceDemand, place: "inside" },
    { record: ServiceSystem, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to perform and carry out customer needs", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20056, name: "Monitor and manage resource capacity and availability"
// APQC PCF 8.0, element 20056, definition: "Directing and managing workforce needs. Ensure that resources are at full capacity. Monitor that all resources are able to skilled in their respective rolls. Make sure that necessary resources are available to provide the needed services."
export const e5_2_2_6: Element = {
  id: "5.2.2.6", level: 4, parent: E5_2_2,
  pcf_id: 20056,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
