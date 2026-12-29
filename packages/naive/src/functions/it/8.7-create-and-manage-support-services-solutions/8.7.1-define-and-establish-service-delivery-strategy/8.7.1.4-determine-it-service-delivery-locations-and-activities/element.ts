import { E8_7_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItDeliveryModelDecision } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20871, name: "Determine IT service delivery locations and activities"
// APQC PCF 8.0, element 20871, definition: "Determining locations and types of IT services and solutions which need to be delivered."
// Ours, printed from the slots below, name: "Make the decision about where each IT service is delivered from and what is done there"
// Ours, printed from the slots below, definition: "Make the decision about where each IT service is delivered from and what is done there, so that the choice about where each IT service is delivered from and what is done there is made once, by the one who may make it, for reasons that can be read later. The question is stated by the service record. What could be chosen is stated by the supplier record and the configuration item record. The options are judged by the goal record and the service level record. What is known about each option is stated by the service record and the product record. Who may decide is stated by the decision rights record. What follows from it is stated by the IT delivery model decision. It starts when the intake of a new business is finished or the service catalog changes. It reads the service, product, configuration item and obligation records. It is held to the decision rights record. The IT agent performs it. It writes the decision record and request records. It records the IT delivery model decision."
export const e8_7_1_4: Element = {
  id: "8.7.1.4", level: 4, parent: E8_7_1,
  pcf_id: 20871,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Service, words: "where each IT service is delivered from and what is done there" }, {
    question: proposed({ record: Service }, TEMPLATE_DRAFT),
    options: proposed([{ record: Supplier }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    criteria: proposed([{ record: Goal }, { record: ServiceLevel }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Service }, { record: Product }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ decision: ItDeliveryModelDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItDeliveryModelDecision, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Product, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
