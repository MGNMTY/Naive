import { E6_3_4, E6_3_4_2_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerServiceAgent, ServiceResourcesRequest, ServiceScheduleDocument } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10321, name: "Identify and schedule resources to meet service requirements"
// APQC PCF 8.0, element 10321, definition: "Determining and scheduling the resources required to fulfill customer service requirements. Create a detailed schedule about the service orders and development of these service orders."
// Ours, printed from the slots below, name: "Line up the resources for servicing customers' products"
// Ours, printed from the slots below, definition: "Line up the resources for servicing customers' products, so that the work of servicing customers' products is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the support case record and the product record. What is there is stated by the team plan record, the service engagement record and the inventory item record. When it is needed is stated by the service schedule record. Where it comes from is stated by a service resources request that task 6.3.4.2.1 raises. What it costs is stated by nothing, because the request for people and parts carries no cost. What happens when there is not enough is stated by nothing, because no record says what happens to a service order when people or parts run out. It starts when the support case record is written. It reads the support case, product, team plan and service engagement records. It is held to the support policy and decision rights records. The customer service agent performs it. It writes the request record. It raises a service resources request. It compiles service schedule."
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
    { record: Request, type: "stored", place: "inside" },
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
