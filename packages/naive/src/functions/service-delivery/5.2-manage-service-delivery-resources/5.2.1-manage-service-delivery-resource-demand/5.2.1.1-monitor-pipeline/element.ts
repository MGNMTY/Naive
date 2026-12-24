import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ForecastTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_2_1, E5_2_1_1, E5_2_1_8 } from "../../../handles.ts";
import { ResourceForecastAccuracyComputation, ServiceDeliveryAgent, ServiceDemand, ServiceDemandComputation } from "../../../../shared/owed.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";

// APQC PCF 8.0, element 20042, name: "Monitor pipeline"
// APQC PCF 8.0, element 20042, definition: "Tracking potential opportunities as they move through the various stages of the pipeline."
// Ours, printed from the slots below, name: "Monitor the forecast of new delivery work from open sales"
// Ours, printed from the slots below, definition: "Monitor the forecast of new delivery work from open sales, so that the business prepares for the new delivery work from open sales it is likely to see, and learns how far off it was. What is expected is stated by service demand, which activity 5.2.1.1 computes. The period it is for is stated by the opportunity record. It is worked out from the opportunity record and the service offer record. What it takes for granted is stated by nothing, because no record says what is taken for granted about sales still open. The certainty is stated by the opportunity record. How far off it turned out is seen from resource forecast accuracy, which activity 5.2.1.8 computes. It starts when the weekly review falls due, an opportunity changes stage, a service engagement is signed or a service engagement is closed. It reads the opportunity and service offer records. It is held to the function switch and decision rights records. The service delivery agent performs it. It computes service demand."
export const e5_2_1_1: Element = {
  id: "5.2.1.1", level: 4, parent: E5_2_1,
  pcf_id: 20042,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ForecastTemplate, { of: Opportunity, words: "new delivery work from open sales" }, {
    figure: proposed({ computed: ServiceDemandComputation, from: E5_2_1_1 }, TEMPLATE_DRAFT),
    horizon: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    basis: proposed([{ record: Opportunity }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    assumes: proposed({ none: "no record says what is taken for granted about sales still open" }, TEMPLATE_DRAFT),
    sure: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    error: proposed({ computed: ResourceForecastAccuracyComputation, from: E5_2_1_8 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceDemand, type: "computed", place: "inside", by: ServiceDemandComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
