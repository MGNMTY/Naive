import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_4_1 } from "../../../handles.ts";
import { Founder } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";

// APQC PCF 8.0, element 20062, name: "Modify/revise and approve project plan"
// APQC PCF 8.0, element 20062, definition: "Updating the project plan to align with the new solution approach agreed upon with the customer."
// Ours, printed from the slots below, name: "Revise and approve the plan for the pieces of work in a customer's service"
// Ours, printed from the slots below, definition: "Revise and approve the plan for the pieces of work in a customer's service, so that those who work on the pieces of work in a customer's service reach one result by a date, and each knows their part. The result it is meant to reach is stated by the service engagement record. The work that gets there is stated by the service engagement record. Who does each part is stated by the service engagement record. By when each part is done is stated by the service engagement record. The money and hours it may use are stated by the service engagement record. What it takes for granted is stated by the service offer record. Whether it is on course is seen from the service engagement record. It is approved only by the decision rights record. It starts when a customer agreement is signed or a sales order for a service offer is recorded. It reads the service engagement and service offer records. It is held to the decision rights record. The founder performs it. It writes the service engagement record."
export const e5_4_1_3: Element = {
  id: "5.4.1.3", level: 4, parent: E5_4_1,
  pcf_id: 20062,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("revise and approve", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ServiceEngagement, words: "the pieces of work in a customer's service" }, {
    result: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    work: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    who: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    dates: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    cost: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    progress: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
