import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_2_2_2, E5_4_3, E5_4_3_4 } from "../../../handles.ts";
import { CloseSubcontractOrdersRequest, CoverCapacityGapDecision, ResourcePlanComputation, ServiceDeliveryAgent } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";

// APQC PCF 8.0, element 20081, name: "Release resources"
// APQC PCF 8.0, element 20081, definition: "Discharging leveraged resources from service delivery commitments upon completion. Returning resources to the resource pool."
// Ours, printed from the slots below, name: "Free up the resources for the next service"
// Ours, printed from the slots below, definition: "Free up the resources for the next service, so that the work of the next service is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by resource plan, which activity 5.2.2.2 computes. What is there is stated by the service engagement record and a request to close subcontract orders that activity 5.4.3.4 raises. When it is needed is stated by resource plan, which activity 5.2.2.2 computes. Where it comes from is stated by the service engagement record and the purchase order record. What it costs is stated by the budget record. What happens when there is not enough is stated by the cover capacity gap decision. It starts when every deliverable of a service engagement is accepted or a person cancels a service engagement. It reads the service engagement and purchase order records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record. It raises a request to close subcontract orders."
export const e5_4_3_4: Element = {
  id: "5.4.3.4", level: 4, parent: E5_4_3,
  pcf_id: 20081,
  verb: { generic: proposed("separate", TEMPLATE_DRAFT), content: proposed("free up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: ServiceEngagement, words: "the next service" }, {
    what: proposed({ computed: ResourcePlanComputation, from: E5_2_2_2 }, TEMPLATE_DRAFT),
    have: proposed([{ record: ServiceEngagement }, { request: CloseSubcontractOrdersRequest, raised_by: E5_4_3_4 }], TEMPLATE_DRAFT),
    when: proposed({ computed: ResourcePlanComputation, from: E5_2_2_2 }, TEMPLATE_DRAFT),
    from: proposed([{ record: ServiceEngagement }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    short: proposed({ decision: CoverCapacityGapDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceEngagement, type: "stored", place: "inside" },
    { record: CloseSubcontractOrdersRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
