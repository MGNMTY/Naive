import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_1_5, E13_5_3, E13_5_4, E13_6_4, E13_6_7 } from "../../../capabilities/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProjectTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_1_1_2, E5_4 } from "../../handles.ts";
import { BillFinalAmountRequest, CloseSubcontractOrdersRequest, EngagementCloseReportDocument, EngagementMargin, EngagementMarginComputation, FunctionSwitchControl, HarvestKnowledgeRequest, ServiceDeliveryAgent, UpdateCustomerRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";

const DeliverablesAllAccepted = owed("deliverables-all-accepted", "trigger", "an event with no module yet", "every deliverable of a service engagement is accepted");
const ServiceEngagementCancelled = owed("service-engagement-cancelled", "trigger", "an event with no module yet", "a person cancels a service engagement");

// APQC PCF 8.0, element 20077, name: "Complete service delivery"
// APQC PCF 8.0, element 20077, definition: "Implementing final steps to complete service delivery to the customer. Evaluate success through project review, complete finance activities, and confirm delivery. Release resources and manage completion by harvesting knowledge and systems by archiving records."
// Ours, printed from the slots below, name: "Close the project for a service the customer has accepted"
// Ours, printed from the slots below, definition: "Close the project for a service the customer has accepted, so that a service the customer has accepted is finished once, on time, for what was agreed. What it makes is stated by the service engagement record and the engagement close report record. What is in it and out of it is stated by the service engagement record and the customer contract record. When it starts and ends is stated by the service engagement record. The money and hours it may use are stated by the service engagement record and engagement margin, which activity 5.1.1.2 computes. Who works on it is stated by the service engagement record. What could stop it is stated by nothing, because no record says what could stop a service from being closed. The result is accepted only by the service engagement record. It starts when every deliverable of a service engagement is accepted or a person cancels a service engagement. It reads the service engagement, engagement margin, invoice, purchase order and customer contract records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record. It raises a request to bill final amount, a request to harvest knowledge, a request to close subcontract orders and a request to update customer. It compiles engagement close report."
export const e5_4_3: Element = {
  id: "5.4.3", level: 3, parent: E5_4,
  pcf_id: 20077,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.63), content: proposed("close", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: ServiceEngagement, words: "a service the customer has accepted" }, {
    result: proposed([{ record: ServiceEngagement }, { record: EngagementCloseReportDocument }], TEMPLATE_DRAFT),
    scope: proposed([{ record: ServiceEngagement }, { record: Contract }], TEMPLATE_DRAFT),
    dates: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    cost: proposed([{ record: ServiceEngagement }, { computed: EngagementMarginComputation, from: E5_1_1_2 }], TEMPLATE_DRAFT),
    people: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    risks: proposed({ none: "no record says what could stop a service from being closed" }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceEngagement, type: "stored", place: "inside" },
    { record: EngagementCloseReportDocument, type: "compiled", place: "inside" },
    { record: BillFinalAmountRequest, type: "stored", place: "inside" },
    { record: HarvestKnowledgeRequest, type: "stored", place: "inside" },
    { record: CloseSubcontractOrdersRequest, type: "stored", place: "inside" },
    { record: UpdateCustomerRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: EngagementMargin, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Contract, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: DeliverablesAllAccepted },
    { kind: "event", ref: ServiceEngagementCancelled },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to complete service delivery to the customer", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: proposed([{"to":E13_5_3,"kind":"input"},{"to":E13_5_4,"kind":"input"},{"to":E13_6_4,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_6_7,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
