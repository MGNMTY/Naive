import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_1_2, E5_1_2_3 } from "../../../handles.ts";
import { ResourceAvailabilityComputation, ServiceDeliveryAgent, SupplierContract } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 20036, name: "Define service delivery network and supply constraints"
// APQC PCF 8.0, element 20036, definition: "Identifying and understanding the limitations imposed upon service delivery network and supply."
// Ours, printed from the slots below, name: "Define each requirement of a service within what its suppliers and places allow"
// Ours, printed from the slots below, definition: "Define each requirement of a service within what its suppliers and places allow, so that whoever makes a service within what its suppliers and places allow, and whoever checks it, mean the same thing by done. What must hold is stated by the service offer record. Where it comes from is stated by the supplier record and the supplier contract record. What must meet it is stated by the service offer record. By when it must hold is stated by nothing, because a limit on a service holds for as long as the service is offered. That it holds is shown by resource availability, which activity 5.1.2.3 computes. It is changed or dropped only by the decision rights record. It starts when the direction of service delivery is decided, a product line that sells a service is added or the cause of a delivery shortfall is recorded. It reads the service offer and supplier records. It is held to the function switch, decision rights, values and mission records. The service delivery agent performs it. It writes the service offer record."
export const e5_1_2_4: Element = {
  id: "5.1.2.4", level: 4, parent: E5_1_2,
  pcf_id: 20036,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.37), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: ServiceOffer, words: "a service within what its suppliers and places allow" }, {
    must_hold: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Supplier }, { record: SupplierContract }], TEMPLATE_DRAFT),
    met_by: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    due: proposed({ none: "a limit on a service holds for as long as the service is offered" }, TEMPLATE_DRAFT),
    check: proposed({ computed: ResourceAvailabilityComputation, from: E5_1_2_3 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceOffer, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceOffer, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
