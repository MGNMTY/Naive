import { BUSINESS } from "../../../../core/element-id.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { DesignTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_2_1_2, E5_3, E5_4_2 } from "../../handles.ts";
import { FunctionSwitchControl, ServiceDeliveryAgent, ServiceDemand, ServiceDemandComputation, SystemPartRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { ServiceSystem } from "../../../../records/types/service-system.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

const ServiceOfferApproved = owed("service-offer-approved", "trigger", "an event with no module yet", "a service offer is first approved");
const ServiceOfferRequirementsChanged = owed("service-offer-requirements-changed", "trigger", "an event with no module yet", "the requirements of a service offer change");
const ServiceDemandOutgrewCapacity = owed("service-demand-outgrew-capacity", "trigger", "an event with no module yet", "the service demand outgrows the capacity of a service system");

// APQC PCF 8.0, element 21635, name: "Perform service delivery system planning"
// APQC PCF 8.0, element 21635, definition: "Planning the service delivery system by defining service requirements, capacity, resources, and delivery approaches needed to support effective and reliable service provision."
// Ours, printed from the slots below, name: "Draw up the design of the system each service runs on"
// Ours, printed from the slots below, definition: "Draw up the design of the system each service runs on, so that whoever makes the system each service runs on knows what to make, and it does what it is for once made. What it must do is stated by the service offer record. Its parts, and how they fit, are stated by the service system record, the connection record, the fixed asset record, the lease record and the supplier record. How it behaves in use is stated by the service system record. What it must stay within is stated by the budget record and service demand, which activity 5.2.1.2 computes. Why this was chosen is stated by nothing, because no record says why one set of parts was chosen over another. That it works is shown by the service system record. It is approved only by the decision rights record. It starts when a service offer is first approved, the requirements of a service offer change or the service demand outgrows the capacity of a service system. It reads the service offer, service demand, connection, fixed asset, lease, supplier and budget records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service system record. It raises a system part request."
export const e5_3_1: Element = {
  id: "5.3.1", level: 3, parent: E5_3,
  pcf_id: 21635,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ServiceSystem, words: "the system each service runs on" }, {
    does: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: ServiceSystem }, { record: Connection }, { record: FixedAsset }, { record: Lease }, { record: Supplier }], TEMPLATE_DRAFT),
    behaves: proposed({ record: ServiceSystem }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Budget }, { computed: ServiceDemandComputation, from: E5_2_1_2 }], TEMPLATE_DRAFT),
    why: proposed({ none: "no record says why one set of parts was chosen over another" }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: ServiceSystem }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceSystem, type: "stored", place: "inside" },
    { record: SystemPartRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ServiceOffer, place: "inside" },
    { record: ServiceDemand, place: "inside" },
    { record: Connection, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ServiceOfferApproved },
    { kind: "event", ref: ServiceOfferRequirementsChanged },
    { kind: "event", ref: ServiceDemandOutgrewCapacity },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_4_2,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};
