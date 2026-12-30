import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../metamodel/element.ts";
import { ResourceTemplate } from "../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { E5, E5_2_1_2, E5_2_1_5, E5_2_2_2 } from "../handles.ts";
import { CoverCapacityGapDecision, ResourcePlanComputation, ServiceDemandComputation, SkillGapComputation } from "../../shared/owed.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20040, name: "Manage service delivery resources"
// APQC PCF 8.0, element 20040, definition: "Understanding the demands on resources and creating a plan to enable the delivery of services via those resources."
// Ours, printed from the slots below, name: "Manage the resources for delivering services"
// Ours, printed from the slots below, definition: "Manage the resources for delivering services, so that the work of delivering services is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by service demand, which activity 5.2.1.2 computes and skill gap, which activity 5.2.1.5 computes. What is there is stated by the people record, the team plan record and the supplier record. When it is needed is stated by resource plan, which activity 5.2.2.2 computes. Where it comes from is stated by the cover capacity gap decision and the supplier record. What it costs is stated by the budget record. What happens when there is not enough is stated by the cover capacity gap decision. It starts when an opportunity changes stage, a service engagement is signed, a service engagement is closed, the service demand changes, the assignments of a service engagement change, the weekly review falls due, the procedure of a service offer changes, a new person joins delivery, a new agent joins delivery or the skill gap names a missing skill. It reads the opportunity, service run, skill, forecast, relationship, service engagement, service system, team plan, shift schedule, activity, supplier, budget, service offer, people and training record records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the ranking record. It records the agreed demand and cover capacity gap decisions. It raises a service demand lines in the forecast request, a staffing and shifts request, a subcontract request, a skills taxonomy request, a delivery training request and a training materials request. It computes service demand, skill gap, resource forecast accuracy, resource plan, delivery readiness and training effectiveness."
export const e5_2: Element = {
  id: "5.2", level: 2, parent: E5,
  pcf_id: 20040,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ResourceTemplate, { of: E5, words: "delivering services" }, {
    what: proposed([{ computed: ServiceDemandComputation, from: E5_2_1_2 }, { computed: SkillGapComputation, from: E5_2_1_5 }], TEMPLATE_DRAFT),
    have: proposed([{ record: People }, { record: TeamPlan }, { record: Supplier }], TEMPLATE_DRAFT),
    when: proposed({ computed: ResourcePlanComputation, from: E5_2_2_2 }, TEMPLATE_DRAFT),
    from: proposed([{ decision: CoverCapacityGapDecision }, { record: Supplier }], TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    short: proposed({ decision: CoverCapacityGapDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("enable the delivery of services via those resources", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
