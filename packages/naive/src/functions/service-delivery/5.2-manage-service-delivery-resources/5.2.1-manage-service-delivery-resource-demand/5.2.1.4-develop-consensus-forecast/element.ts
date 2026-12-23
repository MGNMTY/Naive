import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_2_1, E5_2_1_2, E5_2_1_3, E5_2_1_4 } from "../../../handles.ts";
import { AgreedDemandDecision, Founder, ServiceDemand, ServiceDemandComputation, ServiceDemandLinesInTheForecastRequest } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";

// APQC PCF 8.0, element 20045, name: "Develop consensus forecast"
// APQC PCF 8.0, element 20045, definition: "Arriving at a consensus over the forecasted levels of demand for services by analyzing baseline forecasts and customer input."
// Ours, printed from the slots below, name: "Make the decision about how much delivery work to plan for"
// Ours, printed from the slots below, definition: "Make the decision about how much delivery work to plan for, so that the choice about how much delivery work to plan for is made once, by the one who may make it, for reasons that can be read later. The question is stated by the agreed demand decision. What could be chosen is stated by service demand, which activity 5.2.1.2 computes and a service demand lines in the forecast request that activity 5.2.1.3 raises. The options are judged by nothing, because no record says how the worked out demand is weighed against what customers expect. What is known about each option is stated by service demand, which activity 5.2.1.2 computes and a service demand lines in the forecast request that activity 5.2.1.3 raises. Who may decide is stated by the decision rights record. What follows from it is stated by a service demand lines in the forecast request that activity 5.2.1.4 raises. It starts when the service demand record is written. It reads the service demand and service demand lines in the forecast records. It is held to the decision rights record. The founder performs it. It records the agreed demand decision. It raises a service demand lines in the forecast request."
export const e5_2_1_4: Element = {
  id: "5.2.1.4", level: 4, parent: E5_2_1,
  pcf_id: 20045,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Forecast, words: "how much delivery work to plan for" }, {
    question: proposed({ decision: AgreedDemandDecision }, TEMPLATE_DRAFT),
    options: proposed([{ computed: ServiceDemandComputation, from: E5_2_1_2 }, { request: ServiceDemandLinesInTheForecastRequest, raised_by: E5_2_1_3 }], TEMPLATE_DRAFT),
    criteria: proposed({ none: "no record says how the worked out demand is weighed against what customers expect" }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: ServiceDemandComputation, from: E5_2_1_2 }, { request: ServiceDemandLinesInTheForecastRequest, raised_by: E5_2_1_3 }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ request: ServiceDemandLinesInTheForecastRequest, raised_by: E5_2_1_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AgreedDemandDecision, type: "stored", place: "inside" },
    { record: ServiceDemandLinesInTheForecastRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceDemand, place: "inside" },
    { record: ServiceDemandLinesInTheForecastRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
