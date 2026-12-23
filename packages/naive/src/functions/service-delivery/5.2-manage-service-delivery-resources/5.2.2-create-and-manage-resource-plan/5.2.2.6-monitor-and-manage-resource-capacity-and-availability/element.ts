import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_2_2, E5_2_2_2, E5_2_2_6 } from "../../../handles.ts";
import { CoverCapacityGapDecision, ResourcePlan, ResourcePlanComputation, ServiceDeliveryAgent, StaffingAndShiftsRequest } from "../../../../shared/owed.ts";
import { Activity } from "../../../../../records/types/activity.record.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ShiftSchedule } from "../../../../../records/types/shift-schedule.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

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
