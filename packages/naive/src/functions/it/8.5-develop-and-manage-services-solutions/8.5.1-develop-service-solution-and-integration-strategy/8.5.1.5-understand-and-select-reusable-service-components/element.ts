import { E8_5_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BuildOrBuyDecision, ItAgent } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { ToolCatalog } from "../../../../../records/types/tool-catalog.record.ts";

// APQC PCF 8.0, element 20790, name: "Understand and select reusable service components"
// APQC PCF 8.0, element 20790, definition: "Understanding and selecting reusable service components so that they can be cost-effective and efficient."
// Ours, printed from the slots below, name: "Make the decision about which ready-made software parts to use"
// Ours, printed from the slots below, definition: "Make the decision about which ready-made software parts to use, so that the choice about which ready-made software parts to use is made once, by the one who may make it, for reasons that can be read later. The question is stated by the requirement record. What could be chosen is stated by the tool catalog record and the configuration item record. The options are judged by the build or buy decision. What is known about each option is stated by the product capability record and the configuration item record. Who may decide is stated by the decision rights record. What follows from it is stated by the connection record. It starts when the build or buy decision is taken. It reads the product capability, requirement, configuration item and build or buy records. It is held to the decision rights record. The IT agent performs it. It writes the connection record."
export const e8_5_1_5: Element = {
  id: "8.5.1.5", level: 4, parent: E8_5_1,
  pcf_id: 20790,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Connection, words: "which ready-made software parts to use" }, {
    question: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    options: proposed([{ record: ToolCatalog }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    criteria: proposed({ decision: BuildOrBuyDecision }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ProductCapability }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Connection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Connection, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: BuildOrBuyDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("they can be cost - effective", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};
