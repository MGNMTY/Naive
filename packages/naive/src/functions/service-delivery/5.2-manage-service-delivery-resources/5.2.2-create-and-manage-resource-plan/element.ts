import { BUSINESS } from "../../../../core/element-id.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PlanTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_2, E5_2_1_2, E5_2_1_5, E5_2_2_2, E5_2_2_6 } from "../../handles.ts";
import { AgreedDemandDecision, CoverCapacityGapDecision, FunctionSwitchControl, ResourcePlan, ResourcePlanComputation, ServiceDeliveryAgent, ServiceDemand, ServiceDemandComputation, SkillGap, SkillGapComputation, SkillsTaxonomyRequest, StaffingAndShiftsRequest, SubcontractRequest, WeeklyReviewDue } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Activity } from "../../../../records/types/activity.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Ranking } from "../../../../records/types/ranking.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { ServiceSystem } from "../../../../records/types/service-system.record.ts";
import { ShiftSchedule } from "../../../../records/types/shift-schedule.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";

const ServiceDemandChanged = owed("service-demand-changed", "trigger", "an event with no module yet", "the service demand changes");
const ServiceEngagementAssignmentsChanged = owed("service-engagement-assignments-changed", "trigger", "an event with no module yet", "the assignments of a service engagement change");

// APQC PCF 8.0, element 20050, name: "Create and manage resource plan"
// APQC PCF 8.0, element 20050, definition: "Identifying the need for and creating a resource plan. Understand resource demand and align with capacity, skills, and capabilities. Enlist suppliers and partners to supplement needed skills and capabilities. Monitor and manage capabilities and skills with an eye on critical resources and supplier capacity."
// Ours, printed from the slots below, name: "Keep the plan for covering all delivery work with people and suppliers"
// Ours, printed from the slots below, definition: "Keep the plan for covering all delivery work with people and suppliers, so that those who work on covering all delivery work with people and suppliers reach one result by a date, and each knows their part. The result it is meant to reach is stated by the agreed demand decision. The work that gets there is stated by service demand, which activity 5.2.1.2 computes and the service engagement record. Who does each part is stated by resource plan, which activity 5.2.2.2 computes and the cover capacity gap decision. By when each part is done is stated by resource plan, which activity 5.2.2.2 computes. The money and hours it may use are stated by the budget record. What it takes for granted is stated by service demand, which activity 5.2.1.2 computes and skill gap, which activity 5.2.1.5 computes. Whether it is on course is seen from resource plan, which activity 5.2.2.6 computes. It is approved only by the decision rights record. It starts when the service demand changes, the assignments of a service engagement change or the weekly review falls due. It reads the service demand, skill gap, service engagement, service system, people, team plan, shift schedule, activity, supplier and budget records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the ranking record. It records the cover capacity gap decision. It raises a staffing and shifts request, a subcontract request and a skills taxonomy request. It computes resource plan."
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
    { record: Ranking, type: "stored", place: "inside" },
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
