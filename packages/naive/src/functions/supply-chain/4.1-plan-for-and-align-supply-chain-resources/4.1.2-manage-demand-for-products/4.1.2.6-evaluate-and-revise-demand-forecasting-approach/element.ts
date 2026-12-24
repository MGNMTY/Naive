import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ConsensusForecastAndMethodDecision, DemandForecastRequest, ForecastAccuracy, ForecastAccuracyComputation, Founder } from "../../../../shared/owed.ts";
import { E4_1_2, E4_1_2_1, E4_1_2_7 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";

// APQC PCF 8.0, element 10240, name: "Evaluate and revise demand forecasting approach"
// APQC PCF 8.0, element 10240, definition: "Examining the methodology used to estimate future demand. Refine it in light of current market realities and demand."
// Ours, printed from the slots below, name: "Review the decision about the method used to forecast demand"
// Ours, printed from the slots below, definition: "Review the decision about the method used to forecast demand, so that the choice about the method used to forecast demand is made once, by the one who may make it, for reasons that can be read later. The question is stated by the consensus forecast and method decision. What could be chosen is stated by nothing, because no record lists the methods the business could use. The options are judged by forecast accuracy, which activity 4.1.2.7 computes. What is known about each option is stated by forecast accuracy, which activity 4.1.2.7 computes. Who may decide is stated by the decision rights record. What follows from it is stated by a demand forecast request that activity 4.1.2.1 raises. It starts when a period ends, a sales order lands outside the forecast band or a person switches on planning and aligning supply chain resources. It reads the forecast accuracy record. It is held to the decision rights record. The founder performs it. It records the consensus forecast and method decision."
export const e4_1_2_6: Element = {
  id: "4.1.2.6", level: 4, parent: E4_1_2,
  pcf_id: 10240,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("review", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ConsensusForecastAndMethodDecision, words: "the method used to forecast demand" }, {
    question: proposed({ decision: ConsensusForecastAndMethodDecision }, TEMPLATE_DRAFT),
    options: proposed({ none: "no record lists the methods the business could use" }, TEMPLATE_DRAFT),
    criteria: proposed({ computed: ForecastAccuracyComputation, from: E4_1_2_7 }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: ForecastAccuracyComputation, from: E4_1_2_7 }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ request: DemandForecastRequest, raised_by: E4_1_2_1 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ConsensusForecastAndMethodDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ForecastAccuracy, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to estimate future demand", DEFINITION_CUE, 0.71, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
