import { E8_1_5, E8_1_5_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ForecastTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItDemandForecast, ItDemandForecastComputation } from "../../../../shared/owed.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20634, name: "Forecast IT service demand"
// APQC PCF 8.0, element 20634, definition: "Forecasting demand for IT services using current business growth, research, and customer feedback. Refine these forecasts, inspect the approach used in creating forecasts, and determine its accuracy."
// Ours, printed from the slots below, name: "Make the forecast of demand for IT services"
// Ours, printed from the slots below, definition: "Make the forecast of demand for IT services, so that the business prepares for the demand for IT services it is likely to see, and learns how far off it was. What is expected is stated by it demand forecast, which activity 8.1.5.2 computes. The period it is for is stated by it demand forecast, which activity 8.1.5.2 computes. It is worked out from the service request record, the service record and the spend register record. What it takes for granted is stated by nothing, because no record says how much growth the forecast counts on. The certainty is stated by nothing, because no record gives a range or a chance for the figure. How far off it turned out is seen from it demand forecast, which activity 8.1.5.2 computes and the service request record. It starts when a service becomes active or an IT service level review falls due. It reads the service, service request, spend register, metric reading and team plan records. It is held to the decision rights record. The IT agent performs it. It writes the forecast and request records. It computes it demand forecast."
export const e8_1_5_2: Element = {
  id: "8.1.5.2", level: 4, parent: E8_1_5,
  pcf_id: 20634,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ForecastTemplate, { of: Service, words: "demand for IT services" }, {
    figure: proposed({ computed: ItDemandForecastComputation, from: E8_1_5_2 }, TEMPLATE_DRAFT),
    horizon: proposed({ computed: ItDemandForecastComputation, from: E8_1_5_2 }, TEMPLATE_DRAFT),
    basis: proposed([{ record: ServiceRequest }, { record: Service }, { record: SpendRegister }], TEMPLATE_DRAFT),
    assumes: proposed({ none: "no record says how much growth the forecast counts on" }, TEMPLATE_DRAFT),
    sure: proposed({ none: "no record gives a range or a chance for the figure" }, TEMPLATE_DRAFT),
    error: proposed([{ computed: ItDemandForecastComputation, from: E8_1_5_2 }, { record: ServiceRequest }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItDemandForecast, type: "computed", place: "inside", by: ItDemandForecastComputation },
    { record: Forecast, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
