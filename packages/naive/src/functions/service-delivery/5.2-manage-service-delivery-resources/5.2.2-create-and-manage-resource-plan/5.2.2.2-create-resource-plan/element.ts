import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_2_1_2, E5_2_2, E5_2_2_2, E5_2_2_6 } from "../../../handles.ts";
import { ResourcePlan, ResourcePlanComputation, ServiceDeliveryAgent, ServiceDemand, ServiceDemandComputation } from "../../../../shared/owed.ts";
import { Activity } from "../../../../../records/types/activity.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceSystem } from "../../../../../records/types/service-system.record.ts";
import { ShiftSchedule } from "../../../../../records/types/shift-schedule.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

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
