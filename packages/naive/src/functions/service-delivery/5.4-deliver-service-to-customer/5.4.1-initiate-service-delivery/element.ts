import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_8_2 } from "../../../capabilities/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProjectTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_4 } from "../../handles.ts";
import { FunctionSwitchControl, ServiceDeliveryAgent } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { CustomerRequirement } from "../../../../records/types/customer-requirement.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { ServiceSystem } from "../../../../records/types/service-system.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const CustomerAgreementSigned = owed("customer-agreement-signed", "trigger", "an event with no module yet", "a customer agreement is signed");
const ServiceSalesOrderRecorded = owed("service-sales-order-recorded", "trigger", "an event with no module yet", "a sales order for a service offer is recorded");

// APQC PCF 8.0, element 20059, name: "Initiate service delivery"
// APQC PCF 8.0, element 20059, definition: "Collaborating with the customer to understand service needs. Review, understand, and modify the delivery scope with the organization needs of the customer in mind. Confirm readiness and identify, select, and assign resources. Plan for service delivery."
// Ours, printed from the slots below, name: "Open the project for a service a customer has just agreed to"
// Ours, printed from the slots below, definition: "Open the project for a service a customer has just agreed to, so that a service a customer has just agreed to is finished once, on time, for what was agreed. What it makes is stated by the service engagement record and the sales order record. What is in it and out of it is stated by the contract record and the service offer record. When it starts and ends is stated by the service engagement record. The money and hours it may use are stated by the service engagement record and the contract record. Who works on it is stated by the people record and the service engagement record. What could stop it is stated by nothing, because no record says what could stop one customer's service. The result is accepted only by the service engagement record. It starts when a customer agreement is signed or a sales order for a service offer is recorded. It reads the contract, sales order, service offer, service level, service system, people, obligation, relationship and customer requirement records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement and customer requirement records."
export const e5_4_1: Element = {
  id: "5.4.1", level: 3, parent: E5_4,
  pcf_id: 20059,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("open", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: ServiceEngagement, words: "a service a customer has just agreed to" }, {
    result: proposed([{ record: ServiceEngagement }, { record: SalesOrder }], TEMPLATE_DRAFT),
    scope: proposed([{ record: Contract }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    dates: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    cost: proposed([{ record: ServiceEngagement }, { record: Contract }], TEMPLATE_DRAFT),
    people: proposed([{ record: People }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    risks: proposed({ none: "no record says what could stop one customer's service" }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceEngagement, type: "stored", place: "inside" },
    { record: CustomerRequirement, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Contract, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceLevel, place: "inside" },
    { record: ServiceSystem, place: "inside" },
    { record: People, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: CustomerRequirement, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CustomerAgreementSigned },
    { kind: "event", ref: ServiceSalesOrderRecorded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to understand service needs", DEFINITION_CUE, 0.84, ["grounded"]),
  arrows: proposed([{"to":E13_8_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
