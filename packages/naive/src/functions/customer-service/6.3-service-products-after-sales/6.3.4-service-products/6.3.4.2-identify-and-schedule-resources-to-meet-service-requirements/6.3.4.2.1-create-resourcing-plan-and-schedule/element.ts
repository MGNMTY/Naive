import { E6_3_4_2, E6_3_4_2_1 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { PlanTemplate, ScheduleTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CustomerServiceAgent, ServiceResourcesRequest, ServiceScheduleDocument } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";
import { SupportCase } from "../../../../../../records/types/support-case.record.ts";
import { TeamPlan } from "../../../../../../records/types/team-plan.record.ts";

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
