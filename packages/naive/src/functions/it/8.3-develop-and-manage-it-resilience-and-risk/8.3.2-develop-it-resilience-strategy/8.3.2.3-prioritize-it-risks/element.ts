import { E8_3_2, E8_3_2_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItResilienceStrategyDecision, RiskEntryRequest } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20719, name: "Prioritize IT risks"
// APQC PCF 8.0, element 20719, definition: "Prioritize potential IT risks based on business need to ensure overall IT stability."
// Ours, printed from the slots below, name: "Make the decision about which IT risks to deal with first"
// Ours, printed from the slots below, definition: "Make the decision about which IT risks to deal with first, so that the choice about which IT risks to deal with first is made once, by the one who may make it, for reasons that can be read later. The question is stated by the IT resilience strategy decision. What could be chosen is stated by the risk record. The options are judged by the service record and the service level record. What is known about each option is stated by the risk record. Who may decide is stated by the decision rights record. What follows from it is stated by a risk entry request that activity 8.3.2.4 raises. It starts when the IT risk tolerance is decided or a critical service is added. It reads the risk, service and service level records. It is held to the decision rights record. The IT agent performs it. It writes the ranking record. It records the IT resilience strategy decision."
export const e8_3_2_3: Element = {
  id: "8.3.2.3", level: 4, parent: E8_3_2,
  pcf_id: 20719,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Risk, words: "which IT risks to deal with first" }, {
    question: proposed({ decision: ItResilienceStrategyDecision }, TEMPLATE_DRAFT),
    options: proposed({ record: Risk }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Service }, { record: ServiceLevel }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Risk }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ request: RiskEntryRequest, raised_by: E8_3_2_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItResilienceStrategyDecision, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Service, place: "inside" },
    { record: ServiceLevel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("business need to ensure overall IT stability", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
