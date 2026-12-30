import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ConsensusForecastAndMethodDecision, DemandForecastRequest, ForecastAccuracyComputation, Founder } from "../../../../shared/owed.ts";
import { E4_1_2, E4_1_2_2, E4_1_2_7 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 10237, name: "Develop demand consensus forecast"
// APQC PCF 8.0, element 10237, definition: "Arriving at a consensus over the forecasted levels of demand for products/services. Consensus is achieved by juxtaposing decisions developed in the baseline forecast with those reached at by collaborating with customers. Enlist senior-level decision makers of the sales and marketing functions."
// Ours, printed from the slots below, name: "Make the decision about which demand forecast the whole business plans on"
// Ours, printed from the slots below, definition: "Make the decision about which demand forecast the whole business plans on, so that the choice about which demand forecast the whole business plans on is made once, by the one who may make it, for reasons that can be read later. The question is stated by the consensus forecast and method decision. What could be chosen is stated by the forecast record and a demand forecast request that activity 4.1.2.2 raises. The options are judged by forecast accuracy, which activity 4.1.2.7 computes. What is known about each option is stated by the sales order record and the opportunity record. Who may decide is stated by the decision rights record. What follows from it is stated by the forecast record. It starts when the forecast record is written or the demand forecast request is raised. It reads the forecast and demand forecast records. It is held to the decision rights record. The founder performs it. It records the consensus forecast and method decision."
export const e4_1_2_3: Element = {
  id: "4.1.2.3", level: 4, parent: E4_1_2,
  pcf_id: 10237,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.45), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Forecast, words: "which demand forecast the whole business plans on" }, {
    question: proposed({ decision: ConsensusForecastAndMethodDecision }, TEMPLATE_DRAFT),
    options: proposed([{ record: Forecast }, { request: DemandForecastRequest, raised_by: E4_1_2_2 }], TEMPLATE_DRAFT),
    criteria: proposed({ computed: ForecastAccuracyComputation, from: E4_1_2_7 }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: SalesOrder }, { record: Opportunity }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Forecast }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ConsensusForecastAndMethodDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Forecast, place: "inside" }, { record: DemandForecastRequest, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
