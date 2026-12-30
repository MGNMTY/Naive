import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_2_1, E5_2_1_6, E5_2_2_2 } from "../../../handles.ts";
import { ResourcePlanComputation, ServiceDeliveryAgent, ServiceDemandLinesInTheForecastRequest } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceRun } from "../../../../../records/types/service-run.record.ts";

// APQC PCF 8.0, element 20047, name: "Monitor activity against forecast and revise forecast"
// APQC PCF 8.0, element 20047, definition: "Overseeing all activities necessary to deliver services to customer. Revise forecast to account for any issues that may arise. This could be changes in market trend, resource changes, etc."
// Ours, printed from the slots below, name: "Make each change to a delivery forecast that real work has overtaken"
// Ours, printed from the slots below, definition: "Make each change to a delivery forecast that real work has overtaken, so that a delivery forecast that real work has overtaken is altered on purpose, and what depended on the old way still works. What is altered is stated by the forecast record and a service demand lines in the forecast request that activity 5.2.1.6 raises. Why it is made is stated by the service engagement record and the service run record. Whom and what it touches is stated by resource plan, which activity 5.2.2.2 computes. What could go wrong is stated by nothing, because no record says what could go wrong when the forecast is revised. How it is undone is stated by nothing, because a revised forecast replaces the old one and nothing says how to go back. It is approved only by the decision rights record. That it took hold is shown by the forecast record. It starts when the weekly review falls due, an opportunity changes stage, a service engagement is signed or a service engagement is closed. It reads the forecast, service engagement and service run records. It is held to the function switch and decision rights records. The service delivery agent performs it. It raises a service demand lines in the forecast request."
export const e5_2_1_6: Element = {
  id: "5.2.1.6", level: 4, parent: E5_2_1,
  pcf_id: 20047,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Forecast, words: "a delivery forecast that real work has overtaken" }, {
    from_to: proposed([{ record: Forecast }, { request: ServiceDemandLinesInTheForecastRequest, raised_by: E5_2_1_6 }], TEMPLATE_DRAFT),
    reason: proposed([{ record: ServiceEngagement }, { record: ServiceRun }], TEMPLATE_DRAFT),
    touches: proposed({ computed: ResourcePlanComputation, from: E5_2_2_2 }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when the forecast is revised" }, TEMPLATE_DRAFT),
    back: proposed({ none: "a revised forecast replaces the old one and nothing says how to go back" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: Forecast }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceDemandLinesInTheForecastRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceRun, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to deliver services to customer", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
