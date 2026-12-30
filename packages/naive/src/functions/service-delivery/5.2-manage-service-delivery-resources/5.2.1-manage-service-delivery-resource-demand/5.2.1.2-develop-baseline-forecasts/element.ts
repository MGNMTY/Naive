import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ForecastTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_2_1, E5_2_1_2, E5_2_1_8 } from "../../../handles.ts";
import { ResourceForecastAccuracyComputation, ServiceDeliveryAgent, ServiceDemand, ServiceDemandComputation } from "../../../../shared/owed.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { ServiceRun } from "../../../../../records/types/service-run.record.ts";

// APQC PCF 8.0, element 20043, name: "Develop baseline forecasts"
// APQC PCF 8.0, element 20043, definition: "Identifying the demand anticipated for the organization's services. Estimate future demand for services using historical data, analysis of the market environment, and external data."
// Ours, printed from the slots below, name: "Develop the forecast of weekly delivery work for each service"
// Ours, printed from the slots below, definition: "Develop the forecast of weekly delivery work for each service, so that the business prepares for the weekly delivery work for each service it is likely to see, and learns how far off it was. What is expected is stated by service demand, which activity 5.2.1.2 computes. The period it is for is stated by service demand, which activity 5.2.1.2 computes. It is worked out from the opportunity record, the service offer record, the service engagement record and the service run record. What it takes for granted is stated by nothing, because the worked out demand does not list what it takes for granted. The certainty is stated by nothing, because the worked out demand does not say how sure it is. How far off it turned out is seen from resource forecast accuracy, which activity 5.2.1.8 computes. It starts when the weekly review falls due, an opportunity changes stage, a service engagement is signed or a service engagement is closed. It reads the opportunity, service offer, service engagement and service run records. It is held to the function switch and decision rights records. The service delivery agent performs it. It computes service demand."
export const e5_2_1_2: Element = {
  id: "5.2.1.2", level: 4, parent: E5_2_1,
  pcf_id: 20043,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ForecastTemplate, { of: ServiceOffer, words: "weekly delivery work for each service" }, {
    figure: proposed({ computed: ServiceDemandComputation, from: E5_2_1_2 }, TEMPLATE_DRAFT),
    horizon: proposed({ computed: ServiceDemandComputation, from: E5_2_1_2 }, TEMPLATE_DRAFT),
    basis: proposed([{ record: Opportunity }, { record: ServiceOffer }, { record: ServiceEngagement }, { record: ServiceRun }], TEMPLATE_DRAFT),
    assumes: proposed({ none: "the worked out demand does not list what it takes for granted" }, TEMPLATE_DRAFT),
    sure: proposed({ none: "the worked out demand does not say how sure it is" }, TEMPLATE_DRAFT),
    error: proposed({ computed: ResourceForecastAccuracyComputation, from: E5_2_1_8 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceDemand, type: "computed", place: "inside", by: ServiceDemandComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceRun, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
