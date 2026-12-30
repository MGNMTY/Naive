import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../../../metamodel/sources.ts";
import { E5_2_1, E5_2_1_2, E5_2_1_8 } from "../../../handles.ts";
import { Founder, ResourceForecastAccuracy, ResourceForecastAccuracyComputation, ServiceDemand, ServiceDemandComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { ServiceRun } from "../../../../../records/types/service-run.record.ts";

// APQC PCF 8.0, element 20048, name: "Evaluate and revise forecasting approach"
// APQC PCF 8.0, element 20048, definition: "Recognizing potential problems in the current forecast and making the necessary changes to align the forecast meet demand."
// Ours, printed from the slots below, name: "Revise the process for forecasting delivery work"
// Ours, printed from the slots below, definition: "Revise the process for forecasting delivery work, so that forecasting delivery work comes out the same way each time, whoever does the work. What starts it is stated by the opportunity record and the service engagement record. What it takes in is stated by the opportunity record, the service offer record, the service engagement record and the service run record. The steps are stated by nothing, because no record holds the method the forecast is worked out by. The rules it is held to are stated by nothing, because the design names no decision that settles the forecasting method. What comes out is stated by service demand, which activity 5.2.1.2 computes. Whether it goes right is seen from resource forecast accuracy, which activity 5.2.1.8 computes. Who answers for it is stated by the forecast record. It starts when the service demand record is written. It reads the resource forecast accuracy and service demand records. It is held to the decision rights record. The founder performs it."
export const e5_2_1_7: Element = {
  id: "5.2.1.7", level: 4, parent: E5_2_1,
  pcf_id: 20048,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("revise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Forecast, words: "forecasting delivery work" }, {
    start: proposed([{ record: Opportunity }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    uses: proposed([{ record: Opportunity }, { record: ServiceOffer }, { record: ServiceEngagement }, { record: ServiceRun }], TEMPLATE_DRAFT),
    steps: proposed({ none: "no record holds the method the forecast is worked out by" }, TEMPLATE_DRAFT),
    rules: proposed({ none: "the design names no decision that settles the forecasting method" }, TEMPLATE_DRAFT),
    result: proposed({ computed: ServiceDemandComputation, from: E5_2_1_2 }, TEMPLATE_DRAFT),
    watched: proposed({ computed: ResourceForecastAccuracyComputation, from: E5_2_1_8 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Forecast }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("the activity decides a change to the forecasting method, and the process lists no such decision; agreed demand is a different decision"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed([
    { record: ResourceForecastAccuracy, place: "inside" },
    { record: ServiceDemand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
