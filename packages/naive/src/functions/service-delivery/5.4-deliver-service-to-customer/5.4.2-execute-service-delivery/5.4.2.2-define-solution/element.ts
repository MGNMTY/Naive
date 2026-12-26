import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_4_2 } from "../../../handles.ts";
import { ProceedWithChangeDecision, ServiceDeliveryAgent } from "../../../../shared/owed.ts";
import { CustomerRequirement } from "../../../../../records/types/customer-requirement.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { ServiceSolution } from "../../../../../records/types/service-solution.record.ts";

// APQC PCF 8.0, element 20071, name: "Define solution"
// APQC PCF 8.0, element 20071, definition: "Creating a plan of action to provide service delivery to the customer through a possible solution. This solution should be in response to a collaborative effort made by the organization and the customer to meet service delivery needs."
// Ours, printed from the slots below, name: "Draw up the design of a solution to what the customer needs"
// Ours, printed from the slots below, definition: "Draw up the design of a solution to what the customer needs, so that whoever makes a solution to what the customer needs knows what to make, and it does what it is for once made. What it must do is stated by the service solution record and the customer requirement record. Its parts, and how they fit, are stated by the service solution record and the service offer record. How it behaves in use is stated by the service solution record. What it must stay within is stated by the service solution record and the service engagement record. Why this was chosen is stated by nothing, because no record says why this solution was chosen over another. That it works is shown by the service solution record. It is approved only by the proceed with change decision. It starts when the customer requirement record is written. It reads the service engagement, service offer and customer requirement records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement and service solution records."
export const e5_4_2_2: Element = {
  id: "5.4.2.2", level: 4, parent: E5_4_2,
  pcf_id: 20071,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ServiceEngagement, words: "a solution to what the customer needs" }, {
    does: proposed([{ record: ServiceSolution }, { record: CustomerRequirement }], TEMPLATE_DRAFT),
    made_of: proposed([{ record: ServiceSolution }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    behaves: proposed({ record: ServiceSolution }, TEMPLATE_DRAFT),
    limits: proposed([{ record: ServiceSolution }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    why: proposed({ none: "no record says why this solution was chosen over another" }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: ServiceSolution }, TEMPLATE_DRAFT),
    approved_by: proposed({ decision: ProceedWithChangeDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceEngagement, type: "stored", place: "inside" },
    { record: ServiceSolution, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: CustomerRequirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet service delivery needs", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
