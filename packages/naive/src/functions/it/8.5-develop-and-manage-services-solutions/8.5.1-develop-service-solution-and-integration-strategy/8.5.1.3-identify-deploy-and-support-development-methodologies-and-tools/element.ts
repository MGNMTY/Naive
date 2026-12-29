import { E8_5_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BuildOrBuyDecision, ItAgent } from "../../../../shared/owed.ts";
import { ArchitecturePrinciple } from "../../../../../records/types/architecture-principle.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { InstructionFile } from "../../../../../records/types/instruction-file.record.ts";
import { LanguageRubric } from "../../../../../records/types/language-rubric.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { ToolCatalog } from "../../../../../records/types/tool-catalog.record.ts";
import { VisibilityRubric } from "../../../../../records/types/visibility-rubric.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20788, name: "Identify, deploy, and support development methodologies and tools"
// APQC PCF 8.0, element 20788, definition: "Identifying and implementing techniques and tools for development based on overall value addition to the IT environment."
// Ours, printed from the slots below, name: "Make the decision about which methods and tools software is built with"
// Ours, printed from the slots below, definition: "Make the decision about which methods and tools software is built with, so that the choice about which methods and tools software is built with is made once, by the one who may make it, for reasons that can be read later. The question is stated by the build or buy decision. What could be chosen is stated by the tool catalog record. The options are judged by the visibility rubric record and the language rubric record. What is known about each option is stated by the spend register record and the configuration item record. Who may decide is stated by the decision rights record. What follows from it is stated by the connection record and the instruction file record. It starts when the intake of a new business is finished, a business case is decided or a tool is asked for. It reads the requirement, constraints, spend register, configuration item, architecture principle and product records. It is held to the decision rights record. The IT agent performs it. It writes the decision record and request records. It records the build or buy decision."
export const e8_5_1_3: Element = {
  id: "8.5.1.3", level: 4, parent: E8_5_1,
  pcf_id: 20788,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: BuildOrBuyDecision, words: "which methods and tools software is built with" }, {
    question: proposed({ decision: BuildOrBuyDecision }, TEMPLATE_DRAFT),
    options: proposed({ record: ToolCatalog }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: VisibilityRubric }, { record: LanguageRubric }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: SpendRegister }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: Connection }, { record: InstructionFile }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: BuildOrBuyDecision, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: ArchitecturePrinciple, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
