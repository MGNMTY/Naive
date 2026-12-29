import { E8_5_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, SolutionLifecycleDecision } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20797, name: "Define IT solution lifecycle"
// APQC PCF 8.0, element 20797, definition: "Defining solutions to satisfy business needs. IT solution lifecycle provides a means to address the full life cycle of an information technology solution and addresses the current and future state of IT services and solutions."
// Ours, printed from the slots below, name: "Make the decision about how long each software solution stays in use"
// Ours, printed from the slots below, definition: "Make the decision about how long each software solution stays in use, so that the choice about how long each software solution stays in use is made once, by the one who may make it, for reasons that can be read later. The question is stated by the solution lifecycle decision. What could be chosen is stated by the solution lifecycle decision. The options are judged by the product record. What is known about each option is stated by the connection record and the spend register record. Who may decide is stated by the decision rights record. What follows from it is stated by the connection record. It starts when a solution is adopted or a notice of end of life arrives. It reads the product, connection, spend register and configuration item records. It is held to the decision rights record. The IT agent performs it. It writes the configuration item, decision record and request records. It records the solution lifecycle decision."
export const e8_5_2_4: Element = {
  id: "8.5.2.4", level: 4, parent: E8_5_2,
  pcf_id: 20797,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: SolutionLifecycleDecision, words: "how long each software solution stays in use" }, {
    question: proposed({ decision: SolutionLifecycleDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: SolutionLifecycleDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Product }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Connection }, { record: SpendRegister }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Connection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SolutionLifecycleDecision, type: "stored", place: "inside" },
    { record: ConfigurationItem, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Connection, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to satisfy business needs", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
