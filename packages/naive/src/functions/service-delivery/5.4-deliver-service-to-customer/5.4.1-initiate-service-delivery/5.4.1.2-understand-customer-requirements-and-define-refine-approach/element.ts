import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate, StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_4_1 } from "../../../handles.ts";
import { CustomerContract, ProceedWithChangeDecision, ServiceDeliveryAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { CustomerRequirement } from "../../../../../records/types/customer-requirement.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 20061, name: "Understand customer requirements and define refine approach"
// APQC PCF 8.0, element 20061, definition: "Taking the customer requirements for a solution and applying those requirements to a refined approach for service."
// Ours, printed from the slots below, name: "Settle each requirement of a customer's service"
// Ours, printed from the slots below, definition: "Settle each requirement of a customer's service, so that whoever makes a customer's service, and whoever checks it, mean the same thing by done. What must hold is stated by the customer requirement record. Where it comes from is stated by the customer contract record and the relationship record. What must meet it is stated by the service engagement record. By when it must hold is stated by the customer requirement record and the service engagement record. That it holds is shown by the customer requirement record. It is changed or dropped only by the proceed with change decision. Its other object is the strategy for meeting those requirements, so that the separate choices about meeting those requirements pull the same way. The goal it serves is stated by the service engagement record. What stands in the way is stated by nothing, because no record says what stands in the way of the approach. The approach chosen is stated by the service engagement record. What it chooses not to do is stated by the service offer record. Why it should work is stated by the service offer record and the relationship record. Whether it works is seen from the service engagement record. It is settled, and changed, only by the decision rights record. It starts when a customer agreement is signed or a sales order for a service offer is recorded. It reads the service engagement, customer contract, relationship, service offer and customer requirement records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement and customer requirement records."
export const e5_4_1_2: Element = {
  id: "5.4.1.2", level: 4, parent: E5_4_1,
  pcf_id: 20061,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.63), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: ServiceEngagement, words: "a customer's service" }, {
    must_hold: proposed({ record: CustomerRequirement }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: CustomerContract }, { record: Relationship }], TEMPLATE_DRAFT),
    met_by: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    due: proposed([{ record: CustomerRequirement }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    check: proposed({ record: CustomerRequirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ decision: ProceedWithChangeDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(StrategyTemplate, { of: ServiceEngagement, words: "meeting those requirements" }, {
      end: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
      obstacle: proposed({ none: "no record says what stands in the way of the approach" }, TEMPLATE_DRAFT),
      approach: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
      gives_up: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
      grounds: proposed([{ record: ServiceOffer }, { record: Relationship }], TEMPLATE_DRAFT),
      progress: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceEngagement, type: "stored", place: "inside" },
    { record: CustomerRequirement, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: CustomerContract, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: CustomerRequirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
