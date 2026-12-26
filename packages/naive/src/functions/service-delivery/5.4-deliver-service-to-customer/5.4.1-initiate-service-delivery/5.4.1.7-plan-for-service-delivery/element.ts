import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_4_1 } from "../../../handles.ts";
import { ServiceDeliveryAgent } from "../../../../shared/owed.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";

// APQC PCF 8.0, element 20068, name: "Plan for service delivery"
// APQC PCF 8.0, element 20068, definition: "Establishing a plan of action to successfully render a solution for service delivery."
// Ours, printed from the slots below, name: "Draw up the plan for delivering a customer's service and being paid for it"
// Ours, printed from the slots below, definition: "Draw up the plan for delivering a customer's service and being paid for it, so that those who work on delivering a customer's service and being paid for it reach one result by a date, and each knows their part. The result it is meant to reach is stated by the service engagement record. The work that gets there is stated by the service engagement record and the service offer record. Who does each part is stated by the service engagement record. By when each part is done is stated by the service engagement record and the customer contract record. The money and hours it may use are stated by the service engagement record. What it takes for granted is stated by the service offer record. Whether it is on course is seen from the service engagement record. It is approved only by the decision rights record. It starts when a customer agreement is signed or a sales order for a service offer is recorded. It reads the service engagement, customer contract and service offer records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_1_7: Element = {
  id: "5.4.1.7", level: 4, parent: E5_4_1,
  pcf_id: 20068,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ServiceEngagement, words: "delivering a customer's service and being paid for it" }, {
    result: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    work: proposed([{ record: ServiceEngagement }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    who: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    dates: proposed([{ record: ServiceEngagement }, { record: Contract }], TEMPLATE_DRAFT),
    cost: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    progress: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: Contract, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
