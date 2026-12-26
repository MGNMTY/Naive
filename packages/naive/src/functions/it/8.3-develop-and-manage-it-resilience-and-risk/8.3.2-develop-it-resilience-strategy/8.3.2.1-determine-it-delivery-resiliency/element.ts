import { E8_3_2, E8_3_4_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ContinuityPlanRequest, Founder, ItResilienceStrategyDecision, ItServiceLevel } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";

// APQC PCF 8.0, element 20717, name: "Determine IT delivery resiliency"
// APQC PCF 8.0, element 20717, definition: "Determining resilience strategies to ensure that IT effectively manages it's delivery process to mitigate risk."
// Ours, printed from the slots below, name: "Make the decision about how much disruption each IT service must withstand"
// Ours, printed from the slots below, definition: "Make the decision about how much disruption each IT service must withstand, so that the choice about how much disruption each IT service must withstand is made once, by the one who may make it, for reasons that can be read later. The question is stated by the IT resilience strategy decision. What could be chosen is stated by the IT resilience strategy decision. The options are judged by the it service level record. What is known about each option is stated by the service record and the configuration item record. Who may decide is stated by the decision rights record. What follows from it is stated by a continuity plan request that activity 8.3.4.3 raises. It starts when the IT risk tolerance is decided or a critical service is added. It reads the service, it service level, configuration item and service level records. It is held to the decision rights record. The founder performs it. It writes the request record. It records the IT resilience strategy decision."
export const e8_3_2_1: Element = {
  id: "8.3.2.1", level: 4, parent: E8_3_2,
  pcf_id: 20717,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Service, words: "how much disruption each IT service must withstand" }, {
    question: proposed({ decision: ItResilienceStrategyDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: ItResilienceStrategyDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Service }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ request: ContinuityPlanRequest, raised_by: E8_3_4_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItResilienceStrategyDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ItServiceLevel, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: ServiceLevel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure that IT effectively manages it 's delivery process to mitigate risk", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
