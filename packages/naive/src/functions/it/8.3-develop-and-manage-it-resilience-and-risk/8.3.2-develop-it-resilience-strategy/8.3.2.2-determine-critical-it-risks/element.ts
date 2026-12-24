import { E8_3_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RiskTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItResilienceStrategyDecision } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20718, name: "Determine critical IT risks"
// APQC PCF 8.0, element 20718, definition: "Determining risks that could disrupt objectives of IT including physical, security, data, network, and cybersecurity."
// Ours, printed from the slots below, name: "Pick out each risk to the IT services the business cannot do without"
// Ours, printed from the slots below, definition: "Pick out each risk to the IT services the business cannot do without, so that what could harm the IT services the business cannot do without is answered before it happens. What could happen is stated by the risk record. What would cause it is stated by the risk record and the configuration item record. Its likelihood is stated by the risk record. What it would do is stated by the risk record and the service record. What is done about it is stated by the IT resilience strategy decision. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. It starts when the IT risk tolerance is decided or a critical service is added. It reads the risk, service and configuration item records. It is held to the decision rights record. The IT agent performs it. It records the IT resilience strategy decision."
export const e8_3_2_2: Element = {
  id: "8.3.2.2", level: 4, parent: E8_3_2,
  pcf_id: 20718,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.63), content: proposed("pick out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RiskTemplate, { of: Service, words: "the IT services the business cannot do without" }, {
    event: proposed({ record: Risk }, TEMPLATE_DRAFT),
    source: proposed([{ record: Risk }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed([{ record: Risk }, { record: Service }], TEMPLATE_DRAFT),
    answer: proposed({ decision: ItResilienceStrategyDecision }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItResilienceStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Service, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
