import { E8_5_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BuildOrBuyDecision, Founder } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20786, name: "Determine IT service/solution development"
// APQC PCF 8.0, element 20786, definition: "Determining the development of IT service/solution. Analyze the pros and cons of IT service/solution and it's methods on the basis of their cost effectiveness and development value."
// Ours, printed from the slots below, name: "Make the decision about whether to build or buy each piece of software"
// Ours, printed from the slots below, definition: "Make the decision about whether to build or buy each piece of software, so that the choice about whether to build or buy each piece of software is made once, by the one who may make it, for reasons that can be read later. The question is stated by the build or buy decision. What could be chosen is stated by the build or buy decision. The options are judged by the constraints record and the requirement record. What is known about each option is stated by the spend register record and the product capability record. Who may decide is stated by the decision rights record. What follows from it is stated by the connection record. It starts when the intake of a new business is finished, a business case is decided or a tool is asked for. It reads the product, product capability, requirement, constraints and spend register records. It is held to the decision rights record. The founder performs it. It writes the decision record and request records. It records the build or buy decision."
export const e8_5_1_1: Element = {
  id: "8.5.1.1", level: 4, parent: E8_5_1,
  pcf_id: 20786,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: BuildOrBuyDecision, words: "whether to build or buy each piece of software" }, {
    question: proposed({ decision: BuildOrBuyDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: BuildOrBuyDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Constraints }, { record: Requirement }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: SpendRegister }, { record: ProductCapability }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Connection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: BuildOrBuyDecision, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
